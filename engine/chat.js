// Conversation avec l'Assistant Smart, sans clé ni réseau.
// 1. On comprend la question : mots-clés, synonymes, fautes de frappe et tics de l'oral.
// 2. On répond avec les données du produit, en adaptant le ton au niveau du visiteur.
// 3. Si aucune intention ne correspond, on cherche les mots de la question dans TOUTE la fiche
//    (caractéristiques, points forts, entretien, avis…) et on cite les passages utiles.
// 4. La réponse peut proposer des actions : régler la taille, ajouter un accessoire,
//    changer de niveau, ouvrir un autre produit, aller à une section, ouvrir le panier.
// Quand les données ne permettent pas de répondre, l'assistant le dit honnêtement.
import { explainTerms, levelAdvice, summarizeReviews, rewriteForLevel } from './smart.js'
import { GUIDES, sizeFromMeasure } from '../components/BuyBox.jsx'
import { euros } from './adapt.js'
import { weatherAnswer } from './weather.js'

/* ---------- Compréhension du texte : normalisation, fautes de frappe, oral ---------- */
export const norm = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/œ/g, 'oe')
    .toLowerCase()
const has = (q, ...words) => words.some((w) => q.includes(w))
const lower1 = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const upper1 = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const clean = (name) => name.replace(/\s*\(réf\.[^)]*\)/, '')
const dec = (n) => String(n).replace('.', ',')

// Mots vides et tics de l'oral, ignorés pour comprendre la question
const STOP = new Set(
  `a au aux avec ce ces cet cette c ca d de des du dans en et est es etre il ils elle elles je j tu t vous nous on le la les l un une mon ma mes ton ta tes son sa ses
  votre vos notre nos leur leurs me m te se s y que qu qui quoi quel quelle quels quelles ou par pour sur sous pas ne n plus moins tres trop bien mais donc or ni car
  si oui non est-ce estce dis dites moi toi lui alors euh bah ben bon hein voila genre truc machin chose ok okay svp stp merci peux peut pouvez puis veux voudrais
  aimerais faut faire fait fais avoir ai as avez ont sont suis etes sommes cest quest ya produit article modele celui celle ci la-dedans dessus`.split(/\s+/),
)
export const tokens = (s) =>
  norm(s)
    .replace(/'/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP.has(t))

// Distance d'édition (fautes de frappe), arrêtée tôt au-delà de 2
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > 2) return 3
    prev = cur
  }
  return prev[b.length]
}

// Un mot de la question correspond-il à un mot-clé ? (pluriel, conjugaison, faute de frappe)
export function near(t, kw) {
  if (t === kw) return true
  if (t === kw + 's' || t === kw + 'e' || t === kw + 'es' || kw === t + 's' || kw === t + 'e') return true
  if (kw.length < 5 || t.length < 4) return false
  if (t.length >= 5 && (t.startsWith(kw) || kw.startsWith(t))) return true
  return lev(t, kw) <= (kw.length >= 8 ? 2 : 1)
}

// Intentions : [nom, mots-clés, expression régulière, poids d'un mot-clé]
// À score égal, l'intention placée plus haut gagne : les plus précises sont en tête.
const K = (s) => s.split('|')
const INTENTS = [
  ['salut', [], /^(bonjour|salut|hello|coucou|bonsoir|hey|yo)\b/],
  ['merci', [], /^(merci|super|parfait|top|genial|cool|d'accord|daccord|ok|nickel)\b(?!.*\?)/],
  ['niveau-how', [], /comment.*(changer|choisir|regler|modifier|mettre).*(niveau|mode|profil)|ou.*(changer|choisir).*(niveau|mode|profil)/],
  ['niveau-switch', [], /(passe|mets|met|bascule|change|affiche).*(mode|niveau|profil|version) |(passe|mets|met|bascule|change|affiche).*(mode|niveau|profil|version)$|je (debute|suis debutant|suis expert|suis un expert|suis confirme|suis un pro)\b(?!.*\?)|^mode (debutant|expert)/],
  ['niveau-diff', [], /(difference|change|quoi de different|ca change quoi).*(debutant|expert|niveau|mode)|(debutant|expert|mode).*(difference)/],
  ['panier-how', [], /(comment|ou).*(voir|trouver|ouvrir|vider|acceder|est).*(panier|commande)|(comment|ou).*(commander|passer commande|valider)|^(ouvre|montre|affiche).*(panier)/],
  ['definition', [], /(c'est quoi|c est quoi|qu'est.ce que|quest ce que|que veut dire|ca veut dire|signifie|definition|definis|explique.moi le mot|ca sert a quoi le|que signifie)/],
  ['meteo', K('meteo'), /demain|aujourd'hui|ce (soir|matin|week)|quel temps|il va (pleuvoir|neiger|faire)|fait.il (froid|chaud|beau)|le temps qu'il fait|previsions?|ca caille/],
  ['comparaison', K('compare|comparer|comparaison|versus|vs|alternative|alternatives|equivalent|similaire|ressemblant|concurrent|meilleur'), /moins cher|plus leger|plus solide|plus simple|plus facile|ou bien|autre modele|autres modeles|autre chose|entre .+ et /, 2],
  ['taille', K('taille|tailles|pointure|mesure|mesures|grandeur|cm|centimetre|centimetres|poignet|gabarit|morphologie|corpulence|taillent|taille-t-il'), /\b\d{2,3}\s?cm\b|\b\d\s?m\s?\d{2}\b|(?<!depuis )\b\d{1,2}\s?ans\b|quel age|taille de (la )?main|ma main|je chausse|je fais (du )?\d|je mesure|^\s*\d{2,3}\s*(cm)?\s*\??$/],
  ['couleur', K('couleur|couleurs|coloris|teinte|noir|blanc|rouge|bleu|vert|gris|rose|jaune|beige|orange|violet|kaki|marine')],
  ['dimensions', K('dimension|dimensions|longueur|largeur|hauteur|encombrement|volume|litre|litres|contenance|replie|compact|places|epaisseur|diametre|surface|grand|grande|gros|grosse')],
  ['poids', K('poids|lourd|lourde|leger|legere|pese|peser|kg|kilo|kilos|gramme|grammes')],
  ['matiere', K('matiere|materiau|materiaux|compose|composition|coton|aluminium|alu|tissu|synthetique|laine|plastique|caoutchouc|cuir|fibre|polyester|polyamide|neoprene|mousse|carbone'), /fait en|en quoi|fabrique en|c'est en quoi/],
  ['promo', K('promo|promotion|reduction|reduc|solde|soldes|remise|rabais'), /bon plan|code promo|black friday/],
  ['paiement', K('payer|paiement|carte|credit|paypal|financement|mensualite|cheque|cb'), /en \d fois|plusieurs fois|trois fois|quatre fois/],
  ['prix', K('prix|cher|chere|cout|coute|combien|tarif|euro|euros|budget|abordable')],
  ['livraison', K('livraison|livrer|livre|livrez|delai|delais|recevoir|reception|expedition|expedie|colis|domicile|relais|arrive'), /frais de port/],
  ['stock', K('stock|disponible|disponibles|dispo|rupture|magasin|magasins|boutique|retrait|retirer'), /click.and.collect|en reste/],
  ['retour', K('retour|retourner|rembourse|remboursement|rembourser|echange|echanger|renvoyer|satisfait'), /changer d'avis|ne (me )?va pas|pas la bonne taille/],
  ['garantie', K('garantie|garanti|garantis|sav|casse|cassee|panne|defectueux'), /defaut de fabrication/],
  ['reparation', K('reparer|reparation|reparable|piece|pieces|detachee|detachees|rechange|crevaison|crever|creve|abime|usure|remplacer|trou|troue|trouee|trouees|dechire|dechiree|decousu'), /pieces? detachees?/],
  ['entretien', K('entretien|entretenir|laver|lavage|lave|nettoyer|nettoyage|machine|ranger|rangement|stocker|secher|sechage|graisser|lubrifier|repasser|hiver|degraisser')],
  ['co2', K('co2|empreinte|ecologique|ecolo|environnement|planete|pollution|durable|recycle|recycler|recyclage|revendre|occasion|carbone'), /seconde vie|bilan carbone|impact/],
  ['accessoires', K('accessoire|accessoires|complement|complementaire|kit|equipement|equiper'), /avec quoi|aller avec|en plus|besoin d'autre|acheter avec|quoi d'autre|il me faut quoi/],
  ['avis', K('avis|note|notes|client|clients|recommande|recommandent|defaut|defauts|probleme|problemes|inconvenient|inconvenients|faible|faibles|qualite|fiable|fiabilite|vaut|satisfaits|commentaires|negatif|negatifs|positif|positifs')],
  ['niveau', K('debutant|debutante|debuter|adapte|adaptee|niveau|expert|confirme|facile|difficile|commencer|novice|jamais|initiation'), /(c'est|est.ce|est.il|est.elle|serait) .*pour moi|me convien|premiere fois|je debute/],
  ['usage-pluie', K('pluie|pleut|mouille|mouiller|impermeable|etanche|etancheite|humide|humidite|orage|averse|tempete'), /resist.* a l'eau|dans l'eau|sous l'eau|a l'eau|mauvais temps/, 2],
  ['usage-competition', K('competition|compet|match|matchs|tournoi|chrono|marathon|professionnel|intensif'), /haut niveau|en club/, 2],
  ['usage-enfant', K('enfant|enfants|gamin|gamine|junior|fils|ado|adolescent|bebe|kid|kids'), /ma fille|mon fils|pour (un|une|mon|ma) (petit|petite)/, 2],
  ['usage-genre', K('femme|femmes|homme|hommes|mixte|unisexe|dame|dames|feminin|masculin'), null, 2],
  ['sport', K('sport|sports|discipline|activite|pratiquer|courir|jouer|nager|rouler|grimper|pedaler')],
  ['terrain', K('route|chemin|chemins|gravier|boue|montagne|foret|sentier|sentiers|terrain|ville|trottoir|sable|neige|piste|indoor|interieur|exterieur'), /en salle|tout.terrain/],
  ['atelier', K('atelier|reglage|regler|revision|monter|montage|installer|installation|assembler|assemble'), /facile a (monter|installer|regler|plier|ranger)|(monter|installer|deplier|replier|plier) (la|le|l')/],
  ['acheter', K('ajoute|ajouter|acheter|achete|commander|prends'), /je le veux|je la veux|mets.le dans|dans (le|mon) panier/],
  ['site', K('compte|connexion|connecter|contact|contacter|telephone|appeler|adresse|horaire|horaires|vendeur|conseiller|humain')],
  ['resume', K('resume|resumer|bref|avantage|avantages|interet|presente|presenter|description|decris|utilite|fort|forts'), /a quoi (ca|il|elle) sert|parle.moi|dis.m'en plus|explique.moi|pourquoi (le|la|l')?(choisir|acheter|prendre)/],
]

// Mots de l'oral -> sports du catalogue
const SPORT_WORDS = {
  running: 'running', courir: 'running', footing: 'running', jogging: 'running', trail: 'trail', marathon: 'running',
  tennis: 'tennis', padel: 'padel', badminton: 'badminton', squash: 'squash', ping: 'tennis de table',
  foot: 'football', football: 'football', futsal: 'futsal', basket: 'basketball', basketball: 'basketball', volley: 'volley-ball', rugby: 'rugby',
  cyclisme: 'cyclisme', gravel: 'gravel', vtt: 'vtt', cyclotourisme: 'cyclotourisme', randonnee: 'randonnée', rando: 'randonnée', trek: 'trekking', trekking: 'trekking', camping: 'bivouac', bivouac: 'bivouac',
  natation: 'natation', nager: 'natation', piscine: 'natation', surf: 'surf', paddle: 'stand up paddle', kayak: 'kayak', snorkeling: 'snorkeling', plongee: 'snorkeling',
  yoga: 'yoga', pilates: 'pilates', fitness: 'fitness', musculation: 'musculation', muscu: 'musculation', cardio: 'cardio',
  boxe: 'boxe', boxer: 'boxe', kickboxing: 'kickboxing', judo: 'judo', mma: 'MMA', karate: 'judo', equitation: 'équitation', cheval: 'équitation', chevaux: 'équitation', obstacle: 'saut d’obstacles', obstacles: 'saut d’obstacles', handball: 'handball', hand: 'handball', triathlon: 'triathlon',
  ski: 'ski', snowboard: 'snowboard', skate: 'skateboard', skateboard: 'skateboard', roller: 'roller', rollers: 'roller',
}
function sportIn(qn, toks) {
  if (qn.includes('tennis de table') || qn.includes('ping pong') || qn.includes('ping-pong')) return 'tennis de table'
  for (const t of toks) if (SPORT_WORDS[t]) return SPORT_WORDS[t]
  return null
}

export function detectIntent(question) {
  const qn = norm(question)
  const toks = tokens(question)
  let best = null
  let bestScore = 0
  for (const [name, kws, re, w = 1] of INTENTS) {
    let score = re && re.test(qn) ? 3 : 0
    for (const kw of kws) if (toks.some((t) => near(t, kw))) score += w
    if (name === 'sport' && sportIn(qn, toks)) score += 1
    // « combien de vitesses / de paires » : c'est une caractéristique, pas un prix
    if (name === 'prix' && /combien (de|d') ?(?!temps|euros?|sous)[a-z]/.test(qn) && !/prix|cher|cout|tarif|euro/.test(qn)) score = 0
    if (score > bestScore) {
      best = name
      bestScore = score
    }
  }
  return { intent: best, score: bestScore, toks, qn }
}

/* ---------- Recherche dans toute la fiche (quand la question est inattendue) ---------- */
const cache = new WeakMap()
function passagesOf(p, extra) {
  if (cache.has(p)) return cache.get(p)
  const split = (t = '') => (t || '').replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).filter((s) => s.length > 12)
  const list = [
    ...split(p.catchline).map((t) => ({ t, src: 'Dans la description' })),
    ...split(p.designedFor).map((t) => ({ t, src: 'Conçu pour' })),
    ...p.benefits.map((b) => ({ t: `${upper1(b.label)} : ${b.value}`, src: null })),
    ...p.functionalities.flatMap((f) => split(f.text).map((t) => ({ t, src: upper1(f.title.toLowerCase()) }))),
    ...Object.entries(p.structuration).map(([k, v]) => ({ t: `${upper1(k)} : ${v.join(', ')}.`, src: null })),
    ...(p.models[0]?.composition ? [{ t: p.models[0].composition, src: 'Composition' }] : []),
    ...split(p.maintenance).map((t) => ({ t, src: 'Entretien' })),
    ...(p.care || []).map((t) => ({ t, src: 'Entretien' })),
    ...split(p.usageRestriction).map((t) => ({ t, src: 'Précaution' })),
    ...split(p.labTests).filter((t) => !/démonstration/i.test(t)).map((t) => ({ t, src: 'Tests en laboratoire' })),
    ...split(p.storage).map((t) => ({ t, src: 'Rangement' })),
    ...(extra.secondLife?.actions || []).map((a) => ({ t: `${a.title} : ${a.text}`, src: null })),
    ...(extra.accessories || []).map((a) => ({ t: `${clean(a.name)} : ${a.why}`, src: 'Accessoire conseillé' })),
    ...(extra.reviews || []).map((r) => ({ t: `« ${r.text} »`, src: `Un client (${r.rating}/5)` })),
    ...Object.entries(extra.situations || {}).map(([s, t]) => ({ t, src: `En ${s}` })),
  ].map((x) => ({ ...x, toks: [...new Set(tokens(x.t))] }))
  const df = {}
  list.forEach((x) => x.toks.forEach((t) => (df[t] = (df[t] || 0) + 1)))
  const out = { list, df, n: list.length }
  cache.set(p, out)
  return out
}

// Quelques synonymes pour retrouver la bonne phrase dans la fiche
const SYN = {
  transpir: ['transpiration', 'sueur', 'chaleur', 'respirant'],
  sueur: ['transpiration', 'chaleur', 'respirant'],
  chaud: ['chaleur', 'chaude'],
  froid: ['hiver', 'isolation', 'chaleur'],
  glisse: ['glisser', 'adherence', 'accroche'],
  confort: ['confortable', 'amorti'],
  solide: ['resistance', 'resistant', 'durabilite'],
  bruit: ['bruyant', 'silencieux'],
  batter: ['autonomie', 'recharge', 'usb'],
  lumier: ['eclairage', 'lumens'],
  vitesse: ['vitesses', 'transmission'],
}
export function searchProduct(p, extra, question, limit = 2) {
  const { list, df, n } = passagesOf(p, extra)
  const base = tokens(question)
  const syn = base.flatMap((t) => Object.entries(SYN).find(([k]) => t.startsWith(k))?.[1] || [])
  const qt = [...new Set([...base, ...syn])].filter((t) => t.length >= 3 && !/^\d+$/.test(t))
  if (!qt.length) return []
  const scored = list
    .map((x) => {
      let s = 0
      let hits = 0
      for (const t of qt) {
        const m = x.toks.find((w) => near(w, t) || near(t, w))
        if (m) {
          s += Math.log(1 + n / (df[m] || 1))
          hits++
        }
      }
      return { ...x, s: s / Math.sqrt(Math.max(4, x.toks.length) / 4), hits }
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.s - a.s)
  if (!scored.length) return []
  // Seuil : au moins deux mots importants retrouvés, ou un mot rare bien ciblé
  const top = scored[0]
  if (top.hits < Math.min(2, base.filter((t) => t.length >= 3).length) && top.s < 2.2) return []
  return scored.filter((x) => x.s >= top.s * 0.6).slice(0, limit)
}

// Passages de la fiche qui contiennent un indice précis (pluie, compétition…)
function evidence(p, extra, re, limit = 2) {
  return passagesOf(p, extra)
    .list.filter((x) => x.src !== 'Entretien' && re.test(norm(x.t)))
    .slice(0, limit)
}
const short = (t, max = 220) => {
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' : '), cut.lastIndexOf(', '))
  return (end > 80 ? cut.slice(0, end) : cut.slice(0, cut.lastIndexOf(' '))) + '…'
}
const cite = (x) => short(x.src ? `${x.src} : ${lower1(x.t)}` : x.t).replace(/([^.!?»…])$/, '$1.')

export const SUGGESTIONS = ['Quelle taille pour moi ?', 'Est-ce adapté au débutant ?', 'Comment l’entretenir ?', 'Quelle garantie ?', 'Quels accessoires ?']

const LEVEL_NAME = { debutant: 'débutant', intermediaire: 'pratiquant régulier', expert: 'expert' }

// Le visiteur donne-t-il une mesure dans sa question ?
function measureIn(q) {
  const metres = q.match(/\b(\d)\s?(?:m|metre|metres|,|\.)\s?(\d{2})\b/) // « 1 m 82 », « 1,82 »
  if (metres) return String(+metres[1] * 100 + +metres[2])
  const m = q.match(/(\d{1,3}(?:[.,]\d)?)/)
  return m ? m[1].replace(',', '.') : null
}

const priceOf = (x) => (x.models[0].skus.find((s) => s.available) || x.models[0].skus[0]).price
const levelsOf = (x) => (x.structuration['niveau de pratique'] || []).join(', ')
const kgOf = (x) => {
  const w = x.weight || x.structuration['poids (en kg)']?.[0] || ''
  const m = String(w).replace(',', '.').match(/[\d.]+/)
  return m ? +m[0] : null
}
// « le tennis », « la natation », « l’escalade »
const FEM = /^(boxe|natation|randonnee|musculation|course|plongee|glisse|escalade|mobilite)/
const art = (s) => (/^[aeiouyh]/i.test(norm(s)) ? `l’${s}` : FEM.test(norm(s)) || /(tion|nee|ade|ique|ture)$/.test(norm(s)) ? `la ${s}` : `le ${s}`)
const sportsOf = (x) => [...x.sports, x.designedFor || '', x.name].map(norm).join(' | ')

/**
 * Répond à une question. ctx = { p, extra, level, catalog }
 * Retourne { text, actions: [{ label, type, ... }] }
 */
export function answer(question, ctx) {
  const { p, extra = {}, level, catalog = [] } = ctx
  const { intent, toks, qn } = detectIntent(question.trim())
  const q = qn
  const deb = level === 'debutant'
  const exp = level === 'expert'
  const skus = p.models[0].skus
  const sizes = [...new Set(p.models.flatMap((m) => m.skus.map((s) => s.size)))]
  const others = catalog.map((e) => e.p || e).filter((x) => x.id !== p.id)
  const actions = []
  const say = (text, acts = actions) => ({ text, actions: acts })

  switch (intent) {
    case 'salut':
      return say(`Bonjour ! Je connais tout de « ${p.name} ». Demandez-moi la taille, le prix, l’entretien, la garantie, l’usage… à l’écrit ou à voix haute.`)

    case 'merci':
      return say('Avec plaisir ! Autre chose sur ce produit ?')

    case 'niveau-switch': {
      const target = /expert|pro\b|confirme/.test(q) ? 'expert' : /pratique|intermediaire|regulier/.test(q) ? 'intermediaire' : 'debutant'
      return say(`C’est fait : la fiche est maintenant présentée pour un profil ${LEVEL_NAME[target]}.`, [{ type: 'level', value: target, auto: true }])
    }

    case 'niveau-how':
      return say(
        'En haut à droite, le bouton avec le bonhomme permet de choisir « Je débute », « Je pratique » ou « Je suis expert ». Toute la fiche se réécrit selon votre choix. Vous pouvez aussi me dire « passe en mode expert ».',
        Object.keys(LEVEL_NAME)
          .filter((l) => l !== level)
          .map((l) => ({ type: 'level', value: l, label: `Passer en ${LEVEL_NAME[l]}` })),
      )

    case 'niveau-diff':
      return say(
        `En mode débutant, la fiche fait des phrases courtes, explique les mots techniques et traduit les chiffres en bénéfices concrets. En mode expert, elle montre les chiffres bruts du constructeur et les détails techniques. Vous êtes actuellement en mode ${LEVEL_NAME[level]}.`,
        [{ type: 'level', value: exp ? 'debutant' : 'expert', label: exp ? 'Voir la version débutant' : 'Voir la version expert' }],
      )

    case 'panier-how':
      return say('Votre panier est derrière l’icône du sac, en haut à droite. Il s’ouvre sur le côté : vous pouvez y changer les quantités, puis cliquer sur « Commander ».', [{ type: 'drawer', label: 'Ouvrir le panier' }])

    case 'definition': {
      const terms = explainTerms(question)
      if (terms.length) return say(terms.map((t) => `${upper1(t.term)} : ${t.def}.`).join(' '))
      const found = searchProduct(p, extra, question, 1)
      if (found.length) return say(`Je n’ai pas de définition pour ce mot, mais voici ce qu’en dit la fiche. ${cite(found[0])}`)
      return say('Je ne connais pas encore ce mot. Essayez avec un terme de la fiche, par exemple ceux de la liste « Mots techniques expliqués ».')
    }

    case 'meteo': {
      const txt = weatherAnswer(p, catalog, question)
      if (txt) return say(txt, document.querySelector('.weather') ? [{ type: 'scroll', target: '.weather', label: 'Voir les conseils météo' }] : actions)
      return say(
        'Je n’ai pas encore la météo. Dans le bandeau météo de la fiche, touchez « Utiliser ma position » ou tapez votre ville, puis reposez-moi la question.',
        document.querySelector('.weather') ? [{ type: 'scroll', target: '.weather', label: 'Activer la météo' }] : actions,
      )
    }

    case 'comparaison': {
      // 1. Un autre produit est-il nommé ? (« compare avec le vélo de route »)
      const mine = new Set(tokens(p.name))
      const ask = toks.filter((t) => !mine.has(t) && !/^(compare|comparer|comparaison|versus|vs|difference|entre|autre|meilleur|leger|cher|simple|facile|solide|chose|similaire|equivalent|alternative|abordable|budget)/.test(t))
      let named = null
      let bestHits = 0
      for (const o of others) {
        const on = tokens(o.name)
        const hits = ask.filter((t) => on.some((w) => (t.length < 4 ? w === t : near(w, t)))).length
        if (hits > bestHits) {
          named = o
          bestHits = hits
        }
      }
      // 2. Sinon : moins cher, plus léger, plus simple… dans la même famille
      const kind = (x) => norm(x.nature).split(' ')[0]
      const family = others.filter((o) => kind(o) === kind(p))
      const sameU = family.filter((o) => o.univers === p.univers)
      const kids = (o) => /enfant|junior/.test(norm(o.name)) && !/enfant|junior/.test(norm(p.name))
      const pool = (sameU.length ? sameU : family.length ? family : others.filter((o) => o.univers === p.univers && o.parentNature === p.parentNature)).filter((o) => !kids(o) || /enfant|fils|fille|junior/.test(q))
      let pick = named
      if (!pick && /moins cher|budget|abordable/.test(q)) pick = pool.filter((o) => priceOf(o) < priceOf(p)).sort((a, b) => priceOf(b) - priceOf(a))[0]
      if (!pick && /plus leger/.test(q)) pick = pool.filter((o) => kgOf(o) && kgOf(p) && kgOf(o) < kgOf(p)).sort((a, b) => kgOf(b) - kgOf(a))[0]
      if (!pick && /plus simple|plus facile|debutant/.test(q)) pick = pool.find((o) => /debutant|tous niveaux/.test(norm(levelsOf(o))))
      if (!pick && /moins cher|plus leger|plus simple|plus facile/.test(q) && pool.length)
        return say(`Non : dans notre catalogue, c’est déjà le ${/moins cher/.test(q) ? 'moins cher' : /plus leger/.test(q) ? 'plus léger' : 'plus simple'} de sa famille.`)
      if (!pick) {
        if (!pool.length) return say(`C’est le seul article de ce type (${p.nature}) dans notre catalogue : je n’ai rien de comparable à vous proposer.`)
        const two = pool.slice(0, 2)
        return say(
          `${pool.every((o) => o.univers === p.univers) ? 'Dans la même famille' : 'Articles proches dans d’autres univers'}, je vous propose : ${two.map((o) => `${o.name} (${euros(priceOf(o))}, ${dec(o.rating)}/5)`).join(' ; ')}. Dites-moi « compare avec » suivi du nom pour un comparatif détaillé.`,
          two.map((o) => ({ type: 'open', slug: o.slug, label: `Voir ${o.name}` })),
        )
      }
      const line = (x) => `${x.name} : ${euros(priceOf(x))}, ${dec(x.rating)}/5${kgOf(x) ? `, ${dec(kgOf(x))} kg` : ''}${levelsOf(x) ? `, niveau ${levelsOf(x)}` : ''}.`
      const diff = priceOf(pick) - priceOf(p)
      return say(
        `${line(p)} ${line(pick)} ${Math.abs(diff) < 1 ? 'Ils ont quasiment le même prix.' : `Le second est ${euros(Math.abs(diff))} ${diff < 0 ? 'moins cher' : 'plus cher'}.`}${pick.univers !== p.univers ? ' Attention : ce ne sont pas des produits du même univers.' : ''}`,
        [{ type: 'open', slug: pick.slug, label: `Voir ${pick.name}` }],
      )
    }

    case 'taille': {
      if (sizes.length === 1) return say(`Ce produit existe en une seule taille (${sizes[0]}) : pas de question à se poser.`)
      const val = measureIn(q)
      // Vélo : grille taille du cycliste
      if (p.geometry?.rider) {
        const rider = p.geometry.rider
        const cm = val && +val >= 100 ? +val : null
        if (!cm) return say('Dites-moi votre taille en centimètres, par exemple « je mesure 178 cm », et je vous donne la taille de cadre.', [{ type: 'scroll', target: '.buybox', label: 'Voir le guide des tailles' }])
        const size = Object.entries(rider).find(([, [a, b]]) => cm >= a && cm < b)?.[0]
        if (!size) return say(`${cm} cm sort de la grille de ce vélo. Le mieux est un essai en magasin.`)
        const [a, b] = rider[size]
        const edge = cm - a <= 1 || b - cm <= 1
        return say(
          `Pour ${cm} cm, prenez la taille ${size} (${a} à ${b} cm).${edge ? ' Vous êtes entre deux tailles : la plus petite sera plus maniable.' : ''}${exp && p.geometry.stem?.[size] ? ` Potence ${p.geometry.stem[size]} mm, cintre ${p.geometry.handlebar?.[size]} mm.` : ''}`,
          [{ type: 'height', value: cm, label: `Régler la fiche sur ${cm} cm` }],
        )
      }
      // Guides par mesure : pointure, âge, poignet, main
      const guide = extra.sizeGuide?.type && GUIDES[extra.sizeGuide.type] ? extra.sizeGuide : skus.some((s) => s.size.includes('/')) ? { type: 'shoe' } : null
      if (guide) {
        const g = GUIDES[guide.type]
        const size = val ? sizeFromMeasure(guide.type, val, skus, guide.rules) : null
        if (size) return say(`Avec ${val}${g.unit ? ` ${g.unit}` : ''}, prenez la taille ${size}.`, [{ type: 'scroll', target: '.buybox', label: 'Voir les tailles' }])
        return say(
          val
            ? `${val}${g.unit ? ` ${g.unit}` : ''} sort de la grille de ce produit : demandez conseil en magasin.`
            : `Donnez-moi ${lower1(g.label.split('(')[0].trim())}${g.unit ? ` en ${g.unit}` : ''} (${g.placeholder}) et je choisis la taille pour vous.`,
          [{ type: 'scroll', target: '.buybox', label: 'Voir le guide des tailles' }],
        )
      }
      return say(`Tailles proposées : ${sizes.join(', ')}. Je n’ai pas de grille de correspondance pour cet article : en cas de doute, prenez votre taille habituelle.`, [
        { type: 'scroll', target: '.buybox', label: 'Voir les tailles' },
      ])
    }

    case 'couleur': {
      const colors = [...new Set(p.models.map((m) => m.color).filter((c) => c && c !== 'coloris principal'))]
      if (!colors.length) return say('Cet article existe en un seul coloris, celui de la photo.')
      const asked = toks.find((t) => /^(noir|blanc|rouge|bleu|vert|gris|rose|jaune|beige|orange|violet|kaki|marine)/.test(t))
      if (asked) {
        const ok = colors.filter((c) => norm(c).includes(asked.replace(/s$/, '')))
        return say(ok.length ? `Oui, il existe en ${ok.join(' et ')}.` : `Non, pas en ${asked}. Coloris disponibles : ${colors.join(', ')}.`)
      }
      return say(colors.length === 1 ? `Il existe en un seul coloris : ${colors[0]}.` : `${colors.length} coloris au choix : ${colors.join(', ')}.`)
    }

    case 'dimensions': {
      const keys = Object.entries(p.structuration).filter(([k]) => /dimension|longueur|largeur|hauteur|volume|capacit|contenance|roue|epaisseur|épaisseur|diam|taille d|surface|litre/i.test(k) || (/place/.test(q) && /place/.test(k)))
      if (keys.length) return say(keys.map(([k, v]) => `${upper1(k)} : ${v.join(', ')}.`).join(' '))
      const found = searchProduct(p, extra, question, 2)
      if (found.length) return say(found.map(cite).join(' '))
      return say(`La fiche ne donne pas les dimensions de cet article, je préfère ne pas les inventer.${sizes.length > 1 ? ` Tailles proposées : ${sizes.join(', ')}.` : ''}`)
    }

    case 'poids': {
      const w = p.weight || p.structuration['poids (en kg)']?.[0]
      return say(w ? `Il pèse ${dec(w)}.${deb && kgOf(p) > 8 ? ' C’est un poids normal pour ce type de produit.' : ''}` : 'La fiche n’indique pas le poids de cet article.')
    }

    case 'matiere': {
      const m = p.structuration['matière principale'] || p.structuration['matière'] || p.structuration['matériau'] || p.structuration['matière du cadre de vélo']
      const comp = p.models[0]?.composition
      const fromBenefits = p.benefits.find((b) => /alumin|carbone|coton|polyest|polyamide|mérinos|néoprène|fonte|bois/i.test(b.value))
      if (!m && !comp && !fromBenefits) return say('La fiche ne précise pas la matière de cet article.')
      let text = m ? `Matière principale : ${m.join(', ')}.` : `${fromBenefits?.value || comp}.`
      if (comp && !deb) text += ` Composition exacte : ${lower1(comp.replace(/^[^:]+:\s*/, '').replace(/(\d+)\.0%/g, '$1 %'))}.`
      const terms = deb ? explainTerms(text).slice(0, 2) : []
      return say(text + terms.map((t) => ` (${t.term} : ${t.def})`).join(''))
    }

    case 'promo': {
      const s = skus.find((x) => x.previousPrice)
      if (s) return say(`Oui ! -${s.discountRate} % : ${euros(s.price)} au lieu de ${euros(s.previousPrice)}.`, [{ type: 'cart', label: 'Profiter de la promo' }])
      const deals = others.filter((o) => o.univers === p.univers && o.models[0].skus.some((k) => k.previousPrice)).slice(0, 1)
      return say(
        `Pas de promotion en ce moment sur cet article : il est à ${euros(priceOf(p))}.${deals.length ? ` En revanche, ${deals[0].name} est en promo dans le même univers.` : ''}`,
        deals.map((o) => ({ type: 'open', slug: o.slug, label: `Voir ${o.name}` })),
      )
    }

    case 'paiement': {
      const price = priceOf(p)
      return say(
        `${price >= 200 ? `Paiement en 4 fois sans frais possible : 4 × ${euros(price / 4)}. ` : `Le paiement en plusieurs fois est proposé à partir de 200 € d’achat ; cet article est à ${euros(price)}. `}Le paiement se fait à la fin, après « Commander » dans le panier. Ici c’est une boutique de démonstration : aucun paiement réel n’est demandé.`,
      )
    }

    case 'prix': {
      const s = skus.find((x) => x.available) || skus[0]
      let text = `${euros(s.price)}${s.packOf > 1 ? ` le lot de ${s.packOf}, soit ${euros(s.price / s.packOf)} l’unité` : ''}.`
      if (s.previousPrice) text += ` C’est en promotion : -${s.discountRate} % (au lieu de ${euros(s.previousPrice)}).`
      if (s.price >= 200) text += ` Paiement possible en 4 fois sans frais : 4 × ${euros(s.price / 4)}.`
      return say(text, [{ type: 'cart', label: 'Ajouter au panier' }])
    }

    case 'livraison': {
      const stores = Math.max(...skus.map((s) => s.stores || 0))
      return say(
        `${p.deliveryHours ? `Livraison à domicile sous ${p.deliveryHours[1]} h` : 'Livraison en 3 à 5 jours'}, offerte dès 50 € d’achat.${stores ? ` Vous pouvez aussi le retirer dans l’un des ${stores} magasins qui l’ont en stock.` : ''}`,
      )
    }

    case 'stock': {
      const ok = skus.filter((s) => s.available)
      if (!ok.length) return say('Cet article est actuellement indisponible dans toutes les tailles.', others.filter((o) => o.univers === p.univers).slice(0, 1).map((o) => ({ type: 'open', slug: o.slug, label: `Voir ${o.name}` })))
      const stores = Math.max(...skus.map((s) => s.stores || 0))
      return say(`${sizes.length > 1 ? `Disponible en ${ok.map((s) => s.size).join(', ')}.` : 'Disponible en ligne.'}${stores ? ` En stock dans ${stores} magasin${stores > 1 ? 's' : ''} près de chez vous.` : ''}`)
    }

    case 'retour':
      return say(`Vous avez 365 jours pour changer d’avis, et le retour est gratuit en magasin.${sizes.length > 1 ? ' Si la taille ne va pas, l’échange se fait aussi en magasin.' : ''}`)

    case 'garantie': {
      const g = p.guarantee || {}
      const text = g.text || `Garantie ${g.years || 2} an${(g.years || 2) > 1 ? 's' : ''}.`
      return say(`${text}${deb ? ' En cas de problème, rapportez-le en magasin avec votre preuve d’achat.' : ''}`)
    }

    case 'reparation': {
      const sl = (extra.secondLife?.actions || []).filter((a) => /répar|pièce|garantie|faire durer/i.test(a.title + a.text))
      const parts = p.models.some((m) => m.sparePartsUrl)
      const ws = extra.workshop || []
      const bits = [
        ...sl.slice(0, 2).map((a) => `${a.title} : ${lower1(a.text)}`),
        parts && !sl.some((a) => /pièce/i.test(a.title)) ? 'Des pièces détachées existent pour ce modèle.' : '',
        ws.length ? `L’atelier peut s’en occuper : ${lower1(ws[0].title)} (${ws[0].price ? euros(ws[0].price) : 'offert'}).` : '',
        extra.secondLife?.score ? `Indice de réparabilité : ${extra.secondLife.score}/10.` : '',
      ].filter(Boolean)
      if (!bits.length) return say(`La fiche ne parle pas de réparation pour cet article. Il reste couvert par la garantie de ${p.guarantee?.years || 2} an${(p.guarantee?.years || 2) > 1 ? 's' : ''}.`)
      return say(bits.join(' '), ws.length ? [{ type: 'scroll', target: '#atelier', label: 'Voir l’atelier' }] : document.getElementById('durabilite') ? [{ type: 'scroll', target: '#durabilite', label: 'Voir la seconde vie' }] : actions)
    }

    case 'entretien': {
      const tips = [p.maintenance, ...(p.care || [])].filter(Boolean)
      if (!tips.length) return say('La fiche ne donne pas de consigne d’entretien particulière pour cet article.')
      const main = p.maintenance ? p.maintenance.split(/(?<=\.)\s+/).slice(0, deb ? 1 : 3).join(' ') : ''
      const labels = p.parentNature === 'MATERIEL' && p.maintenance ? [] : (p.care || []).slice(0, deb ? 2 : 4)
      return say(
        [main, labels.length ? `${deb ? 'Sur l’étiquette' : 'Consignes'} : ${labels.map((c) => lower1(c.replace(/\.$/, ''))).join(', ')}.` : ''].filter(Boolean).join(' '),
        [{ type: 'scroll', target: '#entretien', label: 'Voir l’entretien complet' }],
      )
    }

    case 'co2': {
      const c = p.co2
      const sl = extra.secondLife
      const co2 = c?.total
        ? `Empreinte estimée : ${dec(c.total)} kg de CO₂ sur toute sa vie${!deb && c.use ? ` (dont ${dec(c.use)} kg à l’usage et ${dec(c.transport)} kg de transport)` : ''}.`
        : 'La fiche ne donne pas l’empreinte carbone de cet article.'
      const life = sl ? ` ${sl.actions.slice(0, deb ? 1 : 2).map((a) => `${a.title} : ${lower1(a.text)}`).join(' ')} Indice de réparabilité : ${sl.score}/10.` : ''
      return say(co2 + life, sl ? [{ type: 'scroll', target: '#durabilite', label: 'Voir la seconde vie' }] : actions)
    }

    case 'accessoires': {
      const acc = extra.accessories || []
      if (!acc.length) return say('Je n’ai pas d’accessoire à recommander pour cet article.')
      const n = deb ? 2 : 3
      return say(
        `Ce qui va bien avec : ${acc
          .slice(0, n)
          .map((a) => `${clean(a.name)} (${euros(a.price)}${deb ? '' : `, ${lower1(a.why.replace(/\.$/, ''))}`})`)
          .join(' ; ')}.${acc.length > n ? ` Et ${acc.length - n} autres idées dans la section Accessoires.` : ''}`,
        acc.slice(0, n).map((a) => ({ type: 'accessory', item: a, label: `Ajouter ${clean(a.name)}` })),
      )
    }

    case 'avis': {
      const sum = summarizeReviews(extra.reviews, level)
      if (!sum) return say(`Note moyenne ${dec(p.rating)}/5 sur ${p.reviewsCount} avis.`)
      const pros = sum.pros.map(([k]) => lower1(k)).join(', ')
      const cons = sum.objections.length ? ` Point de vigilance : ${lower1(sum.objections[0])}` : ''
      const negative = /defaut|probleme|inconvenient|faible|negatif/.test(q)
      return say(
        negative
          ? `${sum.objections.length ? `Le principal reproche des clients : ${lower1(sum.objections[0])}` : 'Les clients ne signalent pas de défaut récurrent.'} Note moyenne : ${dec(p.rating)}/5.`
          : `${dec(p.rating)}/5 sur ${p.reviewsCount.toLocaleString('fr-FR')} avis. ${sum.recommend} % des sportifs de votre niveau le recommandent. Points forts : ${pros}.${cons}`,
        [{ type: 'scroll', target: '#avis', label: 'Lire les avis' }],
      )
    }

    case 'niveau': {
      const adv = levelAdvice(p, level, catalog)
      if (adv.alt) actions.push({ type: 'open', slug: adv.alt.slug, label: `Voir ${adv.alt.name}` })
      if (!deb && has(q, 'debutant', 'debuter', 'commencer', 'jamais')) actions.push({ type: 'level', value: 'debutant', label: 'Afficher la fiche en mode débutant' })
      return say(adv.text)
    }

    case 'usage-pluie': {
      const ev = evidence(p, extra, /impermeab|etanch|ipx|pluie|deperlant|\batm\b/)
      if (ev.length) return say(`Voici ce que dit la fiche. ${ev.map(cite).join(' ')}`)
      return say('La fiche ne parle pas d’étanchéité ni de pluie : je ne peux pas vous garantir qu’il résiste à l’eau. Un vendeur en magasin pourra vous confirmer.')
    }

    case 'usage-competition': {
      const lv = norm(levelsOf(p))
      const ev = evidence(p, extra, /compet|match|tournoi|performance|chrono|intensi/, 1)
      const verdict = /expert|confirme/.test(lv)
        ? `Oui, ce modèle vise un niveau ${levelsOf(p)} : il est fait pour performer.`
        : lv
          ? `Ce modèle est pensé pour un niveau ${levelsOf(p)} : il convient à l’entraînement, moins à la compétition.`
          : 'La fiche ne dit pas s’il est conçu pour la compétition.'
      return say(`${verdict}${ev.length ? ` ${cite(ev[0])}` : ''}`)
    }

    case 'usage-enfant': {
      const kid = sizes.filter((s) => /ans|enfant|junior|jr\b/i.test(s))
      if (kid.length || extra.sizeGuide?.type === 'age') return say(`Oui, il existe en tailles enfant : ${(kid.length ? kid : sizes).join(', ')}.`, [{ type: 'scroll', target: '.buybox', label: 'Choisir la taille' }])
      const ev = evidence(p, extra, /enfant|junior|\bado\b/, 1)
      if (ev.length) return say(`Voici ce que dit la fiche. ${cite(ev[0])}`)
      return say(`La fiche ne prévoit pas de version enfant${sizes.length > 1 ? ` : les tailles vont de ${sizes[0]} à ${sizes[sizes.length - 1]}` : ''}. Pour un enfant, demandez conseil en magasin.`)
    }

    case 'usage-genre': {
      const txt = norm([p.name, p.designedFor, JSON.stringify(p.structuration)].join(' '))
      const g = /\bfemme/.test(txt) ? 'femme' : /\bhomme/.test(txt) ? 'homme' : /mixte|unisexe/.test(txt) ? 'mixte' : null
      if (g === 'mixte') return say('C’est un modèle mixte : il convient aux femmes comme aux hommes.')
      if (g) return say(`La fiche le présente comme un modèle ${g}.`)
      return say(
        p.parentNature === 'HABILLEMENT'
          ? `La fiche n’indique pas de coupe spécifique : il se porte par tout le monde.${sizes.length > 1 ? ` Tailles : ${sizes.join(', ')}.` : ''}`
          : 'C’est un équipement sans coupe homme ou femme : il convient à tout le monde, il suffit de choisir la bonne taille.',
      )
    }

    case 'sport':
    case 'terrain': {
      const target = sportIn(q, toks)
      if (target) {
        const ok = sportsOf(p).includes(norm(target))
        if (ok) {
          const sit = extra.situations && Object.entries(extra.situations).find(([s]) => norm(s) === norm(target))
          return say(`Oui, il est prévu pour ${art(target)}.${sit ? ` ${sit[1]}` : ''}`)
        }
        const alt = others.find((o) => o.parentNature === p.parentNature && sportsOf(o).includes(norm(target)))
        return say(
          `La fiche ne le prévoit pas pour ${art(target)} : il est pensé pour ${p.sports.length > 4 ? `${p.sports.slice(0, 4).join(', ')}…` : `${p.sports.join(', ')}.`}${alt ? ` Pour ${art(target)}, regardez plutôt ${alt.name}.` : ''}`,
          alt ? [{ type: 'open', slug: alt.slug, label: `Voir ${alt.name}` }] : actions,
        )
      }
      if (intent === 'terrain') {
        const found = searchProduct(p, extra, question, 2)
        if (found.length) return say(found.map(cite).join(' '))
      }
      return say(
        `Conçu pour : ${lower1((p.designedFor || '').replace(/\.$/, '')) || 'un usage sportif polyvalent'}.${p.sports.length ? ` Sports : ${p.sports.slice(0, deb ? 4 : 8).join(', ')}${p.sports.length > (deb ? 4 : 8) ? '…' : ''}.` : ''}`,
        p.sports.length && document.getElementById('situation') ? [{ type: 'scroll', target: '#situation', label: 'Voir la mise en situation' }] : actions,
      )
    }

    case 'atelier': {
      const ws = extra.workshop || []
      if (!ws.length) {
        const found = searchProduct(p, extra, question, 1)
        return say(found.length ? cite(found[0]) : 'Pas de prestation d’atelier pour cet article : il s’utilise tel quel.')
      }
      return say(`En atelier : ${ws.map((w) => `${lower1(w.title)} (${w.duration}, ${w.price ? euros(w.price) : 'offert'})`).join(' ; ')}.`, [{ type: 'scroll', target: '#atelier', label: 'Réserver en atelier' }])
    }

    case 'acheter':
      return say('Je l’ajoute au panier dans la taille sélectionnée sur la fiche.', [{ type: 'cart', label: 'Ajouter au panier', auto: true }])

    case 'site':
      return say(
        'Smart Experience est une boutique de démonstration : il n’y a pas de compte client ni de service à appeler. Pour un conseil humain, un vendeur en magasin pourra vous aider. Moi, je reste là pour toutes vos questions sur le produit.',
      )

    case 'resume': {
      const r = rewriteForLevel(p, level, extra)
      return say([r.intro, ...r.points.slice(0, deb ? 2 : 3).map((x) => `${x.title} : ${lower1(x.text)}`)].join(' '))
    }

    default: {
      // Aucune intention : on cherche les mots de la question dans toute la fiche
      const found = searchProduct(p, extra, question, 2)
      if (found.length) return say(found.map(cite).join(' '))
      const terms = explainTerms(question)
      if (terms.length) return say(terms.map((t) => `${upper1(t.term)} : ${t.def}.`).join(' '))
      return {
        text: 'Je ne trouve rien sur ce point dans la fiche, et je préfère ne pas inventer. Je peux vous répondre sur la taille, le prix, la couleur, le poids, la matière, l’entretien, la garantie, la livraison, les avis, l’usage ou les accessoires.',
        actions,
        unknown: true,
      }
    }
  }
}
