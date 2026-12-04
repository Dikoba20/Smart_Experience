# Smart Experience : la fiche produit caméléon

Projet de la Nuit de l'Info 2026, défi Decathlon Digital « La Description Produit Caméléon ».

Smart Experience est une boutique de sport de 121 articles dans 10 univers. Chaque fiche produit s'adapte au visiteur : à son niveau (débutant, confirmé, expert), à la complexité du produit, à sa taille et sa pointure, et même à la météo de demain chez lui.

## Liens

- **Site en ligne :** https://smart-experience.vercel.app/
- **Code source :** https://github.com/Dikoba20/Smart_Experience
- **Thème national (musée des réussites 2006-2046) :** https://memoire2046.vercel.app, code sur https://github.com/Abderahman-MZ/memoire2046. Un lien est aussi en pied de page de la boutique.

## Lancer le projet

Il faut [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
git clone https://github.com/Dikoba20/Smart_Experience.git
cd Smart_Experience
npm install
npm run dev
```

Ouvrez ensuite http://localhost:5173 dans votre navigateur.

Pour construire la version en ligne : `npm run build` (le résultat est dans `dist/`), puis `npm run preview` pour la tester.

### IA Claude (optionnelle)

Le site marche entièrement sans clé. Pour activer les réponses générées par Claude en local :

1. Copiez `.env.example` en `.env`.
2. Collez votre clé Anthropic : `ANTHROPIC_API_KEY=...`
3. Relancez `npm run dev`.

La clé reste côté serveur (`ai-server.js`, branché sur le serveur de Vite). Elle n'est jamais envoyée au navigateur, et `.env` est exclu du dépôt. Sur le site en ligne, il n'y a pas de serveur : l'assistant utilise automatiquement le moteur local.

## Ce que fait le site

- **Fiches caméléon :** un produit simple (des chaussettes) garde une page courte. Un produit technique (un vélo gravel) affiche la géométrie, un simulateur et un vocabulaire précis. La fiche se réécrit selon le niveau choisi.
- **Assistant conversationnel :** texte et voix (français), il répond aux questions sur la taille, la couleur, le prix, l'entretien, la réparation, la météo, etc., et peut régler la fiche (par exemple la taille pour 182 cm).
- **Météo en direct :** avec la position ou une ville, la fiche affiche la météo de demain (Open-Meteo, gratuit et sans clé), des conseils et les accessoires utiles. Une simulation (pluie, froid, chaleur, vent, neige) sert pour la démo hors ligne.
- **Léon, la mascotte caméléon :** dessinée en SVG, elle change de couleur selon l'univers, de tenue selon le sport, réagit au panier, au niveau et à la météo.
- **Comptes et commande :** un compte est demandé pour valider le panier, puis livraison, adresse et confirmation. Le profil (niveau, taille, pointure, ville, sports) préremplit les fiches.
- **Accessibilité :** lecture à voix haute, texte agrandi et aéré, contraste élevé, lecture épurée, navigation au clavier.

## Commentaires sur la réalisation

### Choix techniques

- **React + Vite**, sans framework CSS ni bibliothèque d'interface : un seul fichier de style, des polices système et peu de dépendances, pour un site léger (éco-conception).
- **Site statique :** pas de base de données ni de serveur en production. Il s'héberge gratuitement sur Vercel (`vercel.json`) ou Netlify (`netlify.toml`).
- **Données :** les deux fiches JSON officielles de Decathlon (chaussettes et vélo) sont réduites à l'utile par `scripts/extract.mjs`. Le reste du catalogue est un jeu de démonstration au même format, produit par `scripts/demo-catalog.mjs`.
- **Moteur d'adaptation local** (`src/engine/`) : un score de complexité choisit la mise en page, un glossaire vulgarise les termes selon le niveau, et chaque section n'apparaît que si les données permettent de la remplir.
- **Comptes de démonstration dans le navigateur** (`src/account.js`) : stockés en `localStorage`, mot de passe haché en SHA-256 avec sel, jamais gardé en clair. Un compte n'existe donc que dans le navigateur où il a été créé.

### Usage de l'IA

- **Dans le produit :** l'assistant repose d'abord sur un moteur local sans IA générative (`src/engine/chat.js`) : il détecte l'intention avec des synonymes, tolère les fautes de frappe (distance de Levenshtein) et le langage parlé, puis cherche la réponse dans toute la fiche. Il répond honnêtement quand il ne sait pas. Claude (API Anthropic) est une option qui reformule les fiches et enrichit la conversation, toujours à partir des données réelles du produit pour éviter les inventions.
- **Pour développer :** nous avons utilisé Claude Code comme assistant de programmation pour écrire et relire une grande partie du code, générer le catalogue de démonstration et préparer la mise en ligne. Les choix de fonctionnalités et les tests dans le navigateur ont été faits par l'équipe.

### Difficultés rencontrées

- **Garder l'IA optionnelle :** il fallait que le site marche sans clé et que la clé ne soit jamais visible dans le navigateur. D'où le petit serveur local et le repli automatique sur le moteur local.
- **Un assistant qui répond à tout sans IA :** les questions réelles sont pleines de fautes et de tournures orales. Il a fallu un système d'intentions par score, avec synonymes et correction des fautes.
- **Un catalogue crédible avec seulement deux fiches officielles :** nous avons généré un catalogue de démonstration au même format que les données Decathlon.
- **Les comptes sans serveur :** une vraie authentification n'était pas possible en une nuit. Les comptes restent donc dans le navigateur, ce qui suffit pour la démonstration.
- **Le temps :** le projet a été construit par étapes successives pendant la nuit, puis regroupé et mis en ligne sur Vercel.

## Structure du code

```
src/
  App.jsx               routes, en-tête, pied de page
  account.js            comptes et commandes (localStorage)
  cart.js               panier
  components/           Home, Sections, BuyBox, Cart, Chat, Mascot, Weather, Account...
  engine/               adapt, profile, smart, chat, weather, llm
  data/                 products.json, enrichissements
scripts/                génération et extraction des données
ai-server.js            serveur IA optionnel (développement seulement)
DEMO.md                 déroulé de la démo de 2 min 30
```
