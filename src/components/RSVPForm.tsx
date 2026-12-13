import { useState } from 'react'
import type { GuestSide } from './GuestSidePrompt'
import { useLang } from '../i18n'
import './RSVPForm.css'

// Google Apps Script Web App endpoint (appends rows to the RSVP sheet)
const SUBMIT_URL =
  'https://script.google.com/macros/s/AKfycbyQx8vUq0x5XSWD5jXnDO1EFFJReEVmk1q_hxxNeJZHMAB4oF3u_8SGL6aeejfMzFsr/exec'

type Attending = 'yes' | 'maybe' | 'no'
// type Mood = 'food' | 'dancing' | 'love' | 'all'

// Errors are stored as codes and turned into text when shown, so they follow the language switch
type ErrorCode = 'nameRequired' | 'nameShort' | 'guestsRange'
type Errors = Partial<Record<'name' | 'guests', ErrorCode>>

// const MOODS: { value: Mood; label: string; icon: string }[] = [
//   { value: 'food', label: 'Food', icon: '🍽️' },
//   { value: 'dancing', label: 'Dancing', icon: '💃' },
//   { value: 'love', label: 'Love', icon: '💖' },
//   { value: 'all', label: 'All of it', icon: '✨' },
// ]

const MIN_GUESTS = 1
const MAX_GUESTS = 10

// Remembers that this browser already sent an RSVP, so a returning guest isn't shown a blank form
const RSVP_SENT_KEY = 'wedding-rsvp-sent'

type SentRsvp = { name: string; attending: Attending }

const getSentRsvp = (): SentRsvp | null => {
  try {
    const raw = localStorage.getItem(RSVP_SENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return typeof parsed?.name === 'string' ? (parsed as SentRsvp) : null
  } catch {
    return null
  }
}

const saveSentRsvp = (sent: SentRsvp | null) => {
  try {
    if (sent) localStorage.setItem(RSVP_SENT_KEY, JSON.stringify(sent))
    else localStorage.removeItem(RSVP_SENT_KEY)
  } catch {
    /* storage unavailable — the thank-you only lasts for this visit */
  }
}

const validate = (name: string, guests: number, attending: Attending): Errors => {
  const errs: Errors = {}
  if (!name.trim()) errs.name = 'nameRequired'
  else if (name.trim().length < 2) errs.name = 'nameShort'

  // Guest count only matters for people who are coming
  if (
    attending !== 'no' &&
    (!Number.isInteger(guests) || guests < MIN_GUESTS || guests > MAX_GUESTS)
  ) {
    errs.guests = 'guestsRange'
  }
  return errs
}

type Props = {
  guestSide: GuestSide | null
  /** The deadline hints at the wedding month, so hide it until the card is scratched */
  dateRevealed: boolean
}

const RSVPForm = ({ guestSide, dateRevealed }: Props) => {
  const { t } = useLang()
  const errorText = (code: ErrorCode) =>
    code === 'nameRequired'
      ? t.errNameRequired
      : code === 'nameShort'
        ? t.errNameShort
        : t.errGuests(MIN_GUESTS, MAX_GUESTS)
  const [name, setName] = useState('')
  const [attending, setAttending] = useState<Attending>('yes')
  const [guests, setGuests] = useState(1)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  // A reply sent from this browser earlier (or just now) shows the thank-you instead of the form
  const [sent, setSent] = useState<SentRsvp | null>(getSentRsvp)
  const [submitError, setSubmitError] = useState(false)

  // Families often share one phone, so let them send another reply
  const startNewResponse = () => {
    saveSentRsvp(null)
    setSent(null)
    setName('')
    setAttending('yes')
    setGuests(1)
    setErrors({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('[RSVP] submit triggered')

    const errs = validate(name, guests, attending)
    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      console.warn('[RSVP] validation failed', errs)
      return
    }

    const payload = {
      name: name.trim(),
      attending,
      guests: attending === 'no' ? 0 : guests,
      side: guestSide ?? '',
      submittedAt: new Date().toISOString(),
    }
    console.log('[RSVP] payload', payload)

    setSubmitting(true)
    setSubmitError(false)
    try {
      if (!SUBMIT_URL) {
        console.warn('[RSVP] no SUBMIT_URL configured, simulating success')
        await new Promise((r) => setTimeout(r, 500))
      } else {
        // Apps Script /exec redirects to script.googleusercontent.com. To
        // survive the redirect AND avoid CORS preflight, we POST the JSON as
        // url-encoded form data with text/plain content-type, which fetch
        // treats as a "simple request" (no OPTIONS preflight).
        const body = new URLSearchParams({ payload: JSON.stringify(payload) })
        console.log('[RSVP] POSTing to', SUBMIT_URL)
        await fetch(SUBMIT_URL, {
          method: 'POST',
          mode: 'no-cors',
          body,
        })
        console.log('[RSVP] fetch resolved')
      }
      const reply = { name: payload.name, attending }
      saveSentRsvp(reply)
      setSent(reply)
    } catch (err) {
      setSubmitError(true)
      console.error('[RSVP] submit failed:', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <section className="rsvp section" id="rsvp">
        <div className="rsvp-thank">
          <div className="rsvp-check">✓</div>
          <h2 className="section-title">{t.thankYou(sent.name)}</h2>
          <p className="rsvp-thank-text">
            {t.responseRecorded}
            <br />
            {sent.attending === 'no' ? t.thanksDeclined : t.thanksComing}
          </p>
          <p className="rsvp-sign">
            — {t.couple(guestSide === 'bride')}
          </p>
          <button type="button" className="rsvp-another" onClick={startNewResponse}>
            {t.replyAnother}
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="rsvp section" id="rsvp">
      <p className="section-subtitle">{t.rsvp}</p>
      <h2 className="section-title">{t.willYouBeThere}</h2>
      <div className="divider">
        <span className="divider-icon">✦</span>
      </div>
      {dateRevealed && (
        <p className="rsvp-deadline">{t.rsvpDeadline}</p>
      )}

      <form onSubmit={handleSubmit} className="rsvp-form" noValidate>
        <div className="rsvp-field">
          <label htmlFor="rsvp-name">{t.yourName}</label>
          <input
            id="rsvp-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.yourNamePlaceholder}
            autoComplete="name"
            required
            aria-invalid={!!errors.name}
          />
          {errors.name && <span className="rsvp-error">{errorText(errors.name)}</span>}
        </div>


        <div className="rsvp-row">
          <div className="rsvp-field">
            <label htmlFor="rsvp-attending">{t.attendingLabel}</label>
            <select
              id="rsvp-attending"
              value={attending}
              onChange={(e) => setAttending(e.target.value as Attending)}
            >
              <option value="yes">{t.attendingYes}</option>
              <option value="maybe">{t.attendingMaybe}</option>
              <option value="no">{t.attendingNo}</option>
            </select>
          </div>

          {attending !== 'no' && (
            <div className="rsvp-field">
              <label htmlFor="rsvp-guests">{t.guestsLabel}</label>
              <input
                id="rsvp-guests"
                type="number"
                inputMode="numeric"
                min={MIN_GUESTS}
                max={MAX_GUESTS}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                aria-invalid={!!errors.guests}
              />
              {errors.guests && <span className="rsvp-error">{errorText(errors.guests)}</span>}
            </div>
          )}
        </div>

        {submitError && <p className="rsvp-submit-error">{t.errSubmit}</p>}

        <button type="submit" className="btn rsvp-submit" disabled={submitting}>
          {submitting ? t.sending : t.send}
        </button>
      </form>
    </section>
  )
}

export default RSVPForm
