import { useEffect, useRef, useState, type PointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowUpRight, AudioLines, Disc3, Heart, Library, Menu,
  RotateCw, Search, Settings2, SlidersHorizontal, Sparkles, X
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type Screen = 'home' | 'library' | 'search' | 'settings' | 'lyrics'
type Tilt = [number, number, number]

const screens: Record<Screen, string> = {
  home: '/media/screens/home.webp',
  library: '/media/screens/library.webp',
  search: '/media/screens/search.webp',
  settings: '/media/screens/settings.webp',
  lyrics: '/media/screens/lyrics.webp',
}

function PhoneMockup({
  screen,
  label,
  className = '',
  tilt = [3, -8, -4],
}: {
  screen: Screen
  label: string
  className?: string
  tilt?: Tilt
}) {
  const spinRef = useRef<HTMLDivElement>(null)

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
    const target = event.currentTarget.querySelector<HTMLElement>('.mockup-tilt')
    if (!target) return
    target.style.transform =
      'perspective(1400px) rotateX(' + (tilt[0] - y * 5) + 'deg) rotateY(' +
      (tilt[1] + x * 8) + 'deg) rotateZ(' + (tilt[2] - x * 1.2) + 'deg)'
  }

  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.currentTarget.querySelector<HTMLElement>('.mockup-tilt')
    if (target) target.style.transform = ''
  }

  const spin = () => {
    if (!spinRef.current) return
    gsap.killTweensOf(spinRef.current)
    gsap.set(spinRef.current, { rotationY: 0 })
    gsap.to(spinRef.current, {
      rotationY: 360,
      duration: 1.35,
      ease: 'power3.inOut',
    })
  }

  return (
    <div className={'mockup ' + className} onPointerMove={handleMove} onPointerLeave={resetTilt}>
      <div className="mockup-tilt">
        <div className="mockup-spin" ref={spinRef}>
          <figure className="device-frame">
            <img src={screens[screen]} alt={'REX ' + label + ' app screenshot'} draggable="false" />
            <span className="device-glint" />
          </figure>
        </div>
      </div>
      <button className="device-turn" onClick={spin} aria-label={'Spin ' + label + ' device 360 degrees'}>
        <RotateCw size={14} /><span>360°</span>
      </button>
      <span className="device-caption">{label}</span>
    </div>
  )
}

const lyricLines = [
  'Every little light becomes a skyline',
  'Somewhere between the pulse and silence',
  'The whole night opens up',
  'Stay a little longer in the sound',
]

function LyricsMotion() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % lyricLines.length), 3000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="lyrics-motion">
      <div className="lyrics-motion-head">
        <span><i className="signal-dot" /> LIVE WORD FLOW</span>
        <span>01:24 <b>/</b> 03:18</span>
      </div>
      <div className="lyrics-motion-lines" aria-live="polite">
        {lyricLines.map((line, index) => (
          <p className={index === active ? 'motion-line is-active' : 'motion-line'} key={line}>
            {line.split(' ').map((word, wordIndex) => (
              <span className="motion-word" key={word + wordIndex} style={{ animationDelay: wordIndex * 140 + 'ms' }}>
                {word}
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="lyrics-motion-foot">
        <span>WORD BY WORD</span>
        <div className="lyric-progress"><i style={{ width: ((active + 1) / lyricLines.length * 100) + '%' }} /></div>
        <AudioLines size={17} />
      </div>
    </div>
  )
}

function Navigation() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="navigation">
      <a href="#top" className="brand-lockup" aria-label="REX home">
        <span className="brand-word">REX</span><span className="brand-bar" />
      </a>
      <nav className={open ? 'nav-links is-open' : 'nav-links'}>
        <a href="#player" onClick={close}>The player</a>
        <a href="#lyrics" onClick={close}>Lyrics</a>
        <a href="#library" onClick={close}>Your library</a>
        <a href="#details" onClick={close}>The details</a>
      </nav>
      <a className="nav-action" href="#discover">Meet REX <ArrowUpRight size={15} /></a>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  )
}

export default function App() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        y: 28, opacity: 0, duration: 1, stagger: 0.11, ease: 'power3.out',
      })
      gsap.from('.hero-art-stage .mockup', {
        y: 65, opacity: 0, rotate: 2, duration: 1.25, stagger: 0.16,
        delay: 0.18, ease: 'power4.out',
      })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(element => {
        gsap.from(element, {
          y: 42, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 84%' },
        })
      })
      gsap.to('.scene-orbit', {
        rotate: 360, duration: 85, repeat: -1, ease: 'none',
        transformOrigin: '50% 50%',
      })
      gsap.to('.ambient-glow', {
        scale: 1.12, opacity: 0.8, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut',
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div className="site" ref={root}>
      <Navigation />
      <main id="top">
        <section className="hero">
          <div className="hero-paper-grain" />
          <div className="hero-content">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-mark" /> A DIFFERENT WAY TO LISTEN</div>
              <h1>Stay with<br />the <em>feeling.</em></h1>
              <p className="hero-description">
                Your music, your space, your own little world. REX brings the details
                of listening back into focus.
              </p>
              <div className="hero-buttons">
                <a href="#player" className="button-solid">Explore REX <ArrowUpRight size={16} /></a>
                <a href="#lyrics" className="button-understated">Hear the difference <ArrowDown size={14} /></a>
              </div>
              <div className="hero-smallprint">
                <span>PERSONAL LIBRARY</span><i /><span>SYNCED LYRICS</span><i /><span>MADE TO FEEL</span>
              </div>
            </div>

            <div className="hero-art-stage">
              <img className="hero-landscape" src="/media/scene-red-hour.svg" alt="" />
              <div className="scene-orbit"><span /><span /><span /></div>
              <div className="ambient-glow" />
              <PhoneMockup screen="library" label="YOUR LIBRARY" className="hero-phone-back" tilt={[-2, 11, 5]} />
              <PhoneMockup screen="home" label="THE HOME SCREEN" className="hero-phone-front" tilt={[2, -10, -5]} />
              <div className="hero-scene-note">
                <span className="note-kicker">THE REX LISTENING ROOM</span>
                <b>01<span>/</span>05</b>
                <span className="note-rule" />
                <span className="note-sub">A LITTLE CLOSER<br />TO THE MUSIC.</span>
              </div>
              <span className="scene-coordinate">A NEW WAY TO LISTEN · REX 001</span>
            </div>
          </div>
          <div className="hero-footer">
            <span>BUILT AROUND THE WAY YOU LISTEN</span>
            <a href="#player">SCROLL TO EXPLORE <ArrowDown size={13} /></a>
          </div>
        </section>

        <section className="intro-band reveal">
          <div className="intro-index">[ REX / THE IDEA ]</div>
          <p>Music isn't background.<br /><em>It's where you go.</em></p>
          <div className="intro-aside">
            A thoughtful player for the moments when a song becomes more than a song.
            No noise around it. Just the parts that matter.
          </div>
        </section>

        <section className="player-section" id="player">
          <div className="section-heading reveal">
            <span className="section-index">01 — THE PLAYER</span>
            <span className="section-side-note">A familiar home. A more considered feeling.</span>
          </div>
          <div className="player-layout">
            <div className="player-copy reveal">
              <span className="micro-label">YOUR MUSIC, AT A GLANCE</span>
              <h2>A home for<br />every <em>sound.</em></h2>
              <p>Pick up where you left off, revisit the tracks you love, and move through your collection without losing the moment.</p>
              <div className="detail-list">
                <div><span>01</span><b>Pick up where you left off</b><ArrowUpRight size={14} /></div>
                <div><span>02</span><b>Keep favourites close</b><ArrowUpRight size={14} /></div>
                <div><span>03</span><b>Make room for the next song</b><ArrowUpRight size={14} /></div>
              </div>
            </div>
            <div className="player-visual reveal">
              <div className="paper-disc"><Disc3 size={210} strokeWidth={0.55} /></div>
              <PhoneMockup screen="home" label="HOME / 01" className="player-phone" tilt={[4, -11, 4]} />
              <span className="visual-caption">A SMALL WINDOW INTO YOUR WORLD.</span>
            </div>
          </div>
        </section>

        <section className="lyrics-section" id="lyrics">
          <div className="lyrics-atmosphere" />
          <div className="section-heading light reveal">
            <span className="section-index">02 — IN EVERY WORD</span>
            <span className="section-side-note">Let the song say a little more.</span>
          </div>
          <div className="lyrics-layout">
            <div className="lyrics-copy reveal">
              <span className="micro-label">STAY IN THE MOMENT</span>
              <h2>Some words<br />just <em>stay.</em></h2>
              <p>Synced lyrics give the words their own space. Follow the line, feel the timing, and stay with the song.</p>
              <div className="lyrics-feature"><AudioLines size={18} /><span>LIVE, WORD-BY-WORD LYRIC FLOW</span></div>
            </div>
            <div className="lyrics-device reveal">
              <div className="lyrics-device-glow" />
              <PhoneMockup screen="lyrics" label="THE PLAYER / LYRICS" className="lyrics-phone" tilt={[1, 8, -4]} />
            </div>
            <div className="lyrics-demo-wrap reveal">
              <div className="demo-topline"><span>AN EXPRESSION OF SYNC</span><span>DEMO / 001</span></div>
              <LyricsMotion />
              <p className="demo-note">An original motion study inspired by the REX lyrics experience.</p>
            </div>
          </div>
          <div className="lyrics-bottomline"><span>THE SPACE BETWEEN NOTES</span><span>REX / LYRICS <ArrowUpRight size={13} /></span></div>
        </section>

        <section className="library-section" id="library">
          <div className="section-heading reveal">
            <span className="section-index">03 — YOUR COLLECTION</span>
            <span className="section-side-note">All the things you come back to.</span>
          </div>
          <div className="library-layout">
            <div className="library-copy reveal">
              <span className="micro-label">A PLACE FOR YOUR ROTATION</span>
              <h2>Keep what<br />moves <em>you.</em></h2>
              <p>Liked songs, playlists, albums and artists. Your collection stays yours, ready whenever the mood changes.</p>
              <div className="collection-pills">
                <span><Heart size={14} /> LIKED SONGS</span>
                <span><Library size={14} /> PLAYLISTS</span>
                <span><Disc3 size={14} /> ALBUMS</span>
                <span><Search size={14} /> SEARCH</span>
              </div>
            </div>
            <div className="library-collage reveal">
              <PhoneMockup screen="library" label="LIBRARY / 02" className="library-phone-main" tilt={[3, -8, -3]} />
              <PhoneMockup screen="search" label="SEARCH / 03" className="library-phone-side" tilt={[-1, 12, 5]} />
              <span className="collage-stamp">MADE PERSONAL<br /><b>BY DESIGN.</b></span>
            </div>
          </div>
        </section>

        <section className="settings-section" id="details">
          <div className="section-heading reveal">
            <span className="section-index">04 — THE DETAILS</span>
            <span className="section-side-note">The little things make it yours.</span>
          </div>
          <div className="settings-layout">
            <div className="settings-copy reveal">
              <span className="micro-label">YOUR LISTENING, YOUR CALL</span>
              <h2>Make it<br /><em>personal.</em></h2>
              <p>Choose the quality that suits the moment, set the way playback behaves, and make the lyrics feel right to you.</p>
              <div className="settings-points">
                <div><SlidersHorizontal size={19} /><span><b>Audio quality</b><small>Data saver, Balanced or High</small></span></div>
                <div><AudioLines size={19} /><span><b>Playback behaviour</b><small>Autoplay and lyrics follow</small></span></div>
                <div><Settings2 size={19} /><span><b>Lyrics display</b><small>A live preview with a size that suits you</small></span></div>
              </div>
            </div>
            <div className="settings-device reveal">
              <div className="settings-shape shape-one" />
              <div className="settings-shape shape-two" />
              <PhoneMockup screen="settings" label="SETTINGS / 04" className="settings-phone" tilt={[2, -10, 4]} />
            </div>
          </div>
        </section>

        <section className="discover-section" id="discover">
          <div className="discover-art" />
          <div className="discover-content reveal">
            <div className="discover-overline"><Sparkles size={15} /> THE NEXT LISTEN STARTS HERE</div>
            <div className="discover-wordmark">REX<span>_</span></div>
            <h2>Stay with<br /><em>the feeling.</em></h2>
            <p>Your music. Your way.</p>
            <a href="https://github.com/rajlifyXD/Rex-music-showcase" target="_blank" rel="noreferrer" className="button-light">
              Follow the build <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="discover-footer"><span>REX MUSIC / INDEPENDENT LISTENING</span><span>MADE WITH INTENTION · 2026</span></div>
        </section>
      </main>
      <footer className="site-footer">
        <a href="#top" className="brand-lockup"><span className="brand-word">REX</span><span className="brand-bar" /></a>
        <span>Music, in a different light.</span>
        <a href="#top">BACK TO THE TOP ↑</a>
      </footer>
    </div>
  )
}
