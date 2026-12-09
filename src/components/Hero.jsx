import { motion } from 'framer-motion'
import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Clock3, Leaf, Sparkles } from 'lucide-react'
import { imageUrl } from '../data/categories.js'

const spring = { type: 'spring', stiffness: 75, damping: 16 }

export default function Hero() {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <section className="hero-section">
      <div className="hero-copy">
        <motion.div className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <span className="eyebrow-dot" /> YOUR NEIGHBOURHOOD, ON FAST-FORWARD
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.08 }}>
          Everything you need.<br />
          <span>Before you even wait.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.16 }}>
          Your everyday favourites, handpicked fresh and at your door in about 10 minutes.
        </motion.p>
        <motion.div className="hero-buttons" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.23 }}>
          <a className="button button-lime" href="#products">Shop now <ArrowUpRight size={17} /></a>
          <span className="hero-promise"><span className="promise-icon"><Leaf size={16} /></span> Fresh picks, always</span>
        </motion.div>
        <div className="hero-social-proof"><div className="avatar-stack"><span>R</span><span>A</span><span>M</span><b>+</b></div><span><strong>4.9/5</strong> from happy neighbours</span></div>
      </div>
      <div className="hero-art" aria-label="Fresh groceries ready for delivery">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-sunburst"><Sparkles size={20} /></div>
        <motion.div className="hero-image-plate" initial={{ opacity: 0, scale: 0.92, rotate: 3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ ...spring, delay: 0.12 }}>
          {!imageFailed
            ? <img src={imageUrl('photo-1542838132-92c53300491e', 900)} alt="A basket of fresh market produce" onError={() => setImageFailed(true)} />
            : <span className="hero-emoji-fallback" aria-label="Fresh groceries">🥑 🍅 🍊 🥬</span>}
        </motion.div>
        <motion.div className="floating-image floating-avocado" animate={{ y: [0, -9, 0], rotate: [-7, -3, -7] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
          <img src={imageUrl('photo-1523049673857-eb18f1d7b578', 260)} alt="Fresh avocado" />
        </motion.div>
        <motion.div className="floating-image floating-orange" animate={{ y: [0, 8, 0], rotate: [8, 13, 8] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
          <img src={imageUrl('photo-1547514701-42782101795e', 240)} alt="Fresh orange" />
        </motion.div>
        <div className="hero-delivery-card"><span className="delivery-card-icon"><Clock3 size={18} /></span><span><strong>At your door</strong><small>in about 10 minutes</small></span><ArrowDownRight className="delivery-arrow" size={18} /></div>
        <div className="hero-fresh-badge"><span>100%</span><small>fresh<br />promise</small></div>
      </div>
      <div className="hero-bottom-note"><span>01</span> THE GOOD STUFF, RIGHT AROUND THE CORNER</div>
    </section>
  )
}
