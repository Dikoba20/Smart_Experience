// Petit serveur IA branché sur Vite (npm run dev / npm run preview).
// Si ANTHROPIC_API_KEY est présent dans le fichier .env et que le paquet
// @anthropic-ai/sdk est installé, /api/ai réécrit la fiche avec Claude.
// Sinon, /api/ai répond { enabled: false } et la page garde son moteur local.
import { loadEnv } from 'vite'

const LEVEL_PROMPT = {
  debutant: 'un débutant complet : phrases courtes, zéro jargon, bénéfices concrets au quotidien, chaque terme technique expliqué entre parenthèses',
  intermediaire: 'un pratiquant régulier : équilibre entre bénéfices et caractéristiques clés',
  expert: 'un expert : fiche technique dense, chiffres précis, points forts et limites',
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (c) => {
      data += c
      if (data.length > 50_000) reject(new Error('trop gros'))
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

export function aiServer() {
  let apiKey = ''
  let client = null

  async function getClient() {
    if (!apiKey) return null
    if (client) return client
    try {
      const { default: Anthropic } = await import('@anthropic-ai/sdk')
      client = new Anthropic({ apiKey })
    } catch {
      console.warn('[ia] paquet @anthropic-ai/sdk absent : lancez « npm install @anthropic-ai/sdk ». Moteur local utilisé.')
    }
    return client
  }

  const handler = async (req, res, next) => {
    if (req.url?.startsWith('/api/chat')) return chatHandler(req, res)
    if (!req.url?.startsWith('/api/ai')) return next()
    res.setHeader('content-type', 'application/json')
    const c = await getClient()
    if (req.method === 'GET') return res.end(JSON.stringify({ enabled: !!c }))
    if (!c) {
      res.statusCode = 503
      return res.end(JSON.stringify({ error: 'IA non configurée' }))
    }
    try {
      const { level, facts } = JSON.parse(await readBody(req))
      const response = await c.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 1500,
        output_config: { effort: 'low' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        messages: [
          {
            role: 'user',
            content: `Tu es vendeur passionné dans un magasin de sport. Réécris la description de ce produit pour ${LEVEL_PROMPT[level] || LEVEL_PROMPT.intermediaire}.
Réponds en français, en 3 à 5 lignes commençant chacune par « - », sans titre ni introduction, sans inventer de caractéristique absente des données.
Données : ${JSON.stringify(facts)}`,
          },
        ],
      })
      if (response.stop_reason === 'refusal') throw new Error('refus')
      const text = response.content
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('\n')
      res.end(JSON.stringify({ text }))
    } catch (e) {
      res.statusCode = 502
      res.end(JSON.stringify({ error: String(e.message || e) }))
    }
  }

  // Conversation : Claude répond à partir des données du produit uniquement
  const chatHandler = async (req, res) => {
    res.setHeader('content-type', 'application/json')
    const c = await getClient()
    if (!c || req.method !== 'POST') {
      res.statusCode = 503
      return res.end(JSON.stringify({ error: 'IA non configurée' }))
    }
    try {
      const { level, facts, history = [], question } = JSON.parse(await readBody(req))
      // L'historique doit alterner utilisateur / assistant et commencer par l'utilisateur
      const turns = []
      for (const m of history) {
        if (!m?.content || (m.role !== 'user' && m.role !== 'assistant')) continue
        if (!turns.length && m.role !== 'user') continue
        if (turns.length && turns.at(-1).role === m.role) turns.at(-1).content += `\n${m.content}`
        else turns.push({ role: m.role, content: String(m.content).slice(0, 2000) })
      }
      if (turns.length && turns.at(-1).role === 'user') turns.pop()
      turns.push({ role: 'user', content: String(question).slice(0, 1000) })
      const response = await c.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 1200,
        output_config: { effort: 'low' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: `Tu es l'Assistant Smart d'une boutique de sport. Tu discutes avec un client sur la fiche d'un produit.
Le client se décrit comme : ${LEVEL_PROMPT[level] || LEVEL_PROMPT.intermediaire}.
Règles :
- Réponds en français, comme à l'oral : 1 à 4 phrases courtes, sans liste, sans markdown, sans emoji (ta réponse peut être lue à voix haute).
- Appuie-toi uniquement sur les données du produit ci-dessous et sur les services de la boutique. Si l'information n'y est pas, dis-le simplement et propose de demander conseil en magasin. N'invente jamais de chiffre.
- Si la question n'a rien à voir avec le produit ou le sport, réponds poliment en une phrase et ramène la conversation sur le produit.
Données du produit : ${JSON.stringify(facts).slice(0, 30000)}`,
        messages: turns,
      })
      if (response.stop_reason === 'refusal') throw new Error('refus')
      const text = response.content
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join(' ')
      res.end(JSON.stringify({ text }))
    } catch (e) {
      res.statusCode = 502
      res.end(JSON.stringify({ error: String(e.message || e) }))
    }
  }

  return {
    name: 'smart-ai-server',
    configResolved(config) {
      apiKey = loadEnv(config.mode, config.root, '').ANTHROPIC_API_KEY || ''
    },
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}
