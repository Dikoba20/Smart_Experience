// Météo en direct : position (ou ville) -> prévisions Open-Meteo (gratuit, sans clé).
// La fiche, les accessoires et l'assistant adaptent leurs conseils au temps de demain.
// Replis : position refusée -> choix d'une ville ; pas de réseau -> message clair + simulation.
import { useSyncExternalStore } from 'react'

const FORECAST = 'https://api.open-meteo.com/v1/forecast'
const GEOCODE = 'https://geocoding-api.open-meteo.com/v1/search'
const KEY = 'se-meteo'

// Villes connues : nom de la ville la plus proche de la position, et repli sans réseau
export const CITIES = [
  ['Paris', 48.857, 2.352], ['Lille', 50.629, 3.057], ['Villeneuve-d’Ascq', 50.623, 3.145], ['Lyon', 45.764, 4.836], ['Marseille', 43.296, 5.37],
  ['Toulouse', 43.605, 1.444], ['Bordeaux', 44.838, -0.579], ['Nantes', 47.218, -1.554], ['Strasbourg', 48.573, 7.752], ['Nice', 43.71, 7.262],
  ['Rennes', 48.117, -1.678], ['Montpellier', 43.611, 3.877], ['Grenoble', 45.188, 5.724], ['Brest', 48.39, -4.486], ['Clermont-Ferrand', 45.778, 3.087],
  ['Dijon', 47.322, 5.041], ['Rouen', 49.443, 1.1], ['Annecy', 45.899, 6.129], ['Chamonix', 45.924, 6.869], ['Biarritz', 43.483, -1.559],
  ['Tours', 47.394, 0.685], ['Reims', 49.258, 4.032], ['Le Havre', 49.494, 0.108], ['Metz', 49.12, 6.176], ['Perpignan', 42.699, 2.895],
].map(([name, lat, lon]) => ({ name, lat, lon }))

const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').toLowerCase().trim()
function nearestCity(lat, lon) {
  let best = CITIES[0]
  let d = Infinity
  for (const c of CITIES) {
    const x = (c.lat - lat) ** 2 + ((c.lon - lon) * Math.cos((lat * Math.PI) / 180)) ** 2
    if (x < d) (d = x), (best = c)
  }
  return Math.sqrt(d) * 111 < 25 ? best.name : `près de ${best.name}`
}

/* ---------- Petit magasin d'état partagé (comme le panier) ---------- */
let state = { status: 'idle', place: null, days: null, now: null, msg: '' }
const subs = new Set()
const set = (patch) => {
  state = { ...state, ...patch }
  subs.forEach((f) => f())
}
export const getWeather = () => state
export const useWeather = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
    () => state,
  )

function remember(place) {
  try {
    if (place) localStorage.setItem(KEY, JSON.stringify(place))
    else localStorage.removeItem(KEY)
  } catch {
    /* navigation privée : on ne retient rien */
  }
}

/* ---------- Codes météo WMO -> mots et icônes ---------- */
export function describe(code) {
  if (code >= 95) return { word: 'orage', icon: '⛈️' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { word: 'neige', icon: '🌨️' }
  if (code >= 80) return { word: 'averses', icon: '🌦️' }
  if (code >= 61) return { word: 'pluie', icon: '🌧️' }
  if (code >= 51) return { word: 'bruine', icon: '🌦️' }
  if (code >= 45) return { word: 'brouillard', icon: '🌫️' }
  if (code === 3) return { word: 'couvert', icon: '☁️' }
  if (code >= 1) return { word: 'éclaircies', icon: '⛅' }
  return { word: 'grand soleil', icon: '☀️' }
}

// Ce qui compte pour le sport : pluie, neige, orage, froid, chaleur, vent… ou beau temps
export function tagsOf(day) {
  if (!day) return []
  const t = []
  const snow = [71, 73, 75, 77, 85, 86].includes(day.code)
  if (day.code >= 95) t.push('orage')
  if (snow) t.push('neige')
  if (!snow && (day.rainProb >= 50 || day.rainSum >= 2 || (day.code >= 51 && day.code <= 67) || (day.code >= 80 && day.code <= 82))) t.push('pluie')
  if (day.tmin <= 3 || day.tmax <= 7) t.push('froid')
  if (day.tmax >= 27) t.push('chaleur')
  if (day.windMax >= 35) t.push('vent')
  if (!t.length) t.push('beau')
  return t
}

const round = (n) => Math.round(n)
export function dayLine(day) {
  const d = describe(day.code)
  const wet = /pluie|averses|bruine|orage|neige/.test(d.word)
  return `${d.word}${wet && day.rainProb ? ` (${day.rainProb} %)` : ''}, ${round(day.tmin)} à ${round(day.tmax)} °C${!wet && day.rainProb >= 20 ? `, risque de pluie ${day.rainProb} %` : ''}${day.windMax >= 20 ? `, vent ${round(day.windMax)} km/h` : ''}`
}

/* ---------- Récupération ---------- */
async function fetchForecast(place) {
  const url =
    `${FORECAST}?latitude=${place.lat}&longitude=${place.lon}&timezone=auto&forecast_days=2` +
    '&current=temperature_2m,weather_code,wind_speed_10m,precipitation' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max'
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 8000)
  try {
    const r = await fetch(url, { signal: ctrl.signal })
    if (!r.ok) throw new Error(r.status)
    const j = await r.json()
    const d = j.daily
    const days = d.time.map((date, i) => ({
      date,
      code: d.weather_code[i],
      tmin: d.temperature_2m_min[i],
      tmax: d.temperature_2m_max[i],
      rainProb: d.precipitation_probability_max?.[i] ?? 0,
      rainSum: d.precipitation_sum?.[i] ?? 0,
      windMax: d.wind_speed_10m_max?.[i] ?? 0,
    }))
    const c = j.current || {}
    return { days, now: { temp: c.temperature_2m, code: c.weather_code, wind: c.wind_speed_10m } }
  } finally {
    clearTimeout(t)
  }
}

async function load(place) {
  set({ status: 'loading', place, msg: '' })
  if (place.demo) return set({ status: 'ok', ...DEMOS[place.demo](), place })
  try {
    const data = await fetchForecast(place)
    remember(place)
    set({ status: 'ok', ...data })
  } catch {
    set({
      status: 'error',
      msg: navigator.onLine === false ? 'Pas de connexion internet : la météo en direct est indisponible.' : 'Le service météo ne répond pas pour le moment.',
    })
  }
}

// 1. Position du navigateur
export function locate() {
  if (!('geolocation' in navigator)) return set({ status: 'denied', msg: 'Votre navigateur ne donne pas la position : choisissez une ville.' })
  set({ status: 'loading', msg: '' })
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords
      load({ name: nearestCity(lat, lon), lat: +lat.toFixed(3), lon: +lon.toFixed(3) })
    },
    () => set({ status: 'denied', msg: 'Position refusée, aucun souci : choisissez simplement une ville.' }),
    { timeout: 10000, maximumAge: 30 * 60 * 1000 },
  )
}

// 2. Une ville tapée au clavier (géocodage Open-Meteo, sinon liste locale)
export async function chooseCity(name) {
  const q = name.trim()
  if (!q) return
  const local = CITIES.find((c) => strip(c.name) === strip(q)) || CITIES.find((c) => strip(c.name).startsWith(strip(q)))
  set({ status: 'loading', msg: '' })
  try {
    const r = await fetch(`${GEOCODE}?name=${encodeURIComponent(q)}&count=1&language=fr`)
    const g = (await r.json()).results?.[0]
    if (g) return load({ name: g.name, lat: g.latitude, lon: g.longitude })
    if (local) return load(local)
    set({ status: 'denied', msg: `Je ne trouve pas « ${q} ». Essayez une autre ville.` })
  } catch {
    if (local) return load(local)
    set({ status: 'error', msg: 'Pas de réseau pour chercher cette ville.' })
  }
}

// 3. Simulation (démo hors ligne, présentation au jury) : toujours signalée comme telle
const day = (o) => ({ date: '', code: 1, tmin: 9, tmax: 16, rainProb: 5, rainSum: 0, windMax: 12, ...o })
const DEMOS = {
  pluie: () => ({ days: [day({ code: 3, rainProb: 30 }), day({ code: 63, tmin: 7, tmax: 11, rainProb: 90, rainSum: 9, windMax: 28 })], now: { temp: 10, code: 3, wind: 18 } }),
  froid: () => ({ days: [day({ code: 2, tmin: -2, tmax: 4 }), day({ code: 1, tmin: -4, tmax: 2, windMax: 15 })], now: { temp: 0, code: 2, wind: 10 } }),
  chaleur: () => ({ days: [day({ code: 0, tmin: 20, tmax: 31 }), day({ code: 0, tmin: 22, tmax: 34 })], now: { temp: 29, code: 0, wind: 8 } }),
  vent: () => ({ days: [day({ code: 2, windMax: 30 }), day({ code: 3, tmin: 8, tmax: 13, windMax: 55, rainProb: 20 })], now: { temp: 11, code: 3, wind: 35 } }),
  neige: () => ({ days: [day({ code: 3, tmin: -3, tmax: 1 }), day({ code: 73, tmin: -6, tmax: -1, rainProb: 80, rainSum: 6 })], now: { temp: -2, code: 71, wind: 12 } }),
  beau: () => ({ days: [day({ code: 1 }), day({ code: 0, tmin: 11, tmax: 21 })], now: { temp: 17, code: 0, wind: 8 } }),
}
export const DEMO_LIST = [
  ['pluie', '🌧️', 'Pluie'],
  ['froid', '🥶', 'Froid'],
  ['chaleur', '☀️', 'Chaleur'],
  ['vent', '💨', 'Vent'],
  ['neige', '🌨️', 'Neige'],
]
export const simulate = (kind) => load({ name: 'Simulation', demo: kind, lat: 0, lon: 0 })

export function resetWeather() {
  remember(null)
  set({ status: 'idle', place: null, days: null, now: null, msg: '' })
}

// Au chargement : on reprend la ville choisie la dernière fois (jamais la simulation)
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
  if (saved?.lat != null && !saved.demo) load(saved)
} catch {
  /* rien de retenu */
}

/* ---------- Conseils selon le produit et le temps de demain ---------- */
const INDOOR = /tapis|haltere|kettlebell|rameur|appartement|banc|elastique|panier de basketball mural|traction|corde a sauter|ballon de gym|gants de musculation/
export function kindOf(p) {
  const n = strip(`${p.nature} ${p.name}`)
  if (p.univers === 'Équitation') return 'equi'
  if (INDOOR.test(n)) return 'indoor'
  return (
    {
      'Vélo & mobilité': 'velo',
      Running: 'running',
      'Randonnée & camping': 'rando',
      'Sports nautiques': 'eau',
      Glisse: 'glisse',
      Fitness: 'indoor',
      'Sports de combat': 'indoor',
    }[p.univers] || 'terrain'
  )
}

// Produits du catalogue utiles selon le temps (on ne propose jamais le produit affiché)
const PICKS = {
  pluie: { velo: ['kit-eclairage-velo-led-usb', 'sacoche-porte-bagage-20-l'], running: ['veste-coupe-vent-run-wind', 'lampe-frontale-trail-600-lumens'], rando: ['veste-impermeable-de-randonnee-mh500', 'chaussures-de-randonnee-mh500-mid-impermeab'], equi: ['veste-impermeable-de-randonnee-mh500'], any: ['veste-coupe-vent-run-wind'] },
  froid: { equi: ['veste-polaire-mh120'], running: ['collant-de-running-chaud-warm', 'veste-coupe-vent-run-wind'], velo: ['gants-velo-mi-saison-500', 'veste-coupe-vent-run-wind'], rando: ['veste-polaire-mh120', 'sac-de-couchage-trekking-mt900-0-c'], eau: ['combinaison-de-surf-neoprene-4-3'], glisse: ['gants-de-ski-chauds-500', 'veste-de-ski-chaude-500'], any: ['veste-polaire-mh120'] },
  chaleur: { any: ['gourde', 't-shirt-de-running-dry'], running: ['casquette-de-running-legere', 'gilet-d-hydratation-trail-10-l'], rando: ['gourde-filtrante-600-ml', 'gourde'], eau: ['masque-de-snorkeling-easybreath-540', 'gourde'] },
  vent: { velo: ['veste-coupe-vent-run-wind'], running: ['veste-coupe-vent-run-wind'], any: ['veste-coupe-vent-run-wind'] },
  neige: { glisse: ['masque-de-ski-g-500', 'casque-de-ski-h-pst-500'], any: ['veste-polaire-mh120'] },
  orage: { any: [] },
  beau: { any: ['gourde'] },
}

const TEXT = {
  velo: {
    pluie: (p) => `Route mouillée : freinez plus tôt et soyez bien visible.${p.tyrePressure ? ` Baissez la pression des pneus d’environ 0,3 bar pour mieux accrocher (${String(p.tyrePressure.min).replace('.', ',')} bar minimum).` : ' Baissez un peu la pression des pneus pour mieux accrocher.'}`,
    froid: () => 'Mains et oreilles d’abord : gants, coupe-vent, et un premier quart d’heure tranquille pour chauffer.',
    chaleur: () => 'Partez tôt le matin et emportez deux bidons : on transpire plus vite qu’on ne le sent sur un vélo.',
    vent: () => 'Partez face au vent pour rentrer avec le vent dans le dos, et préférez un parcours abrité.',
    neige: () => 'Neige annoncée : la sortie vélo est déconseillée, l’adhérence devient très faible.',
    orage: () => 'Orage annoncé : reportez la sortie, ne restez pas sur un vélo en métal sous l’orage.',
    beau: () => 'Conditions idéales pour rouler demain : c’est le bon jour pour l’essayer.',
  },
  running: {
    pluie: () => 'Courir sous la pluie, c’est possible : une veste légère qui coupe l’eau, et des chaussettes de rechange pour après.',
    froid: () => 'Couvrez-vous en trois couches fines et échauffez-vous à l’intérieur avant de sortir.',
    chaleur: () => 'Courez avant 10 h ou après 19 h, et buvez quelques gorgées toutes les 15 minutes.',
    vent: () => 'Commencez face au vent : le retour sera plus facile quand vous serez fatigué.',
    neige: () => 'Sol glissant : raccourcissez la foulée et évitez les descentes.',
    orage: () => 'Orage annoncé : remplacez la sortie par une séance à l’intérieur.',
    beau: () => 'Temps parfait pour courir demain.',
  },
  rando: {
    pluie: () => 'Pluie annoncée : chaussures imperméables, vêtements en couches, et un sac protégé de l’eau.',
    froid: () => 'Nuit froide : prévoyez une polaire et un duvet adapté à la température.',
    chaleur: () => 'Partez tôt, prévoyez au moins 1,5 L d’eau par personne et une casquette.',
    vent: () => 'Vent fort : évitez les crêtes, et montez la tente dos au vent.',
    neige: () => 'Neige : sentiers difficiles à suivre, ne partez pas seul et vérifiez la météo de montagne.',
    orage: () => 'Orage annoncé : évitez les sommets et les crêtes, reportez si possible.',
    beau: () => 'Belle journée en vue : idéal pour une randonnée.',
  },
  eau: {
    pluie: () => 'Un peu de pluie ne gêne pas sur l’eau, mais vérifiez qu’il n’y a pas d’orage.',
    froid: () => 'Eau froide : une combinaison néoprène devient indispensable.',
    chaleur: () => 'Journée parfaite pour l’eau : crème solaire résistante à l’eau et de quoi boire.',
    vent: () => 'Vent fort : sortie déconseillée pour un débutant, on peut vite être emporté au large.',
    neige: () => 'Trop froid pour une sortie sur l’eau.',
    orage: () => 'Orage : sortez de l’eau et restez à terre.',
    beau: () => 'Conditions agréables pour une sortie sur l’eau.',
  },
  glisse: {
    neige: () => 'Neige fraîche annoncée : la journée de glisse s’annonce excellente.',
    froid: () => 'Grand froid : masque, gants et une couche chaude sous la veste.',
    chaleur: () => 'Neige qui fond l’après-midi : skiez plutôt le matin.',
    pluie: () => 'Pluie en station : la neige sera lourde, un masque à écran clair aide à bien voir.',
    vent: () => 'Vent fort : certaines remontées peuvent fermer, gardez le visage couvert.',
    orage: () => 'Orage : remontées fermées, journée à décaler.',
    beau: () => 'Grand beau : sortez le masque teinté et la crème solaire.',
  },
  indoor: {
    pluie: () => 'Il pleut demain : c’est le temps idéal pour s’entraîner à la maison avec ce produit.',
    froid: () => 'Froid dehors : une séance au chaud à la maison est une bonne idée.',
    chaleur: () => 'Chaleur annoncée : entraînez-vous dans la pièce la plus fraîche et aérez bien.',
    vent: () => 'Météo agitée dehors, mais ce produit s’utilise à l’intérieur.',
    neige: () => 'Neige dehors : parfait pour une séance au chaud.',
    orage: () => 'Orage dehors : rien ne vous empêche de vous entraîner à l’intérieur.',
    beau: () => 'Beau temps : ce produit s’emporte aussi au jardin ou au parc.',
  },
  equi: {
    pluie: () => 'Pluie annoncée : travaillez en manège couvert, et séchez bien le cheval avant de le mettre au box.',
    froid: () => 'Froid : échauffez le cheval plus longtemps au pas, et pensez à une couverture après la séance.',
    chaleur: () => 'Chaleur : montez tôt le matin, faites boire le cheval souvent et douchez-le après l’effort.',
    vent: () => 'Vent fort : les chevaux sont plus nerveux, restez en carrière ou en manège.',
    neige: () => 'Neige : sol glissant, préférez le manège ou une simple balade au pas.',
    orage: () => 'Orage : pas de sortie à cheval, l’orage effraie les chevaux.',
    beau: () => 'Beau temps : idéal pour une balade ou une séance en extérieur.',
  },
  terrain: {
    pluie: () => 'Pluie annoncée : prévoyez une séance en salle, ou des affaires de rechange pour l’extérieur.',
    froid: () => 'Froid : échauffez-vous plus longtemps pour éviter les blessures.',
    chaleur: () => 'Chaleur : jouez aux heures fraîches et faites des pauses pour boire.',
    vent: () => 'Vent fort : le jeu en extérieur sera perturbé, privilégiez la salle.',
    neige: () => 'Neige : terrains extérieurs impraticables, direction la salle.',
    orage: () => 'Orage : pas de sport en extérieur demain.',
    beau: () => 'Beau temps : parfait pour jouer dehors.',
  },
}
// Vêtements : un mot sur le textile lui-même
const CLOTHES = {
  pluie: 'Le coton garde l’humidité : prévoyez une paire de rechange dans le sac.',
  froid: 'Le coton bouclette garde bien la chaleur des pieds.',
  chaleur: 'Le coton tient chaud : par forte chaleur, changez de paire à la mi-temps.',
}

const PRIORITY = ['orage', 'neige', 'pluie', 'froid', 'chaleur', 'vent', 'beau']
export const mainTag = (tags) => PRIORITY.find((t) => tags.includes(t)) || 'beau'
export const TAG_WORD = { orage: 'orage', neige: 'neige', pluie: 'pluie', froid: 'froid', chaleur: 'chaleur', vent: 'vent', beau: 'beau temps' }

/** Conseil complet pour la fiche : { tag, tags, title, text, picks } */
export function weatherAdvice(p, catalog, w = state) {
  if (w.status !== 'ok' || !w.days?.length) return null
  const d = w.days[1] || w.days[0]
  const tags = tagsOf(d)
  const tag = mainTag(tags)
  const kind = kindOf(p)
  let text = TEXT[kind][tag](p)
  if (p.parentNature === 'HABILLEMENT' && CLOTHES[tag] && /coton/i.test(JSON.stringify(p.structuration))) text += ` ${CLOTHES[tag]}`
  const slugs = PICKS[tag]?.[kind] || PICKS[tag]?.any || []
  const list = catalog.map((e) => e.p || e)
  const picks = kind === 'indoor' ? [] : slugs.map((s) => list.find((x) => x.slug === s)).filter((x) => x && x.id !== p.id).slice(0, 2)
  const where = w.place?.demo ? 'Demain (simulation)' : `Demain à ${w.place?.name}`
  return { tag, tags, kind, title: `${where} : ${dayLine(d)}`, text, picks, day: d }
}

// Accessoires de la fiche utiles pour le temps annoncé
const ACC = {
  pluie: /pluie|imperm|garde.?boue|eclairage|éclairage|housse|lampe|lumi/i,
  froid: /gant|polaire|bonnet|therm|chaud|hiver|tour de cou|duvet/i,
  chaleur: /gourde|bidon|casquette|solaire|hydrat|serre-poignet/i,
  vent: /coupe.?vent|veste|gant/i,
  neige: /masque|gant|bonnet|casque/i,
}
export function accessoryFits(a, w = state) {
  if (w.status !== 'ok' || !w.days?.length) return null
  const tags = tagsOf(w.days[1] || w.days[0])
  const t = tags.find((x) => ACC[x]?.test(`${a.name} ${a.why}`))
  return t ? `Utile demain : ${TAG_WORD[t]}` : null
}

/** Phrase pour l'assistant (« est-ce que je peux rouler demain ? ») */
export function weatherAnswer(p, catalog, question = '', w = state) {
  if (w.status !== 'ok' || !w.days?.length) return null
  const today = /aujourd|maintenant|ce soir|cet apres|ce matin|tout de suite/.test(strip(question))
  const d = today ? w.days[0] : w.days[1] || w.days[0]
  const tags = tagsOf(d)
  const tag = mainTag(tags)
  const kind = kindOf(p)
  const where = w.place?.demo ? ' (météo simulée)' : ` à ${w.place?.name}`
  const verdict =
    kind === 'indoor'
      ? 'Ce produit s’utilise à l’intérieur : la météo ne change rien.'
      : tag === 'orage' || (tag === 'neige' && kind !== 'glisse') || (tag === 'vent' && kind === 'eau')
        ? 'Je vous conseille plutôt de reporter.'
        : tag === 'beau'
          ? 'Oui, foncez !'
          : 'Oui, c’est possible, avec quelques précautions.'
  return `${today ? 'Aujourd’hui' : 'Demain'}${where} : ${dayLine(d)}. ${verdict} ${TEXT[kind][tag](p)}`
}

/** Résumé court pour l'IA générative et la mascotte */
export function weatherNote(w = state) {
  if (w.status !== 'ok' || !w.days?.length) return null
  const d = w.days[1] || w.days[0]
  return `Demain${w.place?.demo ? ' (simulation)' : ` à ${w.place?.name}`} : ${dayLine(d)}`
}
