import type { GuestSide } from './GuestSidePrompt'
import { useLang } from '../i18n'
import mandala from '../assets/mandala.svg'
import './Header.css'

type Props = {
  guestSide: GuestSide | null
}

const Header = ({ guestSide }: Props) => {
  const { t } = useLang()
  // Bride's side guests see the bride's name first; everyone else sees the groom first
  const brideFirst = guestSide === 'bride'

  const groom = (
    <>
      <h1 className="groom-name">{t.groomName}</h1>
      <p className="parents-line">{t.groomParents}</p>
    </>
  )

  const bride = (
    <>
      <h1 className="bride-name">{t.brideName}</h1>
      <p className="parents-line">{t.brideParents}</p>
    </>
  )

  return (
    <header className="header">
      <div className="header-bg-pattern" />

      <div className="ganesh-wrap">
        <img src={mandala} alt="" aria-hidden="true" className="ganesh-mandala" />
        <img
          src="/Vianyak%20png.png"
          alt={t.ganeshaAlt}
          className="ganesh-icon"
        />
      </div>

      <p className="sanskrit-line">
        वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ
      </p>
      <p className="sanskrit-line">
        निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा
      </p>

      <div className="divider">
        <span className="divider-icon">❦</span>
      </div>

      <p className="invite-text">
        {t.blessingsBefore}
        <em>{t.blessingsGanesha}</em>
        {t.blessingsAfter}
        <br />
        {t.blessingsLine2}
      </p>

      <p className="request-line">{t.requestLine}</p>

      <div className="couple-block">
        {brideFirst ? bride : groom}

        <div className="amp-row">
          <span className="amp-line" />
          <span className="amp-glyph">{t.amp}</span>
          <span className="amp-line" />
        </div>

        {brideFirst ? groom : bride}
      </div>

      <div className="floral-corner top-left">❀</div>
      <div className="floral-corner top-right">❀</div>
      <div className="floral-corner bottom-left">❀</div>
      <div className="floral-corner bottom-right">❀</div>
    </header>
  )
}

export default Header
