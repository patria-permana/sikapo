import { useId } from 'react'
import { Icon } from './Icon'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  className?: string
  disabled?: boolean
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  className = '',
  disabled = false,
}: SelectFieldProps) {
  const id = useId()

  return (
    <div className={`select-field ${className}`.trim()}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={14} className="select-field__icon" />
    </div>
  )
}
