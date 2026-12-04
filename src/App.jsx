import { useCallback, useEffect, useRef, useState } from 'react'
import { bySlug, UNIVERS } from './data/catalog.js'
import { rewriteForLevel, reportToText } from './engine/smart.js'
import { BuyBox } from './components/BuyBox.jsx'
import { SECTIONS, Similaires } from './components/Sections.jsx'
import { WeatherBanner } from './components/Weather.jsx'
import { FloatingMascot } from './components/Mascot.jsx'
import { Home, Catalogue, homeSummary, LEVELS } from './components/Home.jsx'
import { fit, Stars, LEVEL_TEXT } from './components/Card.jsx'
import { ProductVisual } from './components/Visual.jsx'
import { Cart, MiniCart } from './components/Cart.jsx'
import { cart, useCart, cartCount } from './cart.js'
import { AuthPage, AccountPage, Checkout, Confirmation } from './components/Account.jsx'
import { useAccount, getUser, updateProfile } from './account.js'
import { chooseCity, useWeather } from './engine/weather.js'

// Préférences mémorisées localement (confort uniquement, la page marche sans)
function usePref(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = localStorage.getItem(`se-${key}`)
      return s === null ? initial : JSON.parse(s)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(`se-${key}`, JSON.stringify(v))
    } catch {}
  }, [key, v])
  return [v, setV]
}

const PAGES = ['catalogue', 'panier', 'connexion', 'inscription', 'compte', 'commande', 'confirmation']
const TITLES = { catalogue: 'Catalogue', panier: 'Panier', connexion: 'Connexion', inscription: 'Créer un compte', compte: 'Mon compte', commande: 'Commande', confirmation: 'Commande confirmée' }
const readRoute = () => {
  const h = decodeURIComponent(location.hash.slice(1))
  return PAGES.includes(h) || bySlug[h] ? h : 'accueil'
}

export function Logo() {
  return (
    <svg className="logo-mark" width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3643ba" />
          <stop offset="1" stopColor="#0aa5a0" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#logo-g)" />
      <path d="M27.5 13.2c-1.8-2-4.6-3-7.6-2.5-3.8.7-5.8 4-4.3 6.9 1.2 2.2 4 2.8 6.6 3.4 3 .7 5.6 1.8 5.9 4.8.3 3.5-3.2 6.1-7.3 5.7-2.5-.2-4.7-1.3-6.1-3" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="29.5" cy="12" r="2.6" fill="#c6f432" />
    </svg>
  )
}

const Icon = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  bag: 'M5 8h14l-1 12H6L5 8zM9 8a3 3 0 0 1 6 0',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  account: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.6 18.4a6 6 0 0 1 10.8 0',
}
const Svg = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [level, setLevel] = usePref('level', 'debutant')
  const [epure, setEpure] = usePref('epure', false)
  const [contrast, setContrast] = usePref('contrast', false)
  const [readable, setReadable] = usePref('readable', false)
  const [scale, setScale] = usePref('scale', 1)
  const [toast, setToast] = useState('')
  const [scrolled, setScrolled] = useState(false)
  // Filtres du catalogue gardés pendant la navigation
  const [filters, setFilters] = useState({ q: '', univers: 'tous', sort: 'pertinence', shown: 12 })

  const entry = bySlug[route]
  const count = cartCount(useCart())
  const { user } = useAccount()
  const weather = useWeather()

  // À la connexion : on reprend le niveau et la ville du profil
  const who = user?.email
  useEffect(() => {
    const u = getUser()
    if (!u) return
    if (u.profile.level) setLevel(u.profile.level)
    if (u.profile.city && weather.status === 'idle') chooseCity(u.profile.city).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who])
  // Et quand le niveau change, le profil le retient
  useEffect(() => {
    if (getUser() && getUser().profile.level !== level) updateProfile({ level })
  }, [level, who])

  // Navigation par ancre, avec transition douce (View Transitions si dispo)
  useEffect(() => {
    const onHash = () => {
      const next = readRoute()
      const go = () => {
        setRoute(next)
        window.scrollTo(0, 0)
      }
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (document.startViewTransition && !reduce) document.startViewTransition(go)
      else go()
    }
    const onScroll = () => setScrolled(scrollY > 8)
    addEventListener('hashchange', onHash)
    addEventListener('scroll', onScroll, { passive: true })
    return () => (removeEventListener('hashchange', onHash), removeEventListener('scroll', onScroll))
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.archetype = entry?.profile.archetype || 'accueil'
    root.dataset.contrast = contrast
    root.dataset.readable = readable
    root.dataset.epure = epure
    root.style.setProperty('--scale', scale)
    document.title = entry ? `${entry.p.name} · Smart Experience` : TITLES[route] ? `${TITLES[route]} · Smart Experience` : 'Smart Experience · Équipement sportif'
  }, [entry, route, contrast, readable, scale, epure])

  const notify = useCallback((msg) => {
    setToast(msg)
    clearTimeout(notify.t)
    notify.t = setTimeout(() => setToast(''), 4000)
  }, [])

  const summary = () => (entry ? `${entry.p.name}. ${reportToText(rewriteForLevel(entry.p, level, entry.extra))}` : homeSummary)

  const search = (q) => {
    setFilters((f) => ({ ...f, q, univers: 'tous', shown: 12 }))
    if (route !== 'catalogue') location.hash = 'catalogue'
  }

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => (e.preventDefault(), document.getElementById('main').focus())}>
        Aller au contenu
      </a>
      <p className="announce">
        Livraison offerte dès 50 € · Retours gratuits sous 365 jours · Paiement en 4 fois sans frais
      </p>
      <header className={`shop-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="wrap shop-header-in">
          <a className="logo" href="#accueil" aria-label="Smart Experience, accueil">
            <Logo />
            <span className="logo-word">
              <strong>Smart</strong> Experience
            </span>
          </a>
          <nav aria-label="Navigation principale" className="main-nav">
            <a href="#accueil" aria-current={route === 'accueil' ? 'page' : undefined}>
              Accueil
            </a>
            <a href="#catalogue" aria-current={route === 'catalogue' ? 'page' : undefined}>
              Catalogue
            </a>
          </nav>
          <form className="header-search" role="search" onSubmit={(e) => (e.preventDefault(), search(e.currentTarget.q.value))}>
            <label htmlFor="hq" className="sr-only">
              Rechercher un article
            </label>
            <Svg d={Icon.search} size={18} />
            <input id="hq" name="q" type="search" placeholder="Rechercher un article, un sport…" defaultValue={filters.q} key={filters.q} onChange={(e) => route === 'catalogue' && search(e.target.value)} />
          </form>
          <div className="header-actions">
            <LevelMenu level={level} setLevel={setLevel} />
            <ComfortMenu {...{ epure, setEpure, contrast, setContrast, readable, setReadable, scale, setScale, summary }} />
            <a className={`icon-btn account-btn ${user ? 'signed' : ''}`} href={user ? '#compte' : '#connexion'} aria-label={user ? `Mon compte, ${user.firstName}` : 'Se connecter ou créer un compte'} title={user ? `Mon compte (${user.firstName})` : 'Se connecter'}>
              {user ? <span className="account-initial" aria-hidden="true">{user.firstName[0].toUpperCase()}</span> : <Svg d={Icon.account} />}
            </a>
            <button className="icon-btn cart-btn" onClick={() => cart.open()} aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}>
              <Svg d={Icon.bag} />
              {count > 0 && (
                <span className="cart-badge" key={count}>
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main" className={route === 'accueil' ? '' : 'wrap'} tabIndex="-1">
        {route === 'accueil' && <Home setFilters={setFilters} level={level} setLevel={setLevel} />}
        {route === 'panier' && <Cart />}
        {(route === 'connexion' || route === 'inscription') && <AuthPage key={route} mode={route} level={level} />}
        {route === 'compte' && <AccountPage level={level} setLevel={setLevel} />}
        {route === 'commande' && <Checkout />}
        {route === 'confirmation' && <Confirmation />}
        {route === 'catalogue' && <Catalogue level={level} filters={filters} setFilters={setFilters} />}
        {entry && <ProductPage key={entry.p.id} {...entry} {...{ level, setLevel, epure, notify }} />}
      </main>

      <footer className="shop-foot">
        <div className="wrap foot-grid">
          <div>
            <a className="logo" href="#accueil">
              <Logo />
              <span className="logo-word">
                <strong>Smart</strong> Experience
              </span>
            </a>
            <p className="muted">Des équipements de sport et des fiches qui s’adaptent à votre niveau.</p>
          </div>
          <div>
            <h2>Univers</h2>
            <ul>
              {UNIVERS.slice(0, 5).map((u) => (
                <li key={u}>
                  <a href="#catalogue" onClick={() => setFilters((f) => ({ ...f, univers: u, q: '', shown: 12 }))}>
                    {u}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              <li>Livraison offerte dès 50 €</li>
              <li>Retours gratuits sous 365 jours</li>
              <li>Paiement en 4 fois sans frais</li>
              <li>Seconde vie et réparation</li>
            </ul>
          </div>
          <div>
            <h2>Accessibilité</h2>
            <ul>
              <li>Lecture à voix haute</li>
              <li>Texte agrandi et aéré</li>
              <li>Contraste élevé</li>
              <li>Navigation au clavier</li>
            </ul>
          </div>
        </div>
        <p className="wrap foot-legal">© 2026 Smart Experience · Livraison offerte dès 50 € · Retours gratuits sous 365 jours · Boutique de démonstration, Nuit de l’Info 2026 ·{' '}
          <a href="https://memoire2046.vercel.app" target="_blank" rel="noopener noreferrer">
            Thème national : le musée Mémoire 2046
          </a>
        </p>
      </footer>

      <MiniCart />
      <FloatingMascot entry={entry} level={level} epure={epure} />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  )
}

// Petit menu déroulant générique : se ferme au clic extérieur et avec Échap
function useMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && (setOpen(false), ref.current?.querySelector('button')?.focus())
    addEventListener('pointerdown', onDown)
    addEventListener('keydown', onKey)
    return () => (removeEventListener('pointerdown', onDown), removeEventListener('keydown', onKey))
  }, [open])
  return { open, setOpen, ref }
}

function LevelMenu({ level, setLevel }) {
  const { open, setOpen, ref } = useMenu()
  return (
    <div className="menu" ref={ref}>
      <button className="level-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>
        <Svg d={Icon.user} size={18} />
        <span className="level-btn-text">{LEVELS.find((l) => l.id === level)?.label}</span>
      </button>
      {open && (
        <div className="menu-pop" role="group" aria-label="Mon niveau de pratique">
          <p className="menu-title">Mon niveau</p>
          <p className="menu-hint">La sélection et les fiches s’adaptent à votre pratique.</p>
          {LEVELS.map((l) => (
            <button key={l.id} className="menu-item" aria-pressed={level === l.id} onClick={() => (setLevel(l.id), setOpen(false))}>
              {l.label}
              {level === l.id && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ComfortMenu({ epure, setEpure, contrast, setContrast, readable, setReadable, scale, setScale, summary }) {
  const { open, setOpen, ref } = useMenu()
  const [speaking, setSpeaking] = useState(false)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const speak = () => {
    if (speaking) {
      speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const u = new SpeechSynthesisUtterance(summary())
    u.lang = 'fr-FR'
    u.rate = 0.95
    u.onend = u.onerror = () => setSpeaking(false)
    speechSynthesis.speak(u)
    setSpeaking(true)
  }
  useEffect(() => () => canSpeak && speechSynthesis.cancel(), [canSpeak])
  const active = epure || contrast || readable || scale !== 1

  return (
    <div className="menu" ref={ref}>
      <button className="icon-btn" aria-expanded={open} aria-haspopup="true" aria-label="Confort de lecture" onClick={() => setOpen(!open)}>
        <Svg d={Icon.eye} />
        {active && <span className="dot" aria-hidden="true" />}
      </button>
      {open && (
        <div className="menu-pop menu-right" role="group" aria-label="Confort de lecture">
          <p className="menu-title">Confort de lecture</p>
          <Toggle on={epure} set={setEpure} label="Lecture épurée" hint="Seulement l’essentiel" />
          <Toggle on={readable} set={setReadable} label="Texte aéré" hint="Espacement pour la dyslexie" />
          <Toggle on={contrast} set={setContrast} label="Contraste élevé" hint="Noir et blanc renforcé" />
          <div className="menu-row">
            <span>Taille du texte</span>
            <span className="size-ctl">
              <button onClick={() => setScale(Math.max(0.9, +(scale - 0.1).toFixed(1)))} aria-label="Réduire le texte">
                A−
              </button>
              <span>{Math.round(scale * 100)} %</span>
              <button onClick={() => setScale(Math.min(1.6, +(scale + 0.1).toFixed(1)))} aria-label="Agrandir le texte">
                A+
              </button>
            </span>
          </div>
          {canSpeak && (
            <button className="btn-ghost menu-speak" aria-pressed={speaking} onClick={speak}>
              {speaking ? '■ Arrêter la lecture' : '▶ Écouter la page'}
            </button>
          )}
          {active && (
            <button className="link" onClick={() => (setEpure(false), setContrast(false), setReadable(false), setScale(1))}>
              Tout réinitialiser
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Toggle({ on, set, label, hint }) {
  return (
    <button className="toggle" role="switch" aria-checked={on} onClick={() => set(!on)}>
      <span>
        {label}
        <small>{hint}</small>
      </span>
      <i aria-hidden="true" />
    </button>
  )
}

function ProductPage({ p, extra, profile, level, setLevel, epure, notify }) {
  const [modelIdx, setModelIdx] = useState(0)
  const [img, setImg] = useState(0)
  const [height, setHeight] = useState(() => +getUser()?.profile.height || 176)
  const model = p.models[modelIdx]
  const rider = p.geometry?.rider
  const recommendedSize = rider
    ? Object.entries(rider).find(([, [a, b]]) => height >= a && height < b)?.[0] ||
      (height >= Math.max(...Object.values(rider).flat()) ? Object.keys(rider).at(-1) : null)
    : null
  const forYou = fit(p, level) === 0

  // Lecture épurée : on garde l'essentiel, on masque le reste
  const sections = epure ? ['essentiel', 'entretien'] : profile.sections

  return (
    <article className={`product ${profile.archetype} ${epure ? 'epure' : ''}`}>
      <nav aria-label="Fil d’Ariane" className="crumbs">
        <ol>
          <li>
            <a href="#accueil">Accueil</a>
          </li>
          <li>
            <a href="#catalogue">{p.univers}</a>
          </li>
          <li aria-current="page">{p.nature}</li>
        </ol>
      </nav>

      <div className="hero">
        <div className="gallery">
          <ProductVisual
            key={`${modelIdx}-${img}`}
            p={p}
            extra={extra}
            src={model.images[img] || null}
            size="lg"
            alt={model.images.length ? `${model.label}, vue ${img + 1} sur ${model.images.length}` : `Photo : ${p.nature}`}
          />
          {!epure && model.images.length > 1 && (
            <ul className="thumbs" aria-label="Autres vues">
              {model.images.map((src, i) => (
                <li key={src}>
                  <button aria-current={i === img} onClick={() => setImg(i)} aria-label={`Vue ${i + 1}`}>
                    <img src={src.replace('600x600', '120x120')} alt="" width="60" height="60" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="intro">
          <p className="brand">{p.brand}</p>
          <h1>{model.label}</h1>
          {extra.tagline && <p className="tagline">{extra.tagline}</p>}
          <p className="rating">
            <Stars value={p.rating} count={p.reviewsCount} />
          </p>
          <p className="for-level">
            {forYou ? (
              <span className="badge-for-you">Recommandé pour vous</span>
            ) : (
              <span className="badge-soft">Conçu pour : {(p.structuration['niveau de pratique'] || ['tous niveaux']).join(', ')}</span>
            )}
            <span className="muted">Fiche présentée pour un profil {LEVEL_TEXT[level]}</span>
          </p>
          {epure && <p className="lead">{p.catchline}</p>}
          <BuyBox {...{ p, extra, archetype: profile.archetype, modelIdx, setModelIdx: (i) => (setModelIdx(i), setImg(0)), height, setHeight, recommendedSize, notify }} />
        </div>
      </div>

      <WeatherBanner p={p} />

      {!epure && (
        <nav className="toc" aria-label="Sections de la fiche">
          <ul>
            {sections.map((s) => (
              <li key={s}>
                <a href={`#${s}`} onClick={(e) => (e.preventDefault(), document.getElementById(s)?.scrollIntoView())}>
                  {TOC[s]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {sections.map((s) => {
        const C = SECTIONS[s]
        return <C key={s} {...{ p, extra, level, setLevel, setHeight, notify, recommendedSize, archetype: profile.archetype }} />
      })}
      {!epure && <Similaires p={p} profile={profile} level={level} />}
    </article>
  )
}

const TOC = {
  essentiel: 'L’essentiel',
  situation: 'Sur le terrain',
  geometrie: 'Géométrie',
  terrain: 'Simulateur',
  specs: 'Caractéristiques',
  composants: 'Technique',
  atelier: 'Atelier',
  durabilite: 'Seconde vie',
  accessoires: 'Accessoires',
  avis: 'Avis',
  entretien: 'Entretien',
}
