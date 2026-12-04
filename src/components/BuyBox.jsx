import { useMemo, useState } from 'react'
import { euros } from '../engine/adapt.js'
import { cart } from '../cart.js'
import { getUser } from '../account.js'

// Assistants de taille : chacun transforme une mesure simple en taille du produit
export const GUIDES = {
  shoe: { label: 'Votre pointure', unit: '', placeholder: 'ex. 42', min: 30, max: 50 },
  age: { label: 'Âge du joueur', unit: 'ans', placeholder: 'ex. 10', min: 3, max: 99 },
  wrist: { label: 'Tour de poignet', unit: 'cm', placeholder: 'ex. 16', min: 12, max: 22, step: 0.5 },
  grip: { label: 'Longueur de la main (pli de la paume au bout de l’annulaire)', unit: 'cm', placeholder: 'ex. 11', min: 9, max: 14, step: 0.1, rules: [[0, 10.9, 'G1'], [10.9, 11.4, 'G2'], [11.4, 11.9, 'G3'], [11.9, 99, 'G4']] },
}

export function sizeFromMeasure(type, value, skus, rules) {
  if (value === '' || Number.isNaN(+value)) return null
  const v = +value
  if (type === 'shoe') {
    const range = skus.find((s) => s.size.includes('/') && v >= +s.size.split('/')[0] && v <= +s.size.split('/')[1])
    return range?.size || skus.find((s) => +s.size === Math.round(v))?.size || null
  }
  return (rules || GUIDES[type].rules)?.find(([a, b]) => v >= a && v < b)?.[2] || null
}

function Swatches({ models, modelIdx, setModelIdx }) {
  if (models.length < 2) return null
  return (
    <fieldset className="swatches">
      <legend>
        Coloris : <strong>{models[modelIdx].color}</strong>
      </legend>
      {models.map((m, i) => (
        <label key={m.id} className="swatch" style={{ '--c': m.hex }}>
          <input type="radio" name="model" checked={i === modelIdx} onChange={() => setModelIdx(i)} />
          <span className="sr-only">{m.color}</span>
        </label>
      ))}
    </fieldset>
  )
}

function HeightFinder({ p, height, setHeight, recommendedSize }) {
  const ranges = p.geometry.rider
  const all = Object.values(ranges).flat()
  const minH = Math.min(150, ...all)
  const maxH = Math.max(200, ...all)
  const bars = useMemo(
    () => Object.entries(ranges).map(([s, [a, b]]) => ({ s, left: ((a - minH) / (maxH - minH)) * 100, width: ((b - a) / (maxH - minH)) * 100 })),
    [ranges, minH, maxH],
  )
  const near = recommendedSize && (height - ranges[recommendedSize][0] <= 1 || ranges[recommendedSize][1] - height <= 1)
  return (
    <div className="field">
      <label htmlFor="height">
        Je mesure <strong>{height} cm</strong>
      </label>
      <input id="height" type="range" min={minH} max={maxH} value={height} onChange={(e) => setHeight(+e.target.value)} />
      <div className="sizebar" aria-hidden="true">
        {bars.map((b) => (
          <span key={b.s} className={b.s === recommendedSize ? 'on' : ''} style={{ left: `${b.left}%`, width: `${b.width}%` }}>
            {b.s}
          </span>
        ))}
        <i style={{ left: `${((height - minH) / (maxH - minH)) * 100}%` }} />
      </div>
      <p className="hint" aria-live="polite">
        {recommendedSize ? (
          <>
            Taille conseillée : <strong>{recommendedSize}</strong> ({ranges[recommendedSize][0]}–{ranges[recommendedSize][1]} cm).
            {near && ' Vous êtes entre deux tailles : la plus petite sera plus maniable.'}
          </>
        ) : (
          'Hors de la grille : demandez conseil en magasin.'
        )}
      </p>
    </div>
  )
}

export function BuyBox({ p, extra, archetype, modelIdx, setModelIdx, height, setHeight, recommendedSize, notify }) {
  const model = p.models[modelIdx]
  const skus = model.skus
  const guide = extra.sizeGuide?.type && GUIDES[extra.sizeGuide.type] ? extra.sizeGuide : skus.some((s) => s.size.includes('/')) ? { type: 'shoe' } : null
  // Pointure reprise du profil du compte, si on la connaît
  const shoe = guide?.type === 'shoe' ? getUser()?.profile.shoe || '' : ''
  const [measure, setMeasure] = useState(String(shoe))
  const [picked, setPicked] = useState(null)
  const [sessions, setSessions] = useState(2)
  const [lots, setLots] = useState(1)

  const guided = guide ? sizeFromMeasure(guide.type, measure, skus, guide.rules) : recommendedSize
  const size = picked || guided || skus.find((s) => s.available)?.size || skus[0].size
  const sku = skus.find((s) => s.size === size) || skus[0]
  const packOf = sku.packOf || 1
  const single = skus.length === 1
  const recommendedLots = Math.max(1, Math.ceil((sessions + 1) / packOf))
  const qty = packOf > 1 ? lots : 1
  const g = guide && GUIDES[guide.type]

  return (
    <div className="buybox">
      <p className="price">
        {euros(sku.price)}
        {packOf > 1 && <span className="per"> le lot de {packOf}</span>}
        {sku.previousPrice && (
          <>
            {' '}
            <del className="prev">
              <span className="sr-only">au lieu de </span>
              {euros(sku.previousPrice)}
            </del>{' '}
            <span className="badge promo">-{sku.discountRate} %</span>
          </>
        )}
      </p>
      {packOf > 1 && <p className="unit">soit {euros(sku.price / packOf)} la paire</p>}
      {sku.price >= 200 && <p className="unit">ou 4 × {euros(sku.price / 4)} sans frais</p>}
      {sku.sticker && <p className="badge warn">{sku.sticker}</p>}

      <Swatches models={p.models} modelIdx={modelIdx} setModelIdx={(i) => (setModelIdx(i), setPicked(null))} />

      {p.geometry?.rider && <HeightFinder {...{ p, height, setHeight: (h) => (setHeight(h), setPicked(null)), recommendedSize }} />}

      {g && !single && (
        <div className="field">
          <label htmlFor="measure">
            {g.label} {g.unit && <span className="muted">({g.unit})</span>}
          </label>
          <input
            id="measure"
            type="number"
            inputMode="decimal"
            min={g.min}
            max={g.max}
            step={g.step || 1}
            placeholder={g.placeholder}
            value={measure}
            onChange={(e) => (setMeasure(e.target.value), setPicked(null))}
          />
          <p className="hint" aria-live="polite">
            {guided ? (
              <>
                Prenez la taille <strong>{guided}</strong>.
                {shoe && String(shoe) === measure && <span className="from-profile"> D’après la pointure de votre compte.</span>}
              </>
            ) : measure ? (
              'Mesure hors grille : choisissez ci-dessous ou demandez conseil.'
            ) : (
              'Indiquez votre mesure, on choisit la taille pour vous.'
            )}
          </p>
        </div>
      )}

      {single ? (
        <p className="muted">{skus[0].size}</p>
      ) : (
        <fieldset className="chips">
          <legend>Taille</legend>
          {skus.map((s) => (
            <label key={s.size} className={`chip ${s.available ? '' : 'off'} ${s.size === guided ? 'reco' : ''}`}>
              <input type="radio" name="size" checked={s.size === size} onChange={() => setPicked(s.size)} />
              {s.size}
              {!s.available && <span className="sr-only"> (indisponible)</span>}
            </label>
          ))}
        </fieldset>
      )}

      {packOf > 1 && (
        <>
          <div className="field">
            <label htmlFor="sessions">
              Je joue <strong>{sessions}</strong> fois par semaine
            </label>
            <input id="sessions" type="range" min="1" max="7" value={sessions} onChange={(e) => setSessions(+e.target.value)} />
            <p className="hint">
              Conseil : <strong>{recommendedLots} lot{recommendedLots > 1 ? 's' : ''}</strong> pour toujours avoir une paire sèche.
              {lots !== recommendedLots && (
                <button className="link" onClick={() => setLots(recommendedLots)}>
                  Appliquer
                </button>
              )}
            </p>
          </div>
          <fieldset className="lots">
            <legend>Nombre de lots</legend>
            {[1, 2, 3, 5].map((n) => (
              <label key={n} className={`lot ${n === lots ? 'on' : ''}`}>
                <input type="radio" name="lots" checked={n === lots} onChange={() => setLots(n)} />
                <span className="lot-n">{n * packOf} paires</span>
                <span className="lot-p">{euros(n * sku.price)}</span>
                {n === recommendedLots && <span className="lot-tag">conseillé</span>}
              </label>
            ))}
          </fieldset>
        </>
      )}

      <ul className="facts">
        <li>
          <strong>Livraison</strong> {p.deliveryHours ? `sous ${p.deliveryHours[1]} h` : '3 à 5 jours'}
        </li>
        <li>
          <strong>En magasin</strong> {sku.stores ? `${sku.stores} magasin${sku.stores > 1 ? 's' : ''}` : 'sur commande'}
        </li>
        <li>
          <strong>Garantie</strong> {p.guarantee.text ? 'cadre à vie' : `${p.guarantee.years || 2} an${p.guarantee.years > 1 ? 's' : ''}`}
        </li>
      </ul>

      <button className="btn-primary" disabled={!sku.available} onClick={() => cart.add(p, size, qty)}>
        {sku.available ? `Ajouter au panier · ${euros(sku.price * qty)}` : 'Indisponible dans cette taille'}
      </button>
      {archetype === 'technique' && (
        <button className="btn-ghost" onClick={() => notify(`Essai réservé en taille ${size} dans le magasin le plus proche.`)}>
          Réserver un essai en magasin
        </button>
      )}
    </div>
  )
}
