// customer/components/PreConfirmDialog.jsx
// -----------------------------------------
// "Are you sure?" dialog shown when the customer clicks "Generate QR Code"
// on the review screen (Step 4).
//
// Two choices:
//   ✅ "Yes, confirm my order" → proceeds to the OrderConfirmModal
//   ✏️  "Not yet, let me review" → closes and stays on Step 4
//
// Lighter than the full modal — just a centered card with two big buttons.

import { formatPrice } from '../../utils/formatPrice'

export default function PreConfirmDialog({ order, onConfirm, onCancel }) {
  const downpayment = order.totalPrice * 0.5

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="preconfirm-title"
    >
      <div className="preconfirm-card">

        {/* Icon */}
        <div className="preconfirm-card__icon">🛒</div>

        {/* Heading */}
        <h2 className="preconfirm-card__title" id="preconfirm-title">
          Ready to confirm?
        </h2>
        <p className="preconfirm-card__subtitle">
          Please make sure all your details are correct before proceeding.
        </p>

        {/* Quick order summary */}
        <div className="preconfirm-card__summary">
          <div className="preconfirm-summary-row">
            <span>Order type</span>
            <strong>{order.itemType}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Items</span>
            <strong>{order.selectedProducts.length} product(s)</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Total</span>
            <strong>{formatPrice(order.totalPrice)}</strong>
          </div>
          <div className="preconfirm-summary-row preconfirm-summary-row--highlight">
            <span>50% Downpayment</span>
            <strong>{formatPrice(downpayment)}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Receiver</span>
            <strong>{order.customer.receiverName || '—'}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Delivery date</span>
            <strong>{order.customer.deliveryDate || '—'}</strong>
          </div>
          <div className="preconfirm-summary-row">
            <span>Booking time</span>
            <strong>{order.customer.bookingTime || '—'}</strong>
          </div>
        </div>

        {/* Action buttons */}
        <div className="preconfirm-card__actions">
          {/* Primary: proceed */}
          <button
            className="btn btn--primary btn--large btn--full"
            onClick={onConfirm}
          >
            ✅ Yes, confirm my order
          </button>

          {/* Secondary: go back and review */}
          <button
            className="btn btn--secondary btn--full"
            onClick={onCancel}
          >
            ✏️ Not yet, let me review
          </button>
        </div>

      </div>
    </div>
  )
}