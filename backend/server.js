import { createServer } from 'node:http'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { products as seedProducts } from '../src/data/products.js'

const backendDirectory = dirname(fileURLToPath(import.meta.url))
const defaultDataFile = resolve(backendDirectory, 'data', 'store.json')
const orderStatuses = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']
const orderTransitions = {
  pending: ['pending', 'confirmed', 'cancelled'],
  confirmed: ['confirmed', 'preparing', 'cancelled'],
  preparing: ['preparing', 'out-for-delivery', 'cancelled'],
  'out-for-delivery': ['out-for-delivery', 'delivered'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
}
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
])

function createInitialState() {
  return {
    products: seedProducts.map((product) => ({ ...product })),
    inventory: Object.fromEntries(seedProducts.map(({ id }) => [id, { stock: 20, lowStockThreshold: 5 }])),
    orders: [],
  }
}

async function loadState(dataFile) {
  try {
    const stored = JSON.parse(await readFile(dataFile, 'utf8'))
    if (
      !stored ||
      !Array.isArray(stored.products) ||
      !stored.inventory ||
      typeof stored.inventory !== 'object' ||
      !Array.isArray(stored.orders)
    ) {
      throw new Error('Stored catalogue data has an invalid format.')
    }
    return stored
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const state = createInitialState()
    await saveState(dataFile, state)
    return state
  }
}

async function saveState(dataFile, state) {
  await mkdir(dirname(dataFile), { recursive: true })
  const temporaryFile = `${dataFile}.${randomUUID()}.tmp`
  await writeFile(temporaryFile, JSON.stringify(state, null, 2), 'utf8')
  await rename(temporaryFile, dataFile)
}

function send(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(payload))
}

function readBody(request) {
  return new Promise((resolveBody, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > 1024 * 1024) {
        reject(Object.assign(new Error('Request body must be under 1 MB.'), { status: 413 }))
        request.destroy()
      }
    })
    request.on('end', () => {
      try {
        resolveBody(body ? JSON.parse(body) : {})
      } catch {
        reject(Object.assign(new Error('Request body must contain valid JSON.'), { status: 400 }))
      }
    })
    request.on('error', reject)
  })
}

function isValidProduct(product) {
  return typeof product.name === 'string' && product.name.trim().length > 0 &&
    typeof product.detail === 'string' && product.detail.trim().length > 0 &&
    typeof product.category === 'string' && product.category.trim().length > 0 &&
    Number.isFinite(product.price) && product.price > 0 &&
    (product.originalPrice === undefined || product.originalPrice === null ||
      (Number.isFinite(product.originalPrice) && product.originalPrice >= product.price)) &&
    (product.image === undefined || typeof product.image === 'string') &&
    (product.badge === undefined || typeof product.badge === 'string')
}

function hasAdminAccess(request, adminToken) {
  const supplied = request.headers['x-admin-token']
  if (typeof supplied !== 'string') return false
  const suppliedBytes = Buffer.from(supplied)
  const expectedBytes = Buffer.from(adminToken)
  return suppliedBytes.length === expectedBytes.length && timingSafeEqual(suppliedBytes, expectedBytes)
}

function adminOnly(request, response, adminToken) {
  if (!hasAdminAccess(request, adminToken)) {
    send(response, 401, { error: 'A valid admin token is required.' })
    return false
  }
  return true
}

function adminSummary(state) {
  return {
    productCount: state.products.length,
    orderCount: state.orders.length,
    pendingOrders: state.orders.filter(({ status }) => status === 'pending').length,
    lowStockCount: Object.values(state.inventory).filter(({ stock, lowStockThreshold }) => stock <= lowStockThreshold).length,
    revenue: state.orders
      .filter(({ status }) => status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0),
  }
}

export async function createApiServer({
  dataFile = defaultDataFile,
  adminToken = process.env.DASHORA_ADMIN_TOKEN,
} = {}) {
  if (typeof adminToken !== 'string' || adminToken.length < 16) {
    throw new Error('Set DASHORA_ADMIN_TOKEN to a secret of at least 16 characters before starting the API.')
  }

  const state = await loadState(dataFile)
  let operations = Promise.resolve()
  const runSerially = (operation) => {
    const result = operations.then(operation)
    operations = result.catch(() => {})
    return result
  }

  return createServer((request, response) => {
    const origin = request.headers.origin
    if (origin && allowedOrigins.has(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin)
      response.setHeader('Vary', 'Origin')
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Token')
    }
    if (request.method === 'OPTIONS') {
      response.writeHead(204)
      response.end()
      return
    }

    runSerially(async () => {
      const url = new URL(request.url, 'http://localhost')
      const { pathname, searchParams } = url
      if (request.method === 'GET' && pathname === '/api/health') {
        send(response, 200, { status: 'ok' })
        return
      }

      if (request.method === 'GET' && pathname === '/api/products') {
        const query = (searchParams.get('search') || '').toLocaleLowerCase()
        const category = searchParams.get('category')
        const filtered = state.products.filter((product) =>
          (!category || product.category === category) &&
          (!query || `${product.name} ${product.detail} ${product.category}`.toLocaleLowerCase().includes(query)),
        )
        send(response, 200, { products: filtered })
        return
      }

      const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/)
      if (productMatch) {
        const id = decodeURIComponent(productMatch[1])
        const productIndex = state.products.findIndex((product) => product.id === id)
        if (request.method === 'GET') {
          if (productIndex === -1) send(response, 404, { error: 'Product not found.' })
          else send(response, 200, { product: state.products[productIndex] })
          return
        }
        if (!adminOnly(request, response, adminToken)) return

        if (request.method === 'PUT') {
          if (productIndex === -1) {
            send(response, 404, { error: 'Product not found.' })
            return
          }
          const updates = await readBody(request)
          const product = { ...state.products[productIndex], ...updates, id }
          if (!isValidProduct(product)) {
            send(response, 400, { error: 'Provide a name, detail, category, positive price, and valid optional fields.' })
            return
          }
          state.products[productIndex] = product
          await saveState(dataFile, state)
          send(response, 200, { product })
          return
        }
        if (request.method === 'DELETE') {
          if (productIndex === -1) {
            send(response, 404, { error: 'Product not found.' })
            return
          }
          const hasActiveOrders = state.orders.some((order) =>
            !['cancelled', 'delivered'].includes(order.status) && order.items.some((item) => item.id === id),
          )
          if (hasActiveOrders) {
            send(response, 409, { error: 'This product is part of an active order and cannot be removed yet.' })
            return
          }
          state.products.splice(productIndex, 1)
          delete state.inventory[id]
          await saveState(dataFile, state)
          send(response, 200, { deleted: id })
          return
        }
      }

      if (pathname === '/api/products' && request.method === 'POST') {
        if (!adminOnly(request, response, adminToken)) return
        const body = await readBody(request)
        const id = typeof body.id === 'string' && body.id.trim()
          ? body.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
          : randomUUID()
        const product = {
          id,
          name: body.name,
          detail: body.detail,
          category: body.category,
          price: body.price,
          ...(body.originalPrice === undefined ? {} : { originalPrice: body.originalPrice }),
          image: body.image || '',
          ...(body.badge ? { badge: body.badge } : {}),
        }
        if (!isValidProduct(product)) {
          send(response, 400, { error: 'Provide a name, detail, category, positive price, and valid optional fields.' })
          return
        }
        if (state.products.some((entry) => entry.id === id)) {
          send(response, 409, { error: 'A product with that ID already exists.' })
          return
        }
        const initialStock = body.stock === undefined ? 0 : body.stock
        if (!Number.isInteger(initialStock) || initialStock < 0) {
          send(response, 400, { error: 'Initial stock must be a non-negative whole number.' })
          return
        }
        state.products.push(product)
        state.inventory[id] = { stock: initialStock, lowStockThreshold: 5 }
        await saveState(dataFile, state)
        send(response, 201, { product, inventory: state.inventory[id] })
        return
      }

      if (pathname === '/api/inventory' && request.method === 'GET') {
        if (!adminOnly(request, response, adminToken)) return
        send(response, 200, {
          inventory: state.products.map((product) => ({
            productId: product.id,
            productName: product.name,
            ...(state.inventory[product.id] || { stock: 0, lowStockThreshold: 5 }),
          })),
        })
        return
      }

      const inventoryMatch = pathname.match(/^\/api\/inventory\/([^/]+)$/)
      if (inventoryMatch && request.method === 'PATCH') {
        if (!adminOnly(request, response, adminToken)) return
        const id = decodeURIComponent(inventoryMatch[1])
        if (!state.products.some((product) => product.id === id)) {
          send(response, 404, { error: 'Product not found.' })
          return
        }
        const body = await readBody(request)
        const current = state.inventory[id] || { stock: 0, lowStockThreshold: 5 }
        const inventory = {
          stock: body.stock === undefined ? current.stock : body.stock,
          lowStockThreshold: body.lowStockThreshold === undefined ? current.lowStockThreshold : body.lowStockThreshold,
        }
        if (!Number.isInteger(inventory.stock) || inventory.stock < 0 ||
            !Number.isInteger(inventory.lowStockThreshold) || inventory.lowStockThreshold < 0) {
          send(response, 400, { error: 'Stock and low-stock threshold must be non-negative whole numbers.' })
          return
        }
        state.inventory[id] = inventory
        await saveState(dataFile, state)
        send(response, 200, { productId: id, ...inventory })
        return
      }

      if (pathname === '/api/orders' && request.method === 'POST') {
        const body = await readBody(request)
        const customer = body.customer
        if (!customer || typeof customer.name !== 'string' || customer.name.trim().length < 2 ||
            typeof customer.address !== 'string' || customer.address.trim().length < 8 ||
            typeof customer.phone !== 'string' || !/^[6-9]\d{9}$/.test(customer.phone)) {
          send(response, 400, { error: 'Provide a name, valid 10-digit Indian mobile number, and complete address.' })
          return
        }
        if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
          send(response, 400, { error: 'An order must contain between 1 and 50 product lines.' })
          return
        }
        const ids = new Set()
        const items = []
        for (const requested of body.items) {
          if (!requested || typeof requested.id !== 'string' || !Number.isInteger(requested.quantity) ||
              requested.quantity < 1 || requested.quantity > 99 || ids.has(requested.id)) {
            send(response, 400, { error: 'Each order line must have a unique product ID and quantity from 1 to 99.' })
            return
          }
          ids.add(requested.id)
          const product = state.products.find((entry) => entry.id === requested.id)
          const inventory = state.inventory[requested.id]
          if (!product || !inventory) {
            send(response, 400, { error: `Product ${requested.id} is not available.` })
            return
          }
          if (inventory.stock < requested.quantity) {
            send(response, 409, { error: `${product.name} has only ${inventory.stock} in stock.` })
            return
          }
          items.push({
            id: product.id,
            name: product.name,
            detail: product.detail,
            price: product.price,
            quantity: requested.quantity,
          })
        }
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
        const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25
        const order = {
          id: `DS-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4).toUpperCase()}`,
          customer: {
            name: customer.name.trim(),
            phone: customer.phone,
            address: customer.address.trim(),
          },
          items,
          subtotal,
          deliveryFee,
          total: subtotal + deliveryFee,
          estimatedMinutes: 10,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
        for (const item of items) state.inventory[item.id].stock -= item.quantity
        state.orders.unshift(order)
        await saveState(dataFile, state)
        send(response, 201, { order })
        return
      }

      if (pathname === '/api/admin/orders' && request.method === 'GET') {
        if (!adminOnly(request, response, adminToken)) return
        const status = searchParams.get('status')
        const orders = status ? state.orders.filter((order) => order.status === status) : state.orders
        send(response, 200, { orders })
        return
      }

      const orderMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/)
      if (orderMatch && request.method === 'PATCH') {
        if (!adminOnly(request, response, adminToken)) return
        const id = decodeURIComponent(orderMatch[1])
        const order = state.orders.find((entry) => entry.id === id)
        if (!order) {
          send(response, 404, { error: 'Order not found.' })
          return
        }
        const body = await readBody(request)
        if (!orderStatuses.includes(body.status)) {
          send(response, 400, { error: `Status must be one of: ${orderStatuses.join(', ')}.` })
          return
        }
        if (order.status !== body.status && !orderTransitions[order.status].includes(body.status)) {
          send(response, 409, { error: `An order cannot move from ${order.status} to ${body.status}.` })
          return
        }
        if (order.status !== 'cancelled' && body.status === 'cancelled') {
          for (const item of order.items) {
            if (state.inventory[item.id]) state.inventory[item.id].stock += item.quantity
          }
        }
        order.status = body.status
        order.updatedAt = new Date().toISOString()
        await saveState(dataFile, state)
        send(response, 200, { order })
        return
      }

      if (pathname === '/api/admin/summary' && request.method === 'GET') {
        if (!adminOnly(request, response, adminToken)) return
        send(response, 200, { summary: adminSummary(state) })
        return
      }

      send(response, 404, { error: 'API route not found.' })
    }).catch((error) => {
      if (!response.headersSent) send(response, error.status || 500, { error: error.status ? error.message : 'The API could not complete the request.' })
      else response.destroy(error)
    })
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await createApiServer({
    dataFile: process.env.DASHORA_DATA_FILE || defaultDataFile,
  })
  const port = Number(process.env.PORT || 3001)
  server.listen(port, '0.0.0.0', () => {
    console.log(`Dashora API listening on http://localhost:${port}`)
  })
}
