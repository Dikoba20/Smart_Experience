import { useEffect, useRef, useState } from 'react'
import { kindOf, mainTag, tagsOf, useWeather, weatherNote } from '../engine/weather.js'
import { useAccount } from '../account.js'

// Léon, le caméléon de Smart Experience : dessin original en SVG.
// Il prend la couleur de l'univers du produit, porte une tenue selon le sport,
// s'habille selon la météo et réagit aux actions (panier, niveau, assistant qui parle).

/* ---------- Petit bus d'événements : n'importe quel fichier peut faire réagir Léon ---------- */
export const mascot = {
  // mood : happy | surprise | think | weather ; text : bulle facultative
  say: (mood, text) => window.dispatchEvent(new CustomEvent('se:mascot', { detail: { mood, text } })),
  talk: (on) => window.dispatchEvent(new CustomEvent('se:talk', { detail: { on } })),
}

// Couleurs par univers : [corps, motifs, contours]
const PALETTE = {
  'Sports de raquette': ['#3cc48f', '#c3f5dc', '#1f7a57'],
  'Vélo & mobilité': ['#2d3340', '#c6f432', '#11141a'],
  'Randonnée & camping': ['#8aa84a', '#e0edb4', '#4f6527'],
  'Sports collectifs': ['#ef5a4c', '#ffc9c0', '#9b2c22'],
  Running: ['#ff8a3d', '#ffd8b8', '#b2531a'],
  'Sports nautiques': ['#22b5d8', '#bdf0fb', '#13708a'],
  Fitness: ['#8b5cf6', '#ddd0ff', '#5631b3'],
  Glisse: ['#6fb8f5', '#e8f5ff', '#2f6ea8'],
  'Sports de combat': ['#e0473b', '#ffd0c9', '#7d1f17'],
  Équitation: ['#b07a46', '#f1dcc2', '#6b4422'],
  accueil: ['#4fae6a', '#d6f5b0', '#25683a'],
}
const OUTFIT = { velo: 'helmet', running: 'cap', rando: 'hat', eau: 'goggles', glisse: 'beanie', indoor: 'band', terrain: 'band', equi: 'riding' }

export function Mascot({ p, tech = false, size = 96, mood: forced, listen = true, label = 'Léon, la mascotte caméléon' }) {
  const w = useWeather()
  const [mood, setMood] = useState('idle')
  const [talking, setTalking] = useState(false)
  const timer = useRef(0)

  useEffect(() => {
    if (!listen) return
    const onMood = (e) => {
      setMood(e.detail.mood)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setMood('idle'), 1800)
    }
    const onTalk = (e) => setTalking(e.detail.on)
    addEventListener('se:mascot', onMood)
    addEventListener('se:talk', onTalk)
    return () => (removeEventListener('se:mascot', onMood), removeEventListener('se:talk', onTalk), clearTimeout(timer.current))
  }, [listen])

  const [c1, c2, c3] = PALETTE[p?.univers] || PALETTE.accueil
  const outfit = p ? OUTFIT[kindOf(p)] : null
  const sky = w.status === 'ok' && w.days?.length ? mainTag(tagsOf(w.days[1] || w.days[0])) : null
  const m = forced || (talking ? 'talk' : mood)
  // Le bonnet remplace la tenue quand il fait froid ; le parapluie se tient au-dessus
  const hat = sky === 'froid' || sky === 'neige' ? 'beanie' : outfit

  return (
    <span className={`mascot m-${m} ${tech ? 'tech' : ''} ${sky ? `sky-${sky}` : ''}`} style={{ '--m1': c1, '--m2': c2, '--m3': c3, width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox="0 -26 130 128" width={size} height={size} aria-hidden="true" focusable="false">
        {/* Décor météo derrière Léon */}
        {sky === 'chaleur' && (
          <g className="sun">
            <circle cx="22" cy="2" r="9" fill="#ffc83d" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="22" y1="-12" x2="22" y2="-16" stroke="#ffc83d" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 22 2)`} />
            ))}
          </g>
        )}
        {(sky === 'pluie' || sky === 'orage') && (
          <g className="drops" stroke="#5aa6e8" strokeWidth="2.5" strokeLinecap="round">
            <line x1="14" y1="4" x2="12" y2="12" />
            <line x1="30" y1="-6" x2="28" y2="2" />
            <line x1="46" y1="10" x2="44" y2="18" />
            <line x1="22" y1="24" x2="20" y2="32" />
          </g>
        )}
        {(sky === 'neige' || sky === 'froid') && (
          <g className="flakes" fill="#cfe6ff">
            <circle cx="14" cy="4" r="2.6" />
            <circle cx="34" cy="-8" r="2" />
            <circle cx="48" cy="12" r="2.4" />
            <circle cx="22" cy="26" r="1.8" />
          </g>
        )}
        {sky === 'vent' && (
          <g className="wind" stroke="#9fb3c8" strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d="M2 6 H34 q8 0 6 -7" />
            <path d="M8 20 H44" />
            <path d="M0 32 H26 q8 0 6 6" />
          </g>
        )}

        {/* Branche */}
        <path d="M2 88 Q60 80 128 90" stroke="#8a5a3b" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M112 88 q8 -10 16 -8 q-4 9 -16 8z" fill="#63b35b" />

        <g className="leon">
          {/* Queue en spirale */}
          <path className="tail" d="M38 66 C24 70 14 80 18 90 C22 98 34 98 36 90 C38 84 30 82 28 87" stroke="var(--m1)" strokeWidth="7" strokeLinecap="round" fill="none" />
          {/* Pattes arrière-plan */}
          <path d="M90 70 L97 85" stroke="var(--m3)" strokeWidth="5" strokeLinecap="round" />
          <path d="M52 72 L50 86" stroke="var(--m3)" strokeWidth="5" strokeLinecap="round" />
          {/* Corps */}
          <g className="body">
            <path className="skin" d="M34 64 C32 46 50 34 70 34 C86 34 96 40 101 50 C104 58 100 68 88 72 C74 76 48 76 34 64 Z" fill="var(--m1)" stroke="var(--m3)" strokeWidth="1.5" />
            <path d="M44 42 l4 -6 l4 6 l4 -7 l4 7 l4 -7 l4 7 l4 -6 l4 6" stroke="var(--m3)" strokeWidth="2" fill="none" strokeLinejoin="round" />
            <ellipse cx="52" cy="56" rx="4" ry="10" fill="var(--m2)" opacity=".75" transform="rotate(-12 52 56)" />
            <ellipse cx="65" cy="54" rx="4" ry="11" fill="var(--m2)" opacity=".75" />
            <ellipse cx="78" cy="56" rx="4" ry="10" fill="var(--m2)" opacity=".75" transform="rotate(12 78 56)" />
            <path d="M40 66 C56 74 80 74 96 66" stroke="var(--m2)" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
          {/* Pattes avant */}
          <path d="M84 70 L88 84 L95 86" stroke="var(--m1)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M46 70 L42 84 L35 86" stroke="var(--m1)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Tête et casque */}
          <g className="head">
            <path className="skin" d="M80 40 C84 26 96 22 104 30 C110 36 113 46 111 54 C109 62 100 66 92 64 Z" fill="var(--m1)" stroke="var(--m3)" strokeWidth="1.5" />
            <path d="M80 40 C82 28 92 20 102 26 C96 28 90 32 86 42 Z" fill="var(--m3)" opacity=".55" />
            <circle cx="104" cy="57" r="3" fill="#ff9fb0" opacity=".55" />
            {/* Langue (sort quand Léon est content) */}
            <g className="tongue">
              <path d="M108 57 H126" stroke="#ff6b8b" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="127" cy="57" r="3.2" fill="#ff6b8b" />
            </g>
            <path className="mouth" d="M99 58 Q105 59 111 55" stroke="var(--m3)" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse className="mouth-open" cx="106" cy="58.5" rx="3.6" ry="2.4" fill="#7a1f2b" />
            {/* Œil-tourelle */}
            <g className="eye">
              <circle cx="95" cy="44" r="10" fill="var(--m1)" stroke="var(--m3)" strokeWidth="2" />
              <circle cx="95" cy="44" r="7.6" fill="none" stroke="var(--m3)" strokeWidth="1" opacity=".5" />
              <circle cx="95" cy="44" r="5.8" fill="#fff" />
              <circle className="pupil" cx="96" cy="44" r="3" fill="#111" />
              <circle className="hud" cx="95" cy="44" r="13" fill="none" stroke="var(--m2)" strokeWidth="1.4" strokeDasharray="3 3" />
              <ellipse className="lid" cx="95" cy="44" rx="10.5" ry="10.5" fill="var(--m1)" />
            </g>
          </g>

          {/* Tenue selon le sport */}
          {hat === 'helmet' && (
            <g className="outfit">
              <path d="M80 34 C82 16 106 12 113 30 L113 33 Z" fill="#f4f6f8" stroke="#11141a" strokeWidth="1.6" />
              <path d="M90 22 L92 30 M98 19 L99 28 M106 22 L105 30" stroke="#11141a" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M110 31 L121 33" stroke="var(--m2)" strokeWidth="3.4" strokeLinecap="round" />
            </g>
          )}
          {hat === 'riding' && (
            <g className="outfit">
              <path d="M81 34 C81 16 109 14 111 32 Z" fill="#1d1f24" />
              <path d="M108 31 Q116 31 119 35" stroke="#1d1f24" strokeWidth="3.4" fill="none" strokeLinecap="round" />
              <circle cx="96" cy="16" r="2.2" fill="#c9a66b" />
            </g>
          )}
          {hat === 'band' && <path className="outfit" d="M81 35 C92 27 104 27 111 35" stroke="#ff4d6d" strokeWidth="5" fill="none" strokeLinecap="round" />}
          {hat === 'cap' && (
            <g className="outfit">
              <path d="M83 32 C85 18 104 16 108 30 Z" fill="#11141a" />
              <path d="M106 30 Q116 29 121 34" stroke="#11141a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            </g>
          )}
          {hat === 'hat' && (
            <g className="outfit">
              <path d="M84 30 C86 16 104 16 106 30 Z" fill="#c9a66b" />
              <path d="M77 31 Q95 37 114 30" stroke="#a8864a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            </g>
          )}
          {hat === 'beanie' && (
            <g className="outfit">
              <path d="M82 34 C82 14 110 12 111 32 Z" fill="#e63946" />
              <path d="M80 34 H113" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
              <circle cx="97" cy="13" r="4.4" fill="#fff" />
            </g>
          )}
          {hat === 'goggles' && (
            <g className="outfit">
              <path d="M82 40 L108 40" stroke="#11141a" strokeWidth="2.4" />
              <circle cx="95" cy="44" r="11.5" fill="rgb(120 220 255 / .3)" stroke="#13708a" strokeWidth="2.6" />
            </g>
          )}
          {/* Tenue selon la météo */}
          {sky === 'chaleur' && (
            <g className="outfit" fill="#11141a">
              <rect x="86" y="40" width="9" height="7" rx="3" />
              <rect x="97" y="40" width="9" height="7" rx="3" />
              <path d="M94 42 H98 M82 41 H86" stroke="#11141a" strokeWidth="1.6" />
            </g>
          )}
          {(sky === 'froid' || sky === 'neige') && (
            <g className="outfit">
              <path d="M86 62 Q97 70 108 60" stroke="#e63946" strokeWidth="6" fill="none" strokeLinecap="round" />
              <path d="M92 66 L88 78" stroke="#e63946" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
          {(sky === 'pluie' || sky === 'orage') && (
            <g className="umbrella">
              <path d="M96 24 V-4" stroke="#333" strokeWidth="2" />
              <path d="M96 24 q0 4 -4 4" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M66 -2 Q96 -30 126 -2 Q118 -7 111 -2 Q103 -8 96 -2 Q89 -8 81 -2 Q74 -7 66 -2 Z" fill="#3643ba" />
            </g>
          )}
        </g>

        {/* Bulles de réflexion */}
        <g className="think-dots" fill="var(--m3)">
          <circle cx="116" cy="16" r="2.2" />
          <circle cx="122" cy="8" r="3" />
          <circle cx="126" cy="-2" r="3.8" />
        </g>
      </svg>
    </span>
  )
}

const LEVEL_LINE = {
  debutant: 'Mode débutant : j’explique tout simplement.',
  intermediaire: 'Mode pratiquant : l’essentiel, sans détour.',
  expert: 'Mode expert : je sors les chiffres bruts !',
}

/**
 * Léon en bas à gauche de l'écran : il réagit au panier, au niveau et à la météo.
 * Il s'efface quand l'Assistant Smart (où il sert d'avatar) est visible, et en lecture épurée.
 */
export function FloatingMascot({ entry, level, epure }) {
  const w = useWeather()
  const [bubble, setBubble] = useState('')
  const [avatarVisible, setAvatarVisible] = useState(false)
  const first = useRef(true)
  const t = useRef(0)

  const show = (text) => {
    setBubble(text)
    clearTimeout(t.current)
    t.current = setTimeout(() => setBubble(''), 3800)
  }

  useEffect(() => {
    const onMood = (e) => e.detail.text && show(e.detail.text)
    const onAvatar = (e) => setAvatarVisible(e.detail.visible)
    addEventListener('se:mascot', onMood)
    addEventListener('se:avatar', onAvatar)
    return () => (removeEventListener('se:mascot', onMood), removeEventListener('se:avatar', onAvatar))
  }, [])

  // Changement de niveau
  useEffect(() => {
    if (first.current) return void (first.current = false)
    mascot.say('surprise', LEVEL_LINE[level])
  }, [level])

  // Accueil par le prénom : à la connexion, et une fois par visite
  const { user } = useAccount()
  const who = user?.email
  useEffect(() => {
    if (!user) return
    let seen = null
    try {
      seen = sessionStorage.getItem('se-salut')
      sessionStorage.setItem('se-salut', who)
    } catch {
      /* rien */
    }
    if (seen === who) return
    const id = setTimeout(() => mascot.say('happy', `Bonjour ${user.firstName}  ! Ravi de vous voir.`), 350)
    return () => clearTimeout(id)
  }, [who]) // eslint-disable-line react-hooks/exhaustive-deps

  // Nouvelle météo
  const note = weatherNote(w)
  useEffect(() => {
    if (note) mascot.say('weather', `${note}.`)
  }, [note]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!entry) setAvatarVisible(false)
  }, [entry])

  if (epure) return null
  const hidden = avatarVisible && entry
  const hello = () => {
    if (entry) {
      document.getElementById('essentiel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setTimeout(() => document.querySelector('.chat-form input')?.focus({ preventScroll: true }), 500)
    } else show(user ? `Bonjour ${user.firstName}, c’est Léon ! Ouvrez un produit : je l’adapte à votre profil et à la météo.` : 'Bonjour, je suis Léon ! Ouvrez un produit : je l’adapte à votre niveau et à la météo.')
  }

  return (
    <div className={`floating-mascot ${hidden ? 'away' : ''}`} aria-hidden={hidden || undefined}>
      {bubble && (
        <p className="mascot-bubble" role="status">
          {bubble}
        </p>
      )}
      <button className="mascot-btn" onClick={hello} aria-label={entry ? 'Léon : poser une question à l’assistant' : 'Léon, la mascotte : dire bonjour'} tabIndex={hidden ? -1 : 0}>
        <Mascot p={entry?.p} tech={entry?.profile.archetype === 'technique'} size={84} />
      </button>
    </div>
  )
}

/** Léon en avatar de l'Assistant Smart : il prévient quand il est visible à l'écran */
export function AvatarMascot({ p, tech }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => window.dispatchEvent(new CustomEvent('se:avatar', { detail: { visible: e.isIntersecting } })), { threshold: 0.4 })
    io.observe(el)
    return () => (io.disconnect(), window.dispatchEvent(new CustomEvent('se:avatar', { detail: { visible: false } })))
  }, [])
  return (
    <span ref={ref} className="assistant-avatar">
      <Mascot p={p} tech={tech} size={64} label="Léon, l’Assistant Smart" />
    </span>
  )
}
