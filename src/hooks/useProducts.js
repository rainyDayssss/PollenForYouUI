// hooks/useProducts.js
// --------------------
// Fetches products from Supabase.
// If Supabase is not configured yet, returns MOCK_PRODUCTS so the
// UI is fully testable without a database connection.

import { useState, useEffect } from 'react'
import { supabase, SUPABASE_READY } from '../supabaseClient'

// ── Mock data — shown when Supabase is not yet connected ─────────────────────
const MOCK_PRODUCTS = [
  {
    id: '1',
    name: 'Sunflower Bouquet',
    price: 350,
    description: 'Bright and cheerful sunflowers, wrapped in kraft paper.',
    image_url: '',
    category: 'Flowers',
  },
  {
    id: '2',
    name: 'Rose Arrangement',
    price: 499,
    description: 'Classic red roses in an elegant arrangement.',
    image_url: '',
    category: 'Flowers',
  },
  {
    id: '3',
    name: 'Latte + Mini Bouquet',
    price: 420,
    description: 'A creamy latte paired with a small floral bunch.',
    image_url: '',
    category: 'Coffee',
  },
  {
    id: '4',
    name: 'Birthday Cake Box',
    price: 680,
    description: 'Curated cake box with ribbon and message card.',
    image_url: '',
    category: 'Cake Box',
  },
  {
    id: '5',
    name: 'Mixed Bloom Bouquet',
    price: 395,
    description: 'Seasonal mixed flowers — a colourful surprise every time.',
    image_url: '',
    category: 'Flowers',
  },
  {
    id: '6',
    name: 'Matcha + Flowers',
    price: 450,
    description: 'Iced matcha latte with a fresh floral sleeve.',
    image_url: '',
    category: 'Coffee',
  },
]

export function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    // No Supabase yet? Use mock data immediately.
    if (!SUPABASE_READY) {
      setProducts(MOCK_PRODUCTS)
      setLoading(false)
      return
    }

    async function fetchProducts() {
      setLoading(true)
      setError(null)

      const { data, error: sbError } = await supabase
        .from('products')
        .select('id, name, price, description, image_url, category')
        .order('name', { ascending: true })

      if (sbError) {
        // Fall back to mock data on error so UI never breaks
        console.warn('Supabase error, using mock data:', sbError.message)
        setProducts(MOCK_PRODUCTS)
        setError(null) // don't show error in UI during dev
      } else {
        setProducts(data || [])
      }

      setLoading(false)
    }

    fetchProducts()
  }, [])

  return { products, loading, error }
}