// admin/QRScanner.jsx
// --------------------
// Full-featured admin QR scanner with:
//   - Drag & drop QR decode
//   - Inline editing (add/remove products, all fields)
//   - Auto-recalculated totals
//   - Edit history log
//   - Ctrl/Cmd+S keyboard shortcut to save
//   - Two-stage order confirmation dialog
//   - Downloadable receipt after confirmation (no new QR needed)

import { useState, useRef, useCallback, useEffect } from 'react'

// ── Helpers ───────────────────────────────────────────────────────────────────

function parsePrice(str) {
  // "₱350.00" → 350
  if (typeof str === 'number') return str
  return parseFloat(String(str).replace(/[^0-9.]/g, '')) || 0
}

function formatPeso(amount) {
  return `₱${Number(amount).toFixed(2)}`
}

function recalcTotals(draft) {
  // Recompute each product's subtotal, then total and downpayment
  const products = (draft.products || []).map((p) => ({
    ...p,
    subtotal: formatPeso(parsePrice(p.unitPrice) * Number(p.quantity)),
  }))
  const total = products.reduce(
    (sum, p) => sum + parsePrice(p.unitPrice) * Number(p.quantity), 0
  )
  return {
    ...draft,
    products,
    pricing: {
      ...draft.pricing,
      totalPrice: formatPeso(total),
      downpayment50pct: formatPeso(total * 0.5),
    },
  }
}

function loadImageData(file, canvas) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      canvas.width  = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      resolve(ctx.getImageData(0, 0, img.width, img.height))
      URL.revokeObjectURL(url)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not load image.')) }
    img.src = url
  })
}

function timestamp() { return new Date().toLocaleString() }

// ── Main Component ────────────────────────────────────────────────────────────
export default function QRScanner() {
  const [dragging, setDragging]     = useState(false)
  const [scanning, setScanning]     = useState(false)
  const [error, setError]           = useState(null)
  const [order, setOrder]           = useState(null)
  const [editing, setEditing]       = useState(false)
  const [editDraft, setEditDraft]   = useState(null)
  const [history, setHistory]       = useState([])       // edit history log
  const [confirmStage, setConfirmStage] = useState(0)    // 0=none 1=dialog 2=confirmed
  const [confirmed, setConfirmed]   = useState(false)    // order confirmed flag

  const fileInputRef = useRef(null)
  const canvasRef    = useRef(null)

  // ── Keyboard shortcut Ctrl/Cmd+S ────────────────────────────────────────
  useEffect(() => {
    function onKeyDown(e) {
      if (editing && (e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSaveEdits()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editing, editDraft])

  // ── Decode QR ────────────────────────────────────────────────────────────
  async function decodeQRFromFile(file) {
    setError(null); setOrder(null); setEditing(false)
    setHistory([]); setConfirmed(false); setConfirmStage(0)
    setScanning(true)
    try {
      if (!file.type.startsWith('image/'))
        throw new Error('Please upload an image file (PNG, JPG, etc.)')
      const imageData = await loadImageData(file, canvasRef.current)
      const jsQR = (await import('jsqr')).default
      const result = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' })
      if (!result) throw new Error('No QR code found. Make sure the QR is clearly visible.')
      let parsed
      try { parsed = JSON.parse(result.data) }
      catch { throw new Error('QR found but does not contain valid Bloom & Brew order JSON.') }
      setOrder(parsed)
    } catch (err) { setError(err.message) }
    finally { setScanning(false) }
  }

  // ── Drag events ──────────────────────────────────────────────────────────
  const handleDragOver  = useCallback((e) => { e.preventDefault(); setDragging(true)  }, [])
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setDragging(false) }, [])
  const handleDrop      = useCallback((e) => {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files[0]; if (file) decodeQRFromFile(file)
  }, [])
  function handleFileChange(e) {
    const file = e.target.files[0]; if (file) decodeQRFromFile(file); e.target.value = ''
  }

  // ── Edit helpers ─────────────────────────────────────────────────────────
  function startEditing() {
    setEditDraft(JSON.parse(JSON.stringify(order)))
    setEditing(true)
  }

  function cancelEditing() { setEditDraft(null); setEditing(false) }

  function handleSaveEdits() {
    if (!editDraft) return
    const recalculated = recalcTotals(editDraft)
    const entry = {
      at: timestamp(),
      summary: `Edited — ${recalculated.products?.length} product(s), total ${recalculated.pricing?.totalPrice}`,
    }
    const updated = { ...recalculated, editedAt: new Date().toISOString() }
    setOrder(updated)
    setHistory((prev) => [entry, ...prev])
    setEditDraft(null)
    setEditing(false)
  }

  function setDraftField(path, value) {
    setEditDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      let ref = next
      for (let i = 0; i < path.length - 1; i++) ref = ref[path[i]]
      ref[path[path.length - 1]] = value
      return next
    })
  }

  function setDraftProduct(index, field, value) {
    setEditDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.products[index][field] = value
      return next
    })
  }

  function addProduct() {
    setEditDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.products = [...(next.products || []), { name: '', unitPrice: '₱0.00', quantity: 1, subtotal: '₱0.00' }]
      return next
    })
  }

  function removeProduct(index) {
    setEditDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.products = next.products.filter((_, i) => i !== index)
      return next
    })
  }

  // ── Confirm order ─────────────────────────────────────────────────────────
  function requestConfirm()  { setConfirmStage(1) }
  function cancelConfirm()   { setConfirmStage(0) }
  function finalizeConfirm() {
    setConfirmStage(2)
    setConfirmed(true)
    const entry = { at: timestamp(), summary: '✅ Order confirmed by admin' }
    setHistory((prev) => [entry, ...prev])
  }

  // ── Reset ─────────────────────────────────────────────────────────────────
  function handleReset() {
    setOrder(null); setError(null); setEditing(false)
    setEditDraft(null); setHistory([]); setConfirmed(false); setConfirmStage(0)
  }

  return (
    <div className="admin-section">
      <div className="admin-section__header">
        <h2>QR Code Scanner</h2>
        {order && <button className="btn btn--secondary btn--small" onClick={handleReset}>← Scan Another</button>}
      </div>
      <p className="scanner-intro">Drag and drop a customer QR code image, or click to upload. Edit any field and confirm the order to generate a receipt.</p>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {!order && (
        <>
          <div
            className={`drop-zone ${dragging ? 'drop-zone--dragging' : ''} ${scanning ? 'drop-zone--scanning' : ''}`}
            onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            onClick={() => !scanning && fileInputRef.current?.click()}
            role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            {scanning ? (
              <><div className="loader" /><p>Scanning QR code…</p></>
            ) : (
              <>
                <div className="drop-zone__icon">📷</div>
                <p className="drop-zone__primary">{dragging ? 'Drop it here!' : 'Drag & drop a QR image'}</p>
                <p className="drop-zone__secondary">or click to browse files</p>
                <p className="drop-zone__hint">Supports PNG, JPG, WEBP</p>
              </>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
        </>
      )}

      {error && (
        <div className="scanner-error">
          <p>⚠️ {error}</p>
          <button className="btn btn--secondary btn--small" onClick={handleReset}>Try Again</button>
        </div>
      )}

      {order && !editing && (
        <>
          <OrderView
            order={order}
            confirmed={confirmed}
            onEdit={startEditing}
            onConfirm={requestConfirm}
          />
          <EditHistoryLog history={history} />
        </>
      )}

      {order && editing && editDraft && (
        <OrderEditForm
          draft={editDraft}
          onFieldChange={setDraftField}
          onProductChange={setDraftProduct}
          onAddProduct={addProduct}
          onRemoveProduct={removeProduct}
          onSave={handleSaveEdits}
          onCancel={cancelEditing}
        />
      )}

      {/* Stage 1 — "Confirm this order?" dialog */}
      {confirmStage === 1 && (
        <AdminConfirmDialog
          order={order}
          onConfirm={finalizeConfirm}
          onCancel={cancelConfirm}
        />
      )}

      {/* Stage 2 — "Order confirmed!" with receipt download */}
      {confirmStage === 2 && (
        <AdminConfirmedModal
          order={order}
          onClose={() => setConfirmStage(0)}
        />
      )}
    </div>
  )
}

// ── Read-only order view ───────────────────────────────────────────────────────
function OrderView({ order, confirmed, onEdit, onConfirm }) {
  return (
    <div className="order-display">
      <div className="order-display__header">
        <div>
          <h3 className="order-display__ref">{order.orderRef}</h3>
          <p className="order-display__timestamp">
            {order.timestamp ? new Date(order.timestamp).toLocaleString() : '—'}
            {order.editedAt && <span className="order-display__edited"> · Edited {new Date(order.editedAt).toLocaleString()}</span>}
          </p>
        </div>
        <div className="order-display__actions">
          {confirmed
            ? <span className="badge badge--confirmed">✅ Confirmed</span>
            : <span className="badge badge--pending">⏳ Pending</span>
          }
          {!confirmed && (
            <>
              <button className="btn btn--small btn--outline-light" onClick={onEdit}>✏️ Edit</button>
              <button className="btn btn--small btn--success" onClick={onConfirm}>✅ Confirm Order</button>
            </>
          )}
        </div>
      </div>

      <OrderSection title="📦 Order Type"><p className="order-display__value">{order.itemType}</p></OrderSection>

      <OrderSection title="🌸 Products">
        <table className="scanner-table">
          <thead><tr><th>Product</th><th>Qty</th><th>Unit</th><th>Subtotal</th></tr></thead>
          <tbody>
            {(order.products || []).map((p, i) => (
              <tr key={i}>
                <td>{p.name}</td>
                <td>{p.quantity}</td>
                <td>{p.unitPrice}</td>
                <td>{p.subtotal}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="scanner-table__total"><td colSpan={3}>Total</td><td>{order.pricing?.totalPrice}</td></tr>
            <tr className="scanner-table__down"><td colSpan={3}>50% Downpayment</td><td>{order.pricing?.downpayment50pct}</td></tr>
          </tfoot>
        </table>
      </OrderSection>

      <OrderSection title="👤 Customer">
        <ScannerRow label="Name"     value={order.customer?.name} />
        <ScannerRow label="Receiver" value={order.customer?.receiverName} />
        <ScannerRow label="Contact"  value={order.customer?.receiverContact} />
      </OrderSection>

      <OrderSection title="📍 Delivery">
        <ScannerRow label="Address"  value={order.customer?.deliveryAddress} />
        <ScannerRow label="Date"     value={order.customer?.deliveryDate} />
        <ScannerRow label="Time"     value={order.customer?.bookingTime} />
      </OrderSection>

      {hasAnyExtra(order.extras) && (
        <OrderSection title="✨ Add-ons">
          {order.extras?.flowerChoice         && <ScannerRow label="Flower"   value={order.extras.flowerChoice} />}
          {order.extras?.coffeeType           && <ScannerRow label="Coffee"   value={order.extras.coffeeType} />}
          {order.extras?.hotOrIced            && <ScannerRow label="Hot/Iced" value={order.extras.hotOrIced} />}
          {order.extras?.cardMessage          && <ScannerRow label="Message"  value={`"${order.extras.cardMessage}"`} />}
          {order.extras?.bottlesForTravellers && <ScannerRow label="Bottles"  value={order.extras.bottlesForTravellers} />}
          {order.extras?.additionalNotes      && <ScannerRow label="Notes"    value={order.extras.additionalNotes} />}
        </OrderSection>
      )}

      <OrderSection title="💳 Payment">
        <ScannerRow label="Options" value={order.pricing?.paymentOptions?.join(', ')} />
      </OrderSection>
    </div>
  )
}

// ── Edit form ─────────────────────────────────────────────────────────────────
function OrderEditForm({ draft, onFieldChange, onProductChange, onAddProduct, onRemoveProduct, onSave, onCancel }) {
  return (
    <div className="edit-form">
      <div className="edit-form__header">
        <h3 className="edit-form__title">✏️ Editing — {draft.orderRef}</h3>
        <p className="edit-form__subtitle">Tip: press Ctrl+S (or Cmd+S) to save quickly.</p>
      </div>

      <EditSection title="📦 Order Type">
        <EditField label="Item Type">
          <select className="form-input edit-select" value={draft.itemType}
            onChange={(e) => onFieldChange(['itemType'], e.target.value)}>
            {['Flower','Flower + Coffee','Bouquet','Cake Box'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </EditField>
      </EditSection>

      <EditSection title="🌸 Products">
        {(draft.products || []).map((p, i) => (
          <div key={i} className="edit-product-row">
            <EditField label={`Product ${i + 1}`}>
              <input className="form-input" type="text" placeholder="Product name" value={p.name}
                onChange={(e) => onProductChange(i, 'name', e.target.value)} />
            </EditField>
            <EditField label="Unit Price">
              <input className="form-input" type="text" placeholder="₱0.00"
                value={p.unitPrice}
                onChange={(e) => onProductChange(i, 'unitPrice', e.target.value)} />
            </EditField>
            <EditField label="Qty">
              <input className="form-input" type="number" min="1" value={p.quantity}
                onChange={(e) => onProductChange(i, 'quantity', e.target.value)} />
            </EditField>
            <button className="btn btn--small btn--danger edit-product-remove"
              onClick={() => onRemoveProduct(i)} aria-label={`Remove product ${i + 1}`}>
              ✕
            </button>
          </div>
        ))}
        <button className="btn btn--secondary btn--small" onClick={onAddProduct} style={{ marginTop: '0.5rem' }}>
          + Add Product
        </button>
        <p className="edit-note">Totals are recalculated automatically from unit price × quantity when you save.</p>
      </EditSection>

      <EditSection title="👤 Customer">
        <EditField label="Your Name">
          <input className="form-input" type="text" value={draft.customer?.name || ''}
            onChange={(e) => onFieldChange(['customer','name'], e.target.value)} />
        </EditField>
        <EditField label="Receiver's Name">
          <input className="form-input" type="text" value={draft.customer?.receiverName || ''}
            onChange={(e) => onFieldChange(['customer','receiverName'], e.target.value)} />
        </EditField>
        <EditField label="Receiver's Contact">
          <input className="form-input" type="tel" value={draft.customer?.receiverContact || ''}
            onChange={(e) => onFieldChange(['customer','receiverContact'], e.target.value)} />
        </EditField>
      </EditSection>

      <EditSection title="📍 Delivery">
        <EditField label="Delivery Address">
          <textarea className="form-input form-input--textarea" rows={2}
            value={draft.customer?.deliveryAddress || ''}
            onChange={(e) => onFieldChange(['customer','deliveryAddress'], e.target.value)} />
        </EditField>
        <div className="form-row">
          <EditField label="Delivery Date">
            <input className="form-input" type="date" value={draft.customer?.deliveryDate || ''}
              onChange={(e) => onFieldChange(['customer','deliveryDate'], e.target.value)} />
          </EditField>
          <EditField label="Booking Time">
            <input className="form-input" type="text" placeholder="e.g. 2:30 PM"
              value={draft.customer?.bookingTime || ''}
              onChange={(e) => onFieldChange(['customer','bookingTime'], e.target.value)} />
          </EditField>
        </div>
      </EditSection>

      <EditSection title="✨ Add-ons">
        <EditField label="Flower Choice">
          <input className="form-input" type="text" value={draft.extras?.flowerChoice || ''}
            onChange={(e) => onFieldChange(['extras','flowerChoice'], e.target.value)} />
        </EditField>
        <EditField label="Coffee Type">
          <input className="form-input" type="text" value={draft.extras?.coffeeType || ''}
            onChange={(e) => onFieldChange(['extras','coffeeType'], e.target.value)} />
        </EditField>
        <EditField label="Hot or Iced">
          <div className="toggle-group">
            {['Hot','Iced',''].map((opt) => (
              <button key={opt || 'none'} type="button"
                className={`toggle-btn ${(draft.extras?.hotOrIced || '') === opt ? 'toggle-btn--active' : ''}`}
                onClick={() => onFieldChange(['extras','hotOrIced'], opt)}>
                {opt || 'None'}
              </button>
            ))}
          </div>
        </EditField>
        <EditField label="Card Message">
          <input className="form-input" type="text" maxLength={100}
            value={draft.extras?.cardMessage || ''}
            onChange={(e) => onFieldChange(['extras','cardMessage'], e.target.value)} />
        </EditField>
        <EditField label="Bottles for Travellers">
          <div className="toggle-group">
            {['Yes','No'].map((opt) => (
              <button key={opt} type="button"
                className={`toggle-btn ${(draft.extras?.bottlesForTravellers || 'No') === opt ? 'toggle-btn--active' : ''}`}
                onClick={() => onFieldChange(['extras','bottlesForTravellers'], opt)}>
                {opt}
              </button>
            ))}
          </div>
        </EditField>
        <EditField label="Additional Notes">
          <textarea className="form-input form-input--textarea" rows={2}
            value={draft.extras?.additionalNotes || ''}
            onChange={(e) => onFieldChange(['extras','additionalNotes'], e.target.value)} />
        </EditField>
      </EditSection>

      <div className="edit-form__footer">
        <button className="btn btn--secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary btn--large" onClick={onSave}>💾 Save & Recalculate</button>
      </div>
    </div>
  )
}

// ── Edit history log ──────────────────────────────────────────────────────────
function EditHistoryLog({ history }) {
  if (history.length === 0) return null
  return (
    <details className="history-log">
      <summary className="history-log__summary">🕓 Edit History ({history.length})</summary>
      <ul className="history-log__list">
        {history.map((entry, i) => (
          <li key={i} className="history-log__item">
            <span className="history-log__time">{entry.at}</span>
            <span className="history-log__desc">{entry.summary}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}

// ── Admin confirm dialog ("Are you sure you want to confirm this order?") ──────
function AdminConfirmDialog({ order, onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" role="alertdialog" aria-modal="true">
      <div className="preconfirm-card">
        <div className="preconfirm-card__icon">📋</div>
        <h2 className="preconfirm-card__title">Confirm this order?</h2>
        <p className="preconfirm-card__subtitle">
          This will mark the order as confirmed and generate a receipt for the customer.
        </p>

        <div className="preconfirm-card__summary">
          <div className="preconfirm-summary-row">
            <span>Order Ref</span>
            <strong>{order.orderRef}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Customer</span>
            <strong>{order.customer?.name}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Receiver</span>
            <strong>{order.customer?.receiverName}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Delivery</span>
            <strong>{order.customer?.deliveryDate} · {order.customer?.bookingTime}</strong>
          </div>
          <div className="preconfirm-summary-row preconfirm-summary-row--highlight">
            <span>Total</span>
            <strong>{order.pricing?.totalPrice}</strong>
          </div>
          <div className="preconfirm-summary-row preconfirm-summary-row--highlight">
            <span>Downpayment</span>
            <strong>{order.pricing?.downpayment50pct}</strong>
          </div>
        </div>

        <div className="preconfirm-card__actions">
          <button className="btn btn--success btn--large btn--full" onClick={onConfirm}>
            ✅ Yes, confirm this order
          </button>
          <button className="btn btn--secondary btn--full" onClick={onCancel}>
            ✕ Not yet, go back
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Confirmed modal with receipt download ─────────────────────────────────────
function AdminConfirmedModal({ order, onClose }) {
  const receiptRef = useRef(null)
  const [downloading, setDownloading] = useState(false)

  // Build a clean receipt HTML blob and trigger download
  async function downloadReceipt() {
    setDownloading(true)
    const confirmedAt = new Date().toLocaleString()
    const productRows = (order.products || []).map((p) =>
      `<tr>
        <td>${p.name}</td>
        <td style="text-align:center">${p.quantity}</td>
        <td style="text-align:right">${p.unitPrice}</td>
        <td style="text-align:right">${p.subtotal}</td>
      </tr>`
    ).join('')

    const extrasList = [
      order.extras?.flowerChoice        && `<li>Flower: ${order.extras.flowerChoice}</li>`,
      order.extras?.coffeeType          && `<li>Coffee: ${order.extras.coffeeType}${order.extras.hotOrIced ? ` (${order.extras.hotOrIced})` : ''}</li>`,
      order.extras?.cardMessage         && `<li>Card message: "${order.extras.cardMessage}"</li>`,
      order.extras?.bottlesForTravellers === 'Yes' && `<li>Bottles for travellers: Yes</li>`,
      order.extras?.additionalNotes     && `<li>Notes: ${order.extras.additionalNotes}</li>`,
    ].filter(Boolean).join('')

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Bloom & Brew Receipt — ${order.orderRef}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;800&family=DM+Sans:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'DM Sans',sans-serif;background:#fff8f0;color:#2d1a0e;padding:2rem;max-width:600px;margin:0 auto}
  .logo{font-family:'Playfair Display',serif;font-size:2rem;font-weight:800;text-align:center;color:#2d1a0e;margin-bottom:0.2rem}
  .logo span{color:#c9717a;font-style:italic}
  .tagline{text-align:center;font-size:0.75rem;letter-spacing:0.15em;text-transform:uppercase;color:#7a9e7e;margin-bottom:1.5rem}
  .badge{display:block;text-align:center;background:#7a9e7e;color:#fff;padding:0.35rem 1rem;border-radius:20px;font-weight:700;font-size:0.85rem;margin-bottom:1.5rem;width:fit-content;margin-left:auto;margin-right:auto}
  .divider{border:none;border-top:1.5px solid #f5e6d3;margin:1rem 0}
  .section-title{font-family:'Playfair Display',serif;font-size:0.85rem;font-weight:700;color:#5c3d2e;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.5rem}
  .ref-row{display:flex;justify-content:space-between;font-size:0.9rem;margin-bottom:0.25rem}
  .ref-row span{color:#5c3d2e}
  .ref-row strong{color:#2d1a0e}
  table{width:100%;border-collapse:collapse;font-size:0.88rem;margin-bottom:0.5rem}
  th{text-align:left;padding:0.35rem 0.4rem;background:#f5e6d3;color:#5c3d2e;font-weight:600;font-size:0.78rem}
  td{padding:0.4rem 0.4rem;border-bottom:1px solid #f5e6d3;color:#2d1a0e}
  .total-row td{font-weight:700;border-top:2px solid #2d1a0e;padding-top:0.5rem}
  .down-row td{font-weight:700;color:#9e4d55}
  .info-row{display:flex;gap:0.5rem;font-size:0.88rem;margin-bottom:0.3rem}
  .info-row .lbl{color:#5c3d2e;font-weight:600;min-width:120px}
  .extras-list{list-style:none;font-size:0.85rem;color:#2d1a0e;padding:0}
  .extras-list li{padding:0.2rem 0;border-bottom:1px solid #f5e6d3}
  .footer{margin-top:2rem;text-align:center;font-size:0.78rem;color:#5c3d2e;line-height:1.7}
  .confirmed-at{font-size:0.75rem;color:#7a9e7e;text-align:center;margin-top:0.3rem}
  @media print{body{background:#fff;padding:1rem}}
</style>
</head>
<body>
  <h1 class="logo">Bloom <span>&</span> Brew</h1>
  <p class="tagline">Pre-Order Receipt</p>
  <span class="badge">✅ ORDER CONFIRMED</span>

  <p class="section-title">Order Info</p>
  <div class="ref-row"><span>Order Ref</span><strong>${order.orderRef}</strong></div>
  <div class="ref-row"><span>Order Type</span><strong>${order.itemType}</strong></div>
  <div class="ref-row"><span>Placed</span><strong>${order.timestamp ? new Date(order.timestamp).toLocaleString() : '—'}</strong></div>
  <div class="ref-row"><span>Confirmed</span><strong>${confirmedAt}</strong></div>
  <hr class="divider"/>

  <p class="section-title">Products</p>
  <table>
    <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Unit</th><th style="text-align:right">Subtotal</th></tr></thead>
    <tbody>${productRows}</tbody>
    <tfoot>
      <tr class="total-row"><td colspan="3">Total</td><td style="text-align:right">${order.pricing?.totalPrice}</td></tr>
      <tr class="down-row"><td colspan="3">50% Downpayment</td><td style="text-align:right">${order.pricing?.downpayment50pct}</td></tr>
    </tfoot>
  </table>
  <hr class="divider"/>

  <p class="section-title">Customer & Delivery</p>
  <div class="info-row"><span class="lbl">Customer</span><span>${order.customer?.name}</span></div>
  <div class="info-row"><span class="lbl">Receiver</span><span>${order.customer?.receiverName}</span></div>
  <div class="info-row"><span class="lbl">Contact</span><span>${order.customer?.receiverContact}</span></div>
  <div class="info-row"><span class="lbl">Address</span><span>${order.customer?.deliveryAddress}</span></div>
  <div class="info-row"><span class="lbl">Delivery Date</span><span>${order.customer?.deliveryDate}</span></div>
  <div class="info-row"><span class="lbl">Booking Time</span><span>${order.customer?.bookingTime}</span></div>

  ${extrasList ? `<hr class="divider"/><p class="section-title">Add-ons</p><ul class="extras-list">${extrasList}</ul>` : ''}

  <hr class="divider"/>
  <div class="footer">
    <p>Payment via GCash or Bank Transfer</p>
    <p>Questions? Message us on Messenger 💬</p>
    <p>Thank you for ordering from Bloom &amp; Brew! 🌸</p>
  </div>
  <p class="confirmed-at">Receipt generated: ${confirmedAt}</p>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url  = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bloom-brew-receipt-${order.orderRef}.html`
    link.click()
    URL.revokeObjectURL(url)
    setDownloading(false)
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-icon">🎉</div>
        <h2 className="modal-title">Order Confirmed!</h2>
        <p className="modal-subtitle">
          The order has been confirmed. Download the receipt below to share with the customer.
        </p>

        <div className="modal-ref">
          <span className="modal-ref__label">Order Ref</span>
          <span className="modal-ref__code">{order.orderRef}</span>
        </div>

        <div className="confirmed-receipt-info">
          <div className="confirmed-receipt-info__row">
            <span>Customer</span><strong>{order.customer?.name}</strong>
          </div>
          <div className="confirmed-receipt-info__row">
            <span>Receiver</span><strong>{order.customer?.receiverName}</strong>
          </div>
          <div className="confirmed-receipt-info__row">
            <span>Delivery</span><strong>{order.customer?.deliveryDate} · {order.customer?.bookingTime}</strong>
          </div>
          <div className="confirmed-receipt-info__row confirmed-receipt-info__row--highlight">
            <span>Total</span><strong>{order.pricing?.totalPrice}</strong>
          </div>
        </div>

        <div className="modal-steps" style={{ textAlign: 'left' }}>
          <li><span className="modal-steps__num">1</span><span>Download the receipt HTML file</span></li>
          <li><span className="modal-steps__num">2</span><span>Open it in any browser — it's print-ready</span></li>
          <li><span className="modal-steps__num">3</span><span>Send or print for the customer 🌸</span></li>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', width: '100%', marginTop: '0.5rem' }}>
          <button className="btn btn--primary btn--large btn--full" onClick={downloadReceipt} disabled={downloading}>
            {downloading ? 'Preparing…' : '📄 Download Receipt'}
          </button>
          <button className="btn btn--secondary btn--full" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Micro helpers ─────────────────────────────────────────────────────────────
function OrderSection({ title, children }) {
  return <div className="order-section"><h4 className="order-section__title">{title}</h4>{children}</div>
}
function EditSection({ title, children }) {
  return <div className="edit-section"><h4 className="edit-section__title">{title}</h4>{children}</div>
}
function EditField({ label, children }) {
  return <label className="form-label edit-field">{label}{children}</label>
}
function ScannerRow({ label, value }) {
  if (!value) return null
  return (
    <div className="scanner-row">
      <span className="scanner-row__label">{label}</span>
      <span className="scanner-row__value">{value}</span>
    </div>
  )
}
function hasAnyExtra(extras) {
  if (!extras) return false
  return extras.flowerChoice || extras.coffeeType || extras.hotOrIced || extras.cardMessage || extras.additionalNotes
}