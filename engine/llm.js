// IA générative optionnelle : la page appelle le petit serveur de Vite (/api/ai),
// qui détient la clé dans le fichier .env. Aucune clé n'est jamais dans le navigateur.
// Sans clé (ou hors ligne), tout repasse automatiquement sur le moteur local (smart.js).

let status = null

export async function aiAvailable() {
  if (status !== null) return status
  try {
    const res = await fetch('/api/ai', { method: 'GET' })
    status = res.ok && (await res.json()).enabled === true
  } catch {
    status = false
  }
  return status
}

export async function rewriteWithAI(product, level, signal) {
  const facts = {
    nom: product.name,
    nature: product.nature,
    accroche: product.catchline,
    pour: product.designedFor,
    niveaux: product.structuration['niveau de pratique'],
    benefices: product.benefits,
    fonctionnalites: product.functionalities.slice(0, 8).map((f) => `${f.title}: ${f.text.slice(0, 300)}`),
  }
  const res = await fetch('/api/ai', {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ level, facts }),
  })
  if (!res.ok) throw new Error(`serveur ${res.status}`)
  const data = await res.json()
  if (!data.text) throw new Error('réponse vide')
  // Une puce par ligne commençant par « - »
  return data.text
    .split('\n')
    .map((l) => l.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean)
}

// Conversation : Claude répond avec les données du produit en contexte
export async function chatWithAI(product, extra, level, history, question, signal) {
  const facts = {
    nom: product.name,
    marque: product.brand,
    nature: product.nature,
    accroche: product.catchline,
    pour: product.designedFor,
    niveaux: product.structuration['niveau de pratique'],
    sports: product.sports,
    caracteristiques: product.structuration,
    benefices: product.benefits,
    fonctionnalites: product.functionalities.slice(0, 10).map((f) => `${f.title}: ${f.text.slice(0, 400)}`),
    tailles: product.models[0].skus.map((s) => ({ taille: s.size, prix: s.price, ancienPrix: s.previousPrice, dispo: s.available, magasins: s.stores, lot: s.packOf })),
    geometrie: product.geometry?.rider,
    guideTailles: extra.sizeGuide,
    poids: product.weight,
    garantie: product.guarantee,
    entretien: [product.maintenance, ...(product.care || [])].filter(Boolean),
    limites: product.usageRestriction,
    accessoires: extra.accessories,
    secondeVie: extra.secondLife?.actions,
    atelier: extra.workshop,
    avis: extra.reviews,
    note: product.rating,
    nombreAvis: product.reviewsCount,
    meteo: extra.meteo || 'non renseignée par le client',
    services: 'Livraison offerte dès 50 €, retours gratuits sous 365 jours, paiement en 4 fois dès 200 €',
  }
  const res = await fetch('/api/chat', {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      level,
      facts,
      history: history.map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text })),
      question,
    }),
  })
  if (!res.ok) throw new Error(`serveur ${res.status}`)
  const data = await res.json()
  if (!data.text) throw new Error('réponse vide')
  return data.text.trim()
}
