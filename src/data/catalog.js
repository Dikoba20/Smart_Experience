// Point d'entrée unique des données : produits normalisés + enrichissements.
import products from './products.json'
import { enrichment } from './enrichment.js'
import demoEnrichment from './demo-enrichment.json'
import { getProfile } from '../engine/profile.js'

const ENRICH = { ...demoEnrichment, ...enrichment }

export const catalog = products.map((p) => {
  const extra = ENRICH[p.id] || {}
  return { p, extra, profile: getProfile(p, extra) }
})
export const bySlug = Object.fromEntries(catalog.map((e) => [e.p.slug, e]))
export const UNIVERS = [...new Set(catalog.map((e) => e.p.univers))]
export const minPrice = (p) => Math.min(...p.models.flatMap((m) => m.skus.map((s) => s.price)))
export const cover = (p) => p.models.find((m) => m.images.length)?.images[0]
