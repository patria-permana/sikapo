import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'success' | 'outline' | 'danger-outline' | 'ghost' | 'white'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'sm' | 'xs'
  icon?: IconName
  iconRight?: IconName
  block?: boolean
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  block = false,
  loading = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'btn',
        `btn--${variant}`,
        size !== 'md' ? `btn--${size}` : '',
        block ? 'btn--block' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="spinner" aria-hidden="true" />
      ) : icon ? (
        <Icon name={icon} size={size === 'md' ? 17 : 15} />
      ) : null}
      <span>{children}</span>
      {iconRight ? <Icon name={iconRight} size={size === 'md' ? 16 : 14} /> : null}
    </button>
  )
}
