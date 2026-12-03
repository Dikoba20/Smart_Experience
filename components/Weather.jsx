import { useState } from 'react'
import { CITIES, DEMO_LIST, chooseCity, describe, locate, resetWeather, simulate, useWeather, weatherAdvice } from '../engine/weather.js'
import { euros } from '../engine/adapt.js'
import { cart, defaultSize } from '../cart.js'
import { catalog } from '../data/catalog.js'

const priceOf = (p) => (p.models[0].skus.find((s) => s.available) || p.models[0].skus[0]).price

/** Bandeau météo de la fiche : la page s'adapte au temps qu'il fera demain */
export function WeatherBanner({ p }) {
  const w = useWeather()
  const [editing, setEditing] = useState(false)
  const [city, setCity] = useState('')
  const adv = weatherAdvice(p, catalog, w)
  const showForm = editing || w.status !== 'ok'

  const submit = (e) => {
    e.preventDefault()
    setEditing(false)
    chooseCity(city)
  }

  return (
    <section className={`weather ${adv ? `w-${adv.tag}` : 'w-idle'}`} aria-label="Conseils selon la météo" aria-live="polite">
      {w.status === 'ok' && adv && !editing ? (
        <div className="weather-ok">
          <div className="weather-icon" aria-hidden="true">
            {describe(adv.day.code).icon}
          </div>
          <div className="weather-body">
            <p className="weather-title">
              {adv.title}
              {w.place?.demo && <span className="weather-demo">Météo simulée</span>}
            </p>
            <p className="weather-text">{adv.text}</p>
            {adv.picks.length > 0 && (
              <ul className="weather-picks" aria-label="Utile avec cette météo">
                {adv.picks.map((x) => (
                  <li key={x.id}>
                    <a href={`#${x.slug}`}>{x.name}</a>
                    <span className="muted">{euros(priceOf(x))}</span>
                    <button className="btn-ghost" onClick={() => cart.add(x, defaultSize(x))} aria-label={`Ajouter ${x.name} au panier`}>
                      + Ajouter
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="weather-tools">
            {w.now?.temp != null && !w.place?.demo && (
              <p className="weather-now">
                Maintenant : {Math.round(w.now.temp)} °C {describe(w.now.code).icon}
              </p>
            )}
            <button className="link-btn" onClick={() => setEditing(true)}>
              Changer de ville
            </button>
            <button className="link-btn" onClick={resetWeather}>
              Ne plus utiliser la météo
            </button>
          </div>
        </div>
      ) : (
        <div className="weather-ask">
          <p className="weather-title">
            <span aria-hidden="true">🌤️ </span>
            {w.status === 'loading' ? 'Je regarde le ciel…' : 'Adaptez cette fiche à la météo de demain'}
          </p>
          {w.msg && <p className="weather-msg">{w.msg}</p>}
          {showForm && w.status !== 'loading' && (
            <div className="weather-form">
              <button className="btn-primary sm" onClick={() => (setEditing(false), locate())}>
                <span aria-hidden="true">📍</span> Utiliser ma position
              </button>
              <form onSubmit={submit} className="weather-city">
                <label htmlFor="w-city" className="sr-only">
                  Votre ville
                </label>
                <input id="w-city" list="w-cities" value={city} onChange={(e) => setCity(e.target.value)} placeholder="ou tapez une ville" autoComplete="off" />
                <datalist id="w-cities">
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name} />
                  ))}
                </datalist>
                <button className="btn-ghost" disabled={!city.trim()}>
                  OK
                </button>
              </form>
              <p className="weather-sim">
                <span className="muted">Ou simulez :</span>
                {DEMO_LIST.map(([k, icon, label]) => (
                  <button key={k} className="w-chip" onClick={() => (setEditing(false), simulate(k))}>
                    <span aria-hidden="true">{icon}</span> {label}
                  </button>
                ))}
              </p>
            </div>
          )}
          <p className="weather-privacy muted">Votre position sert seulement à demander la météo à Open-Meteo, elle n’est pas enregistrée ailleurs.</p>
        </div>
      )}
    </section>
  )
}
