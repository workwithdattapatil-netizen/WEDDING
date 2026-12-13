import { useEffect, useRef } from 'react'
import { LangToggle, useLang } from '../i18n'
import './GuestSidePrompt.css'

export type GuestSide = 'bride' | 'groom'

export const GUEST_SIDE_KEY = 'wedding-guest-side'

export const getGuestSide = (): GuestSide | null => {
  try {
    const value = localStorage.getItem(GUEST_SIDE_KEY)
    return value === 'bride' || value === 'groom' ? value : null
  } catch {
    return null
  }
}

export const saveGuestSide = (side: GuestSide) => {
  try {
    localStorage.setItem(GUEST_SIDE_KEY, side)
  } catch {
    /* storage unavailable (e.g. private mode) — remember for this visit only */
  }
}

type Props = {
  open: boolean
  onChoose: (side: GuestSide) => void
  /** Only passed when a side is already chosen, so the guest can back out of changing it */
  onClose?: () => void
}

const GuestSidePrompt = ({ open, onChoose, onClose }: Props) => {
  const { t } = useLang()
  const cardRef = useRef<HTMLDivElement | null>(null)

  // Lock page scroll while open
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  // Move focus into the dialog, keep Tab inside it, and let Escape close it when allowed
  useEffect(() => {
    if (!open) return
    const card = cardRef.current
    if (!card) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const focusables = () => Array.from(card.querySelectorAll<HTMLElement>('button'))
    focusables()[0]?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="side-prompt-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="side-prompt-title"
      aria-describedby="side-prompt-question"
    >
      <div className="side-prompt-card" ref={cardRef}>
        {onClose && (
          <button type="button" className="side-prompt-close" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        )}
        <span className="side-prompt-flower" aria-hidden="true">❀</span>
        <h2 id="side-prompt-title" className="side-prompt-title">{t.welcome}</h2>
        <p id="side-prompt-question" className="side-prompt-question">
          {t.sideQuestion}
        </p>

        <div className="divider" aria-hidden="true">
          <span className="divider-icon">❦</span>
        </div>

        <div className="side-prompt-options">
          <button type="button" className="side-prompt-btn" onClick={() => onChoose('bride')}>
            <span className="side-prompt-name">{t.brideName}</span>
            <span className="side-prompt-label">{t.bridesSide}</span>
          </button>
          <button type="button" className="side-prompt-btn" onClick={() => onChoose('groom')}>
            <span className="side-prompt-name">{t.groomName}</span>
            <span className="side-prompt-label">{t.groomsSide}</span>
          </button>
        </div>

        <LangToggle className="side-prompt-lang" />
      </div>
    </div>
  )
}

export default GuestSidePrompt
