import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { imageUrl } from '../data/categories.js'
import useCart from '../hooks/useCart.js'
import formatCurrency from '../utils/formatCurrency.js'

export default function ProductCard({ product, index = 0 }) {
  const { addItem, items, setQuantity } = useCart()
  const [imageFailed, setImageFailed] = useState(false)
  const cartItem = items.find((item) => item.id === product.id)

  return (
    <motion.article className="product-card" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ delay: (index % 5) * 0.035, duration: 0.3 }}>
      <div className="product-image-wrap">
        {product.badge && <span className="discount-badge">{product.badge}</span>}
        {!imageFailed
          ? <img src={imageUrl(product.image, 500)} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />
          : <span className="image-fallback" aria-label={product.name}>🥬</span>}
        <span className="product-delivery"><span /> 10 min</span>
      </div>
      <div className="product-info">
        <span className="product-detail">{product.detail}</span>
        <h3>{product.name}</h3>
        <div className="product-bottom">
          <span className="product-price">{formatCurrency(product.price)}{product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}</span>
          {cartItem ? (
            <span className="quantity-stepper" aria-label={`${cartItem.quantity} in cart`}>
              <button onClick={() => setQuantity(product.id, cartItem.quantity - 1)} aria-label={`Remove one ${product.name}`}>−</button>
              <b>{cartItem.quantity}</b>
              <button onClick={() => addItem(product.id)} aria-label={`Add one ${product.name}`}>+</button>
            </span>
          ) : (
            <button className="add-button" onClick={() => addItem(product.id)} aria-label={`Add ${product.name} to cart`}><Plus size={16} /> ADD</button>
          )}
        </div>
      </div>
    </motion.article>
  )
}
