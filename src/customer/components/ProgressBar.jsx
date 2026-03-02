// customer/components/ProgressBar.jsx
// -------------------------------------
// Shows the customer which step they're on out of 5.
// Large enough to be readable on a kiosk screen.

const STEPS = [
  { num: 1, label: 'Item Type' },
  { num: 2, label: 'Products' },
  { num: 3, label: 'Your Info' },
  { num: 4, label: 'Review' },
  { num: 5, label: 'QR Code' },
]

export default function ProgressBar({ currentStep }) {
  return (
    <nav className="progress-bar" aria-label="Order steps">
      {STEPS.map((step, idx) => {
        const isDone = currentStep > step.num
        const isActive = currentStep === step.num

        return (
          <div key={step.num} className="progress-bar__item">
            {/* Step circle */}
            <div
              className={`progress-bar__circle
                ${isDone ? 'progress-bar__circle--done' : ''}
                ${isActive ? 'progress-bar__circle--active' : ''}
              `}
              aria-current={isActive ? 'step' : undefined}
            >
              {isDone ? '✓' : step.num}
            </div>
            {/* Step label */}
            <span className="progress-bar__label">{step.label}</span>
            {/* Connector line — not after last item */}
            {idx < STEPS.length - 1 && (
              <div className={`progress-bar__line ${isDone ? 'progress-bar__line--done' : ''}`} />
            )}
          </div>
        )
      })}
    </nav>
  )
}