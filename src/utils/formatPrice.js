// utils/formatPrice.js
// --------------------
// Formats a number as Philippine Peso currency string.
// Example: formatPrice(250) → "₱250.00"

export function formatPrice(amount) {
  // Guard: treat null/undefined/NaN as zero
  const value = Number(amount) || 0
  return `₱${value.toFixed(2)}`
}