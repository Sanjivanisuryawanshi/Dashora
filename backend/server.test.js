import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { createApiServer } from './server.js'

const adminToken = 'test-admin-token-123456'
let directory
let server
let baseUrl

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'dashora-api-'))
  server = await createApiServer({ dataFile: join(directory, 'store.json'), adminToken })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

afterEach(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  await rm(directory, { recursive: true, force: true })
})

function adminHeaders() {
  return { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken }
}

test('exposes products and protects catalogue and inventory management', async () => {
  const productsResponse = await fetch(`${baseUrl}/api/products?search=banana`)
  assert.equal(productsResponse.status, 200)
  assert.equal((await productsResponse.json()).products[0].id, 'banana')

  const denied = await fetch(`${baseUrl}/api/inventory`)
  assert.equal(denied.status, 401)

  const created = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: adminHeaders(),
    body: JSON.stringify({ id: 'mango', name: 'Alphonso mango', detail: '2 pcs', category: 'fruits', price: 99, stock: 8 }),
  })
  assert.equal(created.status, 201)
  const { product } = await created.json()
  assert.equal(product.id, 'mango')

  const updatedProduct = await fetch(`${baseUrl}/api/products/mango`, {
    method: 'PUT',
    headers: adminHeaders(),
    body: JSON.stringify({ price: 109 }),
  })
  assert.equal((await updatedProduct.json()).product.price, 109)

  const updatedStock = await fetch(`${baseUrl}/api/inventory/mango`, {
    method: 'PATCH',
    headers: adminHeaders(),
    body: JSON.stringify({ stock: 3, lowStockThreshold: 4 }),
  })
  assert.deepEqual(await updatedStock.json(), { productId: 'mango', stock: 3, lowStockThreshold: 4 })

  const deleted = await fetch(`${baseUrl}/api/products/mango`, { method: 'DELETE', headers: adminHeaders() })
  assert.equal(deleted.status, 200)
  assert.equal((await fetch(`${baseUrl}/api/products/mango`)).status, 404)
})

test('creates orders from catalogue prices, prevents overselling, and restocks cancelled orders', async () => {
  const orderResponse = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Ananya Rao', phone: '9876543210', address: '12 Market Road, Bengaluru' },
      items: [{ id: 'banana', quantity: 2 }],
    }),
  })
  assert.equal(orderResponse.status, 201)
  const { order } = await orderResponse.json()
  assert.equal(order.items[0].price, 42)
  assert.equal(order.total, 109)
  assert.equal(order.status, 'pending')

  const protectedProduct = await fetch(`${baseUrl}/api/products/banana`, {
    method: 'DELETE',
    headers: adminHeaders(),
  })
  assert.equal(protectedProduct.status, 409)

  const oversell = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Ananya Rao', phone: '9876543210', address: '12 Market Road, Bengaluru' },
      items: [{ id: 'banana', quantity: 21 }],
    }),
  })
  assert.equal(oversell.status, 409)

  const cancelled = await fetch(`${baseUrl}/api/admin/orders/${order.id}`, {
    method: 'PATCH',
    headers: adminHeaders(),
    body: JSON.stringify({ status: 'cancelled' }),
  })
  assert.equal((await cancelled.json()).order.status, 'cancelled')
  const reopened = await fetch(`${baseUrl}/api/admin/orders/${order.id}`, {
    method: 'PATCH',
    headers: adminHeaders(),
    body: JSON.stringify({ status: 'confirmed' }),
  })
  assert.equal(reopened.status, 409)
  const inventory = await fetch(`${baseUrl}/api/inventory`, { headers: adminHeaders() })
  const bananaStock = (await inventory.json()).inventory.find(({ productId }) => productId === 'banana').stock
  assert.equal(bananaStock, 20)
})

test('requires a sufficiently long admin token at startup', async () => {
  await assert.rejects(createApiServer({ dataFile: join(directory, 'other.json'), adminToken: 'short' }), /at least 16 characters/)
})
