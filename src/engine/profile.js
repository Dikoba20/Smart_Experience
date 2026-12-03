// Le « cerveau » caméléon : il lit les données d'un produit et décide
// de son archétype, de son thème et de l'ordre des sections à afficher.
// Rien n'est codé en dur par produit : ajoutez un JSON, la page s'adapte.

const LEVEL_RANK = { débutant: 0, 'tous niveaux': 0, intermédiaire: 1, confirmé: 2, expert: 3 }

export function computeComplexity(p) {
  const price = Math.min(...p.models.flatMap((m) => m.skus.map((s) => s.price)))
  const levels = p.structuration['niveau de pratique'] || []
  const levelScore = Math.max(0, ...levels.map((l) => LEVEL_RANK[l] ?? 0))
  const score =
    Math.log10(Math.max(price, 1)) * 2 + // 3 € → ~1, 1150 € → ~6
    p.functionalities.length * 0.3 +
    levelScore +
    (p.parentNature === 'MATERIEL' ? 2 : 0) +
    (p.geometry ? 2 : 0)
  return Math.round(score * 10) / 10
}

// Trois archétypes : plus le produit est engageant, plus la page est dense et technique
export const ARCHETYPES = {
  quotidien: { label: 'Essentiel', min: 0 },
  equilibre: { label: 'Équilibré', min: 5 },
  technique: { label: 'Technique', min: 9 },
}

const LAYOUTS = {
  // Produit simple : on va droit au but
  quotidien: ['essentiel', 'situation', 'durabilite', 'accessoires', 'avis', 'entretien'],
  // Produit intermédiaire : bénéfices puis caractéristiques clés
  equilibre: ['essentiel', 'specs', 'situation', 'composants', 'atelier', 'durabilite', 'accessoires', 'avis', 'entretien'],
  // Produit engageant : on rassure (taille, technique, atelier, garantie)
  technique: ['essentiel', 'geometrie', 'terrain', 'specs', 'composants', 'atelier', 'durabilite', 'accessoires', 'avis', 'entretien'],
}

export const specEntries = (p) =>
  Object.entries(p.structuration).filter(([k, v]) => k !== 'niveau de pratique' && !/^non /.test(v[0]))

// Une section n'apparaît que si les données permettent de la remplir
const AVAILABLE = {
  essentiel: () => true,
  geometrie: (p) => !!p.geometry,
  terrain: (p, e) => !!(p.tyrePressure && e?.terrains),
  specs: (p) => specEntries(p).length >= 3,
  composants: (p) => p.functionalities.filter((f) => !/TAILLE|POIDS DU|ENTRETIEN/.test(f.title)).length >= 3,
  atelier: (p, e) => !!e?.workshop?.length,
  situation: (p, e) => !!e?.situations && p.sports.some((s) => e.situations[s]),
  durabilite: (p, e) => !!e?.secondLife,
  accessoires: (p, e) => !!e?.accessories?.length,
  avis: (p, e) => !!e?.reviews?.length,
  entretien: () => true,
}

export function archetypeOf(complexity) {
  return complexity >= ARCHETYPES.technique.min ? 'technique' : complexity >= ARCHETYPES.equilibre.min ? 'equilibre' : 'quotidien'
}

export function getProfile(p, extra) {
  const complexity = computeComplexity(p)
  const archetype = archetypeOf(complexity)
  return {
    archetype,
    complexity,
    sections: LAYOUTS[archetype].filter((s) => AVAILABLE[s](p, extra)),
  }
}

// Pondération des avis selon le niveau choisi par le visiteur
const LEVELS = ['debutant', 'intermediaire', 'expert']
const TAG_INTEREST = {
  debutant: ['confort', 'prix', 'sécurité', 'taille'],
  intermediaire: ['durabilité', 'polyvalence', 'équipement'],
  expert: ['performance', 'poids', 'géométrie'],
}

export function sortReviews(reviews, level) {
  const li = LEVELS.indexOf(level)
  return reviews
    .map((r) => {
      const distance = Math.abs(LEVELS.indexOf(r.level) - li)
      const interest = r.tags.filter((t) => TAG_INTEREST[level].includes(t)).length
      return { ...r, relevance: 3 - distance + interest * 1.5 }
    })
    .sort((a, b) => b.relevance - a.relevance)
}
