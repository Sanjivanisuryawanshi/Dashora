import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column"><Logo light /><p>Freshness meets speed.<br />Your neighbourhood, delivered.</p><div className="social-links"><a href="https://www.instagram.com/" aria-label="Instagram"><Instagram size={17} /></a><a href="mailto:hello@dashora.example" aria-label="Email Dashora"><Mail size={17} /></a><a href="https://www.linkedin.com/" aria-label="LinkedIn"><ArrowUpRight size={17} /></a></div></div>
        <div className="footer-column"><h3>Explore</h3><a href="/#categories">Shop by category</a><a href="/#products">Popular near you</a><Link to="/checkout">Checkout</Link></div>
        <div className="footer-column"><h3>Say hello</h3><a href="mailto:hello@dashora.example"><Mail size={14} /> hello@dashora.example</a><a href="tel:+918000000000"><Phone size={14} /> +91 80 0000 0000</a><span><MapPin size={14} /> Bengaluru, India</span></div>
        <div className="footer-note"><span className="footer-note-mark">10<small>min</small></span><p>Good groceries.<br /><b>Good, quick living.</b></p></div>
      </div>
      <div className="footer-bottom"><span>© 2025 DASHORA. Made for the everyday.</span><span>Demo storefront · No orders are actually delivered.</span></div>
    </footer>
  )
}
