import { createContext, useCallback, useEffect, useMemo, useReducer } from 'react'
import { products } from '../data/products.js'

const CartContext = createContext(null)
const STORAGE_KEY = 'dashora-cart-v1'

function readStoredCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return Object.fromEntries(
      Object.entries(stored).filter(([id, quantity]) =>
        products.some((product) => product.id === id) &&
        Number.isInteger(quantity) &&
        quantity > 0,
      ),
    )
  } catch {
    return {}
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: (state[action.id] || 0) + 1 }
    case 'set-quantity':
      if (action.quantity <= 0) {
        const next = { ...state }
        delete next[action.id]
        return next
      }
      return { ...state, [action.id]: action.quantity }
    case 'remove': {
      const next = { ...state }
      delete next[action.id]
      return next
    }
    case 'clear':
      return {}
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [quantities, dispatch] = useReducer(cartReducer, undefined, readStoredCart)
  const clearCart = useCallback(() => dispatch({ type: 'clear' }), [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities))
  }, [quantities])

  const items = useMemo(
    () => Object.entries(quantities)
      .map(([id, quantity]) => {
        const product = products.find((entry) => entry.id === id)
        return product ? { ...product, quantity } : null
      })
      .filter(Boolean),
    [quantities],
  )
  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25

  const value = {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    addItem: (id) => dispatch({ type: 'add', id }),
    setQuantity: (id, quantity) => dispatch({ type: 'set-quantity', id, quantity }),
    removeItem: (id) => dispatch({ type: 'remove', id }),
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartContext
