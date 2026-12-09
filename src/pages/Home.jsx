import { useEffect, useMemo, useState } from 'react'
import { SearchX, SlidersHorizontal, X } from 'lucide-react'
import CategorySection from '../components/CategorySection.jsx'
import Hero from '../components/Hero.jsx'
import ProductCard from '../components/ProductCard.jsx'
import PromoBanner from '../components/PromoBanner.jsx'
import { categories } from '../data/categories.js'
import { products } from '../data/products.js'

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('popular')
  const [location, setLocation] = useState('Indiranagar, Bengaluru')

  useEffect(() => {
    const handleSearch = (event) => {
      setSearch(event.detail || '')
      setSelectedCategory('')
    }
    const handleLocation = (event) => setLocation(event.detail)
    window.addEventListener('dashora-search', handleSearch)
    window.addEventListener('dashora-location', handleLocation)
    return () => {
      window.removeEventListener('dashora-search', handleSearch)
      window.removeEventListener('dashora-location', handleLocation)
    }
  }, [])

  const visibleProducts = useMemo(() => {
    const normalized = search.toLowerCase().trim()
    const filtered = products.filter((product) => {
      const categoryName = categories.find((category) => category.id === product.category)?.name || ''
      return (!selectedCategory || product.category === selectedCategory) &&
        (!normalized || `${product.name} ${product.detail} ${categoryName}`.toLowerCase().includes(normalized))
    })
    if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
    return filtered
  }, [search, selectedCategory, sortBy])

  const selectedName = categories.find((category) => category.id === selectedCategory)?.name

  return (
    <main>
      <Hero />
      <div className="location-context"><span className="location-context-dot" /> Fresh finds for <b>{location}</b></div>
      <PromoBanner />
      <div id="categories"><CategorySection selectedCategory={selectedCategory} onSelect={(category) => { setSelectedCategory(category); setSearch(''); window.dispatchEvent(new CustomEvent('dashora-header-search-clear')); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} /></div>
      <section className="product-section section-wrap" id="products">
        <div className="section-heading product-heading">
          <div><span className="eyebrow">GOOD THINGS, CLOSE BY</span><h2>{search ? 'Search results' : selectedName || 'Popular near you'}<em>.</em></h2></div>
          <div className="product-controls">
            {search && <button className="search-chip" onClick={() => { setSearch(''); window.dispatchEvent(new CustomEvent('dashora-search', { detail: '' })) }}><SearchX size={14} /> “{search}” <X size={14} /></button>}
            <label className="sort-control"><SlidersHorizontal size={15} /><span className="sr-only">Sort products</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="popular">Popular</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          </div>
        </div>
        {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : (
          <div className="empty-results"><SearchX size={30} /><h3>No matching goodies just yet</h3><p>Try a different product or category name.</p><button className="button button-dark" onClick={() => { setSearch(''); setSelectedCategory(''); window.dispatchEvent(new CustomEvent('dashora-search', { detail: '' })) }}>Show everything</button></div>
        )}
      </section>
      <section className="closing-note section-wrap"><span className="closing-scribble">“</span><p>Good food makes a good day.<br /><em>We’ll get it there.</em></p><span className="closing-location">FRESHNESS, JUST AROUND THE CORNER</span></section>
    </main>
  )
}
