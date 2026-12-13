import { useCallback, useState } from 'react'
import Header from './components/Header'
import SaveTheDate from './components/SaveTheDate'
import Ceremonies from './components/Ceremonies'
import RSVPForm from './components/RSVPForm'
import Footer from './components/Footer'
import FallingFlowers from './components/FallingFlowers'
import BackgroundMusic from './components/BackgroundMusic'
import GuestSidePrompt, {
  getGuestSide,
  saveGuestSide,
  type GuestSide,
} from './components/GuestSidePrompt'
import { useRevealOnScroll } from './useRevealOnScroll'
import { LangFab } from './i18n'
import './App.css'

const DATE_REVEALED_KEY = 'wedding-date-revealed'

const getDateRevealed = () => {
  try {
    return localStorage.getItem(DATE_REVEALED_KEY) === 'true'
  } catch {
    return false
  }
}

function App() {
  const [guestSide, setGuestSide] = useState(getGuestSide)
  // Ask on the first visit; afterwards only when the guest taps "Change"
  const [sidePromptOpen, setSidePromptOpen] = useState(() => getGuestSide() === null)
  // Dates stay hidden until the Save the Date card is scratched (remembered across visits)
  const [dateRevealed, setDateRevealed] = useState(getDateRevealed)

  const chooseSide = (side: GuestSide) => {
    saveGuestSide(side)
    setGuestSide(side)
    setSidePromptOpen(false)
  }

  const closeSidePrompt = useCallback(() => setSidePromptOpen(false), [])

  // Sections below the header fade in as the guest scrolls to them
  useRevealOnScroll('.invitation > .section, .invitation > .footer')

  const revealDate = () => {
    if (dateRevealed) return
    try {
      localStorage.setItem(DATE_REVEALED_KEY, 'true')
    } catch {
      /* storage unavailable — reveal for this visit only */
    }
    setDateRevealed(true)
  }

  return (
    <div className="invitation">
      <GuestSidePrompt
        open={sidePromptOpen}
        onChoose={chooseSide}
        onClose={guestSide ? closeSidePrompt : undefined}
      />
      <LangFab />
      <FallingFlowers />
      <BackgroundMusic />
      <Header guestSide={guestSide} />
      <SaveTheDate revealed={dateRevealed} onReveal={revealDate} />
      <Ceremonies
        guestSide={guestSide}
        dateRevealed={dateRevealed}
        onChangeSide={() => setSidePromptOpen(true)}
      />
      <RSVPForm guestSide={guestSide} dateRevealed={dateRevealed} />
      <Footer guestSide={guestSide} dateRevealed={dateRevealed} />
    </div>
  )
}

export default App
