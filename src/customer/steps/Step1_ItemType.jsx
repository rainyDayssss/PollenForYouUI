// customer/steps/Step1_ItemType.jsx
// ----------------------------------
// The customer picks what kind of order they're making.
// Large buttons — optimised for kiosk / touch screens.

const ITEM_TYPES = [
  { value: 'Flower',          emoji: '🌸', desc: 'Fresh cut flowers' },
  { value: 'Flower + Coffee', emoji: '☕🌸', desc: 'Flowers with a coffee drink' },
  { value: 'Bouquet',         emoji: '💐', desc: 'Wrapped bouquet arrangement' },
  { value: 'Cake Box',        emoji: '🎂', desc: 'Cake box gift set' },
]

export default function Step1_ItemType({ selectedType, onSelect, onNext }) {
  return (
    <div className="step-container">
      <h2 className="step-title">What would you like to order?</h2>
      <p className="step-subtitle">Choose one item type to get started.</p>

      <div className="item-type-grid">
        {ITEM_TYPES.map((type) => (
          <button
            key={type.value}
            className={`item-type-btn ${selectedType === type.value ? 'item-type-btn--active' : ''}`}
            onClick={() => onSelect(type.value)}
            aria-pressed={selectedType === type.value}
          >
            <span className="item-type-btn__emoji">{type.emoji}</span>
            <span className="item-type-btn__label">{type.value}</span>
            <span className="item-type-btn__desc">{type.desc}</span>
          </button>
        ))}
      </div>

      <div className="step-footer">
        <button
          className="btn btn--primary btn--large"
          onClick={onNext}
          disabled={!selectedType}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}