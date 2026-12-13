import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n'
import './SaveTheDate.css'

const WEDDING_DATE = new Date('2027-02-15T11:23:00+05:30')
// After midnight IST the "Today is the day" message becomes a thank-you
const DAY_AFTER_WEDDING = new Date('2027-02-16T00:00:00+05:30')

const BURST_GLYPHS = ['❀', '✿', '❁', '✾', '🌸', '🌺']

type Burst = {
  id: number
  side: 'left' | 'right'
  glyph: string
  size: number
  startY: number
  travelX: number
  travelY: number
  rotate: number
  duration: number
  delay: number
}

const FlowerBurst = () => {
  const bursts = useMemo<Burst[]>(() => {
    const total = 28
    return Array.from({ length: total }, (_, i) => {
      const side = i % 2 === 0 ? 'left' : 'right'
      const horizontal = 140 + Math.random() * 180
      return {
        id: i,
        side,
        glyph: BURST_GLYPHS[i % BURST_GLYPHS.length],
        size: 16 + Math.random() * 18,
        startY: 20 + Math.random() * 60,
        travelX: side === 'left' ? horizontal : -horizontal,
        travelY: -(40 + Math.random() * 140),
        rotate: (Math.random() - 0.5) * 720,
        duration: 1.6 + Math.random() * 0.8,
        delay: Math.random() * 0.35,
      }
    })
  }, [])

  return (
    <div className="flower-burst" aria-hidden="true">
      {bursts.map((b) => (
        <span
          key={b.id}
          className={`burst-petal burst-${b.side}`}
          style={{
            fontSize: `${b.size}px`,
            top: `${b.startY}%`,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
            ['--tx' as never]: `${b.travelX}px`,
            ['--ty' as never]: `${b.travelY}px`,
            ['--rot' as never]: `${b.rotate}deg`,
          }}
        >
          {b.glyph}
        </span>
      ))}
    </div>
  )
}

type TimeLeft = {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** True from the muhurat (15 Feb 2027, 11:23 AM IST) onwards */
  over: boolean
  /** True from the day after the wedding onwards */
  dayAfter: boolean
}

const computeTimeLeft = (): TimeLeft => {
  const diff = WEDDING_DATE.getTime() - Date.now()
  if (diff <= 0) {
    const dayAfter = Date.now() >= DAY_AFTER_WEDDING.getTime()
    return { days: 0, hours: 0, minutes: 0, seconds: 0, over: true, dayAfter }
  }
  return {
    over: false,
    dayAfter: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

type Props = {
  revealed: boolean
  onReveal: () => void
}

const SaveTheDate = ({ revealed, onReveal }: Props) => {
  const { lang, t } = useLang()
  const [justRevealed, setJustRevealed] = useState(false)
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(computeTimeLeft())
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawing = useRef(false)

  useEffect(() => {
    if (timeLeft.dayAfter) return
    // Every second while counting down; then once a minute, to switch to the thank-you at midnight
    const id = setInterval(() => setTimeLeft(computeTimeLeft()), timeLeft.over ? 60_000 : 1000)
    return () => clearInterval(id)
  }, [timeLeft.over, timeLeft.dayAfter])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cancelled = false

    const draw = () => {
      if (cancelled) return
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Gold foil base
      const gradient = ctx.createLinearGradient(0, 0, w, h)
      gradient.addColorStop(0, '#a8790a')
      gradient.addColorStop(0.45, '#d4af37')
      gradient.addColorStop(0.75, '#b8860b')
      gradient.addColorStop(1, '#6b2737')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, w, h)

      // Diagonal sheen bands, like light catching foil
      ctx.save()
      ctx.globalAlpha = 0.12
      ctx.fillStyle = '#fffaf0'
      for (let x = -h; x < w; x += 46) {
        ctx.beginPath()
        ctx.moveTo(x, h)
        ctx.lineTo(x + h, 0)
        ctx.lineTo(x + h + 14, 0)
        ctx.lineTo(x + 14, h)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      // Inner border
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.55)'
      ctx.lineWidth = 1
      ctx.strokeRect(10.5, 10.5, w - 21, h - 21)

      // Text
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(74, 26, 37, 0.35)'
      ctx.shadowBlur = 4
      ctx.fillStyle = '#fffaf0'
      ctx.font = t.scratchTitleFont
      ctx.fillText(t.scratchTitle, w / 2, h / 2 - 10)
      ctx.font = t.scratchSubtitleFont
      ctx.fillStyle = 'rgba(255, 250, 240, 0.9)'
      ctx.fillText(t.scratchSubtitle, w / 2, h / 2 + 26)
      // Reset so scratching cuts clean circles
      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
    }

    // Draw once the site's fonts are ready, so the card doesn't fall back to a plain system font
    Promise.all([document.fonts.load(t.scratchTitleFont), document.fonts.load(t.scratchSubtitleFont)])
      .catch(() => undefined)
      .then(draw)

    return () => {
      cancelled = true
    }
    // Redrawn in the new language when the guest switches
  }, [t])

  const scratch = (x: number, y: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const px = x - rect.left
    const py = y - rect.top

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(px, py, 28, 0, Math.PI * 2)
    ctx.fill()

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let cleared = 0
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) cleared++
    }
    const ratio = cleared / (pixels.length / 16)
    if (ratio > 0.45) {
      setJustRevealed(true)
      onReveal()
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawing.current = true
    scratch(e.clientX, e.clientY)
  }
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return
    scratch(e.clientX, e.clientY)
  }
  const handlePointerUp = () => {
    isDrawing.current = false
  }

  return (
    <section className="save-date section">
      <p className="section-subtitle">{t.saveTheDate}</p>
      <h2 className="section-title">{t.ourBigDay}</h2>

      <div className="divider">
        <span className="divider-icon">✦</span>
      </div>

      <div className="scratch-wrap">
        <div className="scratch-card">
          <div className="scratch-reveal">
            <p className="date-day">{t.weddingDay}</p>
            <h3 className="date-main">{t.weddingDate}</h3>
            <p className="date-sub">{t.weddingPlace}</p>
          </div>
          {!revealed && (
            <canvas
              ref={canvasRef}
              className="scratch-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
          )}
        </div>
        {/* Burst only when scratched now, not when the reveal was remembered from an earlier visit */}
        {justRevealed && <FlowerBurst />}
      </div>

      {/* The countdown would give the date away, so show it only after the reveal */}
      {/* Hidden once the muhurat time arrives — there's nothing left to count down to */}
      {revealed && !timeLeft.over && (
        <div className="countdown">
          <p className="countdown-eyebrow">{t.countdownEyebrow}</p>
          <div className="days-hero">
            <span className="days-number">{t.num(timeLeft.days)}</span>
            <span className="days-label">{t.daysToGo(timeLeft.days)}</span>
          </div>
          <div className="hms-row">
            <div className="hms-item">
              <span className="hms-number">{t.num(String(timeLeft.hours).padStart(2, '0'))}</span>
              <span className="hms-label">{t.hours}</span>
            </div>
            <span className="hms-sep">:</span>
            <div className="hms-item">
              <span className="hms-number">{t.num(String(timeLeft.minutes).padStart(2, '0'))}</span>
              <span className="hms-label">{t.minutes}</span>
            </div>
            <span className="hms-sep">:</span>
            <div className="hms-item">
              <span className="hms-number">{t.num(String(timeLeft.seconds).padStart(2, '0'))}</span>
              <span className="hms-label">{t.seconds}</span>
            </div>
          </div>
        </div>
      )}

      {/* Takes the countdown's place from the muhurat onwards */}
      {revealed && timeLeft.over && (
        <div className="wedding-message" lang={lang}>
          <p className="wedding-message-title">{timeLeft.dayAfter ? t.afterTitle : t.todayTitle}</p>
          <p className="wedding-message-text">{timeLeft.dayAfter ? t.afterText : t.todayText}</p>
        </div>
      )}
    </section>
  )
}

export default SaveTheDate
