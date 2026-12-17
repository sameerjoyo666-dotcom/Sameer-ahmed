"use client"

import * as React from "react"

const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ")

/** Played by Spotify's own player. */
const SONGS = [
  { id: "5ZMuv6ESQmOHfXrm8FFncr", name: "Mere Samne Wali Khidki Mein" },
  { id: "1VrheK4CdhX74nrOSNIFtH", name: "Pehla Nasha" },
  { id: "3Pbax4shYwNbtM3xtcKBei", name: "Purani Jeans" },
  { id: "075QYa566prNemChnZDEY1", name: "Sayonee" },
]
const uri = (index: number) => `spotify:track:${SONGS[index].id}`

interface Playback {
  data: { isPaused: boolean; position: number; duration: number }
}
interface Player {
  loadUri: (uri: string) => void
  play: () => void
  togglePlay: () => void
  seek: (seconds: number) => void
  destroy: () => void
  addListener: (event: string, heard: (event: Playback) => void) => void
}
interface SpotifyApi {
  createController: (element: HTMLElement, options: { uri: string; width: string; height: number }, made: (player: Player) => void) => void
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void
  }
}

let spotify: Promise<SpotifyApi> | null = null
/** Fetched when the radio is first switched on. */
const loadSpotify = () =>
  (spotify ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve
    const script = document.createElement("script")
    script.src = "https://open.spotify.com/embed/iframe-api/v1"
    script.async = true
    script.onerror = () => {
      spotify = null
      reject(new Error("Spotify did not answer"))
    }
    document.body.append(script)
  }))

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`

interface RickshawRadioProps {
  /** The side of the screen with nothing on it. */
  side: "left" | "right"
  /** On a phone: at the bottom, out of the way of the way out. */
  low: boolean
  onPlaying: (playing: boolean) => void
  onClose: () => void
}

/** The radio of the rickshaw: it plays as soon as it opens, one song after the other. */
export function RickshawRadio({ side, low, onPlaying, onClose }: RickshawRadioProps) {
  const holderRef = React.useRef<HTMLDivElement | null>(null)
  const playerRef = React.useRef<Player | null>(null)
  const songRef = React.useRef(0)
  const [song, setSong] = React.useState(0)
  const [time, setTime] = React.useState({ at: 0, long: 0 })
  const [paused, setPaused] = React.useState(true)
  const [small, setSmall] = React.useState(false)
  const [failed, setFailed] = React.useState(false)

  const play = React.useCallback((index: number) => {
    const next = (index + SONGS.length) % SONGS.length
    songRef.current = next
    setSong(next)
    setTime({ at: 0, long: 0 })
    playerRef.current?.loadUri(uri(next))
    playerRef.current?.play()
  }, [])

  React.useEffect(() => {
    const holder = holderRef.current
    if (!holder) return
    let gone = false
    // Spotify puts its player in the place of what it is given.
    const spot = document.createElement("div")
    holder.append(spot)
    loadSpotify()
      .then((api) => {
        if (gone) return
        api.createController(spot, { uri: uri(songRef.current), width: "100%", height: 152 }, (player) => {
          if (gone) return player.destroy()
          playerRef.current = player
          let last = 0
          player.addListener("ready", () => player.play())
          player.addListener("playback_update", ({ data }) => {
            onPlaying(!data.isPaused)
            setPaused(data.isPaused)
            setTime({ at: data.position, long: data.duration })
            const ended = data.isPaused && last > 0 && data.duration > 0 && (data.position >= data.duration - 500 || (data.position === 0 && last > data.duration - 2500))
            last = ended ? 0 : data.position
            if (ended) play(songRef.current + 1)
          })
        })
      })
      .catch(() => !gone && setFailed(true))
    return () => {
      gone = true
      playerRef.current?.destroy()
      playerRef.current = null
      holder.replaceChildren()
      onPlaying(false)
    }
  }, [onPlaying, play])

  const ROUND = "grid size-11 place-items-center rounded-full text-white/80 transition-[color,scale] hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white"

  const pause = (
    <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => playerRef.current?.togglePlay()} className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-black transition-[scale] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-5 fill-current">
        <path d={paused ? "M4 2.2v11.6a.6.6 0 0 0 .9.5l9.4-5.8a.6.6 0 0 0 0-1L4.900 1.7a.6.6 0 0 0-.9.5z" : "M3.500 2h3v12h-3zM9.500 2h3v12h-3z"} />
      </svg>
    </button>
  )

  return (
    <section
      aria-label="Rickshaw radio"
      className={cn(
        "trip-radio fixed inset-x-3 z-40 rounded-[18px] bg-[#121212] p-2 text-white shadow-[0_24px_50px_-16px_rgb(0_0_0/0.7)] md:inset-x-auto md:top-auto md:bottom-[84px] md:w-[380px]",
        low ? "bottom-[84px]" : "top-[68px]",
        side === "left" ? "md:left-5" : "md:right-5"
      )}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .trip-radio { animation: trip-radio 0.4s cubic-bezier(0.2, 1, 0.3, 1) }
          @keyframes trip-radio { from { opacity: 0; transform: translateY(20px) scale(0.94) } }
        }
      `}</style>
      <div className="flex items-center pl-2">
        <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">{small ? SONGS[song].name : "Rickshaw Radio"}</p>
        {small && pause}
        <button type="button" aria-label={small ? "Open the radio" : "Minimise the radio"} aria-expanded={!small} onClick={() => setSmall(!small)} className={ROUND}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-4", small && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 5.5l5 5 5-5" />
          </svg>
        </button>
        <button type="button" aria-label="Close the radio" onClick={onClose} className={ROUND}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>
      {/* Folded away it stays in the page, so the music goes on. */}
      <div inert={small} className={cn(small && "h-0 overflow-hidden")}>
      <div ref={holderRef} className="h-[152px] overflow-hidden rounded-xl bg-[#282828]" hidden={failed} />
      {failed && <p className="px-4 py-6 text-[15px]">The radio has no signal. Check your connection, then try again.</p>}
      <div className="mt-2 flex items-center gap-2.5 px-2 text-[12px] text-white/70 tabular-nums">
        <span>{clock(time.at)}</span>
        <input
          type="range"
          aria-label="Place in the song"
          aria-valuetext={`${clock(time.at)} of ${clock(time.long)}`}
          min={0}
          max={Math.max(1, Math.round(time.long / 1000))}
          value={Math.round(time.at / 1000)}
          onChange={(event) => {
            const seconds = Number(event.target.value)
            setTime((now) => ({ ...now, at: seconds * 1000 }))
            playerRef.current?.seek(seconds)
          }}
          className="h-6 min-w-0 flex-1 cursor-pointer accent-[#1ed760]"
        />
        <span>{clock(time.long)}</span>
      </div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous song" onClick={() => play(song - 1)} className={ROUND}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-5 fill-current">
            <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V14.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7z" />
          </svg>
        </button>
        {pause}
        <button type="button" aria-label="Next song" onClick={() => play(song + 1)} className={ROUND}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-5 -scale-x-100 fill-current">
            <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V14.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7z" />
          </svg>
        </button>
      </div>
      </div>
    </section>
  )
}
