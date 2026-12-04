import { useEffect, useMemo, useState } from 'react'
import { addOrder, deleteAccount, login, logout, register, requireLogin, takeReturn, updateIdentity, updateProfile, useAccount } from '../account.js'
import { cart, useCart, cartCount, cartTotal, FREE_SHIPPING } from '../cart.js'
import { catalog } from '../data/catalog.js'
import { euros } from '../engine/adapt.js'
import { chooseCity, CITIES } from '../engine/weather.js'
import { mascot } from './Mascot.jsx'

const LEVELS = [
  ['debutant', 'Je débute'],
  ['intermediaire', 'Je pratique'],
  ['expert', 'Je suis expert'],
]
// Les sports du catalogue, du plus fréquent au plus rare
const SPORTS = (() => {
  const n = {}
  catalog.forEach((e) => e.p.sports.forEach((s) => (n[s] = (n[s] || 0) + 1)))
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([s]) => s)
})()

function DemoNote() {
  return (
    <p className="demo-note" role="note">
      <span aria-hidden="true">🔒</span> Compte de démonstration : tout reste dans ce navigateur, aucune donnée n’est envoyée. Le mot de passe est haché (SHA-256), mais n’utilisez pas un vrai mot de passe.
    </p>
  )
}

/* ---------- Connexion / inscription ---------- */
export function AuthPage({ mode = 'connexion', level }) {
  const [tab, setTab] = useState(mode)
  const [f, setF] = useState({ firstName: '', lastName: '', mail: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await (tab === 'inscription' ? register(f) : login(f.mail, f.password))
      if (tab === 'inscription') updateProfile({ level })
      location.hash = takeReturn() || 'compte'
    } catch (x) {
      setErr(x.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <h1>{tab === 'inscription' ? 'Créer mon compte' : 'Me connecter'}</h1>
      <p className="lead">{tab === 'inscription' ? 'Un compte pour commander, retrouver vos commandes et une boutique qui se souvient de vous.' : 'Connectez-vous pour valider votre panier et retrouver votre profil sportif.'}</p>
      <div className="auth-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'connexion'} onClick={() => (setTab('connexion'), setErr(''))}>
          J’ai un compte
        </button>
        <button role="tab" aria-selected={tab === 'inscription'} onClick={() => (setTab('inscription'), setErr(''))}>
          Je crée un compte
        </button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {tab === 'inscription' && (
          <div className="two">
            <label>
              Prénom
              <input value={f.firstName} onChange={set('firstName')} autoComplete="given-name" required />
            </label>
            <label>
              Nom <span className="muted">(facultatif)</span>
              <input value={f.lastName} onChange={set('lastName')} autoComplete="family-name" />
            </label>
          </div>
        )}
        <label>
          E-mail
          <input type="email" value={f.mail} onChange={set('mail')} autoComplete="email" required />
        </label>
        <label>
          Mot de passe {tab === 'inscription' && <span className="muted">(8 caractères minimum)</span>}
          <input type="password" value={f.password} onChange={set('password')} autoComplete={tab === 'inscription' ? 'new-password' : 'current-password'} minLength={tab === 'inscription' ? 8 : undefined} required />
        </label>
        {err && (
          <p className="form-error" role="alert">
            {err}
          </p>
        )}
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Un instant…' : tab === 'inscription' ? 'Créer mon compte' : 'Me connecter'}
        </button>
      </form>
      <DemoNote />
    </div>
  )
}

/* ---------- Mon compte : profil sportif et commandes ---------- */
export function AccountPage({ setLevel, level }) {
  const { user } = useAccount()
  if (!user) return <AuthPage level={level} />
  return <Account key={user.email} {...{ user, setLevel, level }} />
}

function Account({ user, setLevel, level }) {
  const [saved, setSaved] = useState(false)
  const [pf, setPf] = useState(() => ({ ...user.profile, level: user.profile.level || level }))
  // Le niveau choisi dans l'en-tête se reflète ici
  useEffect(() => setPf((x) => ({ ...x, level })), [level])
  const set = (k) => (e) => (setPf({ ...pf, [k]: e.target.value }), setSaved(false))
  const toggleSport = (s) => (setPf({ ...pf, sports: pf.sports?.includes(s) ? pf.sports.filter((x) => x !== s) : [...(pf.sports || []), s] }), setSaved(false))

  const save = (e) => {
    e.preventDefault()
    const changedCity = pf.city && pf.city !== user.profile.city
    updateProfile(pf)
    if (pf.level) setLevel(pf.level)
    if (changedCity) chooseCity(pf.city)
    setSaved(true)
    mascot.say('happy', 'Profil enregistré : la boutique s’adapte à vous !')
  }

  return (
    <div className="account">
      <header className="account-head">
        <span className="avatar" aria-hidden="true">
          {user.firstName[0].toUpperCase()}
        </span>
        <div>
          <h1>Bonjour {user.firstName} !</h1>
          <p className="muted">{user.email}</p>
        </div>
        <button className="btn-ghost" onClick={() => (logout(), (location.hash = 'accueil'))}>
          Me déconnecter
        </button>
      </header>

      <div className="account-grid">
        <form className="account-card" onSubmit={save}>
          <h2>Mon profil sportif</h2>
          <p className="muted">Ces informations pré-remplissent les guides de taille, la météo et vos recommandations.</p>
          <fieldset className="lvl">
            <legend>Mon niveau</legend>
            {LEVELS.map(([id, label]) => (
              <label key={id} className={pf.level === id ? 'picked' : ''}>
                <input type="radio" name="lvl" value={id} checked={pf.level === id} onChange={set('level')} /> {label}
              </label>
            ))}
          </fieldset>
          <div className="two">
            <label>
              Ma taille <span className="muted">(cm)</span>
              <input type="number" min="90" max="220" value={pf.height || ''} onChange={set('height')} placeholder="ex. 178" />
            </label>
            <label>
              Ma pointure
              <input type="number" min="20" max="50" value={pf.shoe || ''} onChange={set('shoe')} placeholder="ex. 42" />
            </label>
          </div>
          <label>
            Ma ville <span className="muted">(pour la météo)</span>
            <input list="acc-cities" value={pf.city || ''} onChange={set('city')} placeholder="ex. Lille" />
            <datalist id="acc-cities">
              {CITIES.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </label>
          <fieldset className="sports-pick">
            <legend>Mes sports préférés</legend>
            {SPORTS.map((s) => (
              <button type="button" key={s} aria-pressed={!!pf.sports?.includes(s)} onClick={() => toggleSport(s)}>
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
          </fieldset>
          <button className="btn-primary">Enregistrer mon profil</button>
          {saved && (
            <p className="form-ok" role="status">
              ✓ Profil enregistré.
            </p>
          )}
        </form>

        <section className="account-card">
          <h2>Mes commandes</h2>
          {user.orders.length ? (
            <ul className="orders">
              {user.orders.map((o) => (
                <li key={o.id}>
                  <div className="row">
                    <strong>Commande {o.id}</strong>
                    <span>{euros(o.total)}</span>
                  </div>
                  <p className="muted">
                    {new Date(o.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {o.items.reduce((n, i) => n + i.qty, 0)} article(s) · {o.delivery.label}
                  </p>
                  <p className="order-items">{o.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}</p>
                  <span className="badge">Commande de démonstration</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Pas encore de commande. Votre historique apparaîtra ici.</p>
          )}
          <h2 className="mt">Mes informations</h2>
          <IdentityForm user={user} />
          <button
            className="link-btn danger"
            onClick={() => {
              if (confirm('Supprimer ce compte de démonstration et toutes ses données ?')) {
                deleteAccount()
                location.hash = 'accueil'
              }
            }}
          >
            Supprimer mon compte
          </button>
        </section>
      </div>
      <DemoNote />
    </div>
  )
}

function IdentityForm({ user }) {
  const [f, setF] = useState({ firstName: user.firstName, lastName: user.lastName })
  return (
    <form className="identity" onSubmit={(e) => (e.preventDefault(), f.firstName.trim() && updateIdentity({ firstName: f.firstName.trim(), lastName: f.lastName.trim() }))}>
      <div className="two">
        <label>
          Prénom
          <input value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} required />
        </label>
        <label>
          Nom
          <input value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
        </label>
      </div>
      <button className="btn-ghost">Mettre à jour</button>
    </form>
  )
}

/* ---------- Commande : adresse, livraison, confirmation ---------- */
const DELIVERY = [
  { id: 'domicile', label: 'Livraison à domicile', detail: '2 à 3 jours ouvrés', price: 4.99 },
  { id: 'relais', label: 'Point relais', detail: '3 à 4 jours ouvrés', price: 2.99 },
  { id: 'magasin', label: 'Retrait en magasin', detail: 'Prêt en 2 heures', price: 0 },
]

export function Checkout() {
  const { user } = useAccount()
  const items = useCart()
  const subtotal = cartTotal(items)
  const last = user?.addresses?.[0]
  const [a, setA] = useState(() => last || { name: user ? `${user.firstName} ${user.lastName}`.trim() : '', street: '', zip: '', city: user?.profile.city || '' })
  const [mode, setMode] = useState('domicile')
  const [err, setErr] = useState('')
  const d = DELIVERY.find((x) => x.id === mode)
  const shipping = subtotal >= FREE_SHIPPING ? 0 : d.price
  const total = subtotal + shipping
  const needsAddress = mode !== 'magasin'

  useEffect(() => {
    if (!user) requireLogin('commande')
  }, [user])
  if (!user) return null
  if (!items.length)
    return (
      <div className="cart cart-empty">
        <h1>Votre panier est vide</h1>
        <a className="btn-primary" href="#catalogue">
          Voir le catalogue
        </a>
      </div>
    )

  const set = (k) => (e) => setA({ ...a, [k]: e.target.value })
  const confirmOrder = (e) => {
    e.preventDefault()
    if (needsAddress && (!a.name.trim() || !a.street.trim() || !/^\d{5}$/.test(a.zip.trim()) || !a.city.trim())) return setErr('Complétez l’adresse : nom, rue, code postal à 5 chiffres et ville.')
    const id = addOrder({
      items: items.map(({ name, size, qty, price, slug }) => ({ name, size, qty, price, slug })),
      subtotal,
      shipping,
      total,
      delivery: { id: d.id, label: d.label },
      address: needsAddress ? { ...a, name: a.name.trim(), street: a.street.trim(), zip: a.zip.trim(), city: a.city.trim() } : null,
    })
    cart.clear()
    try {
      sessionStorage.setItem('se-derniere-commande', id)
    } catch {
      /* rien */
    }
    mascot.say('happy', 'Commande validée, merci !')
    location.hash = 'confirmation'
  }

  return (
    <form className="checkout" onSubmit={confirmOrder}>
      <h1>Finaliser ma commande</h1>
      <ol className="checkout-steps" aria-label="Étapes">
        <li className="done">Panier</li>
        <li className="now" aria-current="step">Livraison</li>
        <li>Confirmation</li>
      </ol>
      <div className="cart-grid">
        <div>
          <fieldset className="account-card">
            <legend>
              <h2>Mode de livraison</h2>
            </legend>
            {DELIVERY.map((x) => (
              <label key={x.id} className={`ship-opt ${mode === x.id ? 'picked' : ''}`}>
                <input type="radio" name="ship" value={x.id} checked={mode === x.id} onChange={() => setMode(x.id)} />
                <span>
                  <strong>{x.label}</strong>
                  <span className="muted"> · {x.detail}</span>
                </span>
                <span>{subtotal >= FREE_SHIPPING || !x.price ? 'Offert' : euros(x.price)}</span>
              </label>
            ))}
          </fieldset>
          {needsAddress && (
            <fieldset className="account-card">
              <legend>
                <h2>Adresse de livraison</h2>
              </legend>
              {user.addresses?.length > 0 && <p className="muted">Adresse reprise de votre dernière commande.</p>}
              <label>
                Nom complet
                <input value={a.name} onChange={set('name')} autoComplete="name" required />
              </label>
              <label>
                Adresse
                <input value={a.street} onChange={set('street')} autoComplete="street-address" placeholder="ex. 4 boulevard de Mons" required />
              </label>
              <div className="two">
                <label>
                  Code postal
                  <input value={a.zip} onChange={set('zip')} inputMode="numeric" autoComplete="postal-code" pattern="\d{5}" required />
                </label>
                <label>
                  Ville
                  <input value={a.city} onChange={set('city')} autoComplete="address-level2" required />
                </label>
              </div>
            </fieldset>
          )}
          {err && (
            <p className="form-error" role="alert">
              {err}
            </p>
          )}
        </div>
        <aside className="cart-summary" aria-label="Récapitulatif">
          <h2>Récapitulatif</h2>
          <ul className="sum-lines">
            {items.map((i) => (
              <li key={i.id}>
                <span>
                  {i.qty} × {i.name}
                </span>
                <span>{euros(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="row">
            <span>Sous-total ({cartCount(items)})</span>
            <span>{euros(subtotal)}</span>
          </p>
          <p className="row">
            <span>{d.label}</span>
            <span>{shipping ? euros(shipping) : 'Offerte'}</span>
          </p>
          <p className="row total">
            <span>Total</span>
            <span>{euros(total)}</span>
          </p>
          <button className="btn-primary">Confirmer la commande</button>
          <p className="hint">Boutique de démonstration : aucun paiement n’est demandé.</p>
        </aside>
      </div>
    </form>
  )
}

export function Confirmation() {
  const { user } = useAccount()
  const id = useMemo(() => {
    try {
      return sessionStorage.getItem('se-derniere-commande')
    } catch {
      return null
    }
  }, [])
  const o = user?.orders.find((x) => x.id === id) || user?.orders[0]
  if (!o)
    return (
      <div className="cart cart-empty">
        <h1>Aucune commande récente</h1>
        <a className="btn-primary" href="#catalogue">
          Voir le catalogue
        </a>
      </div>
    )
  return (
    <div className="cart cart-done">
      <div className="done-check" aria-hidden="true">
        ✓
      </div>
      <h1>Merci {user.firstName}, votre commande est confirmée !</h1>
      <p className="lead">
        Commande <strong>{o.id}</strong> · {euros(o.total)} · {o.delivery.label}
        {o.address ? ` à ${o.address.city}` : ''}.
      </p>
      <p className="muted">Boutique de démonstration : aucune commande réelle n’a été passée et rien n’a été débité.</p>
      <p className="row-btns">
        <a className="btn-primary" href="#compte">
          Voir mes commandes
        </a>
        <a className="btn-ghost" href="#catalogue">
          Continuer mes achats
        </a>
      </p>
    </div>
  )
}
