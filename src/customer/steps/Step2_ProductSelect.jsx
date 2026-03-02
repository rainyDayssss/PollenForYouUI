// customer/steps/Step2_ProductSelect.jsx
// ----------------------------------------
// Fetches products from Supabase and lets the customer
// select one or more, with quantity controls.

import { useProducts } from '../../hooks/useProducts'
import ProductCard from '../components/ProductCard'
import { formatPrice } from '../../utils/formatPrice'

export default function Step2_ProductSelect({
  selectedProducts,
  onToggle,
  onQuantityChange,
  totalPrice,
  onBack,
  onNext,
}) {
  const { products, loading, error } = useProducts()

  // Helper: is a product currently selected?
  const isSelected = (id) => selectedProducts.some((p) => p.id === id)

  // Helper: get quantity for a selected product
  const getQty = (id) => {
    const found = selectedProducts.find((p) => p.id === id)
    return found ? found.quantity : 1
  }

  if (loading) {
    return (
      <div className="step-container step-container--centered">
        <div className="loader" aria-label="Loading products…" />
        <p>Loading products…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="step-container step-container--centered">
        <p className="error-text">⚠️ Could not load products. Please try again.</p>
        <p className="error-detail">{error}</p>
      </div>
    )
  }

  return (
    <div className="step-container">
      <h2 className="step-title">Choose your products</h2>
      <p className="step-subtitle">
        Tap a product to select it. You can pick more than one.
      </p>

      {/* Product grid */}
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={isSelected(product.id)}
            onToggle={onToggle}
            quantity={getQty(product.id)}
            onQuantityChange={onQuantityChange}
          />
        ))}
      </div>

      {/* Running total */}
      {selectedProducts.length > 0 && (
        <div className="total-bar">
          <span>{selectedProducts.length} item(s) selected</span>
          <span className="total-bar__price">Total: {formatPrice(totalPrice)}</span>
        </div>
      )}

      <div className="step-footer">
        <button className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button
          className="btn btn--primary btn--large"
          onClick={onNext}
          disabled={selectedProducts.length === 0}
        >
          Continue →
        </button>
      </div>
    </div>
  )
}