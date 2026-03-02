// admin/AdminApp.jsx
// -------------------
// Admin shell with password gate and 3-tab navigation:
//   📊 Dashboard | 🌸 Products | 📷 QR Scanner (new)

import { useState } from 'react'
import AdminDashboard from './AdminDashboard'
import ProductManager from './ProductManager'
import QRScanner from './QRScanner'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD

export default function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [authError, setAuthError]         = useState(false)
  const [activeTab, setActiveTab]         = useState('dashboard')

  function handleLogin(e) {
    e.preventDefault()
    if (passwordInput === ADMIN_PASSWORD) {
      setAuthenticated(true)
      setAuthError(false)
    } else {
      setAuthError(true)
      setPasswordInput('')
    }
  }

  if (!authenticated) {
    return (
      <div className="admin-login">
        <div className="admin-login__card">
          <h1 className="admin-login__title">🌸 Admin Access</h1>
          <p className="admin-login__sub">Bloom &amp; Brew — Shop Dashboard</p>
          <form onSubmit={handleLogin} className="admin-login__form">
            <label className="form-label">
              Password
              <input
                className="form-input"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoFocus
                required
              />
            </label>
            {authError && (
              <p className="form-error">❌ Incorrect password. Try again.</p>
            )}
            <button type="submit" className="btn btn--primary btn--full">
              Enter Admin
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <h1 className="admin-header__title">🌸 Bloom &amp; Brew — Admin</h1>
        <button
          className="btn btn--secondary btn--small"
          onClick={() => setAuthenticated(false)}
        >
          Log Out
        </button>
      </header>

      <nav className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'dashboard' ? 'admin-tab--active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          className={`admin-tab ${activeTab === 'products' ? 'admin-tab--active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          🌸 Products
        </button>
        <button
          className={`admin-tab ${activeTab === 'scanner' ? 'admin-tab--active' : ''}`}
          onClick={() => setActiveTab('scanner')}
        >
          📷 QR Scanner
        </button>
      </nav>

      <main className="admin-main">
        {activeTab === 'dashboard' && <AdminDashboard />}
        {activeTab === 'products'  && <ProductManager />}
        {activeTab === 'scanner'   && <QRScanner />}
      </main>
    </div>
  )
}