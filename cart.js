// Panier : une petite « boutique » partagée par toutes les pages, gardée dans le navigateur
import { useSyncExternalStore } from 'react'

const KEY = 'cameleon-panier'

// Mini-store générique : une valeur + ceux qui l'écoutent
function store(initial) {
  let value = initial
  const listeners = new Set()
  return {
    get: () => value,
    set(next) {
      value = next
      listeners.forEach((l) => l())
    },
    subscribe(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
  }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

const items = store(load())
const ui = store({ open: false, last: null })

function save(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  items.set(next)
}

// Taille proposée par défaut : la première disponible
export const defaultSize = (p) => (p.models[0].skus.find((s) => s.available) || p.models[0].skus[0]).size

// Léon, la mascotte, fête chaque ajout au panier
const cheer = () => window.dispatchEvent(new CustomEvent('se:mascot', { detail: { mood: 'happy', text: 'Ajouté au panier !' } }))

export const cart = {
  add(p, size = defaultSize(p), qty = 1) {
    const list = items.get()
    const sku = p.models[0].skus.find((s) => s.size === size) || p.models[0].skus[0]
    const id = `${p.slug}|${size}`
    const line = list.find((i) => i.id === id)
    if (line) save(list.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)))
    else save([...list, { id, slug: p.slug, name: p.name, brand: p.brand, size, price: sku.price, qty }])
    ui.set({ open: true, last: id })
    cheer()
  },
  // Accessoire conseillé sur une fiche (il n'a pas de page à lui)
  addAccessory(a, parent) {
    const list = items.get()
    const id = `acc|${a.name}`
    if (list.some((i) => i.id === id)) save(list.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)))
    else save([...list, { id, slug: parent.slug, name: a.name, brand: 'Accessoire', size: 'Unique', price: a.price, qty: 1, accessory: true }])
    ui.set({ open: true, last: id })
    cheer()
  },
  setQty(id, qty) {
    const list = items.get()
    save(qty <= 0 ? list.filter((i) => i.id !== id) : list.map((i) => (i.id === id ? { ...i, qty } : i)))
  },
  remove(id) {
    save(items.get().filter((i) => i.id !== id))
  },
  clear() {
    save([])
  },
  open() {
    ui.set({ open: true, last: null })
  },
  close() {
    ui.set({ ...ui.get(), open: false })
  },
}

export const useCart = () => useSyncExternalStore(items.subscribe, items.get)
export const useDrawer = () => useSyncExternalStore(ui.subscribe, ui.get)

export const cartCount = (list) => list.reduce((n, i) => n + i.qty, 0)
export const cartTotal = (list) => list.reduce((n, i) => n + i.qty * i.price, 0)
export const FREE_SHIPPING = 50
