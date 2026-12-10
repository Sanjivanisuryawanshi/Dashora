import { useState } from 'react'
import { ArrowLeft, ArrowRight, Clock3, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import useCart from '../hooks/useCart.js'
import useAuth from '../hooks/useAuth.js'
import formatCurrency from '../utils/formatCurrency.js'
import { createOrder } from '../utils/orders.js'

export default function Checkout() {
  const { items, subtotal, deliveryFee, total } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (items.length === 0) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    setError('')
    const formData = new FormData(event.currentTarget)
    const customer = {
      name: String(formData.get('name')).trim(),
      phone: String(formData.get('phone')).trim(),
      address: String(formData.get('address')).trim(),
    }
    if (customer.name.length < 2 || customer.address.length < 8 || !/^[6-9]\d{9}$/.test(customer.phone)) {
      setError('Please enter a name, a valid 10-digit Indian mobile number, and a complete delivery address.')
      return
    }

    const orderDetails = {
      customer,
      items: items.map(({ id, name, detail, price, quantity }) => ({ id, name, detail, price, quantity })),
    }
    setSubmitting(true)
    let order
    try {
      order = await createOrder(orderDetails)
    } catch (requestError) {
      setError(requestError.message)
      setSubmitting(false)
      return
    }
    sessionStorage.setItem('dashora-last-order', JSON.stringify(order))
    navigate('/order-confirmation', { state: { order } })
  }

  return (
    <main className="checkout-page section-wrap">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="checkout-title"><span className="eyebrow">ALMOST AT YOUR DOOR</span><h1>Make it <em>yours.</em></h1><p>Just the essentials, and we’ll take it from here.</p></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="form-section-heading"><span className="step-number">01</span><div><h2>Delivery details</h2><p>Where should we bring your good stuff?</p></div></div>
          <label className="field-label">Your name<input name="name" autoComplete="name" defaultValue={user?.name || ''} placeholder="e.g. Ananya Rao" minLength="2" required /></label>
          <label className="field-label">Mobile number<div className="phone-input"><span>+91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" defaultValue={user?.phone || ''} placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" maxLength="10" required /></div></label>
          <label className="field-label">Delivery address<textarea name="address" autoComplete="street-address" defaultValue={user?.address || ''} rows="3" placeholder="Flat / house number, street, landmark" minLength="8" required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="demo-disclaimer"><ShieldCheck size={18} /><span><b>Safe demo checkout</b><small>No payment is collected and no delivery is initiated.</small></span></div>
          <button className="button button-dark place-order-button" type="submit" disabled={submitting}>{submitting ? 'Placing order…' : 'Place demo order'} <ArrowRight size={17} /></button>
        </form>
        <aside className="order-summary">
          <div className="summary-heading"><h2>Your basket</h2><span>{items.reduce((count, item) => count + item.quantity, 0)} items</span></div>
          <div className="summary-items">{items.map((item) => <div className="summary-item" key={item.id}><span className="summary-quantity">{item.quantity}×</span><span>{item.name}</span><b>{formatCurrency(item.price * item.quantity)}</b></div>)}</div>
          <div className="checkout-delivery"><Clock3 size={16} /><span>Estimated delivery</span><b>About 10 min</b></div>
          <div className="bill-row"><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></div>
          <div className="bill-row"><span>Delivery fee</span><b>{deliveryFee ? formatCurrency(deliveryFee) : <em>FREE</em>}</b></div>
          <div className="bill-row bill-total"><span>Total to pay</span><b>{formatCurrency(total)}</b></div>
          <p className="demo-caption">This demonstration does not process a real payment.</p>
        </aside>
      </div>
    </main>
  )
}
