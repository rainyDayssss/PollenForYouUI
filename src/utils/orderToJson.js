// utils/orderToJson.js
// --------------------
// Converts the accumulated order state (from useOrderBuilder)
// into a clean, structured JSON object ready to be encoded into a QR code.
//
// This JSON is what the shop owner will read when the customer shows the QR.

import { formatPrice } from './formatPrice'

/**
 * buildOrderJson(orderState) → structured order object
 *
 * @param {object} orderState - the full order accumulated across all steps
 * @returns {object} - clean JSON suitable for QR encoding
 */
export function buildOrderJson(orderState) {
  const {
    itemType,
    selectedProducts,
    customer,
    extras,
    totalPrice,
  } = orderState

  // Calculate 50% downpayment amount
  const downpayment = totalPrice * 0.5

  return {
    // ── Order Meta ───────────────────────────────────────────────────────────
    orderRef: generateOrderRef(),           // short human-readable reference
    timestamp: new Date().toISOString(),    // ISO 8601 timestamp
    system: 'Bloom & Brew Pre-Order Kiosk',

    // ── Item & Products ──────────────────────────────────────────────────────
    itemType,                               // e.g. "Flower + Coffee"
    products: selectedProducts.map((p) => ({
      id: p.id,
      name: p.name,
      unitPrice: formatPrice(p.price),
      quantity: p.quantity,
      subtotal: formatPrice(p.price * p.quantity),
    })),

    // ── Customer Info ────────────────────────────────────────────────────────
    customer: {
      name: customer.name,
      receiverName: customer.receiverName,
      receiverContact: customer.receiverContact,
      deliveryAddress: customer.address,
      deliveryDate: customer.deliveryDate,
      bookingTime: customer.bookingTime,
    },

    // ── Extras / Add-ons ────────────────────────────────────────────────────
    extras: {
      flowerChoice: extras.flowerChoice || null,
      coffeeType: extras.coffeeType || null,       // e.g. "Latte", "Americano"
      hotOrIced: extras.hotOrIced || null,          // "Hot" | "Iced"
      cardMessage: extras.cardMessage || null,      // FREE message on card
      bottlesForTravellers: extras.bottles || 'No',
      additionalNotes: extras.notes || null,
    },

    // ── Pricing & Payment ────────────────────────────────────────────────────
    pricing: {
      totalPrice: formatPrice(totalPrice),
      downpayment50pct: formatPrice(downpayment),
      paymentOptions: ['GCash', 'Bank Transfer'],
      paymentNote:
        'Pre-orders require 50% downpayment. Rush orders require full payment. Payment is NOT processed in this app — pay via GCash or Bank Transfer and confirm via Messenger.',
    },
  }
}

/**
 * Generates a short, readable order reference.
 * Format: BB-YYMMDD-XXXX  (e.g. BB-240315-A3F2)
 */
function generateOrderRef() {
  const now = new Date()
  const datePart = now.toISOString().slice(2, 10).replace(/-/g, '') // YYMMDD
  const randPart = Math.random().toString(36).toUpperCase().slice(2, 6)
  return `BB-${datePart}-${randPart}`
}