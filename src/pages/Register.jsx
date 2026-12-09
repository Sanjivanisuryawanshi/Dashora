import { useState } from 'react'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

export default function Register() {
  const { user, register, storageError } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    if (password !== formData.get('confirmPassword')) {
      setError('Those passwords don’t match yet.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: String(formData.get('name') || ''),
        email: String(formData.get('email') || ''),
        phone: String(formData.get('phone') || ''),
        password,
      })
      navigate('/profile', { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page section-wrap">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to Dashora</Link>
      <section className="auth-card">
        <div className="auth-showcase register-showcase">
          <span className="auth-kicker"><span /> YOUR NEIGHBOURHOOD, ON FAST-FORWARD</span>
          <div className="auth-showcase-art"><span className="auth-orbit" /><span className="auth-bag"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M22.8 3.5 8.6 23.2c-.7 1-.1 2.4 1.2 2.4h8.5l-1.1 12.9 16.2-21.1c.7-1 .1-2.4-1.2-2.4h-9.1L22.8 3.5Z" fill="currentColor" /></svg></span><span className="auth-orbit-dot" /></div>
          <h1>Make room for<br /><em>faster mornings.</em></h1>
          <p>A few details, one familiar neighbourhood, and everyday essentials closer than ever.</p>
          <div className="auth-showcase-foot"><span>FRESHNESS MEETS SPEED</span><span>10 <small>MIN</small></span></div>
        </div>
        <div className="auth-form-panel register-form-panel">
          <span className="eyebrow">A FRESH START</span>
          <h2>Create account.</h2>
          <p className="auth-form-intro">Your details make the next delivery easier.</p>
          {storageError && <p className="auth-error" role="alert">{storageError}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label">Full name<div className="auth-input-wrap"><UserRound size={16} /><input name="name" autoComplete="name" placeholder="e.g. Ananya Rao" minLength="2" maxLength="80" required /></div></label>
            <label className="field-label">Email address<div className="auth-input-wrap"><Mail size={16} /><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></div></label>
            <label className="field-label">Mobile number<div className="auth-input-wrap auth-phone-input"><span>+91</span><Phone size={15} /><input type="tel" name="phone" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" maxLength="10" required /></div></label>
            <label className="field-label">Password<div className="auth-input-wrap"><LockKeyhole size={16} /><input type="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength="8" maxLength="128" required /></div></label>
            <label className="field-label">Confirm password<div className="auth-input-wrap"><LockKeyhole size={16} /><input type="password" name="confirmPassword" autoComplete="new-password" placeholder="Type it once more" minLength="8" maxLength="128" required /></div></label>
            <button className="button button-dark auth-submit" type="submit" disabled={submitting || Boolean(storageError)}>{submitting ? 'Creating account…' : 'Create my account'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/signin">Sign in</Link></p>
          <p className="auth-demo-note">Demo-only account stored in this browser. Use a password you don’t use anywhere else.</p>
        </div>
      </section>
    </main>
  )
}
