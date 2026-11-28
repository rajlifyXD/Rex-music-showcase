import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowUpRight, AudioLines, ChevronRight, Clock3, Headphones,
  Heart, Library, ListMusic, Menu, Search, Settings2, X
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
  const names = ['AFTER HOURS', 'AMERICAN WEDDING', 'SOS', 'HOTEL CALIFORNIA']
  return <div className={'artwork artwork-' + variant + ' ' + className} role="img" aria-label={names[variant] || 'REX album artwork'}>
    <span className="artwork-halo"/>
    <span className="artwork-orbit"/>
    <span className="artwork-cut artwork-cut-one"/>
    <span className="artwork-cut artwork-cut-two"/>
    <span className="artwork-noise"/>
    <span className="artwork-word">{names[variant] || 'REX'}</span>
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
  const [activeLine, setActiveLine] = useState(1)
  const lyricLines = [
    'Cool wind through my hair',
    'Warm light on the boulevard',
    'Somewhere the night opens wide',
    'I could stay here a little longer',
  ]

  useEffect(() => {
    const timer = window.setInterval(() => setActiveLine(value => (value + 1) % lyricLines.length), 3000)
    return () => window.clearInterval(timer)
  }, [lyricLines.length])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.lyrics-large-line', {
        yPercent: 105, duration: .85, stagger: .1, ease: 'power4.out',
        scrollTrigger: { trigger: lyricsRef.current, start: 'top 62%' },
      })
      gsap.from('.lyric-art-panel', {
        y: 36, opacity: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: '.lyric-art-panel', start: 'top 82%' },
      })
    }, lyricsRef)
    return () => ctx.revert()
  }, [])

  return <section className="lyrics-section" id="lyrics" ref={lyricsRef}>
    <div className="lyrics-header"><span className="section-code">02 / IN EVERY WORD</span><span>SYNCED LYRICS / REX</span></div>
    <div className="lyrics-layout">
      <div className="lyrics-copy">
        <div className="lyrics-kicker">THE WORDS, IN TIME</div>
        <h2><span className="lyrics-large-line">FEEL</span><span className="lyrics-large-line">EVERY</span><span className="lyrics-large-line lyrics-red">WORD.</span></h2>
        <p>Lyrics that follow the song. A clear line in focus, the next one waiting, and the rest of the screen falling quietly away.</p>
        <div className="lyrics-signature"><AudioLines size={18}/><span>WORD BY WORD / IN THE MOMENT</span></div>
      </div>
      <div className="lyric-visual">
        <div className="lyric-visual-orbit"/>
        <div className="lyric-art-panel">
          <div className="lyric-art-top"><span>REX / NOW PLAYING</span><span><i/> LIVE LYRICS</span></div>
          <div className="lyric-art-song"><Artwork variant={0}/><div><b>After Hours</b><small>The Weeknd</small></div><Heart size={18}/></div>
          <div className="lyric-line-stack" aria-live="polite">
            {lyricLines.map((line, index) => <p
              className={index === activeLine ? 'lyric-word is-current' : 'lyric-word'}
              key={line}
            >
              {line.split(' ').map((word, wordIndex) => <span
                key={word + wordIndex}
                style={{ transitionDelay: index === activeLine ? wordIndex * 70 + 'ms' : '0ms' }}
              >{word}</span>)}
            </p>)}
          </div>
          <div className="lyric-art-bottom"><span>01:24</span><div><i/></div><span>03:17</span><AudioLines size={17}/></div>
        </div>
        <div className="lyric-side-note">LET THE MUSIC<br/>SAY IT FOR YOU.</div>
      </div>
    </div>
    <div className="lyrics-footer"><span>THE SPACE BETWEEN THE NOTES</span><span>02 — 04</span></div>
  </section>
}

function CollectionSection() {
  const [libraryTab, setLibraryTab] = useState('Music')
  const [search, setSearch] = useState('')
  const [quality, setQuality] = useState('Balanced')
  const [autoplay, setAutoplay] = useState(true)
  const libraryItems = [
    { title: 'Liked Songs', meta: '2 songs', icon: 'heart' },
    { title: 'Recently Played', meta: '15 songs', icon: 'clock' },
  ]
  const searchItems = ['After Hours', 'American Wedding', 'Hotel California']
  const filteredSearch = searchItems.filter(item => item.toLowerCase().includes(search.toLowerCase()))

  return <section className="collection-section" id="collection">
    <div className="collection-topline"><span className="section-code">03 / YOUR MUSIC, YOUR WAY</span><span>INSIDE THE APP</span></div>
    <div className="collection-heading">
      <h2>YOUR MUSIC.<br/><em>YOUR WORLD.</em></h2>
      <p>Move through the music you keep close. REX keeps your saved tracks, search and playback preferences within easy reach.</p>
    </div>
    <div className="collection-grid">
      <article className="collection-card card-library">
        <div className="collection-card-meta"><span>01 / LIBRARY</span><Library size={17}/></div>
        <div className="rex-library-preview">
          <div className="rex-preview-title"><b>Library</b><span>YOUR COLLECTION</span></div>
          <div className="rex-preview-segment">
            {['Music', 'Playlists', 'Albums', 'Artists'].map(tab => <button
              key={tab}
              className={libraryTab === tab ? 'active' : ''}
              onClick={() => setLibraryTab(tab)}
            >{tab}</button>)}
          </div>
          {libraryTab === 'Music' && <div className="rex-library-rows">
            {libraryItems.map(item => <div className="rex-library-row" key={item.title}>
              <span className="rex-library-icon">{item.icon === 'heart' ? <Heart size={19}/> : <Clock3 size={19}/>}</span>
              <span><b>{item.title}</b><small>{item.meta}</small></span>
              <ChevronRight size={16}/>
            </div>)}
          </div>}
          {libraryTab !== 'Music' && <div className="rex-library-empty">
            <ListMusic size={20}/><span>{libraryTab} stay together here.</span>
          </div>}
        </div>
        <div className="collection-card-copy"><h3>Keep what<br/>you love close.</h3><span>LIKED SONGS / PLAYLISTS / ALBUMS</span></div>
      </article>

      <article className="collection-card card-search">
        <div className="collection-card-meta"><span>02 / SEARCH</span><Search size={17}/></div>
        <div className="rex-search-preview">
          <label className="rex-search-field"><Search size={16}/><input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Songs, artists, albums..."
            aria-label="Search sample REX catalogue"
          /></label>
          <div className="rex-search-filters"><span className="selected">All</span><span>Songs</span><span>Albums</span></div>
          <div className="rex-search-recent">
            <span className="rex-search-heading">RECENT SEARCHES</span>
            {filteredSearch.slice(0, 3).map(item => <div className="rex-search-result" key={item}><Search size={13}/><b>{item}</b><ChevronRight size={14}/></div>)}
            {filteredSearch.length === 0 && <div className="rex-search-none">No matches. Try another title.</div>}
          </div>
        </div>
        <div className="collection-card-copy"><h3>Find your<br/>next listen.</h3><span>SONGS / ARTISTS / ALBUMS</span></div>
      </article>

      <article className="collection-card card-sound">
        <div className="collection-card-meta"><span>03 / PLAYBACK</span><Settings2 size={17}/></div>
        <div className="rex-quality-preview">
          <div className="rex-quality-heading"><span>STREAMING QUALITY</span><b>{quality}</b></div>
          <div className="rex-quality-rail"><i style={{ width: quality === 'Data Saver' ? '25%' : quality === 'Balanced' ? '57%' : '88%' }}/><span/></div>
          <div className="rex-quality-options">
            {['Data Saver', 'Balanced', 'High'].map(option => <button
              key={option}
              className={quality === option ? 'active' : ''}
              onClick={() => setQuality(option)}
            >{option}</button>)}
          </div>
          <div className="rex-quality-rule"/>
          <button className="rex-autoplay" onClick={() => setAutoplay(value => !value)}>
            <span><b>Autoplay</b><small>Keep the music going</small></span>
            <i className={autoplay ? 'on' : ''}><em/></i>
          </button>
        </div>
        <div className="collection-card-copy"><h3>Your sound.<br/>Your setting.</h3><span>QUALITY / PLAYBACK / LYRICS</span></div>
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
