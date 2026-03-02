// customer/steps/Step3_OrderForm.jsx

// ── AM/PM Time Picker ─────────────────────────────────────────────────────────
// Hour (1–12) + every minute (00–59) + AM/PM toggle.
// Stores as readable string e.g. "2:05 PM".

function AmPmTimePicker({ value, onChange }) {
  function parseParts(val) {
    if (!val) return { hour: '', minute: '00', period: 'AM' }
    const match = val.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
    if (!match) return { hour: '', minute: '00', period: 'AM' }
    return { hour: match[1], minute: match[2], period: match[3].toUpperCase() }
  }

  const { hour, minute, period } = parseParts(value)

  function update(newHour, newMinute, newPeriod) {
    if (!newHour) { onChange(''); return }
    onChange(`${newHour}:${newMinute} ${newPeriod}`)
  }

  const hours   = ['1','2','3','4','5','6','7','8','9','10','11','12']
  // Every minute 00–59
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

  return (
    <div className="ampm-picker">
      <select
        className="ampm-picker__select"
        value={hour}
        onChange={(e) => update(e.target.value, minute, period)}
        aria-label="Hour"
      >
        <option value="">HH</option>
        {hours.map((h) => <option key={h} value={h}>{h}</option>)}
      </select>

      <span className="ampm-picker__colon">:</span>

      <select
        className="ampm-picker__select ampm-picker__select--min"
        value={minute}
        onChange={(e) => update(hour, e.target.value, period)}
        aria-label="Minute"
      >
        {minutes.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>

      <div className="ampm-picker__period" role="group" aria-label="AM or PM">
        {['AM', 'PM'].map((p) => (
          <button
            key={p}
            type="button"
            className={`ampm-btn ${period === p && hour ? 'ampm-btn--active' : ''}`}
            onClick={() => update(hour, minute, p)}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Main Form ─────────────────────────────────────────────────────────────────
export default function Step3_OrderForm({
  itemType, customer, extras,
  onCustomerChange, onExtrasChange,
  onBack, onNext,
}) {
  const showCoffeeOptions = itemType === 'Flower + Coffee'
  const showFlowerChoice  = ['Flower', 'Flower + Coffee', 'Bouquet'].includes(itemType)

  const requiredFilled =
    customer.name.trim()            &&
    customer.receiverName.trim()    &&
    customer.receiverContact.trim() &&
    customer.address.trim()         &&
    customer.deliveryDate           &&
    customer.bookingTime

  return (
    <div className="step-container">
      <h2 className="step-title">Your Order Details</h2>
      <p className="step-subtitle">Fields marked with * are required.</p>

      <form className="order-form" onSubmit={(e) => e.preventDefault()}>

        <fieldset className="form-section">
          <legend className="form-section__legend">👤 Customer</legend>
          <label className="form-label">
            Your Name *
            <input className="form-input" type="text" placeholder="e.g. Maria Santos"
              value={customer.name}
              onChange={(e) => onCustomerChange('name', e.target.value)} required />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend className="form-section__legend">🎁 Receiver</legend>
          <label className="form-label">
            Receiver's Name *
            <input className="form-input" type="text" placeholder="e.g. Ana Reyes"
              value={customer.receiverName}
              onChange={(e) => onCustomerChange('receiverName', e.target.value)} required />
          </label>
          <label className="form-label">
            Receiver's Contact Number *
            <input className="form-input" type="tel" placeholder="e.g. 09171234567"
              value={customer.receiverContact}
              onChange={(e) => onCustomerChange('receiverContact', e.target.value)} required />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend className="form-section__legend">📍 Delivery</legend>
          <label className="form-label">
            Delivery Address *
            <textarea className="form-input form-input--textarea"
              placeholder="Full delivery address"
              value={customer.address}
              onChange={(e) => onCustomerChange('address', e.target.value)}
              rows={3} required />
          </label>
          <div className="form-row">
            <label className="form-label">
              Delivery Date *
              <input className="form-input" type="date"
                value={customer.deliveryDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => onCustomerChange('deliveryDate', e.target.value)} required />
            </label>
            <label className="form-label">
              Booking Time *
              <AmPmTimePicker
                value={customer.bookingTime}
                onChange={(val) => onCustomerChange('bookingTime', val)}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend className="form-section__legend">✨ Add-ons & Preferences</legend>

          {showFlowerChoice && (
            <label className="form-label">
              Flower Choice (optional)
              <input className="form-input" type="text"
                placeholder="e.g. Roses, Sunflowers, Mixed"
                value={extras.flowerChoice}
                onChange={(e) => onExtrasChange('flowerChoice', e.target.value)} />
            </label>
          )}

          {showCoffeeOptions && (
            <>
              <label className="form-label">
                Coffee Type (optional)
                <input className="form-input" type="text"
                  placeholder="e.g. Latte, Americano, Matcha"
                  value={extras.coffeeType}
                  onChange={(e) => onExtrasChange('coffeeType', e.target.value)} />
              </label>
              <label className="form-label">
                Hot or Iced?
                <div className="toggle-group" role="group">
                  {['Hot', 'Iced'].map((opt) => (
                    <button key={opt} type="button"
                      className={`toggle-btn ${extras.hotOrIced === opt ? 'toggle-btn--active' : ''}`}
                      onClick={() => onExtrasChange('hotOrIced', opt)}>
                      {opt === 'Hot' ? '🔥' : '🧊'} {opt}
                    </button>
                  ))}
                </div>
              </label>
            </>
          )}

          <label className="form-label">
            Message on Card <span className="form-label__tag">FREE</span>
            <input className="form-input" type="text"
              placeholder="e.g. Happy Birthday! Love you 💕"
              value={extras.cardMessage}
              onChange={(e) => onExtrasChange('cardMessage', e.target.value)}
              maxLength={100} />
          </label>

          <label className="form-label">
            Bottles for Travellers?
            <div className="toggle-group" role="group">
              {['Yes', 'No'].map((opt) => (
                <button key={opt} type="button"
                  className={`toggle-btn ${extras.bottles === opt ? 'toggle-btn--active' : ''}`}
                  onClick={() => onExtrasChange('bottles', opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </label>

          <label className="form-label">
            Additional Notes (optional)
            <textarea className="form-input form-input--textarea"
              placeholder="Any special instructions?"
              value={extras.notes}
              onChange={(e) => onExtrasChange('notes', e.target.value)}
              rows={2} />
          </label>
        </fieldset>
      </form>

      <div className="step-footer">
        <button className="btn btn--secondary" onClick={onBack}>← Back</button>
        <button className="btn btn--primary btn--large" onClick={onNext} disabled={!requiredFilled}>
          Review Order →
        </button>
      </div>
    </div>
  )
}