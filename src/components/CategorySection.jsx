import { motion } from 'framer-motion'
import { useState } from 'react'
import { imageUrl } from '../data/categories.js'
import { categories } from '../data/categories.js'

const fallbackIcons = {
  fruits: '🍎',
  vegetables: '🥦',
  dairy: '🥛',
  snacks: '🍿',
  beverages: '🧃',
  bakery: '🥐',
  'personal-care': '🧴',
  household: '🧼',
}

function CategoryPhoto({ category }) {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <span className="category-image">
      {!imageFailed
        ? <img src={imageUrl(category.image, 300)} alt="" onError={() => setImageFailed(true)} />
        : <span aria-hidden="true">{fallbackIcons[category.id]}</span>}
    </span>
  )
}

export default function CategorySection({ selectedCategory, onSelect }) {
  return (
    <section className="category-section section-wrap">
      <div className="section-heading category-heading">
        <div><span className="eyebrow">YOUR AISLES, AT A GLANCE</span><h2>What are you <em>craving?</em></h2></div>
        <p>Good things, grouped just right.</p>
      </div>
      <div className="category-grid">
        {categories.map((category, index) => (
          <motion.button
            className={`category-card tone-${category.tone}${selectedCategory === category.id ? ' is-selected' : ''}`}
            key={category.id}
            onClick={() => onSelect(selectedCategory === category.id ? '' : category.id)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.035, duration: 0.35 }}
            aria-pressed={selectedCategory === category.id}
          >
            <CategoryPhoto category={category} />
            <span className="category-name">{category.name}</span>
            <span className="category-arrow">↗</span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}
