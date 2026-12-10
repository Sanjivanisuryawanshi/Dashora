import { useCallback, useEffect, useState } from 'react'
import { ArrowDownToLine, Boxes, CircleAlert, ClipboardList, LayoutDashboard, LockKeyhole, LogOut, PackagePlus, RefreshCw, Search, ShoppingBasket, X } from 'lucide-react'
import { adminRequest } from './api.js'

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']
const ALLOWED_ORDER_STATUSES = {
  pending: ['pending', 'confirmed', 'cancelled'],
  confirmed: ['confirmed', 'preparing', 'cancelled'],
  preparing: ['preparing', 'out-for-delivery', 'cancelled'],
  'out-for-delivery': ['out-for-delivery', 'delivered'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
}
const TOKEN_KEY = 'dashora-admin-token'
const EMPTY_PRODUCT = { id: '', name: '', detail: '', category: '', price: '', originalPrice: '', image: '', badge: '', stock: '0' }

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

function titleCase(value) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default function AdminDashboard() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [tokenInput, setTokenInput] = useState('')
  const [page, setPage] = useState('overview')
  const [summary, setSummary] = useState(null)
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [orders, setOrders] = useState([])
  const [stockDrafts, setStockDrafts] = useState({})
  const [search, setSearch] = useState('')
  const [productForm, setProductForm] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async (activeToken = token) => {
    if (!activeToken) return
    setLoading(true)
    setError('')
    try {
      const [summaryResult, productResult, inventoryResult, orderResult] = await Promise.all([
        adminRequest('/api/admin/summary', activeToken),
        adminRequest('/api/products', activeToken),
        adminRequest('/api/inventory', activeToken),
        adminRequest('/api/admin/orders', activeToken),
      ])
      setSummary(summaryResult.summary)
      setProducts(productResult.products)
      setInventory(inventoryResult.inventory)
      setOrders(orderResult.orders)
      setStockDrafts(Object.fromEntries(inventoryResult.inventory.map((item) => [item.productId, String(item.stock)])))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (token) refresh(token)
  }, [refresh, token])

  function connect(event) {
    event.preventDefault()
    const nextToken = tokenInput.trim()
    if (nextToken.length < 16) {
      setError('Enter the admin token configured on the API server (at least 16 characters).')
      return
    }
    sessionStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setTokenInput('')
    setError('')
  }

  function disconnect() {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
    setSummary(null)
    setProducts([])
    setInventory([])
    setOrders([])
    setNotice('')
    setError('')
  }

  async function saveProduct(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const body = {
      id: String(formData.get('id')).trim(),
      name: String(formData.get('name')).trim(),
      detail: String(formData.get('detail')).trim(),
      category: String(formData.get('category')).trim().toLowerCase(),
      price: Number(formData.get('price')),
      image: String(formData.get('image')).trim(),
      stock: Number(formData.get('stock')),
    }
    const originalPrice = String(formData.get('originalPrice')).trim()
    const badge = String(formData.get('badge')).trim()
    if (originalPrice) body.originalPrice = Number(originalPrice)
    if (badge) body.badge = badge
    setSaving(true)
    setError('')
    try {
      if (productForm.mode === 'edit') {
        delete body.id
        delete body.stock
        await adminRequest(`/api/products/${encodeURIComponent(productForm.product.id)}`, token, {
          method: 'PUT',
          body: JSON.stringify(body),
        })
        setNotice('Catalogue item updated.')
      } else {
        await adminRequest('/api/products', token, { method: 'POST', body: JSON.stringify(body) })
        setNotice('Catalogue item created.')
      }
      setProductForm(null)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Remove ${product.name} from the catalogue?`)) return
    setError('')
    try {
      await adminRequest(`/api/products/${encodeURIComponent(product.id)}`, token, { method: 'DELETE' })
      setNotice(`${product.name} removed from the catalogue.`)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function saveStock(item) {
    const stock = Number(stockDrafts[item.productId])
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Stock must be a non-negative whole number.')
      return
    }
    setError('')
    try {
      await adminRequest(`/api/inventory/${encodeURIComponent(item.productId)}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ stock }),
      })
      setNotice(`Stock updated for ${item.productName}.`)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function updateOrder(order, status) {
    setError('')
    try {
      await adminRequest(`/api/admin/orders/${encodeURIComponent(order.id)}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setNotice(`Order ${order.id} updated.`)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (!token) {
    return (
      <main className="admin-login">
        <div className="admin-login-card">
          <div className="admin-brand"><span className="admin-brand-mark">D</span><span>DASHORA <small>OPERATIONS</small></span></div>
          <div className="admin-login-icon"><LockKeyhole size={23} /></div>
          <span className="admin-eyebrow">PRIVATE WORKSPACE</span>
          <h1>Admin <em>access.</em></h1>
          <p>Connect with the admin token configured for your local API server.</p>
          <form onSubmit={connect}>
            <label htmlFor="admin-token">Admin token</label>
            <input id="admin-token" type="password" autoComplete="current-password" value={tokenInput} onChange={(event) => setTokenInput(event.target.value)} placeholder="Enter your server token" required />
            {error && <p className="admin-alert" role="alert">{error}</p>}
            <button type="submit" className="admin-primary-button">Connect to dashboard</button>
          </form>
          <p className="admin-login-help">The token is stored only for this browser tab session. Set <code>DASHORA_ADMIN_TOKEN</code> before starting the API.</p>
        </div>
      </main>
    )
  }

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category} ${product.id}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin.html"><span className="admin-brand-mark">D</span><span>DASHORA <small>OPERATIONS</small></span></a>
        <span className="admin-nav-label">WORKSPACE</span>
        <nav className="admin-nav" aria-label="Admin sections">
          <button className={page === 'overview' ? 'active' : ''} onClick={() => setPage('overview')}><LayoutDashboard size={17} /> Overview</button>
          <button className={page === 'catalogue' ? 'active' : ''} onClick={() => setPage('catalogue')}><ShoppingBasket size={17} /> Catalogue</button>
          <button className={page === 'inventory' ? 'active' : ''} onClick={() => setPage('inventory')}><Boxes size={17} /> Inventory</button>
          <button className={page === 'orders' ? 'active' : ''} onClick={() => setPage('orders')}><ClipboardList size={17} /> Orders <span className="admin-nav-count">{summary?.pendingOrders || 0}</span></button>
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" /> API connected
          <button onClick={disconnect}><LogOut size={15} /> Disconnect</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">DASHORA / {page.toUpperCase()}</span><h1>{page === 'overview' ? 'Good day, admin.' : titleCase(page)}</h1></div>
          <button className="admin-refresh" onClick={() => refresh()} disabled={loading}><RefreshCw size={15} className={loading ? 'spinning' : ''} /> Refresh</button>
        </header>

        {error && <div className="admin-alert admin-banner" role="alert"><CircleAlert size={17} />{error}</div>}
        {notice && <div className="admin-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={15} /></button></div>}

        {page === 'overview' && (
          <section className="admin-section">
            <div className="admin-stat-grid">
              <StatCard label="Catalogue items" value={summary?.productCount ?? '—'} icon={<ShoppingBasket />} />
              <StatCard label="All orders" value={summary?.orderCount ?? '—'} icon={<ClipboardList />} />
              <StatCard label="Awaiting action" value={summary?.pendingOrders ?? '—'} icon={<ArrowDownToLine />} />
              <StatCard label="Low stock items" value={summary?.lowStockCount ?? '—'} icon={<Boxes />} />
            </div>
            <div className="admin-overview-grid">
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><span className="admin-eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><button className="admin-text-button" onClick={() => setPage('orders')}>View all</button></div>
                <OrderRows orders={orders.slice(0, 5)} onStatusChange={updateOrder} />
              </section>
              <section className="admin-panel admin-revenue-panel">
                <span className="admin-eyebrow">DEMO ORDER VALUE</span>
                <h2>{formatCurrency(summary?.revenue || 0)}</h2>
                <p>Sum of all non-cancelled demo orders.</p>
                <div className="admin-revenue-icon"><ClipboardList size={23} /></div>
              </section>
            </div>
          </section>
        )}

        {page === 'catalogue' && (
          <section className="admin-panel admin-section">
            <div className="admin-panel-heading admin-catalogue-heading">
              <div><span className="admin-eyebrow">PRODUCT MANAGEMENT</span><h2>Catalogue <small>{products.length} items</small></h2></div>
              <div className="admin-heading-actions">
                <label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search catalogue" aria-label="Search catalogue" /></label>
                <button className="admin-primary-button compact" onClick={() => setProductForm({ mode: 'create', product: EMPTY_PRODUCT })}><PackagePlus size={16} /> Add product</button>
              </div>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>ACTIONS</th></tr></thead>
                <tbody>{filteredProducts.map((product) => {
                  const stock = inventory.find((entry) => entry.productId === product.id)?.stock ?? 0
                  return <tr key={product.id}><td><strong>{product.name}</strong><small>{product.id} · {product.detail}</small></td><td>{titleCase(product.category)}</td><td>{formatCurrency(product.price)}</td><td><span className={stock <= (inventory.find((entry) => entry.productId === product.id)?.lowStockThreshold ?? 5) ? 'admin-stock low' : 'admin-stock'}>{stock} units</span></td><td><div className="admin-row-actions"><button onClick={() => setProductForm({ mode: 'edit', product })}>Edit</button><button className="danger" onClick={() => deleteProduct(product)}>Remove</button></div></td></tr>
                })}</tbody>
              </table>
              {filteredProducts.length === 0 && <p className="admin-empty">No catalogue items match this search.</p>}
            </div>
          </section>
        )}

        {page === 'inventory' && (
          <section className="admin-panel admin-section">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">STOCK CONTROL</span><h2>Inventory <small>{inventory.length} tracked items</small></h2></div></div>
            <div className="admin-table-wrap">
              <table className="admin-table"><thead><tr><th>PRODUCT</th><th>IN STOCK</th><th>LOW-STOCK ALERT</th><th>UPDATE</th></tr></thead>
                <tbody>{inventory.map((item) => <tr key={item.productId}>
                  <td><strong>{item.productName}</strong><small>{item.productId}</small></td>
                  <td><input className="admin-number-input" type="number" min="0" step="1" value={stockDrafts[item.productId] ?? item.stock} onChange={(event) => setStockDrafts((drafts) => ({ ...drafts, [item.productId]: event.target.value }))} aria-label={`Stock for ${item.productName}`} /></td>
                  <td><span className={item.stock <= item.lowStockThreshold ? 'admin-stock low' : 'admin-stock'}>{item.stock <= item.lowStockThreshold ? 'Low stock' : 'In stock'} · alert at {item.lowStockThreshold}</span></td>
                  <td><button className="admin-row-button" onClick={() => saveStock(item)}>Save stock</button></td>
                </tr>)}</tbody>
              </table>
            </div>
          </section>
        )}

        {page === 'orders' && (
          <section className="admin-panel admin-section">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">FULFILMENT</span><h2>Order management <small>{orders.length} orders</small></h2></div></div>
            {orders.length ? <OrderRows orders={orders} onStatusChange={updateOrder} expanded /> : <p className="admin-empty">No orders yet. Orders placed through the storefront will appear here.</p>}
          </section>
        )}

        <footer className="admin-footer">Dashora admin · Local demo data · No real payment or delivery processing</footer>
      </main>

      {productForm && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProductForm(null) }}>
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
            <div className="admin-modal-heading"><div><span className="admin-eyebrow">{productForm.mode === 'edit' ? 'EDIT ITEM' : 'NEW ITEM'}</span><h2 id="product-dialog-title">{productForm.mode === 'edit' ? 'Update product' : 'Add to catalogue'}</h2></div><button onClick={() => setProductForm(null)} aria-label="Close dialog"><X size={19} /></button></div>
            <form className="admin-product-form" onSubmit={saveProduct}>
              <label>Product ID<input name="id" defaultValue={productForm.product.id} placeholder="e.g. green-grapes" pattern={'[a-zA-Z0-9\\-]+'} disabled={productForm.mode === 'edit'} required /></label>
              <label>Name<input name="name" defaultValue={productForm.product.name} required /></label>
              <label>Product detail<input name="detail" defaultValue={productForm.product.detail} placeholder="1 kg · Fresh" required /></label>
              <div className="admin-form-row"><label>Category<input name="category" defaultValue={productForm.product.category} placeholder="fruits" required /></label><label>Price (₹)<input name="price" type="number" min="0.01" step="0.01" defaultValue={productForm.product.price} required /></label></div>
              <div className="admin-form-row"><label>Original price (₹)<input name="originalPrice" type="number" min="0.01" step="0.01" defaultValue={productForm.product.originalPrice || ''} /></label><label>Badge<input name="badge" defaultValue={productForm.product.badge || ''} placeholder="e.g. 10% OFF" /></label></div>
              <label>Image reference<input name="image" defaultValue={productForm.product.image || ''} placeholder="Unsplash photo ID (optional)" /></label>
              {productForm.mode === 'create' && <label>Opening stock<input name="stock" type="number" min="0" step="1" defaultValue="0" required /></label>}
              <div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setProductForm(null)}>Cancel</button><button type="submit" className="admin-primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon }) {
  return <article className="admin-stat-card"><div className="admin-stat-icon">{icon}</div><span>{label}</span><strong>{value}</strong></article>
}

function OrderRows({ orders, onStatusChange, expanded = false }) {
  if (!orders.length) return <p className="admin-empty">No orders yet. Orders placed through the storefront will appear here.</p>
  return (
    <div className={expanded ? 'admin-orders-list expanded' : 'admin-orders-list'}>
      {orders.map((order) => <article className="admin-order-row" key={order.id}>
        <div className="admin-order-id"><strong>{order.id}</strong><small>{new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
        <div className="admin-order-customer"><strong>{order.customer.name}</strong><small>{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</small></div>
        <strong className="admin-order-total">{formatCurrency(order.total)}</strong>
        <label className="admin-order-status"><span className="sr-only">Status for {order.id}</span><select value={order.status} onChange={(event) => onStatusChange(order, event.target.value)}>{(ALLOWED_ORDER_STATUSES[order.status] || ORDER_STATUSES).map((status) => <option value={status} key={status}>{titleCase(status)}</option>)}</select></label>
      </article>)}
    </div>
  )
}
