import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowUpRight, AudioLines, Disc3, Headphones,
  Heart, Library, Menu, Search, Settings2, X
} from 'lucide-react'
import Device3D, { type RexScreen } from './Device3D'

gsap.registerPlugin(ScrollTrigger)

const chapters: { id: string; number: string; label: string; heading: string; copy: string; screen: RexScreen }[] = [
  { id: 'home', number: '01', label: 'THE HOME SCREEN', heading: 'Pick up where the feeling left off.', copy: 'A familiar place for the songs you come back to. Your next listen is never more than a moment away.', screen: 'home' },
  { id: 'library', number: '02', label: 'YOUR COLLECTION', heading: 'Everything you keep, close.', copy: 'Liked songs, playlists and albums, gathered into a library that feels like yours.', screen: 'library' },
  { id: 'lyrics', number: '03', label: 'IN EVERY WORD', heading: 'Stay with the line.', copy: 'Synced lyrics move with the song. A little space around the words, so you can stay inside the moment.', screen: 'lyrics' },
  { id: 'settings', number: '04', label: 'YOUR LISTENING', heading: 'Set it to your rhythm.', copy: 'Choose your audio quality, playback behaviour and lyric display. Make the small things feel right.', screen: 'settings' },
]

function Artwork({ variant = 0, className = '' }: { variant?: number; className?: string }) {
  return <div className={'artwork artwork-' + variant + ' ' + className}>
    <span className="artwork-sun"/>
    <span className="artwork-ridge artwork-ridge-one"/>
    <span className="artwork-ridge artwork-ridge-two"/>
    <span className="artwork-ridge artwork-ridge-three"/>
    <span className="artwork-noise"/>
  </div>
}

function Marquee() {
  return <div className="marquee" aria-label="Your music. Your space. Your REX.">
    <div className="marquee-track">
      {Array.from({ length: 4 }, (_, i) => <span key={i}>YOUR MUSIC <i>✳</i> YOUR SPACE <i>✳</i> YOUR REX <i>✳</i> LISTEN DIFFERENTLY <i>✳</i></span>)}
    </div>
  </div>
}

function Navigation() {
  const [open, setOpen] = useState(false)
  return <header className="navigation">
    <a href="#top" className="logo">REX<span>®</span></a>
    <nav className={open ? 'navigation-links open' : 'navigation-links'}>
      <a href="#experience" onClick={() => setOpen(false)}>Experience</a>
      <a href="#lyrics" onClick={() => setOpen(false)}>Lyrics</a>
      <a href="#collection" onClick={() => setOpen(false)}>Your music</a>
      <a href="#details" onClick={() => setOpen(false)}>Details</a>
    </nav>
    <a className="nav-button" href="#discover">ENTER REX <ArrowUpRight size={14}/></a>
    <button className="nav-toggle" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
  </header>
}

function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
      intro.from('.hero-kicker', { y: 20, opacity: 0, duration: .7 })
        .from('.hero-title-line', { yPercent: 110, duration: 1.05, stagger: .12 }, '-=.35')
        .from('.hero-copy-bottom', { y: 22, opacity: 0, duration: .8 }, '-=.55')
        .from('.hero-device', { y: 90, opacity: 0, scale: .9, duration: 1.35 }, '-=.85')
        .from('.hero-side-index', { x: 20, opacity: 0, duration: .8 }, '-=1')
      gsap.to('.hero-title', {
        yPercent: 24, opacity: .15, ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 1 },
      })
      gsap.to('.hero-device', {
        yPercent: 22, rotate: -4, scale: .92, ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 1 },
      })
      gsap.to('.hero-red-orbit', {
        rotation: 360, ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 2 },
      })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  return <section className="hero" ref={heroRef} id="top">
    <div className="hero-grid-lines"/>
    <div className="hero-topline"><span>REX MUSIC PLAYER / INDEPENDENT LISTENING</span><span>EST. 2026 — BUILT TO FEEL</span></div>
    <div className="hero-layout">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="kicker-dot"/> A DIFFERENT WAY TO LISTEN</div>
        <h1 className="hero-title">
          <span className="hero-title-line">MUSIC,</span>
          <span className="hero-title-line">WITHOUT</span>
          <span className="hero-title-line title-accent">THE NOISE<span className="title-period">.</span></span>
        </h1>
        <div className="hero-copy-bottom">
          <p>A listening space shaped around the details. Your library, your artwork, your rhythm — all in one place.</p>
          <a className="hero-link" href="#experience">EXPLORE THE EXPERIENCE <ArrowDown size={14}/></a>
        </div>
      </div>
      <div className="hero-stage">
        <div className="hero-red-orbit"><i/><i/><i/></div>
        <div className="hero-stage-cross"/>
        <div className="hero-device"><Device3D screen="home" label="REX / INTERACTIVE PROTOTYPE"/></div>
        <div className="hero-side-index"><span>01</span><i/><span>THE PLAYER</span></div>
        <div className="hero-stage-note"><span>DRAG TO ROTATE</span><b>YOUR WORLD.<br/>YOUR SOUND.</b><i/></div>
      </div>
    </div>
    <div className="hero-bottomline"><span>SCROLL TO DISCOVER</span><span>26° 11′ 00.0″ N / REX STUDIO</span><span>01 — 04</span></div>
  </section>
}

function ChapterStory() {
  const [current, setCurrent] = useState<RexScreen>('home')
  const storyRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      chapters.forEach(chapter => {
        const node = document.querySelector<HTMLElement>('[data-chapter="' + chapter.id + '"]')
        if (!node) return
        ScrollTrigger.create({
          trigger: node,
          start: 'top 57%',
          end: 'bottom 57%',
          onEnter: () => setCurrent(chapter.screen),
          onEnterBack: () => setCurrent(chapter.screen),
        })
        gsap.from(node.querySelectorAll('.chapter-number, .chapter-label, h3, p, .chapter-progress'), {
          y: 28, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 78%' },
        })
      })
      gsap.from('.story-device-wrap', {
        y: 55, opacity: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: storyRef.current, start: 'top 70%' },
      })
    }, storyRef)
    return () => ctx.revert()
  }, [])

  return <section className="experience" id="experience" ref={storyRef}>
    <div className="experience-header">
      <span className="section-code">01 / INSIDE THE EXPERIENCE</span>
      <h2>MADE FOR<br/><em>THE MOMENT.</em></h2>
      <p>Not another music app. A place to get lost in what you love.</p>
    </div>
    <div className="experience-body">
      <div className="experience-device-column">
        <div className="experience-device-sticky">
          <div className="device-stage-ring"/>
          <div className="device-stage-light"/>
          <div className="story-device-wrap"><Device3D screen={current} label="MOVE THROUGH THE STORY"/></div>
          <div className="device-stage-index"><span>REX / 001</span><i/><span>{current.toUpperCase()}</span></div>
        </div>
      </div>
      <div className="chapters">
        {chapters.map(chapter => <article className="chapter" data-chapter={chapter.id} key={chapter.id}>
          <div className="chapter-number">{chapter.number}<span> / 04</span></div>
          <div className="chapter-content">
            <span className="chapter-label">{chapter.label}</span>
            <h3>{chapter.heading}</h3>
            <p>{chapter.copy}</p>
            <div className="chapter-progress"><span/><span>SCROLL TO CONTINUE</span><ArrowDown size={13}/></div>
          </div>
        </article>)}
      </div>
    </div>
  </section>
}

function LyricsSection() {
  const lyricsRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.lyrics-large-line', {
        yPercent: 110, duration: 1, stagger: .12, ease: 'power4.out',
        scrollTrigger: { trigger: lyricsRef.current, start: 'top 58%' },
      })
      gsap.from('.lyric-visual', {
        y: 100, rotate: 5, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.lyric-visual', start: 'top 80%' },
      })
      gsap.to('.lyric-visual', {
        y: -40, ease: 'none',
        scrollTrigger: { trigger: lyricsRef.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
      })
    }, lyricsRef)
    return () => ctx.revert()
  }, [])
  const lyricWords = ['Stay', 'inside', 'the', 'moment', 'a little', 'longer.']
  return <section className="lyrics-section" id="lyrics" ref={lyricsRef}>
    <div className="lyrics-header"><span className="section-code">02 / IN EVERY WORD</span><span>SYNCED LYRICS / REX</span></div>
    <div className="lyrics-layout">
      <div className="lyrics-copy">
        <div className="lyrics-kicker">DON'T JUST HEAR IT</div>
        <h2><span className="lyrics-large-line">FEEL</span><span className="lyrics-large-line">EVERY</span><span className="lyrics-large-line lyrics-red">WORD.</span></h2>
        <p>Words that move with the music. A live, word-by-word experience that brings you closer to the song instead of pulling you out of it.</p>
        <div className="lyrics-signature"><AudioLines size={18}/><span>SYNCHRONIZED. IN THE MOMENT.</span></div>
      </div>
      <div className="lyric-visual">
        <div className="lyric-visual-orbit"/>
        <div className="lyric-art-panel">
          <div className="lyric-art-top"><span>REX / LYRIC STUDY</span><span><i/> LIVE PREVIEW</span></div>
          <div className="lyric-art-song"><Artwork variant={2}/><div><b>After Hours</b><small>The Weeknd</small></div><Heart size={18}/></div>
          <div className="lyric-line-stack">
            {lyricWords.map((word, index) => <span className={index === 3 ? 'lyric-word is-current' : 'lyric-word'} key={word} style={{ transitionDelay: index * 90 + 'ms' }}>{word}</span>)}
          </div>
          <div className="lyric-art-bottom"><span>01:24 / 03:17</span><div><i/></div><AudioLines size={17}/></div>
        </div>
        <div className="lyric-side-note">LET THE MUSIC<br/>SAY IT FOR YOU.</div>
      </div>
    </div>
    <div className="lyrics-footer"><span>THE SPACE BETWEEN THE NOTES</span><span>02 — 04</span></div>
  </section>
}

function CollectionSection() {
  return <section className="collection-section" id="collection">
    <div className="collection-topline"><span className="section-code">03 / YOUR MUSIC, YOUR WAY</span><span>THE COLLECTION</span></div>
    <div className="collection-heading">
      <h2>YOUR MUSIC.<br/><em>YOUR WORLD.</em></h2>
      <p>Keep the songs you love close. Move through playlists, albums, artists and the tracks that make a day feel like yours.</p>
    </div>
    <div className="collection-grid">
      <article className="collection-card card-library">
        <div className="collection-card-meta"><span>01 / LIBRARY</span><Library size={17}/></div>
        <div className="library-art-stack"><Artwork variant={0}/><Artwork variant={1}/><Artwork variant={3}/></div>
        <div className="collection-card-copy"><h3>A little more<br/>personal.</h3><span>LIKED SONGS / PLAYLISTS / ALBUMS</span></div>
      </article>
      <article className="collection-card card-search">
        <div className="collection-card-meta"><span>02 / SEARCH</span><Search size={17}/></div>
        <div className="search-card-lines"><span/><span/><span/></div>
        <div className="search-card-window"><Search size={18}/><span>Find your next favourite...</span><ArrowUpRight size={17}/></div>
        <div className="collection-card-copy"><h3>Find the<br/>next feeling.</h3><span>SONGS / ARTISTS / ALBUMS</span></div>
      </article>
      <article className="collection-card card-sound">
        <div className="collection-card-meta"><span>03 / AUDIO</span><Settings2 size={17}/></div>
        <div className="sound-orb"><div/><div/><div/><div/><div/></div>
        <div className="collection-card-copy"><h3>Your sound.<br/>Your setting.</h3><span>DATA SAVER / BALANCED / HIGH</span></div>
      </article>
    </div>
  </section>
}

function DetailsSection() {
  return <section className="details-section" id="details">
    <div className="details-title"><span className="section-code">04 / THE DETAILS</span><h2>SMALL THINGS.<br/><em>BIG FEELING.</em></h2></div>
    <div className="details-grid">
      <article><span>01</span><Headphones/><h3>Listen your way.</h3><p>Choose the quality that feels right for the moment and your connection.</p></article>
      <article><span>02</span><AudioLines/><h3>Stay in the flow.</h3><p>Autoplay and synced lyrics keep the listening experience moving.</p></article>
      <article><span>03</span><Heart/><h3>Keep what matters.</h3><p>Your liked tracks and playlists make the space feel like yours.</p></article>
    </div>
  </section>
}

function FinalSection() {
  return <section className="final-section" id="discover">
    <div className="final-grid"/>
    <div className="final-oversized">REX</div>
    <div className="final-content">
      <span className="final-kicker">ONE MORE SONG?</span>
      <h2>LISTEN<br/><em>DIFFERENT.</em></h2>
      <p>Your music. Your way.</p>
      <a href="https://github.com/rajlifyXD/Rex-music-showcase" target="_blank" rel="noreferrer" className="final-button">FOLLOW THE BUILD <ArrowUpRight size={15}/></a>
    </div>
    <div className="final-footer"><span>REX MUSIC / INDEPENDENT LISTENING</span><span>MADE WITH INTENTION · 2026</span></div>
  </section>
}

export default function App() {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    const timer = window.setTimeout(refresh, 250)
    return () => window.clearTimeout(timer)
  }, [])
  return <div className="rex-site">
    <Navigation/>
    <main>
      <Hero/>
      <Marquee/>
      <section className="intro-strip"><span className="section-code">A NOTE ON LISTENING / 001</span><p>The best interface is the one that lets you <em>disappear into the music.</em></p><span className="intro-aside">REX IS BUILT AROUND THE LITTLE DETAILS THAT MAKE A SONG FEEL LIKE YOURS.</span></section>
      <ChapterStory/>
      <LyricsSection/>
      <CollectionSection/>
      <DetailsSection/>
      <FinalSection/>
    </main>
    <footer className="site-footer"><a href="#top" className="logo">REX<span>®</span></a><span>Music, without the noise.</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>
}
