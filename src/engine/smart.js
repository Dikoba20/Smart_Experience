// Assistant Smart : moteur intelligent local, sans clé ni réseau.
// Il lit les données brutes d'un produit et les réécrit en direct selon le niveau :
// - débutant : phrases courtes, références techniques retirées, chiffres traduits en bénéfices
// - pratiquant : l'équilibre entre bénéfices et caractéristiques clés
// - expert : la fiche technique condensée, chiffres bruts et limites d'usage
// Il explique aussi les termes techniques et résume les avis (points forts / points faibles).
import { glossary } from '../data/enrichment.js'
import { specEntries } from './profile.js'

/* ---------- 1. Dictionnaire des termes techniques ---------- */
const LEXICON = {
  ...glossary,
  transmission: 'l’ensemble chaîne + vitesses qui transmet votre force à la roue',
  plateau: 'la roue dentée reliée aux pédales',
  pignon: 'petite roue dentée à l’arrière, une par vitesse',
  fourche: 'la pièce qui tient la roue avant',
  cadre: 'le « squelette » du vélo',
  potence: 'la pièce qui relie le guidon au vélo',
  cintre: 'le guidon d’un vélo de route ou de gravel',
  manivelle: 'le bras qui porte la pédale',
  'tige de selle': 'le tube qui tient la selle',
  gravel: 'vélo rapide qui roule aussi sur les chemins',
  bikepacking: 'voyage à vélo avec des sacoches fixées sur le vélo',
  'aluminium 6061': 'alliage d’aluminium léger et solide, courant sur les vélos',
  carbone: 'matériau très léger et rigide, utilisé pour la performance',
  hydraulique: 'commandé par un liquide : freinage puissant avec peu d’effort',
  abrasion: 'usure par frottement',
  élasticité: 'capacité à s’étirer puis à reprendre sa forme',
  polyamide: 'fibre synthétique solide, qui sèche vite',
  polyester: 'fibre synthétique légère et résistante',
  mérinos: 'laine très fine qui ne gratte pas et limite les odeurs',
  respirant: 'laisse s’échapper la transpiration',
  imperméable: 'ne laisse pas passer l’eau',
  amorti: 'absorbe les chocs à chaque pas',
  semelle: 'le dessous de la chaussure, au contact du sol',
  crampons: 'reliefs sous la semelle pour mieux accrocher',
  'double toit': 'deux toiles superposées : l’eau et la condensation restent dehors',
  arceaux: 'les tiges qui donnent sa forme à la tente',
  tamis: 'la surface cordée de la raquette',
  équilibre: 'point d’équilibre de la raquette : vers la tête = plus de puissance',
  'colonne d’eau': 'mesure d’étanchéité : plus le chiffre est haut, mieux la toile résiste à la pluie',
  néoprène: 'mousse isolante des combinaisons, qui garde le corps au chaud dans l’eau',
  gonflable: 'se gonfle avec une pompe et se range dans un sac',
  lumens: 'puissance d’éclairage : 100 lumens éclairent un chemin, 600 une forêt la nuit',
  'fsc': 'bois ou plume issus de forêts gérées durablement',
}
const TERMS = Object.keys(LEXICON).sort((a, b) => b.length - a.length)

// Termes présents dans un texte (le plus long d'abord, sans doublons qui se chevauchent)
export function explainTerms(text) {
  const lower = ` ${text.toLowerCase()} `
  const found = []
  for (const t of TERMS) {
    const re = new RegExp(`[^a-zà-ÿ]${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^a-zà-ÿ]`)
    if (re.test(lower) && !found.some((f) => f.includes(t))) found.push(t)
  }
  return found.map((t) => ({ term: t, def: LEXICON[t] }))
}

/* ---------- 2. Traduction des chiffres en bénéfices concrets ---------- */
const NUMBER_HINTS = [
  [/(\d+)\s?vitesses/i, (m) => `${m[1]} vitesses : de quoi grimper sans forcer`],
  [/(\d[\d\s.]*)\s?mm\b/i, (m, ctx) => (/toit|imperm|colonne|toile/i.test(ctx) ? `étanche sous une forte pluie (${m[1].trim()} mm)` : null)],
  [/(\d+[,.]?\d*)\s?kg\b/i, (m, ctx) => {
    const kg = parseFloat(m[1].replace(',', '.'))
    if (/maximum|charge|utilisateur/i.test(ctx)) return `supporte jusqu’à ${m[1]} kg`
    return `${kg < 1 ? 'très léger' : kg < 4 ? 'léger à porter' : kg < 12 ? 'assez léger' : 'robuste'} (${m[1]} kg)`
  }],
  [/ipx\s?(\d)/i, (m) => (+m[1] >= 7 ? 'résiste à une immersion' : +m[1] >= 4 ? 'résiste à la pluie et aux éclaboussures' : 'résiste à quelques gouttes')],
  [/(\d+)\s?atm\b/i, (m) => `étanche jusqu’à environ ${+m[1] * 10} m de profondeur`],
  [/(\d+)\s?%/, (m, ctx) => (/lumière|obscur/i.test(ctx) ? `bloque ${m[1]} % de la lumière : vous dormez même au lever du soleil` : null)],
  [/(\d+)\s?lumens/i, (m) => `${+m[1] >= 500 ? 'éclaire loin, même en forêt' : 'éclaire bien le chemin'} (${m[1]} lumens)`],
  [/(\d+)\s?secondes?/i, (m) => `prêt en ${m[1]} secondes`],
]
function humanizeNumbers(text) {
  for (const [re, fn] of NUMBER_HINTS) {
    const m = text.match(re)
    const out = m && fn(m, text)
    if (out) return out
  }
  return null
}

/* ---------- 3. Simplification de phrases ---------- */
const sentences = (t = '') =>
  t
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+|\s+-\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2)

// Retire les références techniques (SRAM APEX D1, 700x45C…) et les parenthèses
function stripRefs(s) {
  return s
    .replace(/\([^)]*\)/g, '')
    .replace(/\b[A-Z][A-Z0-9]{2,}(?:[\s-][A-Z0-9]{1,}\b)*/g, '')
    .replace(/\b\d+x\d+c?\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s([,.])/g, '$1')
    .trim()
}
const words = (s) => s.split(/\s+/).filter(Boolean).length
function shorten(s, max = 14) {
  const w = s.split(/\s+/)
  return w.length <= max ? s : `${w.slice(0, max).join(' ').replace(/[,;:]$/, '')}…`
}
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const dot = (s) => (s && !/[.!?…]$/.test(s) ? `${s}.` : s)

const PLAIN_TITLES = {
  'nombre de vitesses': 'Des vitesses pour toutes les pentes',
  'puissance de freinage': 'Vous vous arrêtez vite et en sécurité',
  rendement: 'Roule facilement, sur route comme sur chemin',
  légèreté: 'Léger à porter et à emmener',
  'capacité de chargement': 'Peut porter vos bagages',
  'résistance au frottement': 'Ne se troue pas vite',
  'limitation des irritations': 'Pas d’ampoules',
  'maintien du produit': 'Ne glisse pas dans la chaussure',
  imperméabilité: 'Vous restez au sec',
  montage: 'Se monte en un clin d’œil',
  obscurité: 'Dormez même quand le soleil se lève',
  confort: 'Agréable à porter longtemps',
  amorti: 'Moins de chocs dans les jambes',
  durabilité: 'Fait pour durer',
  stabilité: 'Bien stable, moins de risques',
  respirabilité: 'Vous transpirez moins',
}

const lowerStart = (s) => s.charAt(0).toLowerCase() + s.slice(1)
// « DEBUTANT » → « débutant » : on ne crie pas sur le lecteur
const unshout = (s) => s.replace(/\b[A-ZÀ-Ý]{4,}\b/g, (w) => (w === 'DEBUTANT' ? 'débutant' : w.toLowerCase()))
// Un conseil d'entretien utile (pas une consigne négative d'étiquette)
function careTip(p, label) {
  const m = sentences(p.maintenance || '')[0]
  const c = m || p.care?.find((x) => !/^(ne pas|blanchiment)/i.test(x))
  return c ? `${label} : ${lowerStart(shorten(c, 22))}` : null
}

/* ---------- 4. Réécriture complète selon le niveau ---------- */
const LEVEL_TEXT = { debutant: 'débutant', intermediaire: 'pratiquant régulier', expert: 'expert' }

export function rewriteForLevel(p, level, extra = {}) {
  const plain = { ...PLAIN_TITLES, ...(extra.plain || {}) }
  const stats = { removed: 0, translated: 0 }
  const allText = [p.catchline, p.designedFor, ...p.benefits.map((b) => b.value), ...p.functionalities.map((f) => f.text)].join(' ')
  let intro
  let points
  let tip = null

  if (level === 'debutant') {
    const short = sentences(p.catchline)
      .filter((x) => !x.endsWith('?'))
      .map(stripRefs)
      .sort((a, b) => words(a) - words(b))[0]
    intro =
      short && words(short) <= 16
        ? dot(short)
        : `${cap(p.nature)} : ${p.benefits
            .slice(0, 2)
            .map((b) => (plain[b.label] || b.label).toLowerCase())
            .join(', et ')}.`
    points = p.benefits.slice(0, 4).map((b) => {
      const human = humanizeNumbers(`${b.label} ${b.value}`)
      const clean = stripRefs(sentences(b.value)[0] || b.value)
      stats.removed += Math.max(0, words(b.value) - words(clean))
      if (human) stats.translated++
      return { title: plain[b.label] || cap(b.label), text: dot(cap(human || shorten(clean, 12))) }
    })
    tip = careTip(p, 'Entretien')
  } else if (level === 'intermediaire') {
    const who = p.designedFor && unshout(shorten(sentences(p.designedFor)[0], 34))
    intro = who ? dot(/^(le|la|les|l’|l'|un|une|des|tout|toute|tous)\b/i.test(who) ? `Pour ${lowerStart(who)}` : who) : dot(shorten(p.catchline, 24))
    points = p.benefits.slice(0, 4).map((b) => ({ title: cap(b.label), text: dot(shorten(sentences(b.value)[0] || b.value, 22)) }))
    const extraFn = p.functionalities.filter((f) => f.text.length > 40 && !p.benefits.some((b) => b.value === f.text)).slice(0, 2)
    points.push(...extraFn.map((f) => ({ title: cap(f.title.toLowerCase()), text: dot(shorten(sentences(f.text)[0], 22)) })))
    tip = careTip(p, 'Bon à savoir')
  } else {
    intro = 'Fiche technique condensée, chiffres constructeur.'
    const facts = [
      ...p.benefits.map((b) => ({ title: cap(b.label), text: b.value })),
      ...p.functionalities
        .filter((f) => /\d/.test(f.text) && !p.benefits.some((b) => b.value === f.text))
        .map((f) => ({ title: cap(f.title.toLowerCase()), text: sentences(f.text).filter((s) => /\d/.test(s)).slice(0, 2).join(' ') })),
      ...specEntries(p).slice(0, 4).map(([k, v]) => ({ title: cap(k), text: v.join(', ') })),
    ]
    if (p.weight) facts.push({ title: 'Poids', text: p.weight })
    if (p.guarantee?.years) facts.push({ title: 'Garantie', text: `${p.guarantee.years} ans` })
    points = facts.filter((f, i, a) => f.text && a.findIndex((x) => x.title === f.title) === i).slice(0, 9)
    if (p.usageRestriction) tip = `Limite d’usage : ${shorten(sentences(p.usageRestriction)[0], 30)}`
  }

  const terms = level === 'expert' ? [] : explainTerms(allText).slice(0, level === 'debutant' ? 5 : 3)
  return { level, levelText: LEVEL_TEXT[level], intro, points, tip, terms, stats }
}

/* ---------- 5. Conseil de niveau : ce produit est-il fait pour moi ? ---------- */
const RANK = { debutant: 0, intermediaire: 1, expert: 2 }
const P_RANK = { débutant: 0, intermédiaire: 1, confirmé: 2, expert: 2 }
export function levelAdvice(p, level, catalog = []) {
  const all = p.structuration['niveau de pratique'] || ['tous niveaux']
  const targets = all.filter((l) => l in P_RANK)
  if (!targets.length || all.includes('tous niveaux')) return { ok: true, text: 'Conçu pour tous les niveaux : un bon choix quel que soit votre niveau.' }
  const min = Math.min(...targets.map((l) => P_RANK[l]))
  const max = Math.max(...targets.map((l) => P_RANK[l]))
  const me = RANK[level]
  if (me >= min && me <= max) return { ok: true, text: `Pensé pour un niveau ${targets.join(' ou ')} : il correspond à votre pratique.` }
  if (me < min && level !== 'debutant') return { ok: false, text: `Ce modèle vise un niveau ${targets.join(' ou ')}, un cran au-dessus du vôtre : prévoyez un temps d’adaptation.` }
  if (me < min) {
    const alt = catalog
      .filter(
        (e) =>
          e.p.id !== p.id &&
          e.p.parentNature === p.parentNature &&
          (e.p.nature === p.nature || e.p.univers === p.univers || e.p.sports.some((s) => p.sports.includes(s))) &&
          (e.p.structuration['niveau de pratique'] || []).some((l) => l === 'débutant' || l === 'tous niveaux'),
      )
      .sort((a, b) => b.p.rating - a.p.rating)[0]
    return { ok: false, text: `Ce modèle vise un niveau ${targets.join(' ou ')}. Pour débuter, il peut être exigeant.`, alt: alt?.p }
  }
  return { ok: false, text: `Ce modèle vise un niveau ${targets.join(' ou ')} : simple et fiable, mais vous pourriez trouver ses performances limitées.` }
}

/* ---------- 6. Résumé intelligent des avis ---------- */
const ASPECT = {
  confort: 'Confort',
  prix: 'Rapport qualité-prix',
  durabilité: 'Solidité dans le temps',
  polyvalence: 'Polyvalence',
  performance: 'Performances',
  poids: 'Poids',
  géométrie: 'Géométrie',
  sécurité: 'Sécurité',
  taille: 'Taille',
  équipement: 'Équipement fourni',
}
const NEG = /(trop|un peu|peu |compromis|exige|difficile à|cher|lourd|déçu|pardonne peu|préfère|garde la chaleur|manque|limité|dommage|attention)/i

export function summarizeReviews(reviews = [], level) {
  if (!reviews.length) return null
  const pros = {}
  const cons = {}
  const quotes = []
  for (const r of reviews) {
    const negative = r.rating <= 3 || NEG.test(r.text)
    for (const t of r.tags) {
      const label = ASPECT[t] || cap(t)
      if (r.rating >= 4) pros[label] = (pros[label] || 0) + 1
      if (negative) cons[label] = (cons[label] || 0) + 1
    }
    // L'objection exacte : la proposition qui porte la réserve (avant ou après « mais »)
    if (negative) {
      const parts = sentences(r.text).flatMap((x) => x.replace(/\.$/, '').split(/,?\s+mais\s+/i))
      const clause = parts.find((x) => NEG.test(x)) || (r.rating <= 3 ? parts[0] : null)
      if (clause) quotes.push(dot(cap(clause.replace(/^(?:quelques compromis sur|dommage,?)\s*/i, (m) => (/compromis/i.test(m) ? 'Compromis sur ' : '')).trim())))
    }
  }
  const rank = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])
  const mine = reviews.filter((r) => r.level === level)
  const pool = mine.length ? mine : reviews
  const recommend = Math.round((pool.filter((r) => r.rating >= 4).length / pool.length) * 100)
  const avg = (pool.reduce((n, r) => n + r.rating, 0) / pool.length).toFixed(1).replace('.', ',')
  return {
    pros: rank(pros).slice(0, 3),
    cons: rank(cons)
      .filter(([k]) => !pros[k] || cons[k] >= pros[k])
      .slice(0, 2),
    objections: [...new Set(quotes)].slice(0, 2),
    recommend,
    avg,
    sameLevel: mine.length,
    verdict:
      recommend >= 80
        ? `Très apprécié des sportifs de niveau ${LEVEL_TEXT[level]}.`
        : recommend >= 50
          ? `Plutôt apprécié des sportifs de niveau ${LEVEL_TEXT[level]}, avec quelques réserves.`
          : `Avis partagés chez les sportifs de niveau ${LEVEL_TEXT[level]} : lisez les réserves.`,
  }
}

/* ---------- 7. Texte brut (lecture vocale, envoi à l'IA générative) ---------- */
export const reportToText = (r) => [r.intro, ...r.points.map((x) => `${x.title} : ${x.text}`), r.tip].filter(Boolean).join(' ')
