import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link className={`brand${light ? ' brand-light' : ''}`} to="/" aria-label="Dashora home">
      <svg className="brand-mark" viewBox="0 0 42 42" role="img" aria-label="Dashora">
        <path d="M22.8 3.5 8.6 23.2c-.7 1-.1 2.4 1.2 2.4h8.5l-1.1 12.9 16.2-21.1c.7-1 .1-2.4-1.2-2.4h-9.1L22.8 3.5Z" fill="currentColor" />
      </svg>
      <span>DASHORA</span>
    </Link>
  )
}
