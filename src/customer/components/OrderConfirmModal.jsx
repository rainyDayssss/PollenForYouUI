// customer/components/OrderConfirmModal.jsx
// ------------------------------------------
// Confirmation overlay shown after the customer clicks "Generate QR Code".
// Gives them a clear "your order is being prepared" moment before the QR screen.
// Appears as a centered modal with a soft backdrop.

export default function OrderConfirmModal({ orderRef, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-card">

        {/* Success icon */}
        <div className="modal-icon">🌸</div>

        {/* Heading */}
        <h2 className="modal-title" id="confirm-title">Order Ready!</h2>
        <p className="modal-subtitle">
          Your pre-order has been prepared. Here's what to do next:
        </p>

        {/* Order ref */}
        <div className="modal-ref">
          <span className="modal-ref__label">Order Reference</span>
          <span className="modal-ref__code">{orderRef}</span>
        </div>

        {/* Next steps */}
        <ol className="modal-steps">
          <li>
            <span className="modal-steps__num">1</span>
            <span>
              <strong>Screenshot or download</strong> your QR code on the next screen
            </span>
          </li>
          <li>
            <span className="modal-steps__num">2</span>
            <span>
              <strong>Send it on Messenger</strong> with your proof of GCash / Bank Transfer payment
            </span>
          </li>
          <li>
            <span className="modal-steps__num">3</span>
            <span>
              We'll <strong>confirm your order</strong> once payment is verified 🎉
            </span>
          </li>
        </ol>

        {/* CTA */}
        <button className="btn btn--primary btn--large btn--full" onClick={onClose}>
          View My QR Code →
        </button>
      </div>
    </div>
  )
}