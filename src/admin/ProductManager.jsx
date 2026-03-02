// admin/ProductManager.jsx
// -------------------------
// Full CRUD for the `products` table via the admin Supabase client.
// Shows a notice if Supabase is not yet configured.
//
// ⚠️ IMPORTANT: All hooks (useState, useEffect) are called unconditionally
// at the top — React requires hooks to never be called inside conditionals.

import { useState, useEffect } from 'react'
import { supabaseAdmin, SUPABASE_READY } from '../supabaseClient'
import ProductForm from './ProductForm'
import { formatPrice } from '../utils/formatPrice'

export default function ProductManager() {
  // ── All hooks declared unconditionally at the top ────────────────────────
  // (React rule: never call hooks inside an if/return)
  const [products, setProducts]             = useState([])
  const [loading, setLoading]               = useState(true)
  const [error, setError]                   = useState(null)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showForm, setShowForm]             = useState(false)

  useEffect(() => {
    // Only fetch if Supabase is configured — otherwise stay idle
    if (SUPABASE_READY) {
      fetchProducts()
    } else {
      setLoading(false) // stop the loading spinner
    }
  }, [])

  // ── Data fetching ─────────────────────────────────────────────────────────
  async function fetchProducts() {
    setLoading(true)
    const { data, error: err } = await supabaseAdmin
      .from('products')
      .select('*')
      .order('name')

    if (err) setError(err.message)
    else setProducts(data || [])
    setLoading(false)
  }

  // ── Save (create or update) ───────────────────────────────────────────────
  async function handleSave(formData) {
    if (editingProduct?.id) {
      const { error: err } = await supabaseAdmin
        .from('products')
        .update(formData)
        .eq('id', editingProduct.id)
      if (err) throw new Error(err.message)
    } else {
      const { error: err } = await supabaseAdmin
        .from('products')
        .insert([formData])
      if (err) throw new Error(err.message)
    }
    setShowForm(false)
    setEditingProduct(null)
    fetchProducts()
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    const { error: err } = await supabaseAdmin
      .from('products')
      .delete()
      .eq('id', id)
    if (err) alert('Could not delete: ' + err.message)
    else fetchProducts()
  }

  function openAdd()         { setEditingProduct(null); setShowForm(true) }
  function openEdit(product) { setEditingProduct(product); setShowForm(true) }
  function cancelForm()      { setShowForm(false); setEditingProduct(null) }

  // ── Guard: show setup notice instead of crashing ─────────────────────────
  // (placed AFTER all hooks — this is the correct way to do early returns)
  if (!SUPABASE_READY) {
    return (
      <div className="admin-section">
        <div className="admin-section__header">
          <h2>Products</h2>
        </div>
        <div className="admin-note">
          ⚠️ <strong>Supabase not connected.</strong> Add your real credentials
          to <code>.env</code> and restart the dev server to manage products.
          <br /><br />
          Required: <code>VITE_SUPABASE_URL</code>,{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>,{' '}
          <code>VITE_SUPABASE_SERVICE_KEY</code>
        </div>
      </div>
    )
  }

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div className="admin-section">
      <div className="admin-section__header">
        <h2>Products</h2>
        <button className="btn btn--primary" onClick={openAdd}>
          + Add Product
        </button>
      </div>

      {/* Inline add/edit form */}
      {showForm && (
        <ProductForm
          initial={editingProduct}
          onSave={handleSave}
          onCancel={cancelForm}
        />
      )}

      {loading && <p>Loading products…</p>}
      {error   && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.image_url
                    ? <img src={p.image_url} alt={p.name} className="admin-table__thumb" />
                    : <span>—</span>
                  }
                </td>
                <td>
                  <strong>{p.name}</strong>
                  {p.description && (
                    <p className="admin-table__desc">{p.description}</p>
                  )}
                </td>
                <td>{p.category || '—'}</td>
                <td>{formatPrice(p.price)}</td>
                <td className="admin-table__actions">
                  <button
                    className="btn btn--small btn--secondary"
                    onClick={() => openEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn--small btn--danger"
                    onClick={() => handleDelete(p.id, p.name)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                  No products yet. Add your first one!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}