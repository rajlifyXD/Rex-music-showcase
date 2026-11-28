import { useEffect, useRef, useState, type PointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Check, ChevronLeft,
  ChevronRight, Clock3, Disc3, Heart, Home, Library, ListMusic, Maximize2,
  Menu, MoreHorizontal, Pause, Play, Plus, Repeat2, RotateCw, Search,
  Settings, Shuffle, SlidersHorizontal, Sparkles, SkipBack, SkipForward,
  Volume2, Waves, X
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type Screen = 'home' | 'library' | 'search' | 'settings' | 'lyrics' | 'player'
type Track = { title: string; artist: string; kind: string; tone: string }
const tracks: Track[] = [
  { title: 'After Hours', artist: 'The Weeknd', kind: 'Song', tone: 'wine' },
  { title: 'Snooze', artist: 'SZA', kind: 'Song', tone: 'gold' },
  { title: 'American Wedding', artist: 'dopu', kind: 'Song', tone: 'mono' },
  { title: 'Hotel California', artist: 'Eagles', kind: 'Album', tone: 'ember' },
]
const lyricLines = [
  'Somewhere in the afterglow',
  'A little light keeps finding me',
  'And every road is turning gold',
  'I let the quiet carry me',
]

function AlbumArt({ tone = 'wine', className = '' }: { tone?: string; className?: string }) {
  return (
    <div className={'album-art art-' + tone + ' ' + className}>
      <span className="art-orbit art-orbit-a" />
      <span className="art-orbit art-orbit-b" />
      <span className="art-sun" />
      <span className="art-ridge art-ridge-a" />
      <span className="art-ridge art-ridge-b" />
      <span className="art-ridge art-ridge-c" />
      <span className="art-grain" />
    </div>
  )
}

function MiniWave({ playing }: { playing: boolean }) {
  return <span className={playing ? 'mini-wave is-playing' : 'mini-wave'} aria-hidden="true">
    {Array.from({ length: 4 }, (_, index) => <i key={index} />)}
  </span>
}

function LyricLines({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % lyricLines.length), 2800)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div className={compact ? 'lyric-lines compact' : 'lyric-lines'}>
      {lyricLines.map((line, index) => (
        <p key={line} className={index === active ? 'lyric-line active' : 'lyric-line'}>
          {line.split(' ').map((word, wordIndex) => (
            <span key={word + wordIndex} style={{ transitionDelay: index === active ? wordIndex * 65 + 'ms' : '0ms' }}>{word} </span>
          ))}
        </p>
      ))}
    </div>
  )
}

function Device({
  initialScreen = 'home',
  className = '',
  label,
  onScreenChange,
}: {
  initialScreen?: Screen
  className?: string
  label?: string
  onScreenChange?: (screen: Screen) => void
}) {
  const [screen, setScreen] = useState<Screen>(initialScreen)
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState(true)
  const [quality, setQuality] = useState('Balanced')
  const [autoplay, setAutoplay] = useState(true)
  const [lyricsFollow, setLyricsFollow] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [libraryTab, setLibraryTab] = useState('Music')
  const [newPlaylist, setNewPlaylist] = useState(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [progress, setProgress] = useState(41)
  const [volume, setVolume] = useState(72)
  const rotor = useRef<HTMLDivElement>(null)

  useEffect(() => { setScreen(initialScreen) }, [initialScreen])
  const navigate = (next: Screen) => {
    setScreen(next)
    onScreenChange?.(next)
  }
  const spin = () => {
    if (!rotor.current) return
    gsap.killTweensOf(rotor.current)
    gsap.set(rotor.current, { rotationY: 0 })
    gsap.to(rotor.current, { rotationY: 360, duration: 1.35, ease: 'power3.inOut' })
  }
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - .5
    const y = (event.clientY - rect.top) / rect.height - .5
    const target = event.currentTarget.querySelector<HTMLElement>('.device-tilt')
    if (target) target.style.transform = 'rotateX(' + (-y * 9) + 'deg) rotateY(' + (x * 13) + 'deg)'
  }
  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.currentTarget.querySelector<HTMLElement>('.device-tilt')
    if (target) target.style.transform = ''
  }
  const currentTrack = tracks[trackIndex]
  const changeTrack = (direction: number) => {
    setTrackIndex(value => (value + direction + tracks.length) % tracks.length)
    setProgress(0)
    setPlaying(true)
  }
  const filteredTracks = tracks.filter(track => {
    const matchesQuery = (track.title + ' ' + track.artist).toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'All' || track.kind === filter.slice(0, -1)
    return matchesQuery && matchesFilter
  })

  return (
    <div className={'device-wrap ' + className} onPointerMove={tilt} onPointerLeave={resetTilt}>
      <div className="device-tilt">
        <div className="device-rotor" ref={rotor}>
          <div className="device-hardware">
            <div className="device-bezel">
              <div className="phone-status">
                <span>9:41</span><span className="status-icons">◔ ◉ ▮ <span>⌁</span></span>
              </div>
              <div className="phone-island"><i /></div>
              <div className="phone-viewport">
                <div className="phone-app">
                  {screen === 'home' && <>
                    <div className="phone-page home-page">
                      <div className="phone-brand-row"><b>REX<span className="brand-underscore">_</span></b><button className="avatar-button" aria-label="Profile">r.</button></div>
                      <div className="phone-greeting">GOOD EVENING,</div>
                      <h2 className="phone-hello">Threerex<span>.</span></h2>
                      <p className="phone-prompt">What are we listening to today?</p>
                      <button className="featured-track" onClick={() => navigate('player')}>
                        <AlbumArt tone="wine" />
                        <span className="featured-shade" />
                        <span className="featured-copy"><small>PICK UP WHERE YOU LEFT OFF</small><b>After Hours</b><i>The Weeknd</i><span className="featured-play"><Play size={12} fill="currentColor" /> Play now</span></span>
                      </button>
                      <div className="phone-shortcuts">
                        <button onClick={() => navigate('library')}><span><Heart size={18}/></span><b>Liked songs</b><small>2 saved tracks</small><ChevronRight size={14}/></button>
                        <button onClick={() => navigate('library')}><span><ListMusic size={18}/></span><b>Your playlists</b><small>0 collections</small><ChevronRight size={14}/></button>
                      </div>
                      <div className="phone-row-title"><b>Recently played</b><button onClick={() => navigate('library')}>See all <ArrowRight size={12}/></button></div>
                      <div className="phone-album-row">
                        <button onClick={() => navigate('player')}><AlbumArt tone="mono"/><b>American Wedding</b><small>dopu</small></button>
                        <button onClick={() => navigate('player')}><AlbumArt tone="ember"/><b>Hotel California</b><small>Eagles</small></button>
                        <button onClick={() => navigate('player')}><AlbumArt tone="gold"/><b>Snooze</b><small>SZA</small></button>
                      </div>
                    </div>
                  </>}
                  {screen === 'library' && <>
                    <div className="phone-page library-page">
                      <div className="phone-title-row"><h2>Library</h2><button className="round-quiet" onClick={() => navigate('search')}><Search size={16}/></button></div>
                      <div className="phone-segment">{['Music','Playlists','Albums','Artists'].map(tab => <button key={tab} className={libraryTab === tab ? 'selected' : ''} onClick={() => setLibraryTab(tab)}>{tab}</button>)}</div>
                      {libraryTab === 'Music' && <>
                        <button className="library-entry" onClick={() => { setLiked(true); navigate('player') }}><span className="library-entry-icon"><Heart/></span><span><b>Liked Songs</b><small>2 songs</small></span><ChevronRight/></button>
                        <button className="library-entry" onClick={() => navigate('player')}><span className="library-entry-icon"><Clock3/></span><span><b>Recently Played</b><small>15 songs</small></span><ChevronRight/></button>
                      </>}
                      {libraryTab === 'Playlists' && <>
                        <div className="phone-row-title playlist-title"><b>Your Playlists</b><button onClick={() => setNewPlaylist(!newPlaylist)}><Plus size={15}/> New</button></div>
                        <button className="library-entry playlist-entry" onClick={() => navigate('player')}><span className="library-entry-icon"><Disc3/></span><span><b>English</b><small>0 songs</small></span><MoreHorizontal/></button>
                        {newPlaylist && <div className="library-note"><span>NEW PLAYLIST</span><b>Your next collection starts here.</b><p>This showcase preview keeps playlist creation local.</p></div>}
                      </>}
                      {libraryTab === 'Albums' && <div className="library-album-grid">
                        {tracks.filter(track => track.kind === 'Album' || track.title === 'After Hours').map(track => <button key={track.title} onClick={() => navigate('player')}><AlbumArt tone={track.tone}/><b>{track.title}</b><small>{track.artist}</small></button>)}
                      </div>}
                      {libraryTab === 'Artists' && <div className="library-artists">
                        {['The Weeknd','SZA','dopu','Eagles'].map(artist => <button key={artist} onClick={() => navigate('search')}><span>{artist.slice(0,1)}</span><b>{artist}</b><ChevronRight size={14}/></button>)}
                      </div>}
                      <div className="library-note"><span>YOUR COLLECTION</span><b>Made of little moments.</b><p>All the tracks you keep coming back to, in one place.</p></div>
                    </div>
                  </>}
                  {screen === 'search' && <>
                    <div className="phone-page search-page">
                      <div className="phone-title-row"><h2>Search</h2><button className="round-quiet" onClick={() => navigate('home')}><X size={16}/></button></div>
                      <p className="search-intro">Find songs, artists, albums and playlists.</p>
                      <label className="phone-search"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="What do you want to hear?" /></label>
                      <div className="search-filters">{['All','Songs','Albums'].map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>
                      <div className="search-section-title"><b>{query ? 'Matches' : 'Try these again'}</b><button onClick={() => setQuery('')}>Clear</button></div>
                      {filteredTracks.map(track => <button className="search-track" key={track.title} onClick={() => { setTrackIndex(tracks.indexOf(track)); navigate('player') }}><AlbumArt tone={track.tone}/><span><b>{track.title}</b><small>{track.artist}</small></span><Play size={13}/></button>)}
                      {filteredTracks.length === 0 && <p className="no-results">No matches yet. Try another search.</p>}
                    </div>
                  </>}
                  {screen === 'settings' && <>
                    <div className="phone-page settings-page">
                      <div className="phone-title-row"><h2>Settings</h2><button className="round-quiet" onClick={() => navigate('home')}><X size={16}/></button></div>
                      <button className="profile-tile"><span className="profile-avatar">r.</span><span><b>Threerex</b><small>REX profile</small></span><ChevronRight/></button>
                      <div className="settings-group-title">PLAYBACK</div>
                      <div className="setting-tile">
                        <SlidersHorizontal size={18}/><span><b>Audio quality</b><small>{quality}</small></span><ChevronRight size={15}/>
                      </div>
                      <div className="quality-segment">{['Data saver','Balanced','High'].map(item => <button className={quality === item ? 'selected' : ''} key={item} onClick={() => setQuality(item)}>{item}</button>)}</div>
                      <div className="setting-tile"><Waves size={18}/><span><b>Autoplay</b><small>Keep the music going</small></span><button className={autoplay ? 'toggle is-on' : 'toggle'} onClick={() => setAutoplay(!autoplay)} aria-label="Toggle autoplay"><i/></button></div>
                      <div className="setting-tile"><AudioLines size={18}/><span><b>Lyrics follow</b><small>Keep words in sync</small></span><button className={lyricsFollow ? 'toggle is-on' : 'toggle'} onClick={() => setLyricsFollow(!lyricsFollow)} aria-label="Toggle lyrics follow"><i/></button></div>
                      <div className="lyrics-size-tile"><span>LYRICS DISPLAY</span><b>Let the music say it for you.</b><div><button onClick={() => setVolume(v => Math.max(35, v - 5))}>A−</button><span>{Math.round(volume / 3)} px</span><button onClick={() => setVolume(v => Math.min(95, v + 5))}>A+</button></div></div>
                      <div className="settings-footnote"><Check size={13}/> Your preferences stay on this preview.</div>
                    </div>
                  </>}
                  {screen === 'lyrics' && <>
                    <div className="phone-page lyrics-page">
                      <div className="lyrics-art-blur"><AlbumArt tone="ember"/></div>
                      <div className="lyrics-top-row"><button onClick={() => navigate('player')}><ChevronLeft/></button><span><b>Hotel California</b><small>Eagles</small></span><button onClick={() => setLiked(!liked)}><Heart fill={liked ? 'currentColor' : 'none'}/></button></div>
                      <div className="lyrics-display-tag"><span className="signal-dot"/> LIVE LYRICS <span>01:24 / 06:30</span></div>
                      <LyricLines compact/>
                      <div className="lyrics-device-footer"><span>HOTEL CALIFORNIA</span><span>THE EAGLES</span></div>
                    </div>
                  </>}
                  {screen === 'player' && <>
                    <div className="phone-page player-page">
                      <div className="player-top-row"><button onClick={() => navigate('home')}><ChevronLeft/></button><span>NOW PLAYING</span><button><MoreHorizontal/></button></div>
                      <button className="player-art-button" onClick={() => navigate('lyrics')}><AlbumArt tone={currentTrack.tone}/><span><Maximize2 size={14}/></span></button>
                      <div className="player-track-row"><span><b>{currentTrack.title}</b><small>{currentTrack.artist}</small></span><button onClick={() => setLiked(!liked)}><Heart fill={liked ? 'currentColor' : 'none'}/></button></div>
                      <div className="player-scrub"><input type="range" min="0" max="100" value={progress} onChange={event => setProgress(Number(event.target.value))}/><div><span>1:{String(Math.floor(progress * 1.7)).padStart(2,'0')}</span><span>3:17</span></div></div>
                      <div className="player-controls"><button><Shuffle/></button><button onClick={() => changeTrack(-1)}><SkipBack fill="currentColor"/></button><button className="big-play" onClick={() => setPlaying(!playing)}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button><button onClick={() => changeTrack(1)}><SkipForward fill="currentColor"/></button><button><Repeat2/></button></div>
                      <div className="player-lower"><button onClick={() => navigate('lyrics')}><AudioLines size={15}/> Lyrics</button><button><Volume2 size={15}/> Queue</button></div>
                    </div>
                  </>}
                  <div className="mini-player-bar">
                    <button className="mini-player-art" onClick={() => navigate('player')}><AlbumArt tone={currentTrack.tone}/></button>
                    <button className="mini-player-info" onClick={() => navigate('player')}><b>{currentTrack.title}</b><small>{currentTrack.artist}</small></button>
                    <button className="mini-player-play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</button>
                    <button className="mini-player-lyrics" onClick={() => navigate('lyrics')} aria-label="Open lyrics"><AudioLines size={17}/></button>
                  </div>
                  {screen !== 'player' && <nav className="phone-tabbar">
                    <button className={screen === 'home' ? 'active' : ''} onClick={() => navigate('home')} aria-label="Home"><Home/></button>
                    <button className={screen === 'library' ? 'active' : ''} onClick={() => navigate('library')} aria-label="Library"><Library/></button>
                    <button className={screen === 'settings' ? 'active' : ''} onClick={() => navigate('settings')} aria-label="Settings"><Settings/></button>
                    <button className={screen === 'search' ? 'active' : ''} onClick={() => navigate('search')} aria-label="Search"><Search/></button>
                  </nav>}
                </div>
              </div>
              <div className="phone-home-indicator"><i/></div>
            </div>
          </div>
        </div>
      </div>
      {label && <div className="device-label">{label}</div>}
      <button className="device-spin" onClick={spin} aria-label="Spin phone 360 degrees"><RotateCw size={13}/><span>SPIN 360°</span></button>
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
      <a className="nav-cta" href="#discover">Meet REX <ArrowUpRight size={14}/></a>
      <button className="nav-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    </header>
  )
}

function StorySection() {
  const [screen, setScreen] = useState<Screen>('home')
  const steps: { screen: Screen; number: string; eyebrow: string; title: string; copy: string }[] = [
    { screen: 'home', number: '01', eyebrow: 'THE HOME SCREEN', title: 'Pick up the feeling.', copy: 'Your next listen is never far away. A familiar home for the songs you keep coming back to.' },
    { screen: 'library', number: '02', eyebrow: 'YOUR COLLECTION', title: 'Everything in its place.', copy: 'Liked songs, playlists, albums and artists. A library that feels like yours, not a catalogue to get lost in.' },
    { screen: 'lyrics', number: '03', eyebrow: 'LYRICS THAT MOVE', title: 'Stay with every word.', copy: 'A quieter canvas for the words. Follow the rhythm line by line, without losing yourself in the interface.' },
    { screen: 'settings', number: '04', eyebrow: 'THE PERSONAL DETAILS', title: 'Make it feel right.', copy: 'Choose your sound quality, playback behaviour and lyric display. The little settings should belong to you.' },
  ]

  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    steps.forEach(step => {
      const element = document.querySelector<HTMLElement>('[data-story="' + step.number + '"]')
      if (!element) return
      triggers.push(ScrollTrigger.create({
        trigger: element,
        start: 'top 58%',
        end: 'bottom 58%',
        onEnter: () => setScreen(step.screen),
        onEnterBack: () => setScreen(step.screen),
      }))
    })
    return () => triggers.forEach(trigger => trigger.kill())
  }, [])

  return (
    <section className="story-section" id="experience">
      <div className="story-heading reveal">
        <span className="section-index">01 / INSIDE REX</span>
        <p>One listening space.<br/><em>Every little detail.</em></p>
      </div>
      <div className="story-grid">
        <div className="story-device-column">
          <div className="story-device-sticky">
            <div className="story-device-aura"/>
            <Device initialScreen={screen} className="story-device" label="THE REX INTERFACE"/>
            <span className="story-device-note"><i/> INTERACT WITH THE PHONE</span>
          </div>
        </div>
        <div className="story-steps">
          {steps.map(step => (
            <article className="story-step" data-story={step.number} key={step.number}>
              <span className="story-number">{step.number} <i/></span>
              <div className="story-step-content">
                <span className="micro-label">{step.eyebrow}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
                <span className="story-step-hint">SCROLL TO EXPLORE <ArrowDown size={13}/></span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function App() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out' })
      gsap.from('.hero-device-main', { y: 70, rotate: 5, opacity: 0, duration: 1.4, delay: .15, ease: 'power4.out' })
      gsap.from('.hero-device-small', { y: 100, rotate: -9, opacity: 0, duration: 1.2, delay: .32, ease: 'power4.out' })
      gsap.to('.hero-disc-orbit', { rotation: 360, duration: 70, repeat: -1, ease: 'none' })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => {
        gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 84%' } })
      })
      gsap.to('.story-device-sticky', {
        y: -22, rotate: 1.5, ease: 'none',
        scrollTrigger: { trigger: '.story-grid', start: 'top top', end: 'bottom bottom', scrub: 1 },
      })
      gsap.fromTo('.lyrics-glass-card', { y: 80, rotate: 3, scale: .94 }, {
        y: -28, rotate: -2, scale: 1,
        scrollTrigger: { trigger: '.lyrics-section', start: 'top 72%', end: 'bottom 35%', scrub: 1 },
      })
      gsap.to('.signal-orbit', { rotation: -360, duration: 90, repeat: -1, ease: 'none' })
      gsap.utils.toArray<HTMLElement>('.float-in').forEach(el => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div className="site-shell" ref={root}>
      <Nav/>
      <main id="top">
        <section className="hero-section">
          <div className="hero-grain"/>
          <div className="hero-orbit hero-disc-orbit"><i/><i/><i/></div>
          <div className="hero-layout">
            <div className="hero-copy">
              <div className="hero-eyebrow"><span/> INDEPENDENT LISTENING, REIMAGINED</div>
              <h1>Let music<br/>feel like <em>more.</em></h1>
              <p>A listening space made around the details. Your library, your artwork, your rhythm — without the noise in between.</p>
              <div className="hero-actions">
                <a className="primary-button" href="#experience">Explore the experience <ArrowUpRight size={16}/></a>
                <a className="quiet-link" href="#lyrics">See it in motion <ArrowDown size={14}/></a>
              </div>
              <div className="hero-index"><span>01 — THE LISTENING EXPERIENCE</span><span>MADE TO FEEL / NOT TO DISTRACT</span></div>
            </div>
            <div className="hero-stage">
              <div className="hero-scenery">
                <div className="scene-halo"/>
                <div className="scene-sun"/>
                <div className="scene-ridge ridge-back"/>
                <div className="scene-ridge ridge-mid"/>
                <div className="scene-ridge ridge-front"/>
                <div className="scene-star star-a"/>
                <div className="scene-star star-b"/>
                <div className="scene-star star-c"/>
                <div className="scene-grain"/>
              </div>
              <div className="hero-glass-note"><span>NOW ENTERING</span><b>THE REX<br/>LISTENING ROOM</b><i/><small>AN EXPERIMENT IN FEELING.</small></div>
              <div className="hero-device-small"><Device initialScreen="library" className="device-secondary" label="YOUR COLLECTION"/></div>
              <div className="hero-device-main"><Device initialScreen="home" className="device-primary" label="REX / HOME"/></div>
              <div className="hero-scroll-cue"><span>SCROLL TO DISCOVER</span><ArrowDown size={13}/></div>
            </div>
          </div>
          <div className="hero-footer"><span>YOUR MUSIC. YOUR SPACE. YOUR REX.</span><span>SCROLL TO EXPLORE ↓</span></div>
        </section>

        <section className="manifesto-section reveal">
          <span className="section-index">A NOTE ON LISTENING / 001</span>
          <div className="manifesto-main">The best interface is the one that lets you <em>disappear into the music.</em></div>
          <p>REX is built to make the small moments feel considered — finding a track, keeping a favourite, following a lyric, staying a little longer.</p>
        </section>

        <StorySection/>

        <section className="lyrics-section" id="lyrics">
          <div className="lyrics-topline reveal"><span className="section-index">02 / WHEN WORDS MATTER</span><span>AN INTERACTIVE LYRIC STUDY</span></div>
          <div className="lyrics-layout">
            <div className="lyrics-copy float-in">
              <span className="micro-label">NOT JUST WORDS ON A SCREEN</span>
              <h2>Find yourself<br/>in the <em>line.</em></h2>
              <p>Lyrics become their own little atmosphere. Soft focus around the words, a clear centre, and motion that follows the feeling.</p>
              <div className="lyrics-stats"><span><AudioLines size={17}/> WORD-BY-WORD</span><span><Waves size={17}/> IN RHYTHM</span></div>
            </div>
            <div className="lyrics-artwork float-in">
              <div className="lyrics-radial"/>
              <div className="lyrics-glass-card">
                <div className="lyrics-glass-header"><span>REX / LIVE LYRICS</span><span><i/> SYNCED</span></div>
                <div className="lyrics-song">
                  <AlbumArt tone="ember"/>
                  <span><b>After Hours</b><small>The Weeknd</small></span>
                  <button aria-label="Like song"><Heart size={18}/></button>
                </div>
                <LyricLines/>
                <div className="lyrics-glass-footer"><span>LET THE MUSIC SAY IT FOR YOU.</span><AudioLines size={18}/></div>
              </div>
              <span className="lyrics-orbit signal-orbit"/>
              <span className="lyrics-side-note">A DIFFERENT KIND<br/>OF FOCUS.</span>
            </div>
          </div>
        </section>

        <section className="collection-section" id="details">
          <div className="collection-header reveal">
            <span className="section-index">03 / YOUR COLLECTION</span>
            <h2>Keep the songs<br/>that <em>keep you.</em></h2>
            <p>From the songs you save to the playlists you build, your collection should feel like a place you know.</p>
          </div>
          <div className="collection-grid">
            <div className="collection-tile collection-tile-main float-in">
              <div className="tile-topline"><span>YOUR LIBRARY</span><span>01 / 04</span></div>
              <div className="tile-art-stack"><AlbumArt tone="wine"/><AlbumArt tone="mono"/><AlbumArt tone="gold"/></div>
              <div className="tile-bottom"><b>Keep your<br/>rotation close.</b><span>Liked songs · Albums · Playlists</span></div>
            </div>
            <div className="collection-tile collection-tile-search float-in">
              <div className="tile-topline"><span>FIND YOUR NEXT LISTEN</span><Search size={15}/></div>
              <div className="tile-search-bar"><Search size={17}/><span>Search your sound...</span></div>
              <div className="tile-search-lines"><i/><i/><i/></div>
              <div className="tile-bottom"><b>From a thought<br/>to a track.</b><span>Search · Discover · Repeat</span></div>
            </div>
            <div className="collection-tile collection-tile-quote float-in">
              <span className="quote-mark">“</span>
              <p>Some songs<br/>just <em>belong</em><br/>to you.</p>
              <span className="quote-caption">A LITTLE SPACE FOR WHAT MATTERS.</span>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <div className="detail-header reveal">
            <span className="section-index">04 / THE LITTLE THINGS</span>
            <h2>Made to fit<br/><em>your flow.</em></h2>
          </div>
          <div className="detail-layout">
            <div className="detail-list">
              <article className="detail-row float-in"><span>01</span><div><h3>Choose your quality.</h3><p>Data saver, Balanced or High — a setting for the way you listen.</p></div><SlidersHorizontal/></article>
              <article className="detail-row float-in"><span>02</span><div><h3>Keep the music moving.</h3><p>Autoplay and playback behaviour that follows your mood.</p></div><Waves/></article>
              <article className="detail-row float-in"><span>03</span><div><h3>Let lyrics feel natural.</h3><p>Synced words and a display that feels comfortable to follow.</p></div><AudioLines/></article>
            </div>
            <div className="detail-device float-in"><div className="detail-aura"/><Device initialScreen="settings" className="detail-phone" label="SETTINGS / YOUR WAY"/></div>
          </div>
        </section>

        <section className="final-section" id="discover">
          <div className="final-scene"><div className="final-moon"/><div className="final-ridge"/></div>
          <div className="final-content reveal">
            <span className="final-kicker"><Sparkles size={15}/> THE NEXT LISTEN STARTS HERE</span>
            <div className="final-wordmark">REX<span>_</span></div>
            <h2>Stay a little<br/><em>longer.</em></h2>
            <p>Your music. Your way.</p>
            <a href="https://github.com/rajlifyXD/Rex-music-showcase" target="_blank" rel="noreferrer" className="final-button">Follow the build <ArrowUpRight size={16}/></a>
          </div>
          <div className="final-footer"><span>REX MUSIC / INDEPENDENT LISTENING</span><span>MADE WITH INTENTION · 2026</span></div>
        </section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#top">REX<span>_</span></a><span>Music, in a different light.</span><a href="#top">BACK TO TOP ↑</a></footer>
    </div>
  )
}
