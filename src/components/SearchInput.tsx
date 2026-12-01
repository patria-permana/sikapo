import { Icon } from './Icon'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel?: string
  className?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = '',
}: SearchInputProps) {
  return (
    <div className={`search ${className}`.trim()}>
      <Icon name="search" size={16} className="search__icon" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="search__clear"
          aria-label="Bersihkan pencarian"
          onClick={() => onChange('')}
        >
          <Icon name="close" size={12} />
        </button>
      ) : null}
    </div>
  )
}
