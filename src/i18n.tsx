import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'mr'
type Side = 'bride' | 'groom'

const LANG_KEY = 'wedding-lang'

/** 0-9 -> ०-९ */
const toDevanagariDigits = (s: string) => s.replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)])

const en = {
  langSwitchLabel: 'मराठी',
  langSwitchAria: 'मराठीत पाहा (View in Marathi)',
  num: (s: string | number) => String(s),

  // Bride/groom popup
  welcome: 'Welcome!',
  sideQuestion: "Are you from the bride's side or the groom's side?",
  bridesSide: "Bride's Side",
  groomsSide: "Groom's Side",
  close: 'Close',

  // Names
  groomName: 'Dattatray',
  brideName: 'Pooja',
  amp: '&',
  couple: (brideFirst: boolean): string => (brideFirst ? 'Pooja & Dattatray' : 'Dattatray & Pooja'),
  groomParents: 'Son of Mr. Shamrao Patil & Mrs. Sunanda Patil',
  brideParents: 'Daughter of Mr. Ulhas Kesarkar & Mrs. Priyanka Kesarkar',

  // Header
  ganeshaAlt: 'Lord Ganesha',
  splashOpen: 'Tap to open the invitation',
  // Line 1 is: blessingsBefore + <em>blessingsGanesha</em> + blessingsAfter
  blessingsBefore: 'With the blessings of ',
  blessingsGanesha: 'Lord Ganesha',
  blessingsAfter: '',
  blessingsLine2: 'and our beloved elders',
  requestLine: 'we joyfully invite you to the wedding of',

  // Save the date
  saveTheDate: 'Save the Date',
  ourBigDay: 'Our Big Day',
  weddingDay: 'Monday',
  weddingDate: '15th February 2027',
  weddingPlace: 'Ponda, Goa',
  scratchTitle: 'Scratch to reveal',
  scratchSubtitle: '✦  O U R   W E D D I N G   D A T E  ✦',
  scratchTitleFont: '34px "Great Vibes", cursive',
  scratchSubtitleFont: '600 13px "Cormorant Garamond", serif',
  countdownEyebrow: 'Counting down to our big day',
  daysToGo: (days: number) => `${days === 1 ? 'day' : 'days'} to go`,
  hours: 'Hours',
  minutes: 'Min',
  seconds: 'Sec',
  todayTitle: 'Today is the day! 🎉',
  todayText: 'The muhurat has begun. Thank you for being part of our celebration.',
  afterTitle: 'Thank you',
  afterText: 'for celebrating with us. Your love and blessings mean the world to us.',

  // Ceremonies
  weddingEvents: 'Wedding Events',
  ceremonies: 'Ceremonies',
  showingHaldiFor: (side: Side) => `Showing Haldi for the ${side === 'bride' ? "bride's" : "groom's"} side`,
  change: 'Change',
  dateLabel: 'Date',
  scratchToRevealDate: 'Scratch the card above to reveal ✦',
  viewOnMap: 'View on Map',
  addToCalendar: 'Add to Calendar',
  events: {
    groomHaldi: {
      name: 'Haldi',
      day: 'Sunday',
      date: '14th February 2027',
      time: '9:00 AM onwards',
      venue: 'Patil Residence',
    },
    brideHaldi: {
      name: 'Haldi',
      day: 'Sunday',
      date: '14th February 2027',
      time: '10:00 AM onwards',
      venue: 'Kesarkar Residence',
    },
    marriage: {
      name: 'Marriage',
      day: 'Monday',
      date: '15th February 2027',
      time: '11:23 AM onwards',
      venue: 'Wedding Hall',
    },
  },

  // RSVP
  rsvp: 'RSVP',
  willYouBeThere: 'Will you be there?',
  rsvpDeadline: 'Kindly let us know by 1st February 2027.',
  yourName: 'Your Name',
  yourNamePlaceholder: 'Your name',
  attendingLabel: 'Attending?',
  attendingYes: 'Joyfully accepts',
  attendingMaybe: 'Trying my best',
  attendingNo: 'Regretfully declines',
  guestsLabel: 'Number of guests',
  send: 'Send RSVP',
  sending: 'Sending…',
  errNameRequired: 'Name is required',
  errNameShort: 'Please tell us your full name',
  errGuests: (min: number, max: number) => `${min}–${max} guests`,
  errSubmit: 'Could not send right now. Please try again.',
  thankYou: (name: string) => `Thank You, ${name}!`,
  responseRecorded: 'Your response has been recorded.',
  thanksComing: "We can't wait to celebrate with you.",
  thanksDeclined: 'You will be missed — thank you for your blessings.',
  replyAnother: 'Reply for someone else',

  // Footer
  footerDate: '15 · 02 · 2027',
  footerThanks1: 'With love and gratitude,',
  footerThanks2: 'we await your blessings on our special day.',
  footerCredit: 'Designed with',
  footerCreditBy: 'by Datta',

  // Music
  unmuteMusic: 'Unmute background music',
  muteMusic: 'Mute background music',
}

export type Strings = typeof en

// Marathi text. Worth having a native speaker read through it once before sending.
const mr: Strings = {
  langSwitchLabel: 'English',
  langSwitchAria: 'View in English',
  num: (s) => toDevanagariDigits(String(s)),

  welcome: 'स्वागत आहे!',
  sideQuestion: 'आपण वधूपक्षाकडून आहात की वरपक्षाकडून?',
  bridesSide: 'वधूपक्ष',
  groomsSide: 'वरपक्ष',
  close: 'बंद करा',

  groomName: 'दत्तात्रय',
  brideName: 'पूजा',
  amp: 'व',
  couple: (brideFirst) => (brideFirst ? 'पूजा व दत्तात्रय' : 'दत्तात्रय व पूजा'),
  groomParents: 'श्री. शामराव पाटील व सौ. सुनंदा पाटील यांचे चिरंजीव',
  brideParents: 'श्री. उल्हास केसरकर व सौ. प्रियंका केसरकर यांची कन्या',

  ganeshaAlt: 'श्री गणेश',
  splashOpen: 'निमंत्रण उघडण्यासाठी स्पर्श करा',
  blessingsBefore: '',
  blessingsGanesha: 'श्री गणेशाच्या',
  blessingsAfter: ' कृपेने',
  blessingsLine2: 'आणि वडीलधाऱ्यांच्या आशीर्वादाने',
  requestLine: 'शुभविवाहाचे सस्नेह निमंत्रण',

  saveTheDate: 'तारीख लक्षात ठेवा',
  ourBigDay: 'आमचा शुभदिन',
  weddingDay: 'सोमवार',
  weddingDate: '१५ फेब्रुवारी २०२७',
  weddingPlace: 'फोंडा, गोवा',
  scratchTitle: 'खरवडा आणि पाहा',
  scratchSubtitle: '✦  आमच्या विवाहाची तारीख  ✦',
  scratchTitleFont: '30px "Tiro Devanagari Marathi", serif',
  scratchSubtitleFont: '14px "Tiro Devanagari Marathi", serif',
  countdownEyebrow: 'आमच्या शुभदिनाची उलटगणती',
  daysToGo: () => 'दिवस बाकी',
  hours: 'तास',
  minutes: 'मिनिटे',
  seconds: 'सेकंद',
  todayTitle: 'आज शुभविवाह! 🎉',
  todayText: 'शुभमुहूर्त सुरू झाला आहे. आमच्या आनंदात सहभागी झाल्याबद्दल मनःपूर्वक धन्यवाद.',
  afterTitle: 'मनःपूर्वक धन्यवाद',
  afterText: 'आमच्या आनंदात सहभागी झाल्याबद्दल. आपले प्रेम आणि आशीर्वाद आमच्यासाठी अनमोल आहेत.',

  weddingEvents: 'विवाह कार्यक्रम',
  ceremonies: 'सोहळे',
  showingHaldiFor: (side) => `${side === 'bride' ? 'वधूपक्षाची' : 'वरपक्षाची'} हळद दाखवत आहोत`,
  change: 'बदला',
  dateLabel: 'तारीख',
  scratchToRevealDate: 'तारीख पाहण्यासाठी वरील कार्ड खरवडा ✦',
  viewOnMap: 'नकाशावर पाहा',
  addToCalendar: 'कॅलेंडरमध्ये जोडा',
  events: {
    groomHaldi: {
      name: 'हळद',
      day: 'रविवार',
      date: '१४ फेब्रुवारी २०२७',
      time: 'सकाळी ९:०० पासून',
      venue: 'पाटील निवास',
    },
    brideHaldi: {
      name: 'हळद',
      day: 'रविवार',
      date: '१४ फेब्रुवारी २०२७',
      time: 'सकाळी १०:०० पासून',
      venue: 'केसरकर निवास',
    },
    marriage: {
      name: 'शुभविवाह',
      day: 'सोमवार',
      date: '१५ फेब्रुवारी २०२७',
      time: 'सकाळी ११:२३ पासून',
      venue: 'विवाह सभागृह',
    },
  },

  rsvp: 'उपस्थिती कळवा',
  willYouBeThere: 'आपण येणार ना?',
  rsvpDeadline: 'कृपया १ फेब्रुवारी २०२७ पर्यंत कळवावे.',
  yourName: 'आपले नाव',
  yourNamePlaceholder: 'आपले नाव',
  attendingLabel: 'उपस्थित राहणार?',
  attendingYes: 'आनंदाने येणार',
  attendingMaybe: 'येण्याचा प्रयत्न करू',
  attendingNo: 'येणे शक्य नाही',
  guestsLabel: 'पाहुण्यांची संख्या',
  send: 'पाठवा',
  sending: 'पाठवत आहे…',
  errNameRequired: 'नाव आवश्यक आहे',
  errNameShort: 'कृपया पूर्ण नाव लिहा',
  errGuests: (min, max) => `${toDevanagariDigits(String(min))}–${toDevanagariDigits(String(max))} पाहुणे`,
  errSubmit: 'आत्ता पाठवता आले नाही. कृपया पुन्हा प्रयत्न करा.',
  thankYou: (name) => `धन्यवाद, ${name}!`,
  responseRecorded: 'आपला प्रतिसाद नोंदवला आहे.',
  thanksComing: 'आपल्यासोबत आनंद साजरा करण्यास आम्ही उत्सुक आहोत.',
  thanksDeclined: 'आपली उणीव भासेल — आपल्या आशीर्वादांबद्दल धन्यवाद.',
  replyAnother: 'दुसऱ्या व्यक्तीसाठी उत्तर द्या',

  footerDate: '१५ · ०२ · २०२७',
  footerThanks1: 'प्रेमपूर्वक आणि कृतज्ञतेने,',
  footerThanks2: 'आमच्या शुभदिनी आपल्या आशीर्वादांची प्रतीक्षा.',
  footerCredit: 'प्रेमाने',
  footerCreditBy: 'तयार केले — दत्ता',

  unmuteMusic: 'संगीत सुरू करा',
  muteMusic: 'संगीत बंद करा',
}

const STRINGS: Record<Lang, Strings> = { en, mr }

const getInitialLang = (): Lang => {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'mr') return saved
  } catch {
    /* ignore */
  }
  return navigator.language?.toLowerCase().startsWith('mr') ? 'mr' : 'en'
}

type LangContextValue = { lang: Lang; t: Strings; toggleLang: () => void }

const LangContext = createContext<LangContextValue | null>(null)

export const LangProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>(getInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const toggleLang = () => setLang((l) => (l === 'en' ? 'mr' : 'en'))

  return (
    <LangContext.Provider value={{ lang, t: STRINGS[lang], toggleLang }}>
      {children}
    </LangContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}

/** Round floating button with a translate icon, stacked above the music button */
export const LangFab = () => {
  const { lang, t, toggleLang } = useLang()
  return (
    <button
      type="button"
      className="lang-fab"
      onClick={toggleLang}
      aria-label={t.langSwitchAria}
      title={t.langSwitchAria}
    >
      {/* "Translate" icon from Google's Material Icons (Apache 2.0) */}
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
        <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z" />
      </svg>
      {/* Shows the language the button switches to */}
      <span className="lang-fab-badge">{lang === 'en' ? 'म' : 'EN'}</span>
    </button>
  )
}

/** Small pill that switches between English and Marathi */
export const LangToggle = ({ className = '' }: { className?: string }) => {
  const { t, toggleLang } = useLang()
  return (
    <button type="button" className={`lang-toggle ${className}`} onClick={toggleLang} aria-label={t.langSwitchAria}>
      {t.langSwitchLabel}
    </button>
  )
}
