import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Check, ChevronLeft,
  ChevronRight, CircleHelp, Disc3, Heart, Headphones, Home, Library,
  ListMusic, Maximize2, Menu, MoreHorizontal, Pause, Play, Plus, Search,
  Settings, SkipBack, SkipForward, SlidersHorizontal, Volume2, X
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type Screen = 'home' | 'library' | 'lyrics' | 'settings' | 'search'

const lyricLines = [
  'On a dark desert highway',
  'Cool wind in my hair',
  'Warm smell of colitas',
  'Rising up through the air',
  'Up ahead in the distance',
  'I saw a shimmering light',
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

function WordLyrics() {
  const [line, setLine] = useState(1)
  useEffect(() => {
    const timer = window.setInterval(() => setLine(value => (value + 1) % lyricLines.length), 2700)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div className="lyrics-stage" aria-label="Animated synchronized lyrics demonstration">
      <div className="lyrics-topline"><span className="live-dot" /> LIVE LYRIC PREVIEW <span>00:41 / 03:17</span></div>
      <div className="lyrics-copy">
        {lyricLines.map((text, index) => (
          <p key={text} className={index === line ? 'lyric-line active' : index < line ? 'lyric-line passed' : 'lyric-line'}>
            {text.split(' ').map((word, wordIndex) => (
              <span key={word + wordIndex} style={{ transitionDelay: index === line ? wordIndex * 90 + 'ms' : '0ms' }}>{word} </span>
            ))}
          </p>
        ))}
      </div>
      <div className="lyrics-bottom"><span>HOTEL CALIFORNIA</span><span>THE EAGLES</span></div>
    </div>
  )
}

function Artwork({ className = '' }: { className?: string }) {
  return (
    <div className={`artwork ${className}`}>
      <div className="artwork-glow" />
      <div className="artwork-sun" />
      <div className="artwork-horizon" />
      <div className="artwork-grain" />
      <span className="artwork-word">AFTER<br />HOURS</span>
      <span className="artwork-sub">A NIGHT IN MOTION</span>
    </div>
  )
}

function Phone({ screen = 'home', className = '', interactive = false }: { screen?: Screen; className?: string; interactive?: boolean }) {
  const [tab, setTab] = useState<Screen>(screen)
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState(true)
  const [quality, setQuality] = useState('Balanced')
  const active = interactive ? tab : screen
  return (
    <div className={`phone-shell ${className}`}>
      <div className="phone-frame">
        <div className="phone-island"><span /></div>
        <div className="phone-status"><span>9:41</span><span>◔ ◉ ▮  ↗</span></div>
        <div className="phone-screen">
          {active === 'home' && (
            <div className="phone-content home-screen">
              <div className="phone-brand"><b>REX<span className="brand-mark">_</span></b><div className="avatar">R</div></div>
              <div className="greeting">Good evening,</div><h2>Threerex<span className="red-period">.</span></h2>
              <p className="phone-muted">What are we listening to today?</p>
              <div className="featured-card">
                <div className="feature-art"><Artwork /></div>
                <div className="feature-overlay">
                  <span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
                  <h3>After Hours</h3><p>The Weeknd</p>
                  <button className="play-pill" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={13}/> : <Play size={13}/>} {playing ? 'Now playing' : 'Play now'}</button>
                </div>
              </div>
              <div className="quick-grid"><div><Heart/><b>Liked Songs</b><small>2 saved tracks</small></div><div><ListMusic/><b>Your Playlists</b><small>0 collections</small></div></div>
              <div className="phone-section-heading">Recently Played <span>See all ›</span></div>
              <div className="mini-albums"><Artwork/><div className="mini-red">EAGLES<br/>LEGACY</div><div className="mini-gold">III</div></div>
            </div>
          )}
          {active === 'library' && (
            <div className="phone-content library-screen">
              <h2 className="phone-page-title">Library</h2>
              <div className="phone-tabs"><b>Music</b><span>Playlists</span><span>Albums</span></div>
              <div className="library-row"><div className="library-icon"><Heart/></div><div><b>Liked Songs</b><small>2 songs</small></div><ChevronRight/></div>
              <div className="library-row"><div className="library-icon"><Disc3/></div><div><b>Recently Played</b><small>15 songs</small></div><ChevronRight/></div>
              <h3 className="phone-section-heading">Your Playlists <span className="pink">＋ New</span></h3>
              <div className="library-row"><div className="library-icon"><Disc3/></div><div><b>English</b><small>0 songs</small></div><MoreHorizontal/></div>
            </div>
          )}
          {active === 'lyrics' && (
            <div className="phone-lyrics">
              <div className="lyrics-art-backdrop"><Artwork/></div>
              <div className="lyrics-phone-head"><ChevronLeft/><div><b>Hotel California</b><small>Eagles</small></div><Heart size={18}/></div>
              <WordLyrics />
              <div className="phone-player-controls"><span>0:41</span><div className="tiny-progress"><i/></div><span>3:17</span><SkipBack/><button onClick={() => setPlaying(!playing)}>{playing ? <Pause/> : <Play/>}</button><SkipForward/></div>
            </div>
          )}
          {active === 'settings' && (
            <div className="phone-content settings-screen">
              <h2 className="phone-page-title">Settings</h2>
              <div className="profile-row"><div className="avatar large">R</div><div><b>Threerex</b><small>REX profile</small></div><ChevronRight/></div>
              <h3>Playback</h3>
              <div className="settings-card">
                <div className="setting"><SlidersHorizontal/><div><b>Audio Quality</b><small>{quality}</small></div><ChevronRight/></div>
                <div className="quality-options">{['Data saver','Balanced','High'].map(item => <button key={item} className={quality === item ? 'selected' : ''} onClick={() => setQuality(item)}>{item}</button>)}</div>
                <div className="setting"><AudioLines/><div><b>Playback behaviour</b><small>Autoplay and lyrics follow</small></div><ChevronRight/></div>
                <div className="setting"><Headphones/><div><b>Lyrics</b><small>Synced lyrics and karaoke display</small></div><span className="ready">Ready</span></div>
              </div>
            </div>
          )}
          {active === 'search' && (
            <div className="phone-content search-screen">
              <h2 className="phone-page-title">Search</h2><p>Find songs, artists, albums and playlists.</p>
              <div className="fake-search"><Search/> Songs, artists, albums...</div>
              <div className="search-chips"><b>All</b><span>Songs</span><span>Artists</span></div>
              <h3>Recent searches</h3>
              {['After Hours','The Weeknd','Hotel California','SZA'].map(item => <div className="search-result" key={item}><Search size={14}/>{item}<ChevronRight size={15}/></div>)}
            </div>
          )}
        </div>
        <div className="phone-nav">
          {([
            ['home', Home], ['library', Library], ['settings', Settings], ['search', Search]
          ] as const).map(([name, Icon]) => <button key={name} className={active === name ? 'active' : ''} onClick={() => interactive && setTab(name)} aria-label={name}><Icon size={17}/></button>)}
        </div>
        <div className="phone-home-indicator"/>
      </div>
    </div>
  )
}

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-nav">
      <a className="wordmark" href="#top">REX<span>_</span></a>
      <nav className={open ? 'nav-links open' : 'nav-links'}>
        <a href="#experience" onClick={() => setOpen(false)}>Experience</a>
        <a href="#lyrics" onClick={() => setOpen(false)}>Lyrics</a>
        <a href="#details" onClick={() => setOpen(false)}>Details</a>
      </nav>
      <a className="nav-cta" href="#download">Enter REX <ArrowUpRight size={15}/></a>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    </header>
  )
}

function App() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!root.current || reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-kicker, .hero-title, .hero-copy, .hero-actions', { y: 28, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out' })
      gsap.from('.hero-phone-main', { y: 100, rotate: 5, opacity: 0, duration: 1.35, delay: .25, ease: 'power4.out' })
      gsap.to('.hero-phone-side', { y: -24, duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.orbital-ring', { rotate: 360, duration: 70, repeat: -1, ease: 'none' })
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => {
        gsap.from(el, { y: 55, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 84%' } })
      })
      gsap.from('.feature-phone', { y: 90, rotate: -5, duration: 1.15, ease: 'power3.out', scrollTrigger: { trigger: '.experience-section', start: 'top 70%' } })
      gsap.to('.marquee-track', { xPercent: -25, duration: 28, repeat: -1, ease: 'none' })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={root} className="site-shell">
      <Nav/>
      <main id="top">
        <section className="hero-section">
          <div className="hero-noise"/>
          <div className="hero-orbit orbital-ring"><i/><i/><i/></div>
          <div className="hero-grid">
            <div className="hero-left">
              <div className="hero-kicker"><span className="live-dot"/> ANOTHER WAY TO LISTEN</div>
              <h1 className="hero-title">Music<br/>without the<br/><em>noise.</em></h1>
              <p className="hero-copy">A listening experience shaped around the details. Your library, your artwork, your rhythm — all in one place.</p>
              <div className="hero-actions"><a href="#experience" className="button-primary">Explore REX <ArrowUpRight size={17}/></a><a href="#details" className="text-link">Discover the details <ArrowDown size={15}/></a></div>
              <div className="hero-meta"><span>01 — THE LISTENING EXPERIENCE</span><span>SCROLL TO EXPLORE ↓</span></div>
            </div>
            <div className="hero-visual">
              <div className="hero-light"/>
              <div className="hero-phone-side"><Phone screen="lyrics"/></div>
              <div className="hero-phone-main"><Phone screen="home"/></div>
              <div className="floating-label label-top"><AudioLines size={14}/> SOUND IN SYNC</div>
              <div className="floating-label label-bottom"><span className="live-dot"/> MADE TO MOVE</div>
              <div className="visual-index">REX / 001</div>
            </div>
          </div>
          <div className="hero-bottom-line"><span>BUILT FOR THE WAY YOU LISTEN</span><span>SCROLL TO FEEL IT <ArrowDown size={12}/></span></div>
        </section>

        <section className="manifesto-section" data-reveal>
          <div className="section-index">[ 01 / THE IDEA ]</div>
          <p className="manifesto">The best listening experience isn't louder. It's <span>closer.</span></p>
          <div className="manifesto-foot"><span>LESS DISTRACTION. MORE CONNECTION.</span><p>REX brings the parts of music you love into focus — from the first note to the last word.</p></div>
        </section>

        <section className="experience-section" id="experience">
          <div className="section-top" data-reveal><div className="section-index">[ 02 / THE PLAYER ]</div><span className="section-note">A familiar feeling. A different kind of focus.</span></div>
          <div className="experience-layout">
            <div className="experience-copy" data-reveal>
              <span className="eyebrow">MADE FOR THE MOMENT</span>
              <h2>Everything<br/>in its <em>right place.</em></h2>
              <p>A player that puts the music first. Album artwork sets the mood, controls stay within reach, and the interface gives every track room to breathe.</p>
              <div className="spec-list"><div><span>01</span><b>Artwork that takes the stage</b></div><div><span>02</span><b>Controls that stay out of the way</b></div><div><span>03</span><b>A library that feels like yours</b></div></div>
            </div>
            <div className="experience-device"><div className="device-halo"/><div className="feature-phone"><Phone screen="home" interactive/></div><div className="device-caption">01 / HOME — YOUR SPACE</div></div>
          </div>
        </section>

        <section className="lyrics-section" id="lyrics">
          <div className="lyrics-backlight"/>
          <div className="section-index" data-reveal>[ 03 / IN EVERY WORD ]</div>
          <div className="lyrics-layout">
            <div className="lyrics-copy-block" data-reveal><span className="eyebrow">DON'T JUST HEAR IT</span><h2>Feel every<br/><em>word.</em></h2><p>Lyrics that move with the music. A live, word-by-word preview that brings you closer to the song instead of pulling you out of it.</p><div className="lyric-footnote"><AudioLines size={16}/> SYNCHRONIZED. IN THE MOMENT.</div></div>
            <div className="lyrics-device-wrap"><div className="lyrics-device"><Phone screen="lyrics"/></div><div className="lyrics-sticker">LET THE MUSIC<br/>SAY IT FOR YOU.</div></div>
          </div>
          <div className="lyrics-bottom-rule"><span>LYRICS / LIVE PREVIEW</span><span>WORD BY WORD <ArrowUpRight size={13}/></span></div>
        </section>

        <section className="library-section" data-reveal>
          <div className="section-index">[ 04 / YOUR COLLECTION ]</div>
          <div className="library-layout">
            <div><span className="eyebrow">ALL YOUR MUSIC, IN ONE PLACE</span><h2>A little more<br/><em>personal.</em></h2><p>Keep the songs you love close. Move between your music, playlists, albums and artists without losing your place.</p><div className="library-tags"><span>LIKED SONGS</span><span>PLAYLISTS</span><span>ALBUMS</span><span>ARTISTS</span></div></div>
            <div className="library-device"><Phone screen="library"/></div>
          </div>
        </section>

        <section className="details-section" id="details">
          <div className="section-top" data-reveal><div className="section-index">[ 05 / THE LITTLE THINGS ]</div><span className="section-note">The details make the difference.</span></div>
          <div className="detail-grid">
            <article data-reveal><div className="detail-icon"><SlidersHorizontal/></div><span>01 / QUALITY</span><h3>Your sound.<br/>Your setting.</h3><p>Choose the listening quality that fits the moment and your connection.</p></article>
            <article data-reveal><div className="detail-icon"><Heart/></div><span>02 / COLLECTION</span><h3>Keep close<br/>what you love.</h3><p>Liked tracks and personal playlists make the experience feel like yours.</p></article>
            <article data-reveal><div className="detail-icon"><AudioLines/></div><span>03 / FLOW</span><h3>Stay with<br/>the music.</h3><p>Autoplay and synced lyrics keep the listening experience moving.</p></article>
          </div>
          <div className="settings-showcase"><div className="settings-copy"><span className="eyebrow">A PERSONAL TOUCH</span><h2>Make it<br/><em>yours.</em></h2><p>Small controls. Thoughtful choices. A listening space that adapts to you.</p></div><div className="settings-device"><Phone screen="settings"/></div></div>
        </section>

        <section className="closing-section" id="download">
          <div className="closing-glow"/>
          <div className="section-index" data-reveal>[ 06 / YOUR NEXT LISTEN ]</div>
          <div className="closing-content" data-reveal><div className="closing-mark">REX<span>_</span></div><h2>Listen<br/><em>different.</em></h2><p>Your music. Your way.</p><a href="https://github.com/rajlifyXD/Rex-music-showcase" target="_blank" rel="noreferrer" className="button-primary">Follow the build <ArrowUpRight size={17}/></a></div>
          <div className="closing-bottom"><span>REX MUSIC / INDEPENDENT LISTENING</span><span>MADE WITH INTENTION. © 2026</span></div>
        </section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#top">REX<span>_</span></a><span>Music without the noise.</span><a href="#top">BACK TO TOP ↑</a></footer>
    </div>
  )
}

export default App
