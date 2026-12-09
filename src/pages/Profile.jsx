import { useState } from 'react'
import { ArrowLeft, ArrowRight, LogOut, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

export default function Profile() {
  const { user, updateProfile, signOut, storageError } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  }))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  if (!user) {
    return (
      <main className="profile-page section-wrap">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
        <section className="profile-signed-out">
          <span className="eyebrow">YOUR DASHORA</span>
          <h1>Your profile is<br /><em>just a sign-in away.</em></h1>
          <p>Sign in to see and manage your delivery details.</p>
          <Link className="button button-dark" to="/signin">Sign in <ArrowRight size={17} /></Link>
        </section>
      </main>
    )
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSaved(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    try {
      updateProfile(form)
      setSaved(true)
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  function handleSignOut() {
    try {
      navigate('/', { replace: true })
      signOut()
    } catch (signOutError) {
      setError(signOutError.message)
    }
  }

  return (
    <main className="profile-page section-wrap">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="profile-title"><span className="eyebrow">YOUR DASHORA</span><h1>Your corner,<br /><em>your details.</em></h1><p>Keep your delivery details ready for your next quick shop.</p></div>
      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-avatar"><UserRound size={26} /></div>
          <span className="eyebrow">CUSTOMER PROFILE</span>
          <h2>{user.name}</h2>
          <div className="profile-summary-detail"><Mail size={15} /><span>{user.email}</span></div>
          <div className="profile-summary-detail"><Phone size={15} /><span>+91 {user.phone}</span></div>
          <div className="profile-summary-detail"><MapPin size={15} /><span>{user.address || 'Add a delivery address'}</span></div>
          <div className="profile-security-note">Demo profile saved only in this browser. It is not connected to a live delivery account.</div>
          <button type="button" className="profile-logout" onClick={handleSignOut}><LogOut size={15} /> Sign out</button>
        </aside>
        <section className="profile-edit-card">
          <span className="eyebrow">THE EVERYDAY ESSENTIALS</span>
          <h2>Profile details</h2>
          <p>Update the details we’ll use at checkout.</p>
          {storageError && <p className="auth-error" role="alert">{storageError}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {saved && <p className="auth-success" role="status">Your profile details are saved.</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label">Full name<div className="auth-input-wrap"><UserRound size={16} /><input name="name" value={form.name} onChange={handleChange} autoComplete="name" minLength="2" maxLength="80" required /></div></label>
            <label className="field-label">Email address<div className="auth-input-wrap auth-readonly"><Mail size={16} /><input value={user.email} readOnly aria-describedby="email-note" /></div><small className="field-hint" id="email-note">Email address is your sign-in ID and can’t be changed in this demo.</small></label>
            <label className="field-label">Mobile number<div className="auth-input-wrap auth-phone-input"><span>+91</span><Phone size={15} /><input type="tel" name="phone" value={form.phone} onChange={handleChange} inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength="10" required /></div></label>
            <label className="field-label">Delivery address<div className="auth-input-wrap auth-address-input"><MapPin size={16} /><textarea name="address" value={form.address} onChange={handleChange} maxLength="200" rows="3" placeholder="Flat / house number, street, landmark" /></div></label>
            <button className="button button-dark auth-submit" type="submit" disabled={Boolean(storageError)}>Save profile <ArrowRight size={17} /></button>
          </form>
        </section>
      </div>
    </main>
  )
}
