// Moteur de personnalisation par niveau (IA « locale », sans réseau).
// Débutant : on traduit le jargon. Expert : on montre les chiffres bruts.
import { glossary } from '../data/enrichment.js'

const PLAIN = {
  'nombre de vitesses': 'Des vitesses pour toutes les pentes',
  'puissance de freinage': 'Vous vous arrêtez vite et en sécurité',
  rendement: 'Roule facilement sur route comme sur chemin',
  légèreté: 'Léger à porter et à emmener',
  'capacité de chargement': 'Peut porter vos bagages',
  'résistance au frottement': 'Ne se troue pas vite',
  'limitation des irritations': 'Pas d’ampoules',
  'maintien du produit': 'Ne glisse pas dans la chaussure',
}

export function findTerms(text) {
  const lower = text.toLowerCase()
  return Object.keys(glossary).filter((t) => lower.includes(t))
}

export function adaptBenefit(b, level, plain = {}) {
  if (level === 'debutant') {
    return { title: plain[b.label] || PLAIN[b.label] || capitalize(b.label), body: b.value, terms: findTerms(b.value) }
  }
  if (level === 'expert') {
    return { title: capitalize(b.label), body: b.value, terms: [], mono: true }
  }
  return { title: capitalize(b.label), body: b.value, terms: findTerms(b.value).slice(0, 1) }
}

export function buildSummary(p, level, extra = {}) {
  const plain = { ...PLAIN, ...(extra.plain || {}) }
  const price = Math.min(...p.models.flatMap((m) => m.skus.map((s) => s.price)))
  const parts = [`${p.name}, de la marque ${p.brand}.`, `À partir de ${price.toFixed(2).replace('.', ',')} euros.`]
  parts.push(`Note moyenne ${String(p.rating).replace('.', ',')} sur 5, sur ${p.reviewsCount} avis.`)
  if (level === 'debutant') {
    parts.push(p.catchline.replace(/\n/g, ' '))
    parts.push(...p.benefits.map((b) => `${plain[b.label] || b.label}.`))
  } else {
    parts.push(...p.benefits.map((b) => `${b.label} : ${b.value}.`))
  }
  return parts.join(' ')
}

export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)
export const euros = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
