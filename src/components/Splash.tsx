import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import mandala from '../assets/mandala.svg'
import './Splash.css'

type Props = {
  onDone: () => void
}

const FADE_MS = 900

/**
 * Opening screen: parchment with mandalas and Lord Ganesha.
 * The guest taps to open, which also lets the background music start.
 */
const Splash = ({ onDone }: Props) => {
  const { t } = useLang()
  const [leaving, setLeaving] = useState(false)
  const buttonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    buttonRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(onDone, FADE_MS)
    return () => window.clearTimeout(timer)
  }, [leaving, onDone])

  return (
    <div className={`splash${leaving ? ' splash--leaving' : ''}`}>
      <img src={mandala} alt="" aria-hidden="true" className="splash-mandala splash-mandala--top" />
      <img src={mandala} alt="" aria-hidden="true" className="splash-mandala splash-mandala--bottom" />
      <img src={mandala} alt="" aria-hidden="true" className="splash-mandala splash-mandala--left" />
      <img src={mandala} alt="" aria-hidden="true" className="splash-mandala splash-mandala--right" />

      <button
        ref={buttonRef}
        type="button"
        className="splash-open"
        onClick={() => setLeaving(true)}
        aria-label={t.splashOpen}
      >
        <span className="splash-ganesh">
          <img src={mandala} alt="" aria-hidden="true" className="splash-ring" />
          <img src="/Vianyak%20png.png" alt={t.ganeshaAlt} className="splash-ganesh-img" />
        </span>
        <span className="splash-mantra" lang="sa">ॐ श्री गणेशाय नमः</span>
        <span className="splash-hint">{t.splashOpen}</span>
      </button>
    </div>
  )
}

export default Splash
