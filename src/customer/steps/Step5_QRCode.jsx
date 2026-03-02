// customer/steps/Step5_QRCode.jsx
// ---------------------------------
// Renders the order QR code with:
//   1. PNG download button (converts SVG → canvas → PNG file)
//   2. Copy JSON button (clipboard)
//   3. Clear screenshot instructions for mobile users
//   4. Collapsible raw JSON viewer
//
// No backend submission — everything is client-side.

import { useState, useRef } from 'react'
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react'
import { buildOrderJson } from '../../utils/orderToJson'
import { formatPrice } from '../../utils/formatPrice'

export default function Step5_QRCode({ order, onReset }) {
  const [copied, setCopied]     = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const canvasRef               = useRef(null)

  // Build the JSON once so it's stable for this render
  const orderJson  = buildOrderJson(order)
  const jsonString = JSON.stringify(orderJson)

  // ── Download QR as PNG ──────────────────────────────────────────────────
  // The hidden <QRCodeCanvas> renders to a real <canvas> element.
  // We grab its data URL and trigger a file download.
  function handleDownload() {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) {
      alert('Could not find QR canvas. Please screenshot instead.')
      return
    }
    const url  = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `bloom-brew-order-${orderJson.orderRef}.png`
    link.href = url
    link.click()
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 3000)
  }

  // ── Copy JSON to clipboard ───────────────────────────────────────────────
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {
      alert('Could not copy automatically. Please download and send the QR image instead.')
    }
  }

  return (
    <div className="step-container step-container--centered">
      <h2 className="step-title">Your Order QR Code</h2>
      <p className="step-subtitle">
        Download or screenshot this QR and send it on{' '}
        <strong>Messenger</strong> with your payment.
      </p>

      {/* ── Order reference badge ────────────────────────────────────── */}
      <div className="order-ref">
        <span className="order-ref__label">Order Ref</span>
        <span className="order-ref__code">{orderJson.orderRef}</span>
      </div>

      {/* ── Visible SVG QR (for on-screen display) ──────────────────── */}
      <div className="qr-wrapper" aria-label="Order QR code">
        <QRCodeSVG
          value={jsonString}
          size={260}
          bgColor="#ffffff"
          fgColor="#2d1a0e"
          level="M"
          includeMargin={true}
        />
      </div>

      {/* ── Hidden Canvas QR (used only for PNG download) ───────────── */}
      {/* Rendered off-screen so it doesn't affect layout */}
      <div ref={canvasRef} style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <QRCodeCanvas
          value={jsonString}
          size={600}           /* high-res for download */
          bgColor="#ffffff"
          fgColor="#2d1a0e"
          level="M"
          includeMargin={true}
        />
      </div>

      {/* ── Payment summary ──────────────────────────────────────────── */}
      <div className="qr-payment-summary">
        <div className="qr-payment-summary__row">
          <span>Total</span>
          <strong>{formatPrice(order.totalPrice)}</strong>
        </div>
        <div className="qr-payment-summary__row qr-payment-summary__row--highlight">
          <span>50% Downpayment Due</span>
          <strong>{formatPrice(order.totalPrice * 0.5)}</strong>
        </div>
      </div>

      {/* ── Instructions ─────────────────────────────────────────────── */}
      <div className="qr-instructions">
        <p>📥 <strong>Download</strong> the QR image using the button below</p>
        <p>💬 <strong>Send it on Messenger</strong> with your payment screenshot</p>
        <p>✅ We'll confirm your order once payment is verified</p>
      </div>

      {/* ── Action Buttons ───────────────────────────────────────────── */}
      <div className="qr-actions">
        {/* Primary: download PNG */}
        <button className="btn btn--primary btn--large" onClick={handleDownload}>
          {downloaded ? '✅ Downloaded!' : '📥 Download QR as PNG'}
        </button>

        {/* Secondary: copy JSON (for power users / fallback) */}
        <button className="btn btn--secondary" onClick={handleCopy}>
          {copied ? '✅ Copied!' : '📋 Copy Order Data'}
        </button>

        {/* Reset */}
        <button className="btn btn--ghost" onClick={onReset}>
          🔄 Start New Order
        </button>
      </div>

      {/* ── Mobile screenshot tip ────────────────────────────────────── */}
      <p className="qr-screenshot-tip">
        📱 On mobile? Press and hold the QR image above to save it.
      </p>

      {/* ── Raw JSON viewer (collapsed by default) ───────────────────── */}
      <details className="json-details">
        <summary>View raw order data</summary>
        <pre className="json-preview">{JSON.stringify(orderJson, null, 2)}</pre>
      </details>
    </div>
  )
}