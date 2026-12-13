import type { GuestSide } from './GuestSidePrompt'
import { useLang } from '../i18n'
import './Footer.css'

type Props = {
  guestSide: GuestSide | null
  dateRevealed: boolean
}

const Footer = ({ guestSide, dateRevealed }: Props) => {
  const { t } = useLang()

  return (
    <footer className="footer">
      <div className="footer-ornament">❦</div>

      <h3 className="footer-couple">{t.couple(guestSide === 'bride')}</h3>
      <p className="footer-date">{dateRevealed ? t.footerDate : '✦ · ✦ · ✦'}</p>

      <div className="footer-divider">
        <span className="footer-divider-icon">✦</span>
      </div>

      <p className="footer-thanks">
        {t.footerThanks1}
        <br />
        {t.footerThanks2}
      </p>

      <p className="footer-credit">
        {t.footerCredit} <span className="heart">♥</span> {t.footerCreditBy}
      </p>
    </footer>
  )
}

export default Footer
