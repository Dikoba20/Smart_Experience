# Démo Smart Experience : 2 minutes 30

Avant de commencer :
- Lancez `npm run dev` et ouvrez http://localhost:5173 dans Chrome.
- Videz le panier, déconnectez-vous (initiale en haut à droite, puis « Me déconnecter »), choisissez le niveau « Je débute » (bouton avec le bonhomme, en haut à droite).
- Sur une fiche, cliquez sur « Ne plus utiliser la météo » si une ville est déjà choisie.
- Autorisez la position dans Chrome, ou prévoyez de taper une ville. Sans internet, utilisez les boutons « Simulez ».
- Mettez la fenêtre en plein écran.

---

## 0:00 – 0:15 · L'accueil et Léon

**À l'écran :** la page d'accueil. Léon, le caméléon, est en bas à gauche.

**À dire :**
> « Voici Smart Experience, une boutique de sport de 121 articles dans 10 univers. Le défi : une fiche produit caméléon. Alors notre guide est un caméléon : voici Léon. »

**À faire :** cliquez sur Léon : il se présente dans une bulle. Descendez au bloc bleu « Recommandé pour vous », cliquez sur « Je suis expert » puis « Je débute ».

> « Dès l'accueil, la sélection change avec mon niveau. »

---

## 0:15 – 0:35 · Un produit simple : les chaussettes

**À faire :** tapez « chaussettes » dans la recherche, appuyez sur Entrée et ouvrez les **Chaussettes de sport hautes RS 100**.

> « Pour un produit simple, la page reste courte. Et Léon a changé de couleur : vert calme, avec un bandeau de tennis. »

**Montrez :**
1. L'**Assistant Smart** : Léon en est l'avatar. La fiche est réécrite pour un débutant.
2. Tapez la pointure **42** dans le bloc d'achat : la taille 39/42 est choisie toute seule.
3. **Ajouter au panier** : Léon saute de joie et sort la langue, le mini-panier s'ouvre. Fermez-le.

---

## 0:35 – 1:15 · Un produit technique : le vélo gravel

**À faire :** ouvrez le **Vélo gravel GRVL AF** (bouton « Voir le vélo gravel » sur l'accueil).

> « Pour un vélo à 1 150 €, la page devient technique : interface sombre, géométrie, simulateur. Léon aussi passe en mode technique : couleur graphite, casque et viseur. »

**Montrez :**
1. **Assistant en mode débutant** : « Ce modèle vise un niveau confirmé » et un vélo plus simple est proposé.
2. **Changez de niveau** pour « Je suis expert » : Léon réagit dans sa bulle (« Mode expert : je sors les chiffres bruts ! ») et la fiche se réécrit.
3. **Parlez à l'assistant** : cliquez sur le micro et dites « Je mesure 182 centimètres, quelle taille ? ». Léon bouge la bouche pendant qu'il répond « taille L ». Cliquez sur « Régler la fiche sur 182 cm ».

---

## 1:15 – 1:40 · La météo en direct (ce qui nous démarque)

**À faire :** remontez sous la photo du vélo, jusqu'au bandeau « Adaptez cette fiche à la météo de demain ». Cliquez sur **📍 Utiliser ma position** (ou tapez votre ville).

> « La boutique regarde la vraie météo de demain, chez vous, avec Open-Meteo, un service gratuit et sans clé. »

**Montrez :**
1. Le bandeau : « Demain à Lille : pluie… », avec les conseils (freiner plus tôt, baisser la pression des pneus) et les articles utiles (éclairage, veste).
2. **Léon sort son parapluie** et la pluie tombe autour de lui.
3. Dans **Accessoires**, ceux utiles demain passent en premier avec le badge « Utile demain : pluie ».
4. Demandez à l'assistant : **« Est-ce que je peux rouler demain ? »**. Il répond avec la météo et un conseil.
5. Pas de pluie demain ? Cliquez sur « Changer de ville » puis **🌧️ Pluie** ou **🥶 Froid** : la fiche, Léon et l'assistant s'adaptent (la mention « Météo simulée » reste affichée).

> « Même produit, autre lecteur, autre météo : la fiche s'adapte aux trois. »

---

## 1:40 – 1:55 · Accessibilité

**À faire :** cliquez sur l'**œil** en haut à droite.

1. Activez **Lecture épurée** : il ne reste que l'essentiel, Léon s'efface. Désactivez-la.
2. Cliquez sur **▶ Écouter la page** : la fiche est lue à voix haute. Arrêtez la lecture.

> « Tout marche au clavier, et si l'ordinateur demande moins d'animations, Léon reste immobile. »

---

## 1:55 – 2:20 · Compte client et commande

**À faire :** ouvrez le panier (icône sac) puis **Commander**, et cliquez sur **Valider ma commande**.

> « Pour commander, il faut un compte, comme dans une vraie boutique. »

1. La page de connexion s'ouvre. Choisissez **Je crée un compte** : prénom, e-mail, mot de passe (8 caractères). On revient tout seul au panier, et Léon dit « Bonjour » avec le prénom.
2. **Valider ma commande** : choisissez le point relais, tapez une adresse, puis **Confirmer la commande**.
3. Cliquez sur l'**initiale** en haut à droite : la commande est dans l'historique. Remplissez la pointure (42) et le niveau, puis **Enregistrer** : la fiche des chaussettes choisit déjà la bonne taille.

> « Tout reste dans le navigateur, le mot de passe est haché : aucune donnée n'est envoyée. »

---

## 2:20 – 2:30 · Conclusion

> « En résumé : une seule page produit, qui s'adapte à l'article, au niveau, à la météo, au profil et aux besoins de chacun. Tout tourne dans le navigateur, sans clé. Si une clé d'IA est ajoutée, Claude peut prendre le relais pour la rédaction. Merci ! »

---

### Si le jury pose des questions

- **« Où est l'IA ? »** Le moteur local (`src/engine/smart.js` et `src/engine/chat.js`) réécrit le texte selon le niveau, explique les termes, juge si le produit correspond au niveau, résume les avis et comprend les questions, même avec des fautes. Avec une clé dans `.env`, Claude rédige les réponses via le serveur de Vite. La clé ne passe jamais par le navigateur.
- **« D'où vient la météo ? »** De l'API Open-Meteo (`src/engine/weather.js`), gratuite et sans clé. La position sert seulement à cette demande et n'est envoyée nulle part ailleurs. Si la position est refusée, on tape une ville. Sans réseau, un message le dit et la simulation reste disponible.
- **« Et Léon ? »** Un dessin original en SVG (`src/components/Mascot.jsx`). Sa couleur suit l'univers du produit, sa tenue suit le sport, ses accessoires suivent la météo. Il réagit au panier, au niveau et à l'assistant.
- **« Comment la page choisit sa forme ? »** Un score calculé depuis les données : prix, niveau, nombre de caractéristiques, matériel ou textile, présence d'une géométrie. Une section n'apparaît que si les données permettent de la remplir.
- **« Et les comptes ? »** Une démo sans serveur (`src/account.js`) : les comptes restent dans le navigateur (localStorage), le mot de passe est haché en SHA-256 avec un sel, jamais stocké en clair. Le profil (niveau, taille, pointure, ville, sports) préremplit les guides de taille, la météo et la sélection d'accueil.
- **« Les données sont-elles réelles ? »** Les fiches chaussettes et vélo viennent du jeu de données officiel. Les autres articles et les avis servent à la démonstration.
