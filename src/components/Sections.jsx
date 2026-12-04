import { useEffect, useMemo, useState } from 'react'
import { capitalize, euros } from '../engine/adapt.js'
import { sortReviews, specEntries } from '../engine/profile.js'
import { catalog, minPrice } from '../data/catalog.js'
import { aiAvailable, rewriteWithAI } from '../engine/llm.js'
import { rewriteForLevel, levelAdvice, summarizeReviews } from '../engine/smart.js'
import { ProductCard } from './Card.jsx'
import { Chat } from './Chat.jsx'
import { cart } from '../cart.js'
import { AvatarMascot } from './Mascot.jsx'
import { accessoryFits, useWeather } from '../engine/weather.js'

const LEVEL_LABEL = { debutant: 'débutant', intermediaire: 'pratiquant régulier', expert: 'expert' }

function Section({ id, title, kicker, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-t`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h2 id={`${id}-t`}>{title}</h2>
      {children}
    </section>
  )
}

/* ---------- Essentiel : l'assistant réécrit la fiche selon le niveau ---------- */
const SOURCE = { local: 'Moteur intelligent local · instantané, sans envoi de données', ai: 'IA générative Claude' }

function Essentiel({ p, extra, level, setLevel, setHeight, archetype }) {
  const report = useMemo(() => rewriteForLevel(p, level, extra), [p, level, extra])
  const advice = useMemo(() => levelAdvice(p, level, catalog), [p, level])
  const [thinking, setThinking] = useState(true)
  const [aiOn, setAiOn] = useState(false)
  const [ai, setAi] = useState({ status: 'idle', lines: [] })
  const [open, setOpen] = useState(null)

  // Petite phase « analyse » à chaque changement de niveau : la page se réécrit sous vos yeux
  useEffect(() => {
    setThinking(true)
    setAi({ status: 'idle', lines: [] })
    const t = setTimeout(() => setThinking(false), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550)
    return () => clearTimeout(t)
  }, [level, p.id])
  useEffect(() => {
    aiAvailable().then(setAiOn)
  }, [])

  const runAI = async () => {
    setAi({ status: 'loading', lines: [] })
    try {
      setAi({ status: 'done', lines: await rewriteWithAI(p, level) })
    } catch {
      setAi({ status: 'error', lines: [] })
    }
  }
  const usingAI = ai.status === 'done' && ai.lines.length > 0
  const s = report.stats

  return (
    <Section id="essentiel" title="Ce qui compte pour vous" kicker={`Fiche réécrite pour un profil ${LEVEL_LABEL[level]}`}>
      <div className={`assistant ${thinking ? 'thinking' : ''}`} aria-busy={thinking}>
        <header className="assistant-head">
          <AvatarMascot p={p} tech={archetype === 'technique'} />
          <div>
            <p className="assistant-name">Assistant Smart</p>
            <p className="assistant-source">{usingAI ? SOURCE.ai : SOURCE.local}</p>
          </div>
        </header>

        {thinking ? (
          <div className="assistant-skeleton" aria-label="Analyse de la fiche en cours">
            <i />
            <i />
            <i />
          </div>
        ) : (
          <div className="assistant-body" key={level + (usingAI ? '-ai' : '')} aria-live="polite">
            <p className={`advice ${advice.ok ? 'ok' : 'warn'}`}>
              <span aria-hidden="true">{advice.ok ? '✓' : '!'}</span> {advice.text}
              {advice.alt && (
                <>
                  {' '}
                  Essayez plutôt : <a href={`#${advice.alt.slug}`}>{advice.alt.name}</a>.
                </>
              )}
            </p>
            {usingAI ? (
              <ul className="assistant-points ai">
                {ai.lines.map((l, i) => (
                  <li key={i} style={{ '--i': i }}>
                    <p>{l}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="lead">{report.intro}</p>
                <ul className={`assistant-points ${level}`}>
                  {report.points.map((x, i) => (
                    <li key={x.title + i} style={{ '--i': i }}>
                      <h3>{x.title}</h3>
                      <p className={level === 'expert' ? 'mono' : ''}>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {report.tip && <p className="assistant-tip">{report.tip}</p>}

            {report.terms.length > 0 && (
              <div className="terms">
                <p className="terms-title">Mots techniques expliqués</p>
                <ul>
                  {report.terms.map((t) => (
                    <li key={t.term}>
                      <button aria-expanded={open === t.term} onClick={() => setOpen(open === t.term ? null : t.term)}>
                        {capitalize(t.term)} <span aria-hidden="true">{open === t.term ? '−' : '?'}</span>
                      </button>
                      {open === t.term && <p className="term-def">{t.def}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="assistant-stats">
              {level === 'expert'
                ? `${report.points.length} données constructeur réunies, sans vulgarisation.`
                : [
                    s.removed > 0 && `${s.removed} mots de jargon retirés`,
                    s.translated > 0 && `${s.translated} chiffre${s.translated > 1 ? 's' : ''} traduit${s.translated > 1 ? 's' : ''} en bénéfice`,
                    report.terms.length > 0 && `${report.terms.length} terme${report.terms.length > 1 ? 's' : ''} expliqué${report.terms.length > 1 ? 's' : ''}`,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Texte adapté à votre niveau.'}
            </p>

            {aiOn && (
              <div className="ai">
                {usingAI ? (
                  <button className="btn-ghost" onClick={() => setAi({ status: 'idle', lines: [] })}>
                    Revenir au moteur local
                  </button>
                ) : (
                  <button className="btn-ghost" onClick={runAI} disabled={ai.status === 'loading'}>
                    {ai.status === 'loading' ? 'Rédaction en cours…' : '✦ Réécrire avec l’IA générative'}
                  </button>
                )}
                {ai.status === 'error' && <p className="hint">L’IA générative ne répond pas : le moteur local reste actif.</p>}
              </div>
            )}
          </div>
        )}
        <Chat {...{ p, extra, level, setLevel, setHeight, catalog, aiOn }} />
      </div>
    </Section>
  )
}

/* ---------- Chaussettes : mise en situation par sport ---------- */
function Situation({ p, extra }) {
  const sports = p.sports.filter((s) => extra.situations[s])
  const [sport, setSport] = useState(sports[0])
  return (
    <Section id="situation" title="Sur votre terrain" kicker="Mise en situation">
      <fieldset className="chips">
        <legend>Votre sport</legend>
        {sports.map((s) => (
          <label key={s} className="chip">
            <input type="radio" name="sport" checked={s === sport} onChange={() => setSport(s)} />
            {capitalize(s)}
          </label>
        ))}
      </fieldset>
      <p className="callout" aria-live="polite">{extra.situations[sport]}</p>
      {p.sports.some((s) => !extra.situations[s]) && <p className="hint">Aussi adapté à : {p.sports.filter((s) => !extra.situations[s]).join(', ')}.</p>}
    </Section>
  )
}

/* ---------- Vélo : géométrie par taille ---------- */
function Geometrie({ p, recommendedSize }) {
  const g = p.geometry
  const sizes = Object.keys(g.rider)
  const rows = [
    ['Taille cycliste', (s) => `${g.rider[s][0]}–${g.rider[s][1]} cm`],
    ['Largeur cintre', (s) => g.handlebar[s] && `${g.handlebar[s]} mm`],
    ['Potence', (s) => g.stem[s] && `${g.stem[s]} mm`],
    ['Manivelles', (s) => g.crank[s] && `${g.crank[s]} mm`],
    ['Tige de selle', (s) => g.seatpost[s] && `${g.seatpost[s]} mm`],
    ['Poids du vélo', (s) => g.weight[s] && `${String(g.weight[s]).replace('.', ',')} kg`],
  ]
  return (
    <Section id="geometrie" title="Géométrie taille par taille" kicker="Extrait de la fiche constructeur">
      <div className="table-wrap" tabIndex="0" role="region" aria-label="Tableau de géométrie, défilable">
        <table>
          <caption className="sr-only">Cotes du vélo selon la taille du cadre. Votre taille conseillée est {recommendedSize}.</caption>
          <thead>
            <tr>
              <th scope="col">Cote</th>
              {sizes.map((s) => (
                <th key={s} scope="col" className={s === recommendedSize ? 'on' : ''}>
                  {s}
                  {s === recommendedSize && <span className="sr-only"> (conseillée)</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.filter(([, f]) => sizes.some((s) => f(s))).map(([label, f]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {sizes.map((s) => (
                  <td key={s} className={s === recommendedSize ? 'on' : ''}>
                    {f(s) || '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}

/* ---------- Vélo : simulateur terrain (pression pneus + charge) ---------- */
function Terrain({ p, extra }) {
  const [terrain, setTerrain] = useState('gravier')
  const [rider, setRider] = useState(75)
  const [bags, setBags] = useState(5)
  const { min, max } = p.tyrePressure
  const t = extra.terrains.find((x) => x.id === terrain)
  const load = rider + bags
  const loadRatio = Math.min(1, Math.max(0, (load - 50) / (p.maxLoadKg - 50)))
  const bar = Math.round((min + (max - min) * (0.35 * t.factor + 0.65 * loadRatio * (0.5 + t.factor / 2))) * 10) / 10
  const over = load > p.maxLoadKg

  return (
    <Section id="terrain" title="Simulateur de sortie" kicker="Mise en situation">
      <fieldset className="chips">
        <legend>Terrain du jour</legend>
        {extra.terrains.map((x) => (
          <label key={x.id} className="chip">
            <input type="radio" name="terrain" checked={x.id === terrain} onChange={() => setTerrain(x.id)} />
            <span aria-hidden="true">{x.icon}</span> {x.label}
          </label>
        ))}
      </fieldset>
      <div className="grid2">
        <div className="field">
          <label htmlFor="rider">Votre poids : <strong>{rider} kg</strong></label>
          <input id="rider" type="range" min="40" max="120" value={rider} onChange={(e) => setRider(+e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="bags">Bagages : <strong>{bags} kg</strong></label>
          <input id="bags" type="range" min="0" max="30" value={bags} onChange={(e) => setBags(+e.target.value)} />
        </div>
      </div>
      <div className="gauge-row" aria-live="polite">
        <div className="gauge">
          <span className="gauge-v">{String(bar).replace('.', ',')}</span>
          <span className="gauge-u">bar</span>
          <span className="gauge-l">pression conseillée</span>
        </div>
        <div className="gauge">
          <span className="gauge-v">{load}</span>
          <span className="gauge-u">/ {p.maxLoadKg} kg</span>
          <span className="gauge-l">charge totale</span>
          <meter min="0" max={p.maxLoadKg} high={p.maxLoadKg * 0.9} optimum="60" value={load} aria-label="Charge totale" />
        </div>
      </div>
      {over ? (
        <p className="callout danger" role="alert">
          Attention : {p.usageRestriction}. Allégez vos bagages.
        </p>
      ) : (
        <p className="callout">
          Plage des pneus Hutchinson Touareg : {min} à {max} bar en chambre à air.
          {terrain === 'boue' && ' En tubeless, vous pourrez descendre encore plus bas pour plus d’adhérence.'}
        </p>
      )}
    </Section>
  )
}

/* ---------- Vélo : composants (accordéons) ---------- */
function Composants({ p, level }) {
  const list = p.functionalities.filter((f) => !/TAILLE|POIDS DU|ENTRETIEN/.test(f.title))
  return (
    <Section id="composants" title="Fiche technique" kicker={`${list.length} rubriques`}>
      <div className="accordions">
        {list.map((f, i) => (
          <details key={f.title} open={level === 'expert' && i < 3}>
            <summary>{capitalize(f.title.toLowerCase())}</summary>
            <p className="pre">{f.text}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}

/* ---------- Vélo : atelier ---------- */
function Atelier({ extra, notify }) {
  const slots = useMemo(() => {
    const d = new Date()
    return [1, 2, 4].map((n) => {
      const x = new Date(d)
      x.setDate(d.getDate() + n)
      return x.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    })
  }, [])
  return (
    <Section id="atelier" title="Atelier & disponibilité" kicker="Service après-vente">
      <ul className="cards">
        {extra.workshop.map((w, i) => (
          <li key={w.title} className="card">
            <h3>{w.title}</h3>
            <p className="muted">
              {w.duration} · {w.price ? euros(w.price) : 'offert'}
            </p>
            <p>Prochain créneau : {slots[i]}</p>
            <button className="btn-ghost" onClick={() => notify(`${w.title} réservé le ${slots[i]}.`)}>
              Réserver
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ---------- Seconde vie / réparabilité ---------- */
function Durabilite({ p, extra }) {
  const [years, setYears] = useState(3)
  const price = p.models[0].skus[0].previousPrice || p.models[0].skus[0].price
  const resale = Math.round(price * 0.8 * Math.pow(0.82, years))
  const { score, actions } = extra.secondLife
  return (
    <Section id="durabilite" title="Seconde vie & réparabilité" kicker="Consommer moins, mieux">
      <div className="score" role="img" aria-label={`Indice de réparabilité ${score} sur 10`}>
        <span className="score-v">{score}</span>/10
        <span className="score-bar">
          <i style={{ width: `${score * 10}%` }} />
        </span>
        <span className="muted">indice de réparabilité</span>
      </div>
      <ul className="cards">
        {actions.map((a) => (
          <li key={a.title} className="card">
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </li>
        ))}
      </ul>
      {minPrice(p) >= 80 ? (
        <div className="field">
          <label htmlFor="years">
            Revente après <strong>{years} an{years > 1 ? 's' : ''}</strong> : environ <strong>{euros(resale)}</strong>
          </label>
          <input id="years" type="range" min="1" max="8" value={years} onChange={(e) => setYears(+e.target.value)} />
          <p className="hint">Estimation indicative, selon l’état et l’entretien.</p>
          {p.models[0].sparePartsUrl && (
            <a href={p.models[0].sparePartsUrl} target="_blank" rel="noreferrer">
              Voir les pièces détachées
            </a>
          )}
        </div>
      ) : (
        p.co2 && (
          <div className="co2">
            <h3>Impact climat : {String(p.co2.total).replace('.', ',')} kg CO₂e</h3>
            <p className="hint">Soit environ {Math.round(p.co2.total / 0.12)} km en voiture. Dont usage : {String(p.co2.use).replace('.', ',')} kg. Bien l’entretenir, c’est le garder plus longtemps.</p>
          </div>
        )
      )}
    </Section>
  )
}

/* ---------- Accessoires contextuels ---------- */
function Accessoires({ p, extra }) {
  const w = useWeather()
  // Les accessoires utiles pour la météo de demain passent en premier
  const list = extra.accessories.map((a) => ({ a, fits: accessoryFits(a, w) })).sort((x, y) => !!y.fits - !!x.fits)
  return (
    <Section id="accessoires" title="Ça va bien ensemble" kicker="Recommandations">
      <ul className="cards">
        {list.map(({ a, fits }) => (
          <li key={a.name} className={`card ${fits ? 'weather-fit' : ''}`}>
            {fits && <span className="badge badge-weather">{fits}</span>}
            {a.fromData && <span className="badge">Conseillé par la fiche produit</span>}
            <h3>{a.name}</h3>
            <p>{a.why}</p>
            <p className="row">
              <strong>{euros(a.price)}</strong>
              <button className="btn-ghost" onClick={() => cart.addAccessory(a, p)} aria-label={`Ajouter ${a.name} au panier`}>
                + Ajouter
              </button>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ---------- Résumé intelligent des avis ---------- */
function ReviewSummary({ reviews, level }) {
  const sum = useMemo(() => summarizeReviews(reviews, level), [reviews, level])
  if (!sum) return null
  return (
    <div className="review-summary">
      <div className="rs-score">
        <strong>{sum.recommend} %</strong>
        <span>le recommandent{sum.sameLevel ? ` parmi les profils ${LEVEL_LABEL[level]}` : ''}</span>
      </div>
      <div className="rs-body">
        <p className="rs-verdict">
          <span aria-hidden="true">✦ </span>
          {sum.verdict}
        </p>
        <div className="rs-cols">
          <div>
            <p className="rs-title">Points forts</p>
            <ul className="rs-list pros">
              {sum.pros.map(([k, n]) => (
                <li key={k}>
                  {k} <span className="muted">({n} avis)</span>
                </li>
              ))}
            </ul>
          </div>
          {(sum.objections.length > 0 || sum.cons.length > 0) && (
            <div>
              <p className="rs-title">Points de vigilance</p>
              <ul className="rs-list cons">
                {(sum.objections.length ? sum.objections : sum.cons.map(([k]) => k)).map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- Avis triés selon le niveau ---------- */
function Avis({ p, extra, level }) {
  const sorted = sortReviews(extra.reviews, level)
  return (
    <Section id="avis" title={`${String(p.rating).replace('.', ',')}/5 sur ${p.reviewsCount.toLocaleString('fr-FR')} avis`} kicker="Avis clients">
      <ReviewSummary reviews={extra.reviews} level={level} />
      <p className="hint">
        Triés pour un profil <strong>{LEVEL_LABEL[level]}</strong> : les avis de pratiquants comme vous, et sur ce qui vous importe, en premier. (Avis de démonstration.)
      </p>
      <ol className="reviews">
        {sorted.map((r) => (
          <li key={r.title} className="review">
            <p className="stars" aria-label={`${r.rating} sur 5`}>
              {'★'.repeat(r.rating)}
              <span aria-hidden="true" className="off">
                {'★'.repeat(5 - r.rating)}
              </span>
            </p>
            <h3>{r.title}</h3>
            <p>{r.text}</p>
            <p className="muted">
              Profil {LEVEL_LABEL[r.level]} · {r.tags.join(', ')}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

/* ---------- Entretien & tests ---------- */
function Entretien({ p }) {
  return (
    <Section id="entretien" title="Entretien & tests" kicker="Pour que ça dure">
      <ul className="care">
        {p.care.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="pre">{p.maintenance}</p>
      {p.storage && <p className="pre">{p.storage}</p>}
      <details>
        <summary>Comment ce produit a été testé</summary>
        <p className="pre">{p.labTests}</p>
      </details>
      {p.notice && (
        <p>
          <a href={p.notice} target="_blank" rel="noreferrer">
            Notice d’utilisation (PDF)
          </a>
        </p>
      )}
    </Section>
  )
}

/* ---------- Caractéristiques clés (tableau généré depuis les données) ---------- */
function Specs({ p, level }) {
  const rows = specEntries(p)
  return (
    <Section id="specs" title="Caractéristiques clés" kicker={level === 'expert' ? 'Données brutes' : 'En un coup d’œil'}>
      <dl className="specs">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{capitalize(k.replace(/\s*\(en .*?\)/, ''))}</dt>
            <dd className="mono">{v.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/* ---------- Produits du même univers, du plus proche au plus éloigné ---------- */
export function Similaires({ p, profile, level }) {
  const list = catalog
    .filter((e) => e.p.univers === p.univers && e.p.id !== p.id)
    .sort((a, b) => Math.abs(a.profile.complexity - profile.complexity) - Math.abs(b.profile.complexity - profile.complexity))
    .slice(0, 4)
  if (!list.length) return null
  return (
    <Section id="similaires" title={`Aussi en ${p.univers.toLowerCase()}`} kicker="Vous aimerez aussi">
      <ul className="cat-grid similar-grid">
        {list.map((e, i) => (
          <li key={e.p.id}>
            <ProductCard {...e} level={level} i={i} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

export const SECTIONS = {
  specs: Specs,
  essentiel: Essentiel,
  situation: Situation,
  geometrie: Geometrie,
  terrain: Terrain,
  composants: Composants,
  atelier: Atelier,
  durabilite: Durabilite,
  accessoires: Accessoires,
  avis: Avis,
  entretien: Entretien,
}
