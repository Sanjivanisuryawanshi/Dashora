import { useEffect, useState } from 'react'
import { ArrowRight, Check, Clock3, PackageCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useCart from '../hooks/useCart.js'
import formatCurrency from '../utils/formatCurrency.js'

export default function OrderConfirmation() {
  const location = useLocation()
  const navigate = useNavigate()
  const { clearCart } = useCart()
  const [order, setOrder] = useState(location.state?.order || null)

  useEffect(() => {
    if (order) {
      clearCart()
      return
    }

    try {
      const saved = JSON.parse(sessionStorage.getItem('dashora-last-order') || 'null')
      if (saved?.id && Array.isArray(saved.items)) setOrder(saved)
      else navigate('/', { replace: true })
    } catch {
      navigate('/', { replace: true })
    }
  }, [clearCart, navigate, order])

  if (!order) return null

  return (
    <main className="confirmation-page section-wrap">
      <div className="confirmation-card">
        <div className="confirmation-check"><Check size={32} /></div>
        <span className="eyebrow">THAT WAS QUICK</span>
        <h1>Order <em>placed.</em></h1>
        <p className="confirmation-lead">Thanks, {order.customer.name.split(' ')[0]}. Your demo order is all set.</p>
        <div className="order-id-line"><span>DEMO ORDER ID</span><b>{order.id}</b></div>
        <div className="confirmation-delivery"><span className="confirmation-delivery-icon"><Clock3 size={20} /></span><span><strong>Estimated delivery</strong><small>About {order.estimatedMinutes} minutes · {order.customer.address}</small></span><PackageCheck size={20} /></div>
        <div className="confirmation-order-list"><h2>In your basket</h2>{order.items.map((item) => <div className="summary-item" key={item.id}><span className="summary-quantity">{item.quantity}×</span><span>{item.name}</span><b>{formatCurrency(item.price * item.quantity)}</b></div>)}</div>
        <div className="confirmation-total"><span>Demo order total</span><b>{formatCurrency(order.total)}</b></div>
        <div className="confirmation-notice">This is a demo experience. No payment was collected and no delivery has been arranged.</div>
        <Link className="button button-dark confirmation-home" to="/">Back to Dashora <ArrowRight size={17} /></Link>
      </div>
    </main>
  )
}
