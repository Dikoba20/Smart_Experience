import { useEffect, useRef } from 'react'
import { cart, useCart, useDrawer, cartCount, cartTotal, FREE_SHIPPING } from '../cart.js'
import { bySlug } from '../data/catalog.js'
import { euros } from '../engine/adapt.js'
import { ProductVisual } from './Visual.jsx'
import { requireLogin, useAccount } from '../account.js'

const shippingOf = (subtotal) => (subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : 4.99)

// Barre de progression vers la livraison offerte
function FreeShipping({ subtotal }) {
  const left = FREE_SHIPPING - subtotal
  return (
    <div className="ship-meter">
      <p>{left > 0 ? <>Plus que <strong>{euros(left)}</strong> pour la livraison offerte</> : <>Bravo, <strong>la livraison est offerte</strong> !</>}</p>
      <span aria-hidden="true">
        <i style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} />
      </span>
    </div>
  )
}

function Lines({ items, compact, last }) {
  return (
    <ul className={`cart-lines ${compact ? 'compact' : ''}`}>
      {items.map((i) => {
        const e = bySlug[i.slug]
        return (
          <li key={i.id} className={`cart-line ${i.id === last ? 'just-added' : ''}`}>
            {i.accessory ? (
              <span className="visual visual-sm acc-visual" aria-hidden="true">
                ✦
              </span>
            ) : (
              e && <ProductVisual p={e.p} extra={e.extra} size="sm" />
            )}
            <div className="cart-info">
              <p className="brand">{i.brand}</p>
              <a href={`#${i.slug}`} className="cart-name" onClick={() => cart.close()}>
                {i.name}
              </a>
              <p className="muted">Taille : {i.size}</p>
              <div className="qty" role="group" aria-label={`Quantité de ${i.name}`}>
                <button onClick={() => cart.setQty(i.id, i.qty - 1)} aria-label="Retirer un">
                  −
                </button>
                <span aria-live="polite">{i.qty}</span>
                <button onClick={() => cart.setQty(i.id, i.qty + 1)} aria-label="Ajouter un">
                  +
                </button>
              </div>
            </div>
            <div className="cart-side">
              <p className="cart-price">{euros(i.price * i.qty)}</p>
              <button className="cart-remove" onClick={() => cart.remove(i.id)} aria-label={`Supprimer ${i.name}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                </svg>
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

// Mini-panier qui glisse depuis la droite
export function MiniCart() {
  const items = useCart()
  const { open, last } = useDrawer()
  const closeRef = useRef(null)
  const subtotal = cartTotal(items)

  useEffect(() => {
    if (!open) return
    const back = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && cart.close()
    addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
      back?.focus?.()
    }
  }, [open])

  return (
    <div className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-veil" onClick={() => cart.close()} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-t">
        <header className="drawer-head">
          <h2 id="drawer-t">
            {last ? 'Ajouté au panier' : 'Mon panier'} <span className="muted">({cartCount(items)})</span>
          </h2>
          <button ref={closeRef} className="round" onClick={() => cart.close()} aria-label="Fermer le panier">
            ✕
          </button>
        </header>
        {items.length ? (
          <>
            <FreeShipping subtotal={subtotal} />
            <div className="drawer-body">
              <Lines items={items} compact last={last} />
            </div>
            <footer className="drawer-foot">
              <p className="row total">
                <span>Sous-total</span>
                <span>{euros(subtotal)}</span>
              </p>
              <a className="btn-primary" href="#panier" onClick={() => cart.close()}>
                Commander
              </a>
              <button className="btn-ghost" onClick={() => cart.close()}>
                Continuer mes achats
              </button>
            </footer>
          </>
        ) : (
          <div className="drawer-empty">
            <p>Votre panier est vide.</p>
            <a className="btn-primary" href="#catalogue" onClick={() => cart.close()}>
              Découvrir le catalogue
            </a>
          </div>
        )}
      </aside>
    </div>
  )
}

// Page panier complète
export function Cart() {
  const items = useCart()
  const { user } = useAccount()
  const subtotal = cartTotal(items)
  const shipping = shippingOf(subtotal)

  if (!items.length) {
    return (
      <div className="cart cart-empty">
        <h1>Votre panier est vide</h1>
        <p className="lead">Parcourez le catalogue et ajoutez vos équipements.</p>
        <a className="btn-primary" href="#catalogue">
          Voir le catalogue
        </a>
      </div>
    )
  }

  return (
    <div className="cart">
      <h1>
        Mon panier <span className="muted">({cartCount(items)} article{cartCount(items) > 1 ? 's' : ''})</span>
      </h1>
      <div className="cart-grid">
        <div>
          <FreeShipping subtotal={subtotal} />
          <Lines items={items} />
        </div>
        <aside className="cart-summary" aria-label="Récapitulatif">
          <h2>Récapitulatif</h2>
          <p className="row">
            <span>Sous-total</span>
            <span>{euros(subtotal)}</span>
          </p>
          <p className="row">
            <span>Livraison</span>
            <span>{shipping ? euros(shipping) : 'Offerte'}</span>
          </p>
          <p className="row total">
            <span>Total</span>
            <span>{euros(subtotal + shipping)}</span>
          </p>
          <button className="btn-primary" onClick={() => (user ? (location.hash = 'commande') : requireLogin('panier'))}>
            Valider ma commande
          </button>
          <p className="hint account-hint">
            {user ? (
              <>Connecté·e en tant que <strong>{user.firstName}</strong>. <a href="#compte">Mon compte</a></>
            ) : (
              <>Un compte est demandé pour commander. <a href="#connexion" onClick={() => requireLogin('panier')}>Se connecter</a> ou <a href="#inscription" onClick={(e) => (e.preventDefault(), requireLogin('panier'), (location.hash = 'inscription'))}>créer un compte</a> en 30 secondes.</>
            )}
          </p>
          <p className="hint">🔒 Paiement sécurisé · Retours gratuits sous 365 jours</p>
        </aside>
      </div>
    </div>
  )
}
