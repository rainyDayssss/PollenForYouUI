// customer/steps/Step4_OrderSummary.jsx
// ----------------------------------------
// Full order review before QR generation.
// Uses simple rows instead of <dl> fragments to avoid browser rendering quirks.

import { formatPrice } from '../../utils/formatPrice'
import PaymentNotice from '../components/PaymentNotice'

export default function Step4_OrderSummary({ order, onBack, onConfirm }) {
  const { itemType, selectedProducts, customer, extras, totalPrice } = order
  const downpayment = totalPrice * 0.5

  return (
    <div className="step-container">
      <h2 className="step-title">Review Your Order</h2>
      <p className="step-subtitle">
        Please check everything below before generating your QR code.
      </p>

      {/* ── Order Type ───────────────────────────────────────────────── */}
      <div className="summary-card">
        <h3 className="summary-card__heading">📦 Order Type</h3>
        <p className="summary-card__value">{itemType}</p>
      </div>

      {/* ── Products ─────────────────────────────────────────────────── */}
      <div className="summary-card">
        <h3 className="summary-card__heading">🌸 Products</h3>
        <table className="summary-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {selectedProducts.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.quantity}</td>
                <td>{formatPrice(p.price * p.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="summary-table__total-row">
              <td colSpan={2}>Total</td>
              <td>{formatPrice(totalPrice)}</td>
            </tr>
            <tr className="summary-table__down-row">
              <td colSpan={2}>50% Downpayment</td>
              <td>{formatPrice(downpayment)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── Customer & Receiver ──────────────────────────────────────── */}
      <div className="summary-card">
        <h3 className="summary-card__heading">👤 Customer & Receiver</h3>
        <div className="summary-rows">
          <SummaryRow label="Your Name"    value={customer.name} />
          <SummaryRow label="Receiver"     value={customer.receiverName} />
          <SummaryRow label="Contact"      value={customer.receiverContact} />
        </div>
      </div>

      {/* ── Delivery ─────────────────────────────────────────────────── */}
      <div className="summary-card">
        <h3 className="summary-card__heading">📍 Delivery</h3>
        <div className="summary-rows">
          <SummaryRow label="Address"  value={customer.address} />
          <SummaryRow label="Date"     value={customer.deliveryDate} />
          <SummaryRow label="Time"     value={customer.bookingTime} /> 
        </div>
      </div>

      {/* ── Extras (only if any are set) ─────────────────────────────── */}
      {hasExtras(extras) && (
        <div className="summary-card">
          <h3 className="summary-card__heading">✨ Add-ons</h3>
          <div className="summary-rows">
            {extras.flowerChoice && <SummaryRow label="Flower Choice" value={extras.flowerChoice} />}
            {extras.coffeeType   && <SummaryRow label="Coffee Type"   value={extras.coffeeType} />}
            {extras.hotOrIced    && <SummaryRow label="Hot / Iced"    value={extras.hotOrIced} />}
            {extras.cardMessage  && <SummaryRow label="Card Message"  value={`"${extras.cardMessage}"`} />}
            <SummaryRow label="Bottles"        value={extras.bottles} />
            {extras.notes        && <SummaryRow label="Notes"         value={extras.notes} />}
          </div>
        </div>
      )}

      {/* ── Payment Rules ────────────────────────────────────────────── */}
      <PaymentNotice />

      <div className="step-footer">
        <button className="btn btn--secondary" onClick={onBack}>
          ← Edit
        </button>
        <button className="btn btn--primary btn--large" onClick={onConfirm}>
          Generate QR Code 🎉
        </button>
      </div>
    </div>
  )
}

// ── Small helper component for label/value rows ───────────────────────────
function SummaryRow({ label, value }) {
  return (
    <div className="summary-row">
      <span className="summary-row__label">{label}</span>
      <span className="summary-row__value">{value}</span>
    </div>
  )
}

function hasExtras(extras) {
  return (
    extras.flowerChoice ||
    extras.coffeeType   ||
    extras.hotOrIced    ||
    extras.cardMessage  ||
    extras.notes
  )
}