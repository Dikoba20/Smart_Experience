import { useState } from 'react'
import { PHOTOS } from '../../data/photos.js'

// Pictogrammes vectoriels (quelques centaines d'octets chacun) pour les produits sans photo.
const ICONS = {
  socks: 'M24 6h16v28l10 8a8 8 0 0 1-6 14H28a10 10 0 0 1-10-10V6z M24 16h16',
  bike: 'M16 42m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M48 42m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M16 42l10-18h16l6 18 M26 24l8 18h-18 M40 16h6 M28 16h6',
  bottle: 'M22 16h20v38a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z M26 6h12v10H26z M22 30h20',
  ball: 'M32 32m-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0 M32 22l9 7-3 10h-12l-3-10z M32 22V10 M41 29l11-4 M38 39l7 10 M26 39l-7 10 M23 29l-11-4',
  rugby: 'M10 50C4 32 32 4 54 14c6 18-22 46-44 36z M22 42l20-20 M28 30l6 6 M24 34l6 6 M32 26l6 6',
  shuttle: 'M22 10h20l-5 30H27z M27 22h10 M32 10v30 M32 48m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
  racket: 'M26 24m-16 0a16 18 0 1 0 32 0a16 18 0 1 0-32 0 M38 38l16 18 M18 14v20 M26 8v32 M34 14v20 M12 20h28 M12 28h28',
  tent: 'M6 52L32 12l26 40z M32 12v40 M24 52l8-14 8 14 M4 52h56',
  backpack: 'M16 26a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v30H16z M24 16v-4a8 8 0 0 1 16 0v4 M22 38h20v12H22z',
  shoe: 'M6 46V22h12c4 8 12 10 20 12l14 4c4 1 8 4 8 8v4H6z M6 46h54 M20 30l4-4 M26 34l4-4',
  scooter: 'M14 50m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M50 50m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M14 50h30 M44 50l6-40h6',
  watch: 'M18 22a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z M24 16l2-10h12l2 10 M24 48l2 10h12l2-10 M32 26v8l6 4',
  kayak: 'M4 38c16 8 40 8 56 0c-16-8-40-8-56 0z M14 14l36 44 M10 10l6 6 M48 54l6 6',
  wave: 'M4 28c6-8 12-8 18 0s12 8 18 0 12-8 18 0 M4 44c6-8 12-8 18 0s12 8 18 0 12-8 18 0',
  helmet: 'M8 44a24 24 0 0 1 48 0z M8 44h48 M24 26v-8 M32 24v-10 M40 26v-8',
  lamp: 'M32 32m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M32 6v8 M32 50v8 M6 32h8 M50 32h8 M14 14l6 6 M44 44l6 6 M14 50l6-6 M44 20l6-6',
  lock: 'M14 30h36v26H14z M22 30V20a10 10 0 0 1 20 0v10 M32 40v6',
  shirt: 'M22 8l-14 8 6 12 6-3v31h24V25l6 3 6-12-14-8c-2 6-14 6-16 0z',
  sleep: 'M10 32a18 18 0 0 1 18-18h8a18 18 0 0 1 18 18v4a18 18 0 0 1-18 18h-8a18 18 0 0 1-18-18z M10 30h44 M24 14v16',
  poles: 'M20 6l8 52 M44 6l-8 52 M18 6h6 M40 6h6 M22 18h4 M38 18h4',
  flame: 'M32 6c8 12 16 18 16 30a16 16 0 0 1-32 0c0-8 6-12 8-20 4 6 6 8 8 4z M10 58h44',
  hoop: 'M14 6h36v24H14z M24 22h16v8 M22 30l4 22h12l4-22 M28 30l2 22 M36 30l-2 22',
  shield: 'M32 6l20 8v16c0 14-10 24-20 28-10-4-20-14-20-28V14z M32 18v28 M22 28h20',
  goal: 'M8 54V14h48v40 M8 14l8 8h32l8-8 M16 22v32 M48 22v32 M16 34h32 M16 44h32 M28 22v32 M36 22v32',
  goggles: 'M20 32m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M44 32m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M30 32h4 M10 32H4 M54 32h6',
  mat: 'M8 26h38v18H8z M50 35m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M50 35m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  dumbbell: 'M6 22h8v20H6z M50 22h8v20h-8z M14 26h6v12h-6z M44 26h6v12h-6z M20 32h24',
  kettle: 'M32 40m-16 0a16 16 0 1 0 32 0a16 16 0 1 0-32 0 M22 28c0-14 20-14 20 0',
  cardio: 'M4 34h12l6-14 8 28 6-14h24',
  board: 'M32 4c10 8 12 40 0 56c-12-16-10-48 0-56z M32 12v40',
  ski: 'M16 6c-4 0-4 4 0 6l8 46 M40 6c-4 0-4 4 0 6l8 46 M18 30h8 M42 30h8',
  glove: 'M18 30c0-10 4-18 14-18s14 8 14 18v10H18z M18 40h28v14H18z M46 28c6 0 9 4 9 9s-4 7-9 7 M18 47h28',
  horse: 'M16 56V32a16 16 0 0 1 32 0v24 M10 56h12 M42 56h12 M22 30h0 M42 30h0 M24 22l2 2 M40 22l-2 2',
  skate: 'M8 38V16h12c2 6 10 8 18 10l14 4c4 1 6 4 6 6v2H8z M16 46m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M30 46m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M44 46m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
}

// Teinte par univers : chaque rayon a sa couleur dans le catalogue
const HUES = {
  Running: 18,
  'Vélo & mobilité': 210,
  'Randonnée & camping': 140,
  'Sports de raquette': 75,
  'Sports collectifs': 0,
  'Sports nautiques': 190,
  Fitness: 280,
  Glisse: 230,
}

export function Icon({ name, size = 64 }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.ball} />
    </svg>
  )
}

// Photos Unsplash : on demande au CDN la taille exacte affichée (éco-conception)
export const photoUrl = (url, w = 900, h = w) => (url.includes('images.unsplash.com') ? `${url.split('?')[0]}?auto=format&fit=crop&w=${w}&h=${h}&q=72` : url)
// Photo principale d'un article : officielle, sinon photo libre de droits
export const photoOf = (p, extra) => p.models[0]?.images[0] || PHOTOS[p.slug] || extra?.photos?.[0]?.url || null

export const hueOf = (univers) => HUES[univers] ?? 220

// Visuel produit : la photo si elle charge, sinon une tuile illustrée
export function ProductVisual({ p, extra, src, size = 'md', alt = '' }) {
  const [failed, setFailed] = useState(false)
  const url = src ?? photoOf(p, extra)
  const style = { '--h': hueOf(p.univers) }
  if (url && !failed) {
    return (
      <span className={`visual visual-${size} has-photo`} style={style}>
        <img src={photoUrl(url, size === 'lg' ? 1000 : size === 'sm' ? 160 : 600)} alt={alt} loading={size === 'lg' ? 'eager' : 'lazy'} width="600" height="600" onError={() => setFailed(true)} />
      </span>
    )
  }
  return (
    <span className={`visual visual-${size}`} style={style} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      <Icon name={extra?.icon} size={size === 'lg' ? 160 : size === 'sm' ? 40 : 88} />
    </span>
  )
}
