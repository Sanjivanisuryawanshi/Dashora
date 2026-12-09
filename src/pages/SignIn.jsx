import { useState } from 'react'
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

export default function SignIn() {
  const { user, signIn, storageError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const formData = new FormData(event.currentTarget)
    try {
      await signIn({
        email: String(formData.get('email') || ''),
        password: String(formData.get('password') || ''),
      })
      navigate(location.state?.from?.pathname || '/profile', { replace: true })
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
        <div className="auth-showcase signin-showcase">
          <span className="auth-kicker"><span /> GOOD TO HAVE YOU BACK</span>
          <div className="auth-showcase-art"><span className="auth-orbit" /><span className="auth-bag"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M22.8 3.5 8.6 23.2c-.7 1-.1 2.4 1.2 2.4h8.5l-1.1 12.9 16.2-21.1c.7-1 .1-2.4-1.2-2.4h-9.1L22.8 3.5Z" fill="currentColor" /></svg></span><span className="auth-orbit-dot" /></div>
          <h1>Your good stuff,<br /><em>just a sign-in away.</em></h1>
          <p>Pick up where you left off. Your Dashora account keeps your delivery details ready for next time.</p>
          <div className="auth-showcase-foot"><span>FRESHNESS MEETS SPEED</span><span>10 <small>MIN</small></span></div>
        </div>
        <div className="auth-form-panel">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in.</h2>
          <p className="auth-form-intro">Your next quick shop starts here.</p>
          {storageError && <p className="auth-error" role="alert">{storageError}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label">Email address<div className="auth-input-wrap"><Mail size={16} /><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></div></label>
            <label className="field-label">Password<div className="auth-input-wrap"><LockKeyhole size={16} /><input type="password" name="password" autoComplete="current-password" placeholder="Your password" minLength="8" maxLength="128" required /></div></label>
            <button className="button button-dark auth-submit" type="submit" disabled={submitting || Boolean(storageError)}>{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p>
          <p className="auth-demo-note">Demo account data stays in this browser. Don’t reuse a real password.</p>
        </div>
      </section>
    </main>
  )
}
