import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Clock3, ShoppingBag, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCart from '../hooks/useCart.js'
import formatCurrency from '../utils/formatCurrency.js'
import CartItem from './CartItem.jsx'

export default function CartDrawer({ open, onClose }) {
  const { items, itemCount, subtotal, deliveryFee, total, setQuantity, removeItem } = useCart()

  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('drawer-open')
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('drawer-open')
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-backdrop" onClick={onClose} aria-label="Close cart" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your cart" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
            <div className="drawer-header"><div><span className="eyebrow">YOUR BASKET</span><h2>Your cart <span>({itemCount})</span></h2></div><button className="drawer-close" onClick={onClose} aria-label="Close cart"><X size={20} /></button></div>
            <div className="cart-delivery-note"><Clock3 size={16} /><span>Estimated delivery in <b>10 minutes</b></span><span className="live-dot" /></div>
            <div className="drawer-items">
              {items.length > 0 ? items.map((item) => <CartItem key={item.id} item={item} onQuantityChange={(quantity) => setQuantity(item.id, quantity)} onRemove={() => removeItem(item.id)} />) : (
                <div className="empty-cart"><div className="empty-cart-art"><ShoppingBag size={35} /></div><h3>Your basket is taking a breather</h3><p>It’s a little empty in here. Add a few fresh favourites to get started.</p><button className="button button-dark" onClick={onClose}>Explore the aisles <ArrowRight size={16} /></button></div>
              )}
            </div>
            {items.length > 0 && <div className="drawer-footer">
              <div className="free-delivery-progress">{subtotal >= 299 ? <span>Nice! You’ve unlocked free delivery.</span> : <span>Add {formatCurrency(299 - subtotal)} more for free delivery.</span>}<div><i style={{ width: `${Math.min(100, (subtotal / 299) * 100)}%` }} /></div></div>
              <div className="bill-row"><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></div>
              <div className="bill-row"><span>Delivery fee</span><b>{deliveryFee === 0 ? <em>FREE</em> : formatCurrency(deliveryFee)}</b></div>
              <div className="bill-row bill-total"><span>Total</span><b>{formatCurrency(total)}</b></div>
              <Link className="button button-lime checkout-button" to="/checkout" onClick={onClose}>Go to checkout <ArrowRight size={17} /></Link>
              <p className="demo-caption">Demo checkout · No payment will be collected</p>
            </div>}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
