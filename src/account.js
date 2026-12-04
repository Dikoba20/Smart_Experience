// Comptes clients de DÉMONSTRATION, sans serveur.
// Tout reste dans ce navigateur (localStorage) : rien n'est envoyé nulle part.
// Le mot de passe n'est jamais stocké en clair : on garde seulement son empreinte SHA-256 salée.
import { useSyncExternalStore } from 'react'

const USERS = 'se-comptes'
const SESSION = 'se-session'
const RETURN = 'se-retour'

const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d
  } catch {
    return d
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* navigation privée : le compte ne survivra pas au rechargement */
  }
}

let users = read(USERS, {})
let email = read(SESSION, null)
const subs = new Set()
let snap = null
const emit = () => {
  snap = null
  subs.forEach((f) => f())
}
const current = () => {
  if (!snap) snap = { user: email && users[email] ? users[email] : null }
  return snap
}
export const useAccount = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    current,
    current,
  )
export const getUser = () => current().user

/* ---------- Mot de passe : empreinte SHA-256 salée ---------- */
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
async function digest(salt, password) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  // crypto.subtle n'existe qu'en https ou sur localhost : sinon (adresse 10.x.x.x du réseau), même calcul en JavaScript
  return crypto?.subtle ? hex(await crypto.subtle.digest('SHA-256', data)) : hex(sha256(data))
}

// SHA-256 en JavaScript pur (FIPS 180-4), donne exactement le même résultat que crypto.subtle
function sha256(bytes) {
  const K = []
  const H = []
  const frac = (x) => ((x - Math.floor(x)) * 2 ** 32) >>> 0
  for (let n = 2, i = 0; i < 64; n++) {
    let prime = true
    for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false
    if (!prime) continue
    if (i < 8) H[i] = frac(n ** (1 / 2))
    K[i++] = frac(n ** (1 / 3))
  }
  const len = bytes.length
  const total = (((len + 9 + 63) >> 6) << 6)
  const m = new Uint8Array(total)
  m.set(bytes)
  m[len] = 0x80
  const view = new DataView(m.buffer)
  view.setUint32(total - 8, Math.floor((len * 8) / 2 ** 32))
  view.setUint32(total - 4, (len * 8) >>> 0)
  const w = new Uint32Array(64)
  const rotr = (x, r) => (x >>> r) | (x << (32 - r))
  for (let o = 0; o < total; o += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(o + t * 4)
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3)
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10)
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) >>> 0
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0
      h = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }
    ;[a, b, c, d, e, f, g, h].forEach((v, i) => (H[i] = (H[i] + v) >>> 0))
  }
  const out = new DataView(new ArrayBuffer(32))
  H.forEach((v, i) => out.setUint32(i * 4, v))
  return out.buffer
}
const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)))
const clean = (e) => e.trim().toLowerCase()

export const EMPTY_PROFILE = { level: null, height: '', shoe: '', city: '', sports: [] }

export async function register({ firstName, lastName = '', mail, password }) {
  const key = clean(mail)
  if (!firstName.trim()) throw new Error('Indiquez votre prénom.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) throw new Error('Cette adresse e-mail ne semble pas valide.')
  if (password.length < 8) throw new Error('Le mot de passe doit faire au moins 8 caractères.')
  if (users[key]) throw new Error('Un compte existe déjà avec cette adresse. Connectez-vous.')
  const salt = newSalt()
  users = {
    ...users,
    [key]: { firstName: firstName.trim(), lastName: lastName.trim(), email: key, salt, hash: await digest(salt, password), created: Date.now(), profile: { ...EMPTY_PROFILE }, orders: [], addresses: [] },
  }
  write(USERS, users)
  email = key
  write(SESSION, key)
  emit()
  return users[key]
}

export async function login(mail, password) {
  const u = users[clean(mail)]
  // Même message dans les deux cas : on ne révèle pas si l'adresse existe
  if (!u || (await digest(u.salt, password)) !== u.hash) throw new Error('E-mail ou mot de passe incorrect.')
  email = u.email
  write(SESSION, email)
  emit()
  return u
}

export function logout() {
  email = null
  try {
    localStorage.removeItem(SESSION)
  } catch {
    /* rien */
  }
  emit()
}

function patch(fn) {
  if (!email || !users[email]) return
  users = { ...users, [email]: fn(users[email]) }
  write(USERS, users)
  emit()
}
export const updateProfile = (p) => patch((u) => ({ ...u, profile: { ...u.profile, ...p } }))
export const updateIdentity = (p) => patch((u) => ({ ...u, ...p }))
export function deleteAccount() {
  if (!email) return
  const { [email]: _, ...rest } = users
  users = rest
  write(USERS, users)
  logout()
}

export function addOrder(order) {
  const id = `SE-${Date.now().toString(36).toUpperCase().slice(-6)}`
  patch((u) => ({
    ...u,
    orders: [{ ...order, id, date: new Date().toISOString() }, ...u.orders],
    addresses: order.address ? [order.address, ...u.addresses.filter((a) => JSON.stringify(a) !== JSON.stringify(order.address))].slice(0, 3) : u.addresses,
  }))
  return id
}

/* ---------- Où revenir après la connexion ---------- */
export function requireLogin(back) {
  try {
    sessionStorage.setItem(RETURN, back)
  } catch {
    /* rien */
  }
  location.hash = 'connexion'
}
export function takeReturn() {
  try {
    const r = sessionStorage.getItem(RETURN)
    sessionStorage.removeItem(RETURN)
    return r
  } catch {
    return null
  }
}

// Synchronise plusieurs onglets ouverts
addEventListener('storage', (e) => {
  if (e.key === USERS || e.key === SESSION) {
    users = read(USERS, {})
    email = read(SESSION, null)
    emit()
  }
})
