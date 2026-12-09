import { Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { imageUrl } from '../data/categories.js'
import formatCurrency from '../utils/formatCurrency.js'

export default function CartItem({ item, onQuantityChange, onRemove }) {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <div className="cart-item">
      <div className="cart-item-image">
        {!imageFailed ? <img src={imageUrl(item.image, 180)} alt="" onError={() => setImageFailed(true)} /> : <span>🥬</span>}
      </div>
      <div className="cart-item-copy">
        <strong>{item.name}</strong><small>{item.detail}</small>
        <b>{formatCurrency(item.price * item.quantity)}</b>
      </div>
      <div className="cart-item-controls">
        <div className="quantity-stepper compact">
          <button onClick={() => onQuantityChange(item.quantity - 1)} aria-label={`Remove one ${item.name}`}><Minus size={13} /></button>
          <b>{item.quantity}</b>
          <button onClick={() => onQuantityChange(item.quantity + 1)} aria-label={`Add one ${item.name}`}><Plus size={13} /></button>
        </div>
        <button className="remove-item" onClick={onRemove} aria-label={`Remove ${item.name}`}><Trash2 size={14} /></button>
      </div>
    </div>
  )
}
