import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import './BackgroundMusic.css'

const VIDEO_ID = '-2w18bd-ZQ4'
const START_SECONDS = 10

declare global {
  interface Window {
    YT?: any
    onYouTubeIframeAPIReady?: () => void
  }
}

const BackgroundMusic = () => {
  const { t } = useLang()
  const playerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [muted, setMuted] = useState(true)
  const [ready, setReady] = useState(false)
  // Set once the guest has tapped, so music can start even if the player loads after the tap
  const wantsSound = useRef(false)

  const startSound = () => {
    const player = playerRef.current
    if (!player) return
    try {
      player.unMute()
      player.setVolume(60)
      player.playVideo()
      setMuted(false)
    } catch {
      /* noop */
    }
  }

  useEffect(() => {
    const createPlayer = () => {
      if (!containerRef.current || !window.YT?.Player) return
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1,
          controls: 0,
          start: START_SECONDS,
          loop: 1,
          playlist: VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event: any) => {
            event.target.mute()
            event.target.seekTo(START_SECONDS, true)
            event.target.playVideo()
            setReady(true)
          },
          onStateChange: (event: any) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              event.target.seekTo(START_SECONDS, true)
              event.target.playVideo()
            }
          },
        },
      })
    }

    if (window.YT && window.YT.Player) {
      createPlayer()
    } else {
      const existing = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      )
      if (!existing) {
        const tag = document.createElement('script')
        tag.src = 'https://www.youtube.com/iframe_api'
        document.body.appendChild(tag)
      }
      window.onYouTubeIframeAPIReady = createPlayer
    }

    return () => {
      try {
        playerRef.current?.destroy?.()
      } catch {
        /* noop */
      }
    }
  }, [])

  // Start the music on the guest's first real tap or key press — on a first visit
  // that is choosing bride's/groom's side. Scrolling doesn't count: phones don't
  // allow sound from a scroll, so the button would show 🔊 while nothing plays.
  useEffect(() => {
    if (!ready || !wantsSound.current) return
    startSound()
  }, [ready])

  useEffect(() => {
    const events: Array<keyof DocumentEventMap> = ['click', 'touchend', 'keydown']
    const removeListeners = () => {
      events.forEach((e) => window.removeEventListener(e, onFirstInteract, true))
    }
    const onFirstInteract = (e: Event) => {
      // Don't start the music when the guest's first tap is the mute button itself
      if ((e.target as Element | null)?.closest?.('.bg-music-toggle')) return
      wantsSound.current = true
      if (playerRef.current?.unMute) startSound()
      removeListeners()
    }
    events.forEach((e) => window.addEventListener(e, onFirstInteract, true))
    return removeListeners
  }, [])

  const toggleMute = () => {
    const player = playerRef.current
    if (!player || !ready) return
    if (muted) {
      startSound()
    } else {
      player.mute()
      setMuted(true)
    }
  }

  return (
    <>
      <div className="bg-music-frame" aria-hidden="true">
        <div ref={containerRef} />
      </div>
      <button
        type="button"
        className="bg-music-toggle"
        onClick={toggleMute}
        aria-label={muted ? t.unmuteMusic : t.muteMusic}
        title={muted ? t.unmuteMusic : t.muteMusic}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </>
  )
}

export default BackgroundMusic
