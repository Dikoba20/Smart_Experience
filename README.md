# Smart Experience : la fiche produit caméléon

Nuit de l'Info 2026, défi Decathlon « Description Produit Caméléon ». React + Vite.

```bash
npm install
npm run dev          # http://localhost:5173
```

## Données
- `data/raw/chaussettes.json`, `data/raw/velo.json` : les deux JSON officiels fournis par Decathlon.
- `scripts/demo-catalog.mjs` : génère `data/raw/demo-catalog.json`, 64 articles de **démonstration** (8 univers) au même format, et leurs enrichissements.
- `scripts/extract.mjs` : réduit tous les JSON à l'utile dans `src/data/products.json`.

Après une modification des données : `node scripts/demo-catalog.mjs` puis `node scripts/extract.mjs`.

## Moteur
- `src/engine/profile.js` : score de complexité → interface Essentiel (< 5), Équilibrée (5 à 9) ou Technique (≥ 9). Une section n'apparaît que si les données permettent de la remplir.
- `src/engine/adapt.js` : vulgarisation selon le niveau (glossaire), synthèse audio.
- `src/engine/llm.js` : réécriture optionnelle par l'API Claude (clé saisie par l'utilisateur).

## Mise en ligne (Vercel ou Netlify)
Le site est statique : `npm run build` produit le dossier `dist`. `vercel.json` et `netlify.toml` sont déjà réglés.
L'IA Claude (`ai-server.js`) ne tourne qu'avec `npm run dev` et une clé dans `.env` (jamais commité). En ligne, le site utilise automatiquement le moteur local : tout fonctionne sans clé.

## Thème national
Lien en pied de page vers le musée Mémoire 2046 : https://memoire2046.vercel.app
