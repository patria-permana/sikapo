export function ProgressBar({
  value,
  tone = 'green',
  label,
}: {
  value: number
  tone?: 'green' | 'blue' | 'amber' | 'red'
  label?: string
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0))
  return (
    <div className={`progress progress--${tone}`}>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={label}
      >
        <span className="progress__fill" style={{ width: `${clamped}%` }} />
      </div>
      {label ? <span className="progress__label">{label}</span> : null}
    </div>
  )
}
