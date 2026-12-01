import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

interface ModalProps {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  className?: string
  hideClose?: boolean
  closeVariant?: 'icon' | 'text'
}

let openModalStack: symbol[] = []

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'md',
  className = '',
  hideClose = false,
  closeVariant = 'icon',
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const idRef = useRef<symbol>(Symbol('modal'))
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const id = idRef.current
    const previousOverflow = document.body.style.overflow
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null

    openModalStack.push(id)
    if (openModalStack.length === 1) {
      document.body.style.overflow = 'hidden'
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openModalStack[openModalStack.length - 1] === id) {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    document.addEventListener('keydown', handleKey)

    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 30)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKey)
      openModalStack = openModalStack.filter((entry) => entry !== id)
      if (openModalStack.length === 0) {
        document.body.style.overflow = previousOverflow
      }
      restoreFocusRef.current?.focus?.()
    }
  }, [])

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={panelRef}
        className={`modal modal--${size} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="modal__head">
          <div>
            <h2 className="modal__title">{title}</h2>
            {subtitle ? <p className="modal__subtitle">{subtitle}</p> : null}
          </div>
          {hideClose ? null : closeVariant === 'text' ? (
            <button
              type="button"
              className="modal__close-text"
              onClick={onClose}
            >
              Tutup
            </button>
          ) : (
            <button type="button" className="modal__close" aria-label="Tutup dialog" onClick={onClose}>
              <Icon name="close" size={14} strokeWidth={2} />
            </button>
          )}
        </div>
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  )
}
