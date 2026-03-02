// customer/components/ProductCard.jsx
// ------------------------------------
// Displays a single product as a large, tappable card.
// Highlights when selected. Shows quantity controls if selected.

import { formatPrice } from '../../utils/formatPrice'

export default function ProductCard({ product, isSelected, onToggle, quantity, onQuantityChange }) {
  return (
    <div
      className={`product-card ${isSelected ? 'product-card--selected' : ''}`}
      onClick={() => onToggle(product)}
      role="button"
      aria-pressed={isSelected}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onToggle(product)}
    >
      {/* Product Image */}
      <div className="product-card__image-wrap">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="product-card__image"
          />
        ) : (
          <div className="product-card__image-placeholder">🌸</div>
        )}
        {/* Selected badge */}
        {isSelected && <span className="product-card__badge">✓</span>}
      </div>

      {/* Product Info */}
      <div className="product-card__info">
        <h3 className="product-card__name">{product.name}</h3>
        {product.description && (
          <p className="product-card__desc">{product.description}</p>
        )}
        <p className="product-card__price">{formatPrice(product.price)}</p>
      </div>

      {/* Quantity Controls — only visible when selected */}
      {isSelected && (
        <div
          className="product-card__qty"
          onClick={(e) => e.stopPropagation()} // prevent deselect when clicking qty
        >
          <button
            className="qty-btn"
            onClick={() => onQuantityChange(product.id, quantity - 1)}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="qty-display">{quantity}</span>
          <button
            className="qty-btn"
            onClick={() => onQuantityChange(product.id, quantity + 1)}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      )}
    </div>
  )
}