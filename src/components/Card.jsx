import { useEffect, useRef } from 'react'
import { minPrice } from '../data/catalog.js'
import { euros } from '../engine/adapt.js'
import { cart, defaultSize } from '../cart.js'
import { ProductVisual, hueOf } from './Visual.jsx'

export const LEVEL_TEXT = { debutant: 'débutant', intermediaire: 'pratiquant régulier', expert: 'expert' }
const LEVEL_RANK = { debutant: 0, intermediaire: 1, expert: 2 }
const PRODUCT_RANK = { débutant: 0, 'tous niveaux': -1, intermédiaire: 1, confirmé: 2, expert: 2 }

// Écart entre le niveau du visiteur et celui visé par le produit (0 = parfait)
export function fit(p, level) {
  const ranks = (p.structuration['niveau de pratique'] || ['tous niveaux']).map((l) => PRODUCT_RANK[l] ?? -1)
  return Math.min(...ranks.map((r) => (r < 0 ? 0.5 : Math.abs(r - LEVEL_RANK[level]))))
}

// Les blocs marqués .reveal apparaissent en douceur quand on les fait défiler
export function useReveal(deps = []) {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.reveal:not(.in)')
    if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'))
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

export function Stars({ value, count }) {
  return (
    <span className="stars" aria-label={`Note ${String(value).replace('.', ',')} sur 5${count ? `, ${count} avis` : ''}`}>
      <span className="stars-bar" style={{ '--v': value }} aria-hidden="true" />
      <span aria-hidden="true">
        {String(value).replace('.', ',')}
        {count ? <span className="muted"> ({count.toLocaleString('fr-FR')})</span> : null}
      </span>
    </span>
  )
}

// Carte produit de la boutique : photo, badges, prix, ajout rapide au panier
export function ProductCard({ p, extra, level, i = 0 }) {
  const sku = p.models[0].skus.find((s) => s.available) || p.models[0].skus[0]
  const promo = sku.previousPrice
  const forYou = level && fit(p, level) === 0
  const available = p.models[0].skus.some((s) => s.available)
  return (
    <article className="pcard reveal" style={{ '--h': hueOf(p.univers), '--i': i % 8 }}>
      <div className="card-media">
        <ProductVisual p={p} extra={extra} />
        <p className="card-badges">
          {forYou && <span className="badge-for-you">Recommandé pour vous</span>}
          {promo && <span className="badge-promo">-{sku.discountRate} %</span>}
        </p>
        {available && (
          <button className="card-add" onClick={() => cart.add(p, defaultSize(p))} aria-label={`Ajouter ${p.name} au panier`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Ajouter au panier</span>
          </button>
        )}
      </div>
      <div className="card-body">
        <p className="card-brand">{p.brand}</p>
        <h3 className="card-name">
          <a href={`#${p.slug}`}>{p.name}</a>
        </h3>
        <Stars value={p.rating} count={p.reviewsCount} />
        <p className="card-price">
          <strong>{p.models[0].skus.length > 1 && minPrice(p) !== sku.price ? `dès ${euros(minPrice(p))}` : euros(sku.price)}</strong>
          {promo && (
            <del>
              <span className="sr-only">au lieu de </span>
              {euros(promo)}
            </del>
          )}
        </p>
        {p.models.length > 1 && <p className="card-colors">{p.models.length} coloris</p>}
      </div>
    </article>
  )
}
