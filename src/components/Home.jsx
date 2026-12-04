import { useMemo, useRef } from 'react'
import { catalog, UNIVERS, minPrice, bySlug } from '../data/catalog.js'
import { euros } from '../engine/adapt.js'
import { PHOTOS } from '../../data/photos.js'
import { ProductCard, fit, useReveal, LEVEL_TEXT } from './Card.jsx'
import { photoUrl, photoOf } from './Visual.jsx'
import { useAccount } from '../account.js'

// Une photo d'article pour illustrer chaque univers
const UNIVERS_PHOTO = {
  'Sports de raquette': 'raquette-de-padel-pr-990-power',
  'Vélo & mobilité': 'velo-de-route-edr-cf-105',
  'Randonnée & camping': 'tente',
  'Sports collectifs': 'ballon-de-basketball-bt500-touch',
  Running: 'chaussures-de-trail-mt-cushion-2',
  'Sports nautiques': 'planche-de-surf-mousse-8',
  Fitness: 'kettlebell-fonte-12-kg',
  Glisse: 'snowboard-all-road-500',
  'Sports de combat': 'gants-de-boxe-120',
  Équitation: 'pantalon-d-equitation-140',
}

export const LEVELS = [
  { id: 'debutant', label: 'Je débute' },
  { id: 'intermediaire', label: 'Je pratique' },
  { id: 'expert', label: 'Je suis expert' },
]

const LEVEL_PITCH = {
  debutant: 'Des équipements simples et sûrs pour bien commencer. Sur chaque fiche, les termes techniques sont expliqués.',
  intermediaire: 'Du matériel pour progresser, avec les conseils d’usage et les avis de sportifs qui pratiquent comme vous.',
  expert: 'Le matériel le plus pointu, avec les fiches techniques complètes et les chiffres bruts.',
}

export const homeSummary = `Smart Experience. ${catalog.length} équipements de sport. Choisissez votre niveau : la sélection et chaque fiche produit s’adaptent à vous.`

const AVG = (catalog.reduce((n, e) => n + e.p.rating, 0) / catalog.length).toFixed(1).replace('.', ',')

// Les 3 visuels du héros
const HERO = ['velo-de-route-edr-cf-105', 'chaussures-de-trail-mt-cushion-2', 'tente-2-seconds-easy-2-places']

function Rail({ title, kicker, items, level, action }) {
  const ref = useRef(null)
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <section className="block rail-block reveal">
      <div className="block-head">
        <div>
          {kicker && <p className="kicker">{kicker}</p>}
          <h2>{title}</h2>
        </div>
        <div className="rail-nav">
          {action}
          <button className="round" onClick={() => scroll(-1)} aria-label="Articles précédents">
            ‹
          </button>
          <button className="round" onClick={() => scroll(1)} aria-label="Articles suivants">
            ›
          </button>
        </div>
      </div>
      <ul className="rail" ref={ref}>
        {items.map((e, i) => (
          <li key={e.p.id}>
            <ProductCard {...e} level={level} i={i} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home({ setFilters, level, setLevel }) {
  const ref = useReveal([level])
  const counts = useMemo(() => Object.fromEntries(UNIVERS.map((u) => [u, catalog.filter((e) => e.p.univers === u).length])), [])
  const { user } = useAccount()
  const fav = user?.profile.sports || []
  // Sports préférés du compte : ces articles passent devant, à niveau égal
  const forYou = useMemo(
    () =>
      catalog
        .map((e) => ({ ...e, f: fit(e.p, level) - (fav.some((s) => e.p.sports?.includes(s)) ? 0.5 : 0) }))
        .sort((a, b) => a.f - b.f || b.p.rating - a.p.rating)
        .slice(0, 10),
    [level, fav.join()], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const deals = useMemo(() => catalog.filter((e) => e.p.models[0].skus.some((s) => s.previousPrice)), [])
  const top = useMemo(() => [...catalog].sort((a, b) => b.p.rating - a.p.rating || b.p.reviewsCount - a.p.reviewsCount).slice(0, 10), [])

  const openUnivers = (u) => {
    setFilters((f) => ({ ...f, univers: u, q: '', shown: 12 }))
    location.hash = 'catalogue'
  }

  const [big, mid, small] = HERO.map((s) => bySlug[s]).filter(Boolean)

  return (
    <div className="home" ref={ref}>
      <section className="hero-shop" aria-labelledby="home-t">
        <div className="hero-text">
          <p className="kicker anim" style={{ '--d': 0 }}>
            Nouvelle saison · {catalog.length} équipements
          </p>
          <h1 id="home-t" className="anim" style={{ '--d': 1 }}>
            Équipez-vous pour votre sport, <em>à votre niveau</em>.
          </h1>
          <p className="lead anim" style={{ '--d': 2 }}>
            Du premier footing au marathon, de la balade au trek : chaque fiche s’adapte à votre pratique pour vous montrer l’essentiel, ni plus ni moins.
          </p>
          <p className="cta-row anim" style={{ '--d': 3 }}>
            <a className="btn-primary" href="#catalogue">
              Découvrir le catalogue
            </a>
            <a className="btn-ghost" href="#velo">
              Voir le vélo gravel
            </a>
          </p>
          <ul className="hero-proof anim" style={{ '--d': 4 }}>
            <li>
              <strong>{AVG}/5</strong> note moyenne
            </li>
            <li>
              <strong>365 j</strong> pour changer d’avis
            </li>
            <li>
              <strong>Dès 50 €</strong> livraison offerte
            </li>
          </ul>
        </div>
        <div className="hero-bento" aria-hidden="true">
          {[big, mid, small].map(
            (e, i) =>
              e && (
                <a key={e.p.id} href={`#${e.p.slug}`} tabIndex={-1} className={`bento bento-${i}`} style={{ backgroundImage: `url(${photoUrl(photoOf(e.p, e.extra), i ? 500 : 900)})` }}>
                  <span className="bento-tag">
                    <span>{e.p.name}</span>
                    <strong>{euros(minPrice(e.p))}</strong>
                  </span>
                </a>
              ),
          )}
        </div>
      </section>

      <ul className="trust reveal" aria-label="Nos engagements">
        <li>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
            <circle cx="7" cy="17.5" r="1.8" />
            <circle cx="17" cy="17.5" r="1.8" />
          </svg>
          <span>
            <strong>Livraison offerte</strong> dès 50 € d’achat
          </span>
        </li>
        <li>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" />
          </svg>
          <span>
            <strong>Retours gratuits</strong> pendant 365 jours
          </span>
        </li>
        <li>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="10" width="16" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          <span>
            <strong>Paiement sécurisé</strong> en 4 fois sans frais
          </span>
        </li>
        <li>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />
          </svg>
          <span>
            <strong>Conseils sur mesure</strong> selon votre niveau
          </span>
        </li>
      </ul>

      <section aria-labelledby="univ-t" className="block reveal">
        <div className="block-head">
          <div>
            <p className="kicker">Par sport</p>
            <h2 id="univ-t">Trouvez votre univers</h2>
          </div>
        </div>
        <ul className="univers">
          {UNIVERS.map((u) => (
            <li key={u}>
              <button className="univers-tile" style={{ backgroundImage: `url(${photoUrl(PHOTOS[UNIVERS_PHOTO[u]] || '', 500, 640)})` }} onClick={() => openUnivers(u)}>
                <span className="univers-name">{u}</span>
                <span className="univers-count">{counts[u]} articles →</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="for-you reveal" aria-labelledby="fy-t">
        <div className="for-you-in">
          <p className="kicker">Votre sélection</p>
          <h2 id="fy-t">Recommandé pour vous</h2>
          <p className="lead">{LEVEL_PITCH[level]}</p>
          <div className="level-pick" role="radiogroup" aria-label="Mon niveau de pratique">
            {LEVELS.map((l) => (
              <button key={l.id} role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </section>
      <Rail key={level} title={user ? `Pour vous, ${user.firstName} : profil ${LEVEL_TEXT[level]}${fav.length ? `, ${fav.slice(0, 2).join(' et ')}` : ''}` : `Notre sélection pour un profil ${LEVEL_TEXT[level]}`} items={forYou} level={level} action={<a href="#catalogue" className="link-more">Tout voir</a>} />

      {deals.length > 0 && <Rail title="Les bons plans du moment" kicker="Prix en baisse" items={deals} level={level} />}

      <section className="promise reveal" aria-labelledby="pr-t">
        <div>
          <p className="kicker">Une fiche qui parle votre langue</p>
          <h2 id="pr-t">Débutant ou expert, chaque page s’ajuste à vous.</h2>
          <p>
            Une paire de chaussettes se choisit en dix secondes, un vélo de route mérite sa géométrie détaillée. Nos fiches montrent ce qui compte pour l’article et pour vous : un
            vocabulaire expliqué si vous débutez, les chiffres bruts si vous êtes expert, et les avis de sportifs qui vous ressemblent en premier.
          </p>
          <a className="btn-primary" href="#velo">
            Essayer sur le vélo gravel
          </a>
        </div>
        <ul className="promise-list">
          <li>
            <strong>Le bon vocabulaire</strong>
            <span>Chaque terme technique expliqué en un clic.</span>
          </li>
          <li>
            <strong>La bonne taille</strong>
            <span>Votre taille, votre pointure ou votre âge suffit.</span>
          </li>
          <li>
            <strong>Les bons avis</strong>
            <span>Triés selon votre niveau de pratique.</span>
          </li>
          <li>
            <strong>Une lecture confortable</strong>
            <span>Texte agrandi, lecture à voix haute, contraste.</span>
          </li>
        </ul>
      </section>

      <Rail title="Les mieux notés" kicker="Plébiscités par nos clients" items={top} level={level} />
    </div>
  )
}

const SORTS = {
  pertinence: 'Recommandés pour moi',
  'prix-asc': 'Prix croissant',
  'prix-desc': 'Prix décroissant',
  note: 'Mieux notés',
}

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function Catalogue({ level, filters, setFilters }) {
  const { q, univers, sort, shown } = filters
  const set = (patch) => setFilters((f) => ({ ...f, shown: 12, ...patch }))
  const gridRef = useRef(null)

  const list = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean)
    const l = catalog
      .filter((e) => univers === 'tous' || e.p.univers === univers)
      .filter((e) => {
        if (!terms.length) return true
        const hay = norm([e.p.name, e.p.brand, e.p.nature, e.p.univers, ...e.p.sports].join(' '))
        return terms.every((t) => hay.includes(t))
      })
      .map((e) => ({ ...e, fit: fit(e.p, level) }))
    const by = {
      pertinence: (a, b) => a.fit - b.fit || b.p.rating - a.p.rating,
      'prix-asc': (a, b) => minPrice(a.p) - minPrice(b.p),
      'prix-desc': (a, b) => minPrice(b.p) - minPrice(a.p),
      note: (a, b) => b.p.rating - a.p.rating,
    }
    return l.sort(by[sort] || by.pertinence)
  }, [q, univers, sort, level])

  const visible = list.slice(0, shown)
  const revealRef = useReveal([visible.length, univers, q, sort, level])
  const showMore = () => {
    const first = shown
    setFilters((f) => ({ ...f, shown: f.shown + 12 }))
    // Le focus passe sur le premier nouvel article pour les utilisateurs clavier
    requestAnimationFrame(() => gridRef.current?.querySelectorAll('.card-name a')[first]?.focus())
  }

  return (
    <div className="catalogue" ref={revealRef}>
      <div className="cat-head">
        <div>
          <p className="kicker">Boutique</p>
          <h1>{univers === 'tous' ? 'Tout le catalogue' : univers}</h1>
        </div>
        <p className="muted">
          {list.length} article{list.length > 1 ? 's' : ''}, classés pour un profil <strong>{LEVEL_TEXT[level]}</strong>
        </p>
      </div>

      <div className="cat-tools" role="search">
        <div className="field search">
          <label htmlFor="q" className="sr-only">
            Rechercher dans le catalogue
          </label>
          <input id="q" type="search" placeholder="Rechercher : tente, padel, running…" value={q} onChange={(e) => set({ q: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="sort" className="sr-only">
            Trier par
          </label>
          <select id="sort" value={SORTS[sort] ? sort : 'pertinence'} onChange={(e) => set({ sort: e.target.value })}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pills" role="radiogroup" aria-label="Univers">
        {['tous', ...UNIVERS].map((u) => (
          <button key={u} role="radio" aria-checked={u === univers} onClick={() => set({ univers: u })}>
            {u === 'tous' ? 'Tout' : u}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <p>Aucun article ne correspond à votre recherche.</p>
          <button className="btn-ghost" onClick={() => set({ q: '', univers: 'tous' })}>
            Effacer les filtres
          </button>
        </div>
      ) : (
        <ul className="cat-grid" ref={gridRef}>
          {visible.map((e, i) => (
            <li key={e.p.id}>
              <ProductCard {...e} level={level} i={i} />
            </li>
          ))}
        </ul>
      )}

      {list.length > visible.length && (
        <p className="more">
          <span className="muted">
            {visible.length} sur {list.length} articles
          </span>
          <button className="btn-ghost" onClick={showMore}>
            Voir plus d’articles
          </button>
        </p>
      )}
    </div>
  )
}
