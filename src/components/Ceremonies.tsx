import type { GuestSide } from './GuestSidePrompt'
import { useLang, type Strings } from '../i18n'
import './Ceremonies.css'

type EventId = keyof Strings['events']

type Ceremony = {
  id: EventId
  /** Start time in IST, used for Add to Calendar */
  start: string
  durationHours: number
  mapUrl: string
  /** If set, only guests from this side see the event */
  side?: GuestSide
}

// Names, days, dates, times and venues for each language live in src/i18n.tsx
const ceremonies: Ceremony[] = [
  {
    id: 'groomHaldi',
    side: 'groom',
    start: '2027-02-14T10:00:00+05:30',
    durationHours: 3,
    mapUrl: 'https://maps.app.goo.gl/71JS7ABT9pyN22qEA?g_st=ac',
  },
  {
    id: 'brideHaldi',
    side: 'bride',
    start: '2027-02-14T11:00:00+05:30',
    durationHours: 3,
    mapUrl: 'https://maps.app.goo.gl/mxVdpQaZrhtoacwt9',
  },
  {
    id: 'marriage',
    start: '2027-02-15T11:23:00+05:30',
    durationHours: 4,
    mapUrl: 'https://maps.app.goo.gl/Z331PfyYtMkzTo486?g_st=ac',
  },
]

type EventText = Strings['events'][EventId]

// ---- Add to Calendar ----

/** 2027-02-14T04:30:00.000Z -> 20270214T043000Z */
const toCalendarStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

const eventTimes = (c: Ceremony) => {
  const start = new Date(c.start)
  const end = new Date(start.getTime() + c.durationHours * 60 * 60 * 1000)
  return { start: toCalendarStamp(start), end: toCalendarStamp(end) }
}

const eventTitle = (text: EventText, couple: string) => `${text.name} · ${couple}`

const isAppleMobile = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** iPhone/iPad open .ics files straight in the Calendar app; everyone else gets Google Calendar */
const calendarLink = (c: Ceremony, text: EventText, couple: string) => {
  const { start, end } = eventTimes(c)
  const details = `Map: ${c.mapUrl}`

  if (isAppleMobile()) {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dattatray & Pooja//Wedding//EN',
      'BEGIN:VEVENT',
      `UID:${start}-${c.id}@wedding`,
      `DTSTAMP:${toCalendarStamp(new Date())}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${eventTitle(text, couple)}`,
      `LOCATION:${text.venue}`,
      `DESCRIPTION:${details}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventTitle(text, couple),
    dates: `${start}/${end}`,
    details,
    location: text.venue,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

type Props = {
  guestSide: GuestSide | null
  /** Dates stay hidden until the Save the Date card is scratched */
  dateRevealed: boolean
  onChangeSide: () => void
}

const Ceremonies = ({ guestSide, dateRevealed, onChangeSide }: Props) => {
  const { t } = useLang()
  const couple = t.couple(guestSide === 'bride')
  // Hide the other side's events; if no side is chosen yet, show everything
  const visible = ceremonies.filter(
    (c) => !c.side || !guestSide || c.side === guestSide,
  )

  return (
    <section className="ceremonies section">
      <p className="section-subtitle">{t.weddingEvents}</p>
      <h2 className="section-title">{t.ceremonies}</h2>
      <div className="divider">
        <span className="divider-icon">✦</span>
      </div>

      {guestSide && (
        <p className="side-note">
          {t.showingHaldiFor(guestSide)} ·{' '}
          <button type="button" className="side-change" onClick={onChangeSide}>
            {t.change}
          </button>
        </p>
      )}

      <div className="timeline">
        {visible.map((c) => {
          const text = t.events[c.id]
          return (
          <div className="timeline-item" key={c.id}>
            <div className="ceremony-card">
              <div className="ceremony-header">
                <h3 className="ceremony-name">{text.name}</h3>
              </div>
              {dateRevealed ? (
                <>
                  <p className="ceremony-day">{text.day}</p>
                  <p className="ceremony-date">{text.date}</p>
                </>
              ) : (
                <>
                  <p className="ceremony-day">{t.dateLabel}</p>
                  <p className="ceremony-date ceremony-date-hidden">
                    {t.scratchToRevealDate}
                  </p>
                </>
              )}
              <p className="ceremony-time">{text.time}</p>
              <div className="ceremony-divider" />
              <p className="ceremony-venue">{text.venue}</p>
              <div className="ceremony-links">
                <a
                  href={c.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="map-link"
                >
                  <span className="map-pin">📍</span> {t.viewOnMap}
                </a>
                {dateRevealed && (
                  <a
                    href={calendarLink(c, text, couple)}
                    target="_blank"
                    rel="noreferrer"
                    className="map-link"
                  >
                    <span className="map-pin">📅</span> {t.addToCalendar}
                  </a>
                )}
              </div>
            </div>
          </div>
          )
        })}
      </div>
    </section>
  )
}

export default Ceremonies
