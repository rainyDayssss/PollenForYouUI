// admin/components/ProductForm.jsx
// ----------------------------------
// Reusable form for creating and editing products.
// Used by ProductManager for both ADD and EDIT modes.

import { useState, useEffect } from 'react'

// Default/empty product shape
const EMPTY = {
  name: '',
  price: '',
  description: '',
  image_url: '',
  category: '',
}

export default function ProductForm({ initial, onSave, onCancel }) {
  // Pre-fill with `initial` if editing, otherwise use empty template
  const [form, setForm] = useState(initial || EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // If the parent swaps the `initial` prop (switching edit targets), resync
  useEffect(() => {
    setForm(initial || EMPTY)
    setError(null)
  }, [initial])

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    // Basic validation
    if (!form.name.trim()) return setError('Product name is required.')
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0)
      return setError('Price must be a positive number.')

    setSaving(true)
    try {
      await onSave({
        ...form,
        price: Number(form.price), // ensure numeric
      })
    } catch (err) {
      setError(err.message || 'Could not save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h3 className="product-form__title">
        {initial ? 'Edit Product' : 'Add New Product'}
      </h3>

      {error && <p className="form-error">{error}</p>}

      <label className="form-label">
        Product Name *
        <input
          className="form-input"
          type="text"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          required
        />
      </label>

      <label className="form-label">
        Price (₱) *
        <input
          className="form-input"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(e) => handleChange('price', e.target.value)}
          required
        />
      </label>

      <label className="form-label">
        Description
        <textarea
          className="form-input form-input--textarea"
          rows={3}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />
      </label>

      <label className="form-label">
        Image URL
        <input
          className="form-input"
          type="url"
          placeholder="https://..."
          value={form.image_url}
          onChange={(e) => handleChange('image_url', e.target.value)}
        />
      </label>

      <label className="form-label">
        Category (optional)
        <input
          className="form-input"
          type="text"
          placeholder="e.g. Flowers, Coffee, Cake"
          value={form.category}
          onChange={(e) => handleChange('category', e.target.value)}
        />
      </label>

      <div className="product-form__footer">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Update Product' : 'Add Product'}
        </button>
      </div>
    </form>
  )
}