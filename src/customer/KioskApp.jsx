// customer/KioskApp.jsx
// ----------------------
// Customer shell — controls step flow and dialog/modal sequencing.
//
// Confirmation flow (Step 4 → Step 5):
//   Step 4 "Generate QR" button
//     → PreConfirmDialog ("are you sure?")
//       → [cancel] stay on Step 4
//       → [confirm] OrderConfirmModal ("order ready! here's what to do next")
//         → [close] go to Step 5 (QR code)

import { useState } from 'react'
import { useOrderBuilder } from '../hooks/useOrderBuilder'
import ProgressBar from './components/ProgressBar'
import PreConfirmDialog from './components/PreConfirmDialog'
import OrderConfirmModal from './components/OrderConfirmModal'
import Step1_ItemType from './steps/Step1_ItemType'
import Step2_ProductSelect from './steps/Step2_ProductSelect'
import Step3_OrderForm from './steps/Step3_OrderForm'
import Step4_OrderSummary from './steps/Step4_OrderSummary'
import Step5_QRCode from './steps/Step5_QRCode'

export default function KioskApp() {
  const [step, setStep] = useState(1)

  // Two-stage confirmation state
  // Stage 0: nothing showing
  // Stage 1: PreConfirmDialog ("are you sure?")
  // Stage 2: OrderConfirmModal ("order confirmed, here's what to do")
  const [confirmStage, setConfirmStage]     = useState(0)
  const [pendingOrderRef, setPendingOrderRef] = useState('')

  const {
    order,
    setItemType,
    toggleProduct,
    setQuantity,
    setCustomerField,
    setExtrasField,
    resetOrder,
  } = useOrderBuilder()

  function next() { setStep((s) => Math.min(s + 1, 5)); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  function back() { setStep((s) => Math.max(s - 1, 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  // Step 4 → open "are you sure?" dialog (Stage 1)
  function handleRequestConfirm() {
    setConfirmStage(1)
  }

  // PreConfirmDialog "Yes" → generate ref and show OrderConfirmModal (Stage 2)
  function handlePreConfirmAccept() {
    const ref = `BB-${new Date().toISOString().slice(2,10).replace(/-/g,'')}-${Math.random().toString(36).toUpperCase().slice(2,6)}`
    setPendingOrderRef(ref)
    setConfirmStage(2)
  }

  // PreConfirmDialog "Not yet" → close dialog, stay on Step 4
  function handlePreConfirmCancel() {
    setConfirmStage(0)
  }

  // OrderConfirmModal "View My QR Code" → close modal, go to Step 5
  function handleModalClose() {
    setConfirmStage(0)
    setStep(5)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // "Start New Order" — full reset
  function handleReset() {
    resetOrder()
    setStep(1)
    setConfirmStage(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="kiosk-shell">
      <header className="kiosk-header">
        <h1 className="kiosk-logo">Bloom <span>&amp;</span> Brew</h1>
        <p className="kiosk-tagline">Pre-Order Kiosk</p>
      </header>

      <ProgressBar currentStep={step} />

      <main className="kiosk-main">
        {step === 1 && (
          <Step1_ItemType
            selectedType={order.itemType}
            onSelect={setItemType}
            onNext={next}
          />
        )}
        {step === 2 && (
          <Step2_ProductSelect
            selectedProducts={order.selectedProducts}
            onToggle={toggleProduct}
            onQuantityChange={setQuantity}
            totalPrice={order.totalPrice}
            onBack={back}
            onNext={next}
          />
        )}
        {step === 3 && (
          <Step3_OrderForm
            itemType={order.itemType}
            customer={order.customer}
            extras={order.extras}
            onCustomerChange={setCustomerField}
            onExtrasChange={setExtrasField}
            onBack={back}
            onNext={next}
          />
        )}
        {step === 4 && (
          <Step4_OrderSummary
            order={order}
            onBack={back}
            onConfirm={handleRequestConfirm}   /* opens PreConfirmDialog */
          />
        )}
        {step === 5 && (
          <Step5_QRCode
            order={order}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Stage 1 — "Are you sure?" */}
      {confirmStage === 1 && (
        <PreConfirmDialog
          order={order}
          onConfirm={handlePreConfirmAccept}
          onCancel={handlePreConfirmCancel}
        />
      )}

      {/* Stage 2 — "Order ready! Here's what to do next" */}
      {confirmStage === 2 && (
        <OrderConfirmModal
          orderRef={pendingOrderRef}
          onClose={handleModalClose}
        />
      )}

      <footer className="kiosk-footer">
        <p>Questions? Message us on Messenger 💬</p>
      </footer>
    </div>
  )
}