import { useEffect, useRef, useState } from 'react'
import './App.css'

const weddingDate = '2026-12-11T20:00:00+01:00'
const venue = 'Salle des fêtes Zenith'
const mapsUrl = 'https://maps.app.goo.gl/dEowV7Ntb8jf2fcj6'
const openingDuration = 3550
const sparks = [
  [24, 21], [35, 29], [48, 23], [65, 24], [76, 19], [21, 37],
  [43, 40], [62, 35], [77, 42], [14, 53], [31, 57], [69, 55],
  [85, 52], [21, 69], [32, 75], [49, 66], [63, 74], [77, 69],
  [41, 85], [59, 83], [13, 30], [86, 28], [16, 79], [85, 79],
]

function Ornament() {
  return <div className="ornament" aria-hidden="true"><i /><span>✦</span><i /></div>
}

function Envelope({ phase, onOpen, seal, onReveal }) {
  return (
    <section
      className="opening"
      aria-label="Enveloppe du faire-part"
      style={{ '--opening-duration': `${openingDuration}ms` }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && phase === 'opening') onReveal()
      }}
    >
      <div className="envelope">
        <div className="envelope-back" aria-hidden="true" />
        <div className="envelope-letter" aria-hidden="true">
          <small>Invitation de mariage</small>
          <Ornament />
          <p>Amine <span>&amp;</span> Souhila</p>
        </div>
        <div className="envelope-pocket" aria-hidden="true" />
        <div className="envelope-flap" aria-hidden="true"><div className="flap-paper" /></div>
        <div className="gold-light" aria-hidden="true" />
        <div className="light-ribbons" aria-hidden="true"><i /><i /></div>
        <div className="sparks" aria-hidden="true">
          {sparks.map(([x, y], index) => (
            <i key={index} style={{ '--x': `${x}%`, '--y': `${y}%`, '--index': index }} />
          ))}
        </div>
        <button
          type="button"
          ref={seal}
          className="open-button"
          aria-label="Ouvrir le faire-part"
          onClick={onOpen}
          disabled={phase === 'opening'}
        >
          <span className="wax-seal" aria-hidden="true"><span>A<i>&amp;</i>S</span></span>
          <span className="open-label">Touchez le sceau pour ouvrir</span>
        </button>
        <div className="final-light" aria-hidden="true" />
      </div>
    </section>
  )
}

function Countdown() {
  const [now, setNow] = useState(Date.now)
  const secondsLeft = Math.max(0, Math.ceil((Date.parse(weddingDate) - now) / 1000))

  useEffect(() => {
    if (Date.now() >= Date.parse(weddingDate)) return
    const timer = window.setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)
      if (currentTime >= Date.parse(weddingDate)) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  if (!secondsLeft) return null

  const units = [
    [Math.floor(secondsLeft / 86400), 'jours'],
    [Math.floor(secondsLeft / 3600) % 24, 'heures'],
    [Math.floor(secondsLeft / 60) % 60, 'minutes'],
    [secondsLeft % 60, 'secondes'],
  ]

  return (
    <section className="content-section countdown-section" aria-labelledby="countdown-title">
      <Ornament />
      <h2 id="countdown-title">Le compte à rebours</h2>
      <p className="script subtitle">Jusqu’au grand jour</p>
      <div className="countdown">
        {units.map(([value, unit]) => (
          <div className="countdown-unit" key={unit}>
            <span>{String(value).padStart(2, '0')}</span>
            <small>{unit}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

function App() {
  const [phase, setPhase] = useState('sealed')
  const heading = useRef(null)
  const seal = useRef(null)
  const celebration = useRef(null)
  const hasOpened = useRef(false)
  const isOpen = phase === 'open'

  useEffect(() => {
    if (phase === 'opening') {
      const timer = window.setTimeout(() => setPhase('open'), openingDuration + 200)
      return () => window.clearTimeout(timer)
    }

    if (phase === 'open') {
      hasOpened.current = true
      heading.current?.focus({ preventScroll: true })
    } else if (hasOpened.current) {
      seal.current?.focus({ preventScroll: true })
    }
  }, [phase])

  useEffect(() => {
    if (!isOpen || !('IntersectionObserver' in window)) return

    const sections = celebration.current.querySelectorAll('.content-section')
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.dataset.scrollReveal = 'visible'
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -24px 0px' })

    for (const section of sections) {
      section.dataset.scrollReveal = 'pending'
      observer.observe(section)
    }

    return () => {
      observer.disconnect()
      for (const section of sections) delete section.dataset.scrollReveal
    }
  }, [isOpen])

  function openInvitation() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPhase(reducedMotion ? 'open' : 'opening')
  }

  return (
    <div className={`site state-${phase}`}>
      {!isOpen && <Envelope phase={phase} onOpen={openInvitation} seal={seal} onReveal={() => setPhase('open')} />}

      <main className="invitation" inert={!isOpen}>
        <section className="invitation-cover" aria-labelledby="couple">
          <div className="cover-frame" aria-hidden="true" />
          <button type="button" className="replay-button" onClick={() => setPhase('sealed')}>
            Rejouer l’animation
          </button>
          <div className="cover-copy">
            <p className="eyebrow">Vous êtes invités</p>
            <p className="cover-intro">au mariage de</p>
            <h1 id="couple" tabIndex="-1" ref={heading}><span>Amine</span><i>&amp;</i><span>Souhila</span></h1>
            <Ornament />
            <time className="cover-date" dateTime={weddingDate}>11 décembre 2026</time>
          </div>
          <a className="scroll-link" href="#celebration">Découvrir <span aria-hidden="true" /></a>
        </section>

        <div id="celebration" ref={celebration}>
          {isOpen && <Countdown />}
          <section className="content-section union-section" aria-labelledby="union-title">
            <Ornament />
            <h2 id="union-title">Notre union</h2>
            <p className="script subtitle">Chers invités</p>
            <p>Nous avons le plaisir de vous inviter à célébrer notre mariage à nos côtés.</p>
          </section>

          <section className="content-section reception-section" aria-labelledby="reception-title">
            <Ornament />
            <h2 id="reception-title">La réception</h2>
            <time className="reception-date" dateTime={weddingDate}>Vendredi 11 décembre 2026 à 20 h</time>
            <h3>{venue}</h3>
            <p>Oran, Algérie</p>
            <a className="map-button" href={mapsUrl} target="_blank" rel="noopener noreferrer">Voir sur Google Maps</a>
          </section>
        </div>
        <footer><span aria-hidden="true">✦</span> Amine &amp; Souhila <span aria-hidden="true">✦</span></footer>
      </main>
    </div>
  )
}

export default App
