import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import CartDrawer from './components/CartDrawer.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Checkout from './pages/Checkout.jsx'
import Home from './pages/Home.jsx'
import OrderConfirmation from './pages/OrderConfirmation.jsx'
import Profile from './pages/Profile.jsx'
import Register from './pages/Register.jsx'
import SignIn from './pages/SignIn.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)

  return (
    <AuthProvider>
      <div className="app-shell">
        <Header onOpenCart={() => setCartOpen(true)} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Footer />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </div>
    </AuthProvider>
  )
}
