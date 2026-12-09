import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, MapPin, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import Logo from './Logo.jsx'
import useCart from '../hooks/useCart.js'

export default function Header({ onOpenCart }) {
  const { itemCount } = useCart()
  const [locationOpen, setLocationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('Indiranagar, Bengaluru')

  useEffect(() => {
    const handleSearch = (event) => setQuery(event.detail || '')
    const clearSearch = () => setQuery('')
    window.addEventListener('dashora-search', handleSearch)
    window.addEventListener('dashora-header-search-clear', clearSearch)
    return () => {
      window.removeEventListener('dashora-search', handleSearch)
      window.removeEventListener('dashora-header-search-clear', clearSearch)
    }
  }, [])

  function submitSearch(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent('dashora-search', { detail: query.trim() }))
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }

  function selectLocation(location) {
    setLocation(location)
    setLocationOpen(false)
    window.dispatchEvent(new CustomEvent('dashora-location', { detail: location }))
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <div className="delivery-location-wrap">
          <button className="location-button" onClick={() => setLocationOpen(!locationOpen)} aria-expanded={locationOpen}>
            <span className="location-icon"><MapPin size={16} /></span>
            <span className="location-copy"><small>Delivering to</small><strong className="current-location">{location}</strong></span>
            <span className="chevron">⌄</span>
          </button>
          {locationOpen && (
            <div className="location-menu">
              <strong>Choose your area</strong>
              {['Indiranagar, Bengaluru', 'Koramangala, Bengaluru', 'HSR Layout, Bengaluru'].map((location) => (
                <button key={location} onClick={() => selectLocation(location)}><MapPin size={14} />{location}</button>
              ))}
            </div>
          )}
        </div>
        <form className="header-search" onSubmit={submitSearch}>
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search for groceries..." aria-label="Search products" />
          {query && <button className="clear-search" type="button" onClick={() => { setQuery(''); window.dispatchEvent(new CustomEvent('dashora-search', { detail: '' })) }} aria-label="Clear search"><X size={15} /></button>}
        </form>
        <div className="header-actions">
          <div className="delivery-pill"><Clock3 size={15} /><span><b>10 min</b><small>delivery</small></span></div>
          <button className="icon-button profile-button" aria-label="Demo profile" onClick={() => setProfileOpen(!profileOpen)}><UserRound size={20} /></button>
          {profileOpen && <div className="profile-popover"><strong>Your Dashora</strong><span>Quick checkout, no account needed.</span><Link to="/checkout" onClick={() => setProfileOpen(false)}>Continue to checkout</Link></div>}
          <button className="cart-button" onClick={onOpenCart} aria-label={`Open cart, ${itemCount} items`}>
            <ShoppingBag size={19} /><span className="cart-label">Cart</span>
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}
