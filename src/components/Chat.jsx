import { useEffect, useRef, useState } from 'react'
import { answer, detectIntent, SUGGESTIONS } from '../engine/chat.js'
import { weatherNote } from '../engine/weather.js'
import { mascot } from './Mascot.jsx'
import { chatWithAI } from '../engine/llm.js'
import { cart } from '../cart.js'
import { getUser } from '../account.js'

// Reconnaissance vocale (Chrome, Edge) : absente de Firefox, on le gère proprement
const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

function frenchVoice() {
  const voices = speechSynthesis.getVoices()
  return voices.find((v) => v.lang === 'fr-FR' && /google|natural|online/i.test(v.name)) || voices.find((v) => v.lang?.startsWith('fr'))
}

function say(text, onEnd) {
  if (!canSpeak) return onEnd?.()
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'fr-FR'
  u.rate = 1.02
  const v = frenchVoice()
  if (v) u.voice = v
  u.onstart = () => mascot.talk(true)
  u.onend = u.onerror = () => (mascot.talk(false), onEnd?.())
  speechSynthesis.speak(u)
}

/**
 * Conversation avec l'Assistant Smart : texte ou voix.
 * Les réponses viennent de Claude si une clé est configurée, sinon du moteur local.
 * Les actions (taille, panier, niveau, section) sont toujours calculées localement.
 */
export function Chat({ p, extra, level, setLevel, setHeight, catalog, aiOn }) {
  const [msgs, setMsgs] = useState(() => [{ from: 'bot', text: `Bonjour${getUser() ? ` ${getUser().firstName}` : ''} ! Posez-moi vos questions sur ce produit, à l’écrit ou à voix haute.` }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false) // conversation continue à voix haute
  const [interim, setInterim] = useState('')
  const listRef = useRef(null)
  const recRef = useRef(null)
  const voiceRef = useRef(false)
  const busy = useRef(false)
  const silent = useRef(0)

  useEffect(() => {
    voiceRef.current = voiceMode
  }, [voiceMode])
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing, interim])
  // On coupe micro et voix en quittant la fiche
  useEffect(
    () => () => {
      recRef.current?.abort()
      if (canSpeak) speechSynthesis.cancel()
      mascot.talk(false)
    },
    [],
  )

  const runAction = (a) => {
    if (a.type === 'level') setLevel(a.value)
    else if (a.type === 'height') {
      setHeight(a.value)
      document.querySelector('.buybox')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (a.type === 'accessory') cart.addAccessory(a.item, p)
    else if (a.type === 'cart') document.querySelector('.buybox .btn-primary')?.click()
    else if (a.type === 'drawer') cart.open()
    else if (a.type === 'open') location.hash = a.slug
    else if (a.type === 'scroll') document.querySelector(a.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function ask(question, spoken = false) {
    const q = question.trim()
    if (!q || busy.current) return
    busy.current = true
    setInput('')
    setInterim('')
    const history = msgs.filter((m) => m.from !== 'bot' || m.text).slice(-8)
    setMsgs((m) => [...m, { from: 'me', text: q }])
    setTyping(true)
    mascot.say('think')

    const local = answer(q, { p, extra, level, catalog })
    let text = local.text
    let byAI = false
    const started = Date.now()
    // La météo et les actions restent calculées localement (données fraîches du navigateur)
    if (aiOn && detectIntent(q).intent !== 'meteo') {
      try {
        text = await chatWithAI(p, { ...extra, meteo: weatherNote() }, level, history, q)
        byAI = true
      } catch {
        // le moteur local prend le relais
      }
    }
    // Un petit temps « en train d'écrire » pour que la réponse paraisse naturelle
    await new Promise((r) => setTimeout(r, Math.max(0, 450 + Math.min(text.length * 6, 700) - (Date.now() - started))))
    setTyping(false)
    const auto = local.actions.filter((a) => a.auto)
    const buttons = local.actions.filter((a) => !a.auto)
    setMsgs((m) => [...m, { from: 'bot', text, actions: buttons, byAI }])
    auto.forEach(runAction)
    busy.current = false

    if (spoken || voiceRef.current) {
      say(text, () => {
        if (voiceRef.current) listen(true)
      })
    } else {
      // Réponse écrite : Léon « parle » le temps de la lire
      mascot.talk(true)
      setTimeout(() => mascot.talk(false), Math.min(3200, 600 + text.length * 25))
    }
  }

  function listen(fromLoop = false) {
    if (!Recognition) return
    if (listening && !fromLoop) {
      recRef.current?.stop()
      return
    }
    if (canSpeak) speechSynthesis.cancel()
    const rec = new Recognition()
    rec.lang = 'fr-FR'
    rec.interimResults = true
    rec.maxAlternatives = 1
    let finalText = ''
    rec.onresult = (e) => {
      let live = ''
      for (const r of e.results) {
        if (r.isFinal) finalText = r[0].transcript
        else live += r[0].transcript
      }
      setInterim(finalText || live)
    }
    rec.onerror = (e) => {
      setListening(false)
      setInterim('')
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setVoiceMode(false)
        setMsgs((m) => [...m, { from: 'bot', text: 'Je n’ai pas accès au micro. Autorisez-le dans la barre d’adresse du navigateur, puis réessayez.' }])
      }
    }
    rec.onend = () => {
      setListening(false)
      if (finalText) {
        silent.current = 0
        ask(finalText, true)
      } else {
        setInterim('')
        // Silence en mode conversation : on réécoute, puis on se met en pause après 2 silences
        if (voiceRef.current && fromLoop) {
          if (++silent.current >= 3) {
            silent.current = 0
            setVoiceMode(false)
            voiceRef.current = false
            setMsgs((m) => [...m, { from: 'bot', text: 'Je mets la conversation vocale en pause. Touchez « Conversation à voix haute » pour reprendre.' }])
          } else setTimeout(() => voiceRef.current && listen(true), 300)
        }
      }
    }
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  const toggleVoiceMode = () => {
    const next = !voiceMode
    setVoiceMode(next)
    voiceRef.current = next
    if (next) say('Je vous écoute.', () => listen(true))
    else {
      recRef.current?.abort()
      if (canSpeak) speechSynthesis.cancel()
      setListening(false)
    }
  }

  return (
    <div className="chat" aria-label="Discuter avec l’assistant">
      <div className="chat-head">
        <p className="chat-title">Une question ? Demandez-moi.</p>
        {Recognition && (
          <button className={`voice-mode ${voiceMode ? 'on' : ''}`} aria-pressed={voiceMode} onClick={toggleVoiceMode}>
            <span className="voice-dot" aria-hidden="true" />
            {voiceMode ? 'Conversation vocale active' : 'Conversation à voix haute'}
          </button>
        )}
      </div>

      <ol className="chat-log" ref={listRef} role="log" aria-live="polite">
        {msgs.map((m, i) => (
          <li key={i} className={`bubble ${m.from}`}>
            <p>{m.text}</p>
            {m.actions?.length > 0 && (
              <div className="bubble-actions">
                {m.actions.map((a) => (
                  <button key={a.label} onClick={() => runAction(a)}>
                    {a.label}
                  </button>
                ))}
              </div>
            )}
            {m.from === 'bot' && i > 0 && (
              <span className="bubble-meta">
                {m.byAI ? 'Claude' : 'Moteur local'}
                {canSpeak && (
                  <button className="bubble-say" onClick={() => say(m.text)} aria-label="Lire cette réponse à voix haute">
                    🔊
                  </button>
                )}
              </span>
            )}
          </li>
        ))}
        {interim && (
          <li className="bubble me interim">
            <p>{interim}</p>
          </li>
        )}
        {typing && (
          <li className="bubble bot typing" aria-label="L’assistant écrit">
            <i />
            <i />
            <i />
          </li>
        )}
      </ol>

      {msgs.length < 3 && (
        <div className="chat-suggest">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <label htmlFor={`chat-${p.id}`} className="sr-only">
          Votre question
        </label>
        <input
          id={`chat-${p.id}`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? 'Je vous écoute…' : level === 'debutant' ? 'Ex. : je mesure 178 cm, quelle taille ?' : 'Votre question sur ce produit…'}
          autoComplete="off"
        />
        {Recognition ? (
          <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={() => listen()} aria-pressed={listening} aria-label={listening ? 'Arrêter l’écoute' : 'Poser la question à voix haute'}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
        ) : null}
        <button type="submit" className="send" aria-label="Envoyer" disabled={!input.trim()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
      {!Recognition && <p className="hint chat-hint">La dictée vocale n’est pas disponible sur ce navigateur : utilisez Chrome ou Edge pour parler à l’assistant.</p>}
    </div>
  )
}
