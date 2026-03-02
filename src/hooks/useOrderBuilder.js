// hooks/useOrderBuilder.js
// ------------------------
// Manages the full order state as the customer moves through the 5 steps.
// Lives in KioskApp and is passed down to child steps as needed.
//
// Keeps all order logic in one place so steps stay simple.

import { useState } from 'react'

// ── Initial empty state ──────────────────────────────────────────────────────
const INITIAL_STATE = {
  // Step 1
  itemType: '', // 'Flower' | 'Flower + Coffee' | 'Bouquet' | 'Cake Box'

  // Step 2 — array of { id, name, price, quantity, image_url }
  selectedProducts: [],

  // Step 3 — customer & receiver details
  customer: {
    name: '',
    receiverName: '',
    receiverContact: '',
    address: '',
    deliveryDate: '',
    bookingTime: '',
  },

  // Step 3 — optional extras
  extras: {
    flowerChoice: '',
    coffeeType: '',
    hotOrIced: '',      // 'Hot' | 'Iced'
    cardMessage: '',
    bottles: 'No',      // 'Yes' | 'No'
    notes: '',
  },

  // Calculated
  totalPrice: 0,
}

export function useOrderBuilder() {
  const [order, setOrder] = useState(INITIAL_STATE)

  // ── Step 1: Set item type ─────────────────────────────────────────────────
  function setItemType(type) {
    setOrder((prev) => ({ ...prev, itemType: type }))
  }

  // ── Step 2: Toggle a product in/out of the selection ─────────────────────
  function toggleProduct(product) {
    setOrder((prev) => {
      const exists = prev.selectedProducts.find((p) => p.id === product.id)
      let updated

      if (exists) {
        // Remove it
        updated = prev.selectedProducts.filter((p) => p.id !== product.id)
      } else {
        // Add it with quantity 1
        updated = [...prev.selectedProducts, { ...product, quantity: 1 }]
      }

      return {
        ...prev,
        selectedProducts: updated,
        totalPrice: calcTotal(updated),
      }
    })
  }

  // ── Step 2: Update quantity for a specific product ────────────────────────
  function setQuantity(productId, qty) {
    setOrder((prev) => {
      const updated = prev.selectedProducts.map((p) =>
        p.id === productId ? { ...p, quantity: Math.max(1, qty) } : p
      )
      return {
        ...prev,
        selectedProducts: updated,
        totalPrice: calcTotal(updated),
      }
    })
  }

  // ── Step 3: Update a customer field ──────────────────────────────────────
  function setCustomerField(field, value) {
    setOrder((prev) => ({
      ...prev,
      customer: { ...prev.customer, [field]: value },
    }))
  }

  // ── Step 3: Update an extras field ───────────────────────────────────────
  function setExtrasField(field, value) {
    setOrder((prev) => ({
      ...prev,
      extras: { ...prev.extras, [field]: value },
    }))
  }

  // ── Reset everything (e.g. "Start Over" button) ───────────────────────────
  function resetOrder() {
    setOrder(INITIAL_STATE)
  }

  return {
    order,
    setItemType,
    toggleProduct,
    setQuantity,
    setCustomerField,
    setExtrasField,
    resetOrder,
  }
}

// ── Helper: recalculate total from selectedProducts ───────────────────────────
function calcTotal(products) {
  return products.reduce((sum, p) => sum + p.price * p.quantity, 0)
}