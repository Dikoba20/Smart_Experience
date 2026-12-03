// Réduit les JSON bruts Decathlon (≈370 Ko) à l'essentiel affiché (≈15 Ko).
// Éco-conception : on n'embarque jamais les données inutiles côté client.
// Usage : node scripts/extract.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

// Les deux JSON Decathlon officiels d'abord, puis le catalogue de démo
const OFFICIAL = { 'chaussettes.json': ['chaussettes', 'Sports de raquette'], 'velo.json': ['velo', 'Vélo & mobilité'] }
const SOURCES = readdirSync(new URL('../data/raw/', import.meta.url)).filter((f) => f.endsWith('.json')).sort((a, b) => (OFFICIAL[b] ? 1 : 0) - (OFFICIAL[a] ? 1 : 0))
const img = (u, w = 600) => u.replace('/picture.jpg', `/picture.jpg?format=auto&f=${w}x${w}`)

// Extrait les lignes « XS : 154 - 165 cm » ou « XS - 400 mm » d'un texte libre.
function parseSizeTable(text) {
  const out = {}
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*([A-Z/]{1,7})\s*[:-]\s*([\d.,]+)\s*(?:-\s*([\d.,]+))?\s*(cm|mm|kg)?/i)
    if (!m) continue
    const val = m[3] ? [num(m[2]), num(m[3])] : num(m[2])
    for (const size of m[1].toUpperCase().split('/')) if (/^(XXS|XS|S|M|L|XL|XXL)$/.test(size)) out[size] = val
  }
  return out
}
const num = (s) => Number(String(s).replace(',', '.'))

function normalize(raw) {
  const fn = Object.fromEntries((raw.functionalities || []).map((f) => [f.functionalityTitle, f.functionalityValue]))
  const findFn = (re) => Object.entries(fn).find(([k]) => re.test(k))?.[1] || ''

  const models = raw.models
    .filter((m) => m.isModelAvailable !== false || raw.models.length === 1)
    .map((m) => ({
      id: m.modelId,
      label: m.webLabel.trim(),
      color: m.colors[0]?.colorLabel,
      hex: m.colors[0]?.colorHexa,
      composition: m.composition,
      sparePartsUrl: m.sparePartsUrl ? `https://www.decathlon.fr/${m.sparePartsUrl}` : null,
      images: (m.medias?.images?.product || []).slice(0, 4).map((i) => img(i.url)),
      skus: m.skus.map((s) => ({
        size: s.size,
        price: s.price,
        previousPrice: s.previousPrice || null,
        discountRate: s.discountRate || null,
        available: !!s.availability,
        stores: (s.availableInStores || []).length,
        packOf: s.itemQuantity || 1,
        pricePerUnit: s.pricePerUnit || null,
        sticker: s.commercialMessages?.[0]?.name || null,
      })),
    }))

  const struct = {}
  for (const s of raw.structurationValues || []) {
    if (/non concerné/i.test(s.structurationValueLabel)) continue
    ;(struct[s.structurationTypeLabel] ||= []).push(s.structurationValueLabel.trim())
  }

  const geometry = {
    rider: parseSizeTable(findFn(/TAILLE DE MON VELO/)),
    weight: parseSizeTable(findFn(/POIDS DU VELO/)),
    handlebar: parseSizeTable(findFn(/CINTRE/).split('potence')[0]),
    stem: parseSizeTable(findFn(/CINTRE/).split(/potence/i).slice(1).join('\n')),
    crank: parseSizeTable(findFn(/TRANSMISSION/)),
    seatpost: parseSizeTable(findFn(/POSITION/)),
  }
  const hasGeometry = Object.keys(geometry.rider).length > 0

  const pressure = findFn(/PNEUS/).match(/mini\s*:\s*([\d.,]+)\s*bar[\s\S]*?maxi\s*:\s*([\d.,]+)\s*bar/i)
  const maxLoad = (raw.usageRestriction || '').match(/(\d+)\s*kg/i)

  return {
    id: raw.supermodelId,
    slug: raw._slug || raw.supermodelId.replace(/^demo-/, ''),
    demo: !!raw._demo,
    univers: raw._univers || raw.productNatureGroupLevel1?.label,
    name: raw.webLabel,
    brand: raw.brandLabel,
    nature: raw.natureLabel,
    parentNature: raw.parentProductNatureLabel,
    group: raw.productNatureGroupLevel1?.label,
    catchline: raw.catchline,
    designedFor: raw.designedFor,
    sports: (raw.sports || []).map((s) => s.sportLabel),
    rating: raw.reviews?.notation,
    reviewsCount: raw.reviews?.count,
    guarantee: { years: parseInt(raw.guarantee, 10), text: (raw.guarantee || '').split('\n').slice(1).join(' ') },
    weight: raw.communicationWeight,
    co2: raw.climateImpactKgCO2e
      ? Object.fromEntries(Object.entries(raw.climateImpactKgCO2e).map(([k, v]) => [k, Math.round(num(v) * 100) / 100]))
      : null,
    benefits: (raw.productBenefits || []).map((b) => ({ label: b.productBenefitLabel, value: b.productBenefitValue })),
    functionalities: (raw.functionalities || []).map((f) => ({ title: f.functionalityTitle, text: f.functionalityValue.trim() })),
    structuration: struct,
    care: (raw.careSymbols || []).map((c) => c.careSymbolLabel),
    maintenance: raw.maintenanceAdv,
    storage: raw.storageAdv || null,
    usageRestriction: raw.usageRestriction || null,
    maxLoadKg: maxLoad ? Number(maxLoad[1]) : null,
    tyrePressure: pressure ? { min: num(pressure[1]), max: num(pressure[2]) } : null,
    labTests: raw.labTests,
    notice: raw.notice || null,
    deliveryHours: raw.models[0]?.leadTimes?.[0]?.values?.[0]?.id?.match(/ud-(\d+)-(\d+)/)?.slice(1).map(Number) || null,
    geometry: hasGeometry ? geometry : null,
    models,
    url: `https://www.decathlon.fr/${raw.url}`,
  }
}

const products = SOURCES.flatMap((f) => {
  const data = JSON.parse(readFileSync(new URL(`../data/raw/${f}`, import.meta.url)))
  if (OFFICIAL[f]) Object.assign(data, { _slug: OFFICIAL[f][0], _univers: OFFICIAL[f][1] })
  return (Array.isArray(data) ? data : [data]).map(normalize)
})
const out = JSON.stringify(products)
writeFileSync(new URL('../src/data/products.json', import.meta.url), out)
console.log(`products.json : ${products.length} produits, ${(out.length / 1024).toFixed(1)} Ko`)
