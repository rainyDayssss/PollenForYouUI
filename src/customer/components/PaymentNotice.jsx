// customer/components/PaymentNotice.jsx
// --------------------------------------
// Displays payment rules to the customer.
// This is INFORMATIONAL ONLY — no payment is processed here.

export default function PaymentNotice() {
  return (
    <div className="payment-notice" role="region" aria-label="Payment information">
      <h4 className="payment-notice__title">💳 Payment Information</h4>
      <ul className="payment-notice__list">
        <li>
          <strong>Pre-orders</strong> require a <strong>50% downpayment</strong>
        </li>
        <li>
          <strong>Rush orders</strong> require <strong>full payment</strong>
        </li>
        <li>Accepted: <strong>GCash</strong> &amp; <strong>Bank Transfer</strong></li>
        <li>Payment is confirmed manually via <strong>Messenger</strong></li>
      </ul>
      <p className="payment-notice__disclaimer">
        ⚠️ No payment is processed through this kiosk. Screenshot your QR
        code and send it to us on Messenger with your proof of payment.
      </p>
    </div>
  )
}