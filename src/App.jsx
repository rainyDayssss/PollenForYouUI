// App.jsx
// --------
// Top-level router.
// Routes:
//   /        → Customer kiosk
//   /admin   → Admin dashboard (password-gated)

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import KioskApp from './customer/KioskApp'
import AdminApp from './admin/AdminApp'
import './styles.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer kiosk — the default route */}
        <Route path="/" element={<KioskApp />} />

        {/* Admin route */}
        <Route path="/admin" element={<AdminApp />} />

        {/* Catch-all: redirect unknown paths to kiosk */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}