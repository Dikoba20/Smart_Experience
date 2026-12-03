// Génère des produits de DÉMONSTRATION au même format que les JSON Decathlon fournis.
// Les données (prix, avis, caractéristiques) sont plausibles mais inventées pour la démo.
// Usage : node scripts/demo-catalog.mjs  (puis node scripts/extract.mjs)
import { writeFileSync } from 'node:fs'

const P = [ // fiches détaillées
  {
    id: 'demo-gourde', nature: 'gourde', parent: 'ACCESSOIRE', group: 'Randonnée & camping', brand: 'QUECHUA',
    name: 'Gourde inox isotherme 0,75 L', price: 14.99, sizes: ['0,75 L'],
    colors: [['bleu nuit', '#1f2a44'], ['vert sauge', '#8fa98b'], ['blanc', '#f4f4f4']],
    level: ['tous niveaux'], sports: ['randonnée', 'running', 'fitness'], rating: 4.7, reviews: 3412, guarantee: '2', weight: '0.31 kg',
    catchline: 'Garde votre eau fraîche 20 h et votre thé chaud 10 h. Se range dans une poche latérale de sac.',
    designedFor: 'Le randonneur et le sportif du quotidien qui veulent une boisson à bonne température toute la journée.',
    benefits: [['isolation thermique', 'Double paroi inox sous vide : 20 h au froid, 10 h au chaud'], ['étanchéité', 'Bouchon à vis avec joint silicone, testé tête en bas'], ['durabilité', 'Inox 18/8 sans BPA, ne garde pas les goûts']],
    funcs: [['DOUBLE PAROI', 'Le vide entre les deux parois d’inox supprime les échanges de chaleur.'], ['BOUCHON', 'Bouchon à vis avec anse de transport, compatible avec les mousquetons.']],
    care: ['Laver à la main.', 'Ne pas mettre au congélateur.'], maintenance: 'Rincer à l’eau chaude après chaque usage. Laisser sécher ouverte.',
    co2: 2.9,
    enrich: {
      icon: 'bottle', tagline: 'Froide 20 h. Chaude 10 h.',
      plain: { 'isolation thermique': 'Votre boisson reste à la bonne température', étanchéité: 'Ne fuit pas dans le sac', durabilité: 'Dure des années' },
      situations: { randonnée: 'Une journée de marche l’été : remplissez-la de glaçons le matin, elle est encore fraîche au sommet.', running: 'Trop lourde pour courir avec : préférez-la pour l’après-séance.', fitness: 'Le bouchon à vis évite les fuites dans le sac de salle.' },
      accessories: [['Housse néoprène', 6.99, 'Protège des chocs et évite la condensation.'], ['Bouchon paille', 4.99, 'Boire d’une main en marchant.']],
      secondLife: { score: 6, actions: [['Remplacer le joint', 'Le joint silicone est vendu séparément en magasin.'], ['Recycler', 'L’inox se recycle à l’infini : déposez-la en déchetterie métaux.']] },
      reviews: [['debutant', 5, 'Vraiment isotherme', 'Eau encore fraîche le soir après une journée au soleil.', ['confort']], ['intermediaire', 4, 'Solide', 'Tombée plusieurs fois sur des rochers, juste une bosse.', ['durabilité']], ['expert', 4, 'Un peu lourde', '310 g à vide : en trail je prends une flasque souple.', ['poids']]],
    },
  },
  {
    id: 'demo-ballon', nature: 'ballon de football', parent: 'MATERIEL', group: 'Sports collectifs', brand: 'KIPSTA',
    name: 'Ballon de football F500 hybride', price: 12.99, sizes: ['3', '4', '5'],
    colors: [['blanc / bleu', '#e8ecf7'], ['jaune fluo', '#e3f23a']],
    level: ['tous niveaux'], sports: ['football', 'futsal'], rating: 4.6, reviews: 5280, guarantee: '2', weight: '0.42 kg',
    catchline: 'Un ballon cousu-collé qui garde sa forme et sa trajectoire, sur herbe comme sur synthétique.',
    designedFor: 'Les joueurs de club et de city-stade, des U8 aux seniors, qui veulent un ballon fiable à l’entraînement.',
    benefits: [['durabilité', 'Construction hybride : coutures et thermocollage, testé à 2 000 frappes'], ['précision', 'Trajectoire stable grâce à la sphéricité contrôlée'], ['toucher de balle', 'Mousse 2 mm sous l’enveloppe pour un contact doux']],
    funcs: [['TAILLES', 'Taille 3 : moins de 8 ans. Taille 4 : 8 à 12 ans. Taille 5 : à partir de 13 ans.'], ['PRESSION', 'Gonfler entre 0,8 et 1 bar.']],
    care: ['Nettoyer à l’éponge humide.'], maintenance: 'Vérifier la pression avant chaque match, ne pas stocker en plein soleil.',
    co2: 4.1,
    enrich: {
      icon: 'ball', tagline: 'Rond, longtemps.',
      plain: { durabilité: 'Résiste aux frappes et au synthétique', précision: 'Va là où vous visez', 'toucher de balle': 'Agréable au pied' },
      situations: { football: 'Sur herbe mouillée, l’enveloppe lisse limite la prise d’eau et le ballon ne s’alourdit pas.', futsal: 'En salle, préférez un ballon futsal à rebond réduit ; celui-ci reste parfait pour le city-stade.' },
      accessories: [['Pompe double action', 7.99, 'Gonfle en 30 secondes.'], ['Manomètre', 5.99, 'Pour être pile entre 0,8 et 1 bar.'], ['Filet à ballons', 3.99, 'Transporter 10 ballons à l’entraînement.']],
      secondLife: { score: 4, actions: [['Réparer', 'Une petite fuite se répare avec une aiguille et un kit rustine pour valve.'], ['Donner', 'Un ballon usé fait encore le bonheur d’un club de quartier.']] },
      sizeGuide: { type: 'age', rules: [[0, 8, '3'], [8, 13, '4'], [13, 99, '5']] },
      reviews: [['debutant', 5, 'Mon fils l’adore', 'Taille 4 pour ses 10 ans, parfait.', ['taille', 'prix']], ['intermediaire', 5, 'Tient le synthétique', 'Une saison de city-stade sans peler.', ['durabilité']], ['expert', 4, 'Bon ballon d’entraînement', 'Pour les matchs officiels je préfère un ballon FIFA Quality Pro.', ['performance']]],
    },
  },
  {
    id: 'demo-running', nature: 'chaussures de running', parent: 'CHAUSSURE', group: 'Running', brand: 'KIPRUN',
    name: 'Chaussures de running KS900 Light', price: 89.99, previousPrice: 109.99, sizes: ['39', '40', '41', '42', '43', '44', '45', '46'],
    colors: [['noir / corail', '#2b2b2b'], ['blanc / bleu', '#dfe7f5']],
    level: ['tous niveaux'], sports: ['running', 'trail'], rating: 4.5, reviews: 1874, guarantee: '2', weight: '0.27 kg',
    catchline: 'Une mousse légère et dynamique pour courir plus longtemps sans y penser.',
    designedFor: 'Le coureur régulier qui prépare un 10 km ou un semi-marathon sur route.',
    benefits: [['amorti', 'Mousse Kalensole 33 mm au talon, 25 mm à l’avant'], ['légèreté', '270 g en pointure 43'], ['drop', 'Drop 8 mm, transition fluide talon / avant-pied']],
    funcs: [['SEMELLE', 'Mousse EVA expansée sur toute la longueur, gomme carbone aux zones d’usure.'], ['TIGE', 'Mesh ingénierie respirant, renfort talon thermoformé.'], ['POINTURE', 'Chausse normalement : prenez votre pointure habituelle.']],
    care: ['Laver à la main à l’eau froide.', 'Ne pas sécher au radiateur.'], maintenance: 'Retirer la semelle intérieure pour faire sécher. Remplacer après 800 km environ.',
    co2: 11.6,
    enrich: {
      icon: 'shoe', tagline: 'Plus loin, plus léger.',
      plain: { amorti: 'Moins de chocs dans les genoux', légèreté: 'On l’oublie au pied', drop: 'Le pied déroule tout seul' },
      situations: { running: 'Sur route, l’amorti est taillé pour les sorties de 5 à 21 km.', trail: 'Sur chemin sec ça passe ; en boue, il faut une semelle à crampons.' },
      accessories: [['Chaussettes running fines (x2)', 9.99, 'Sans couture pour éviter les ampoules.'], ['Ceinture porte-flasque', 14.99, 'Une flasque sur les sorties longues.'], ['Lacets élastiques', 4.99, 'Chausser en 2 secondes pour le triathlon.']],
      secondLife: { score: 5, actions: [['Faire durer', 'Alterner deux paires laisse la mousse reprendre sa forme.'], ['Recycler', 'Rapportez-les en magasin : la semelle devient des sols de terrains de sport.']] },
      sizeGuide: { type: 'shoe' },
      reviews: [['debutant', 5, 'Très confortables', 'Mes premières vraies chaussures de running, plus de douleurs aux genoux.', ['confort']], ['intermediaire', 4, 'Bon rapport qualité-prix', '600 km et la semelle tient.', ['durabilité', 'prix']], ['expert', 4, 'Dynamiques', 'Drop 8 et 270 g, bien pour le tempo. Un peu molles pour le fractionné.', ['performance', 'poids']]],
    },
  },
  {
    id: 'demo-raquette', nature: 'raquette de tennis', parent: 'MATERIEL', group: 'Sports de raquette', brand: 'ARTENGO',
    name: 'Raquette de tennis TR960 Control', price: 99.99, sizes: ['G1', 'G2', 'G3', 'G4'],
    colors: [['noir / vert', '#1f3b2c']],
    level: ['intermédiaire', 'confirmé'], sports: ['tennis'], rating: 4.6, reviews: 412, guarantee: '2', weight: '0.30 kg',
    catchline: 'Tamis de 98 pouces et 300 g : la précision d’une raquette de compétition, sans en avoir la dureté.',
    designedFor: 'Le joueur classé qui frappe fort et cherche du contrôle en fond de court.',
    benefits: [['contrôle', 'Tamis 98 in², plan de cordage 16x19'], ['confort', 'Cadre graphite avec inserts anti-vibrations, rigidité 64 RA'], ['maniabilité', 'Poids 300 g non cordée, équilibre 320 mm']],
    funcs: [['CADRE', 'Graphite haut module, profil 22 mm constant.'], ['CORDAGE', 'Livrée non cordée. Tension conseillée : 22 à 25 kg.'], ['GRIP', 'Le chiffre du grip correspond à la circonférence du manche : G1 = 10,5 cm à G4 = 11,4 cm.'], ['SPÉCIFICATIONS', 'Longueur 685 mm, swingweight 318.']],
    struct: { 'taille du tamis': '98 in²', 'poids (en g)': '300 g', équilibre: '320 mm', 'plan de cordage': '16x19', rigidité: '64 RA' },
    care: ['Ne pas exposer à la chaleur.'], maintenance: 'Recorder environ autant de fois par an que vous jouez de fois par semaine.',
    enrich: {
      icon: 'racket', tagline: 'Le contrôle avant tout.',
      plain: { contrôle: 'La balle va où vous visez', confort: 'Ménage le bras', maniabilité: 'Se manie facilement' },
      situations: { tennis: 'En fond de court, le 16x19 donne moins d’effet qu’un 16x18 mais beaucoup plus de précision.' },
      workshop: [['Cordage boyau synthétique', '24 h', 19], ['Cordage hybride', '24 h', 35], ['Changement de grip', '10 min', 0]],
      accessories: [['Cordage monofilament 12 m', 14.99, 'La raquette est livrée non cordée.', true], ['Surgrips (x3)', 5.99, 'Pour garder le manche sec.'], ['Antivibrateur', 3.99, 'Réduit encore les vibrations.']],
      secondLife: { score: 7, actions: [['Recorder', 'Un cordage neuf rend la raquette comme neuve.'], ['Revendre', 'Les raquettes de compétition se revendent bien en magasin Seconde Vie.']] },
      sizeGuide: { type: 'grip' },
      reviews: [['expert', 5, 'Précise', 'Équilibre 320 mm, très stable au retour de service.', ['performance', 'géométrie']], ['intermediaire', 4, 'Exigeante au début', 'Il faut frapper franchement, mais quelle précision.', ['polyvalence']], ['debutant', 3, 'Trop technique pour moi', 'Le tamis de 98 pardonne peu les décentrages.', ['confort']]],
    },
  },
  {
    id: 'demo-tente', nature: 'tente de camping', parent: 'MATERIEL', group: 'Randonnée & camping', brand: 'QUECHUA',
    name: 'Tente de trekking MT900 3 places', price: 349.99, sizes: ['3 places'],
    colors: [['vert / gris', '#5c6b4f']],
    level: ['confirmé'], sports: ['trekking', 'bivouac', 'randonnée'], rating: 4.7, reviews: 268, guarantee: '10', weight: '2.4 kg',
    catchline: 'Montée en 4 minutes, 2,4 kg dans le sac, stable par vent de 80 km/h.',
    designedFor: 'Les trekkeurs qui partent plusieurs jours en autonomie, en montagne comme en plaine.',
    benefits: [['légèreté', '2,4 kg avec arceaux aluminium DAC'], ['imperméabilité', 'Double toit 3 000 mm, sol 5 000 mm'], ['résistance au vent', 'Testée en soufflerie à 80 km/h']],
    funcs: [['ARCEAUX', 'Arceaux aluminium DAC Featherlite NSL, croisés pour la stabilité.'], ['DOUBLE TOIT', 'Polyester 20D enduit silicone, coutures étanchées.'], ['VOLUME', 'Chambre 210 x 180 cm, 2 absides pour les sacs.'], ['MONTAGE', 'Montage double toit en premier : la chambre reste sèche sous la pluie.'], ['POIDS', 'Poids total : 2,4 kg. Poids minimum (sans sacs ni sardines) : 2,1 kg.']],
    struct: { 'nombre de places': '3', 'poids (en kg)': '2,4 kg', imperméabilité: '3 000 mm', 'résistance au vent': '80 km/h', 'temps de montage': '4 min' },
    care: ['Ne pas laver en machine.', 'Faire sécher avant de ranger.'], maintenance: 'Toujours faire sécher la tente avant de la ranger pour éviter les moisissures.',
    usage: 'Ne pas faire de feu ni utiliser de réchaud à l’intérieur.',
    enrich: {
      icon: 'tent', tagline: '2,4 kg pour dormir au sec.',
      plain: { légèreté: 'Facile à porter plusieurs jours', imperméabilité: 'Vous dormez au sec même sous l’orage', 'résistance au vent': 'Ne s’envole pas' },
      situations: { trekking: 'En étapes de 20 km par jour, 800 g par personne si vous partagez le poids à trois.', bivouac: 'Plantez-la porte dos au vent : les deux absides abritent les sacs.', randonnée: 'Pour une seule nuit, une tente 2 secondes suffit ; celle-ci brille sur plusieurs jours.' },
      workshop: [['Réparation de toile', '48 h', 15], ['Remplacement d’arceau', '15 min', 0]],
      accessories: [['Sardines aluminium (x6)', 9.99, 'Plus légères que celles fournies.'], ['Tapis de sol sur-mesure', 24.99, 'Protège le sol de la tente.'], ['Matelas autogonflant', 49.99, 'R-value 3 pour les nuits fraîches.']],
      secondLife: { score: 9, actions: [['Garantie 10 ans', 'Toile et arceaux garantis 10 ans.'], ['Pièces détachées', 'Arceaux, sardines et tendeurs vendus à l’unité.'], ['Louer plutôt qu’acheter', 'Disponible en location pour essayer avant de partir loin.']] },
      reviews: [['expert', 5, 'Une référence', 'GR20 complet, tempête à Manganu, aucune goutte.', ['performance', 'durabilité']], ['intermediaire', 5, 'Montage rapide', 'Quatre minutes même à la frontale.', ['polyvalence']], ['debutant', 4, 'Chère mais rassurante', 'Pour un premier trek, on dort tranquille.', ['sécurité', 'prix']]],
    },
  },
  {
    id: 'demo-trottinette', nature: 'trottinette électrique', parent: 'MATERIEL', group: 'Vélo & mobilité', brand: 'BTWIN',
    name: 'Trottinette électrique R920E', price: 549.99, previousPrice: 649.99, sizes: ['Taille unique'],
    colors: [['gris anthracite', '#3a3d42']],
    level: ['tous niveaux'], sports: ['mobilité urbaine'], rating: 4.3, reviews: 961, guarantee: '2', weight: '17 kg',
    catchline: '40 km d’autonomie, freinage double et suspension avant pour les pavés.',
    designedFor: 'Les trajets domicile-travail de 5 à 15 km en ville.',
    benefits: [['autonomie', 'Batterie 460 Wh, jusqu’à 40 km'], ['freinage', 'Frein à disque arrière + frein moteur régénératif'], ['confort', 'Pneus 10 pouces et suspension avant']],
    funcs: [['MOTEUR', 'Moteur 350 W, vitesse bridée à 25 km/h (réglementation).'], ['BATTERIE', 'Lithium-ion 36 V 12,8 Ah, recharge complète en 6 h.'], ['PLIAGE', 'Pliage en 3 secondes, 17 kg.'], ['SÉCURITÉ', 'Éclairage avant et arrière, feu stop, sonnette.']],
    struct: { 'assistance électrique': 'avec moteur', 'capacité de la batterie (en Wh)': '460 Wh', 'autonomie (en km)': '40 km', 'vitesse maximale': '25 km/h', 'charge maximale': '120 kg' },
    care: ['Ne pas laver au jet.'], maintenance: 'Vérifier la pression des pneus chaque semaine (3,5 bar). Recharger la batterie au moins une fois par mois.',
    usage: 'Port du casque recommandé. Interdit aux moins de 14 ans. Charge maximale 120 kg.',
    enrich: {
      icon: 'scooter', tagline: '40 km de ville, sans transpirer.',
      plain: { autonomie: 'Une semaine de trajets avec une charge', freinage: 'S’arrête net', confort: 'Absorbe les pavés' },
      situations: { 'mobilité urbaine': 'Pour 8 km aller-retour par jour, une recharge tous les 4 à 5 jours.' },
      workshop: [['Révision sécurité', '30 min', 29], ['Diagnostic batterie', '20 min', 0], ['Changement de pneu', '45 min', 25]],
      accessories: [['Casque urbain', 34.99, 'Visibilité 360° avec éclairage arrière.'], ['Antivol pliant', 29.99, 'Se fixe sur la colonne.'], ['Gilet réfléchissant', 7.99, 'Obligatoire hors agglomération de nuit.']],
      secondLife: { score: 7, actions: [['Batterie remplaçable', 'La batterie se change en atelier, sans racheter la trottinette.'], ['Pièces détachées', 'Pneus, freins, garde-boue disponibles.'], ['Reprise', 'Reprise en magasin contre un bon d’achat.']] },
      reviews: [['debutant', 5, 'Change mes trajets', 'Je ne prends plus le bus, 12 km par jour sans souci.', ['confort', 'prix']], ['intermediaire', 4, 'Autonomie réelle 32 km', 'À 85 kg et avec des côtes, plutôt 32 km que 40.', ['performance']], ['expert', 3, 'Lourde à porter', '17 kg dans les escaliers du métro, c’est sportif.', ['poids']]],
    },
  },
  {
    id: 'demo-montre', nature: 'montre GPS', parent: 'MATERIEL', group: 'Running', brand: 'KIPRUN',
    name: 'Montre GPS multisport KS700', price: 199.99, sizes: ['42 mm', '46 mm'],
    colors: [['noir', '#16181c'], ['blanc', '#eceef0']],
    level: ['intermédiaire', 'confirmé'], sports: ['running', 'cyclisme', 'natation', 'trail'], rating: 4.4, reviews: 733, guarantee: '2', weight: '0.05 kg',
    catchline: 'GPS double fréquence, cardio au poignet et 14 jours d’autonomie.',
    designedFor: 'Le sportif multisport qui veut suivre ses allures, sa fréquence cardiaque et sa récupération.',
    benefits: [['précision GPS', 'GPS double fréquence L1+L5, précis même en ville et en forêt'], ['autonomie', '14 jours en montre, 30 h en GPS'], ['analyse', 'VO2max, charge d’entraînement, temps de récupération']],
    funcs: [['CAPTEURS', 'Cardio optique, baromètre, boussole, accéléromètre.'], ['GPS', 'Multi-constellation GPS, Galileo, GLONASS, BeiDou en double fréquence.'], ['ÉCRAN', 'AMOLED 1,3 pouce, verre saphir.'], ['ÉTANCHÉITÉ', '5 ATM : natation en piscine et en eau libre.'], ['CONNEXION', 'Bluetooth, synchronisation avec Strava et l’application Decathlon.']],
    struct: { 'autonomie (en h)': '30 h en GPS', étanchéité: '5 ATM', 'type de GPS': 'double fréquence', écran: 'AMOLED', connecté: 'connecté' },
    care: ['Rincer à l’eau claire après la piscine.'], maintenance: 'Mettre à jour le logiciel via l’application une fois par mois.',
    enrich: {
      icon: 'watch', tagline: 'Toutes vos sorties, au mètre près.',
      plain: { 'précision GPS': 'Mesure vos distances sans erreur', autonomie: 'Deux semaines sans recharger', analyse: 'Vous dit quand vous reposer' },
      situations: { running: 'En fractionné sur piste, le GPS double fréquence évite les écarts dans les virages.', cyclisme: 'Associez un capteur de vitesse pour les sorties sous les arbres.', natation: 'Comptage automatique des longueurs en piscine.', trail: 'Le baromètre donne le dénivelé exact de vos sorties.' },
      accessories: [['Ceinture cardio', 39.99, 'Plus précise que le poignet en fractionné.'], ['Bracelet tissu', 14.99, 'Plus confortable la nuit.'], ['Film de protection (x2)', 6.99, 'Protège l’écran sur les chemins.']],
      secondLife: { score: 5, actions: [['Mises à jour', 'Les nouvelles fonctions arrivent par mise à jour, sans changer de montre.'], ['Batterie', 'Remplacement de la batterie en atelier après 3 ans.']] },
      sizeGuide: { type: 'wrist', rules: [[0, 15.5, '42 mm'], [15.5, 99, '46 mm']] },
      reviews: [['expert', 5, 'GPS bluffant', 'Tracés parfaits même dans les gorges, VO2max cohérente avec mon test d’effort.', ['performance']], ['intermediaire', 4, 'Autonomie top', 'Deux semaines avec 5 séances.', ['durabilité']], ['debutant', 3, 'Beaucoup de menus', 'Il m’a fallu une semaine pour tout comprendre.', ['confort']]],
    },
  },
  {
    id: 'demo-kayak', nature: 'kayak gonflable', parent: 'MATERIEL', group: 'Sports nautiques', brand: 'ITIWIT',
    name: 'Kayak gonflable haute pression X500 2 places', price: 649.99, sizes: ['2 places'],
    colors: [['orange / gris', '#e66a2c']],
    level: ['intermédiaire'], sports: ['kayak', 'randonnée nautique'], rating: 4.6, reviews: 355, guarantee: '2', weight: '15 kg',
    catchline: 'La rigidité d’un kayak rigide, rangé dans un sac à dos.',
    designedFor: 'Les binômes qui partent en randonnée sur lac, rivière calme ou bord de mer abrité.',
    benefits: [['rigidité', 'Plancher drop-stitch gonflé à 0,6 bar'], ['glisse', 'Coque effilée de 3,80 m avec dérive amovible'], ['transport', '15 kg, rangé dans un sac à dos de 90 L']],
    funcs: [['STRUCTURE', 'Boudins latéraux PVC 1100 dtex, plancher drop-stitch haute pression.'], ['DIMENSIONS', 'Longueur 3,80 m, largeur 85 cm.'], ['CHARGE', 'Charge maximale 200 kg (2 adultes + bagages).'], ['GONFLAGE', 'Gonflage en 8 minutes avec la pompe double action fournie.']],
    struct: { 'nombre de places': '2', 'longueur (en m)': '3,80 m', 'charge maximale': '200 kg', 'pression (en bar)': '0,6 bar', 'poids (en kg)': '15 kg' },
    care: ['Rincer à l’eau douce.', 'Faire sécher avant de ranger.'], maintenance: 'Rincer à l’eau douce après chaque sortie en mer. Stocker dégonflé, à l’abri des UV.',
    usage: 'Gilet d’aide à la flottabilité obligatoire. Ne pas s’éloigner à plus de 300 m d’un abri.',
    enrich: {
      icon: 'kayak', tagline: 'Un kayak rigide, dans un sac à dos.',
      plain: { rigidité: 'Aussi stable qu’un vrai kayak', glisse: 'Avance vite sans forcer', transport: 'Tient dans le coffre' },
      situations: { kayak: 'Sur lac sans vent, comptez 6 km/h de croisière à deux.', 'randonnée nautique': 'Sur 15 km avec bagages, la dérive évite que le kayak ne parte de côté.' },
      workshop: [['Réparation de crevaison', '24 h', 20], ['Test d’étanchéité', '15 min', 0]],
      accessories: [['Gilets d’aide à la flottabilité (x2)', 59.98, 'Obligatoires sur l’eau.', true], ['Pagaie démontable 4 parties', 34.99, 'Tient dans le sac du kayak.'], ['Sac étanche 20 L', 14.99, 'Pour les affaires de la journée.']],
      secondLife: { score: 8, actions: [['Kit de réparation', 'Rustines PVC et colle fournies avec le kayak.'], ['Location', 'Disponible en location pour un essai le week-end.'], ['Reprise', 'Reprise en magasin Seconde Vie.']] },
      reviews: [['intermediaire', 5, 'Bluffant de rigidité', 'On oublie qu’il est gonflable.', ['performance', 'polyvalence']], ['debutant', 4, 'Stable', 'Notre première sortie à deux sans chavirer.', ['sécurité']], ['expert', 4, 'Bon compromis', 'Moins rapide qu’un rigide, mais tient dans un studio.', ['performance']]],
    },
  },
]


// ---------- Catalogue compact : articles générés à partir de gabarits par univers ----------
const CATS = {
  run: {
    univers: 'Running', icon: 'shoe', sports: ['running', 'trail'],
    situations: { running: 'Sur route, alternez sorties lentes et fractionné : l’équipement est pensé pour les deux.', trail: 'Sur chemin, vérifiez l’accroche avant les descentes humides.' },
    accessories: [['Chaussettes running (x2)', 9.99, 'Sans couture contre les ampoules.'], ['Brassard téléphone', 12.99, 'Pour la musique et le suivi GPS.'], ['Flasque souple 500 ml', 9.99, 'S’hydrater sans s’arrêter.']],
    secondLife: { score: 5, actions: [['Faire durer', 'Séchez à l’air libre, jamais sur un radiateur.'], ['Recycler', 'Rapportez vos articles usés en magasin : ils deviennent des sols sportifs.']] },
  },
  velo: {
    univers: 'Vélo & mobilité', icon: 'bike', sports: ['vélo', 'mobilité urbaine'],
    situations: { vélo: 'Avant chaque sortie : pression des pneus, freins, serrage des roues.', 'mobilité urbaine': 'En ville, soyez visible : éclairage allumé dès la tombée du jour.' },
    accessories: [['Casque urbain', 34.99, 'Obligatoire pour les moins de 12 ans, conseillé pour tous.'], ['Antivol en U', 29.99, 'Le vol est la première cause de perte d’un vélo.'], ['Kit éclairage USB', 19.99, 'Obligatoire la nuit.'], ['Pompe à pied', 19.99, 'Avec manomètre pour la bonne pression.']],
    secondLife: { score: 8, actions: [['Atelier', 'Révision, réglages et réparations dans tous nos ateliers.'], ['Pièces détachées', 'Les pièces d’usure sont vendues séparément.'], ['Reprise', 'Rachat en magasin via le service Seconde Vie.']] },
    workshop: [['Révision complète', '1 h 30', 69], ['Réglage des freins', '20 min', 15], ['Changement de chambre à air', '15 min', 10]],
  },
  rando: {
    univers: 'Randonnée & camping', icon: 'backpack', sports: ['randonnée', 'trekking', 'bivouac'],
    situations: { randonnée: 'Pour une journée, pensez à la règle des 3 couches : respirante, chaude, imperméable.', trekking: 'Sur plusieurs jours, chaque gramme compte : visez moins de 20 % de votre poids sur le dos.', bivouac: 'Renseignez-vous sur la réglementation du bivouac dans les parcs naturels.' },
    accessories: [['Gourde 1 L', 4.99, 'S’hydrater toutes les 20 minutes.'], ['Couverture de survie', 2.99, 'Pèse 60 g et peut sauver une vie.'], ['Housse de pluie pour sac', 9.99, 'Garde vos affaires au sec.']],
    secondLife: { score: 7, actions: [['Réparer', 'Couture, fermetures éclair, boucles : nos ateliers réparent le textile outdoor.'], ['Louer', 'Le gros matériel est disponible en location pour essayer.']] },
  },
  raq: {
    univers: 'Sports de raquette', icon: 'racket', sports: ['tennis', 'badminton', 'padel', 'tennis de table'],
    situations: { tennis: 'Sur terre battue, les appuis glissent : l’équipement doit tenir les changements de direction.', badminton: 'En salle, privilégiez la légèreté et la vivacité.', padel: 'Les vitres changent les trajectoires : jouez plus en contrôle.', 'tennis de table': 'Le revêtement fait 80 % de l’effet : changez-le chaque saison.' },
    accessories: [['Surgrips (x3)', 5.99, 'Une meilleure prise, même en transpirant.'], ['Sac thermo 6 raquettes', 29.99, 'Protège cordages et revêtements de la chaleur.'], ['Serre-poignets (x2)', 3.5, 'Contre la transpiration.']],
    secondLife: { score: 6, actions: [['Recorder', 'Un cordage neuf redonne de la puissance.'], ['Revendre', 'Le matériel de raquette se revend bien en Seconde Vie.']] },
  },
  coll: {
    univers: 'Sports collectifs', icon: 'ball', sports: ['football', 'basketball', 'rugby', 'volley-ball', 'handball'],
    situations: { football: 'Sur synthétique, préférez les crampons moulés courts.', basketball: 'En extérieur, un ballon en caoutchouc résiste mieux au bitume.', rugby: 'Gonflez entre 0,65 et 0,7 bar pour une bonne prise.', 'volley-ball': 'Sur la plage, un ballon plus léger et plus grand.', handball: 'La résine améliore la prise, pensez à nettoyer le ballon.' },
    accessories: [['Pompe double action', 7.99, 'Avec aiguille de rechange.'], ['Gourde 750 ml', 3.99, 'Pour les mi-temps.'], ['Sac de sport 35 L', 19.99, 'Compartiment chaussures séparé.']],
    secondLife: { score: 4, actions: [['Donner', 'Les clubs de quartier récupèrent le matériel encore utilisable.'], ['Recycler', 'Dépôt en magasin pour le textile et les chaussures.']] },
  },
  aqua: {
    univers: 'Sports nautiques', icon: 'wave', sports: ['natation', 'surf', 'stand up paddle', 'snorkeling'],
    situations: { natation: 'Rincez votre équipement à l’eau claire : le chlore abîme silicone et élasthanne.', surf: 'Débutez sur une plage surveillée, vagues de moins d’un mètre.', 'stand up paddle': 'Restez près du bord par vent de terre : il éloigne de la plage.', snorkeling: 'Ne nagez jamais seul et restez dans les zones balisées.' },
    accessories: [['Serviette microfibre', 12.99, 'Sèche en 30 minutes.'], ['Sac étanche 10 L', 9.99, 'Téléphone et clés au sec.'], ['Crème solaire SPF 50', 8.99, 'L’eau reflète les UV.']],
    secondLife: { score: 5, actions: [['Rincer', 'Un rinçage à l’eau douce double la durée de vie.'], ['Réparer', 'Kits de réparation néoprène et PVC disponibles.']] },
  },
  fit: {
    univers: 'Fitness', icon: 'dumbbell', sports: ['musculation', 'yoga', 'cardio-training', 'pilates'],
    situations: { musculation: 'Échauffez-vous 10 minutes et privilégiez la technique à la charge.', yoga: 'Un tapis antidérapant change tout sur les postures debout.', 'cardio-training': '3 séances de 30 minutes par semaine suffisent pour progresser.', pilates: 'Le contrôle du mouvement compte plus que la vitesse.' },
    accessories: [['Gants de musculation', 9.99, 'Évitent les ampoules.'], ['Tapis de sol 10 mm', 14.99, 'Pour les exercices au sol.'], ['Shaker 700 ml', 4.99, 'Hydratation pendant la séance.']],
    secondLife: { score: 6, actions: [['Faire durer', 'Nettoyez le matériel après chaque séance.'], ['Revendre', 'Le matériel de fitness garde sa valeur en Seconde Vie.']] },
  },
  glisse: {
    univers: 'Glisse', icon: 'board', sports: ['ski', 'snowboard', 'skateboard', 'roller'],
    situations: { ski: 'En début de saison, restez sur les pistes vertes et bleues pour retrouver vos sensations.', snowboard: 'Les premières journées, des protections de poignets évitent la plupart des blessures.', skateboard: 'Apprenez à tomber sur un sol lisse avant d’aller au skatepark.', roller: 'Le freinage en T s’apprend en 30 minutes sur un parking vide.' },
    accessories: [['Casque', 39.99, 'Indispensable en glisse.'], ['Protections poignets / genoux / coudes', 24.99, 'Pour progresser sans crainte.'], ['Sac de transport', 19.99, 'Protège l’équipement en voyage.']],
    secondLife: { score: 7, actions: [['Entretien', 'Fartage et affûtage en atelier pour garder la glisse.'], ['Location', 'Essayez avant d’acheter grâce à la location.'], ['Reprise', 'Rachat en magasin via Seconde Vie.']] },
    workshop: [['Fartage', '24 h', 15], ['Affûtage des carres', '24 h', 25], ['Réglage des fixations', '15 min', 10]],
  },
}

// [univers, nom, marque, nature, prix, prix barré, niveau, nature parent, tailles, accroche, bénéfices, caractéristiques, icône]
// niveau : d débutant, t tous niveaux, i intermédiaire, c confirmé, e expert
// parent : M matériel, A accessoire, T textile, C chaussure
const ITEMS = [
  ['run', 'Chaussures de running Jogflow 100', 'KALENJI', 'chaussures de running', 24.99, 0, 'd', 'C', '38-46', 'Pour vos premières foulées, confortables dès le premier kilomètre.', 'amorti:Semelle EVA souple sur toute la longueur;légèreté:260 g en 43;respirabilité:Tige en mesh aéré'],
  ['run', 'Chaussures de trail MT Cushion 2', 'EVADICT', 'chaussures de trail', 99.99, 119.99, 'i', 'C', '39-46', 'Amorti et accroche pour les sentiers techniques.', 'accroche:Crampons de 5 mm en gomme collante;amorti:Mousse 30 mm au talon;protection:Pare-pierres à l’avant', 'drop:6 mm;poids (en g):290 g;terrain:sentiers secs et boueux'],
  ['run', 'Chaussures carbone KD900X LD', 'KIPRUN', 'chaussures de compétition', 179.99, 0, 'e', 'C', '39-46', 'Plaque carbone et mousse PEBA pour battre vos records sur marathon.', 'rendement:Plaque carbone pleine longueur;amorti:Mousse PEBA 39 mm;légèreté:210 g en 43', 'drop:8 mm;plaque:carbone;homologation:World Athletics'],
  ['run', 'T-shirt de running Dry+', 'KALENJI', 't-shirt de running', 7.99, 0, 't', 'T', 'S-XXL', 'Léger, respirant, il sèche pendant que vous courez.', 'respirabilité:Tissu ajouré dans le dos;séchage rapide:Fibres polyester qui évacuent la sueur;confort:Coutures plates'],
  ['run', 'Veste coupe-vent Run Wind', 'KIPRUN', 'veste de running', 39.99, 0, 't', 'T', 'S-XXL', 'Coupe le vent, se plie dans sa poche, 110 g.', 'protection:Déperlante et coupe-vent;compacité:Se range dans sa poche;visibilité:Bandes réfléchissantes 360°'],
  ['run', 'Lampe frontale trail 600 lumens', 'EVADICT', 'lampe frontale', 49.99, 0, 'i', 'A', 'U', 'Un faisceau large pour les sorties à la nuit tombée.', 'puissance:600 lumens, portée 120 m;autonomie:10 h en mode éco;confort:Bandeau ajustable 78 g', 'étanchéité:IPX4;recharge:USB-C'],
  ['velo', 'Vélo de ville Elops 520 cadre bas', 'ELOPS', 'vélo de ville', 399.99, 0, 'd', 'M', 'S-L', 'Monter et descendre facilement, rouler droit et à l’aise.', 'confort:Position droite et selle large;praticité:Garde-boue, porte-bagage, béquille;sécurité:Éclairage dynamo avant et arrière', 'nombre de vitesse:6 vitesses;type de freins:freins V-brake;poids (en kg):17 kg', 'bike'],
  ['velo', 'VTT Rockrider ST 530', 'ROCKRIDER', 'VTT', 549.99, 599.99, 'i', 'M', 'S-XL', 'Un VTT polyvalent pour vos premières randonnées sur chemins.', 'freinage:Freins à disque hydrauliques;suspension:Fourche 100 mm avec blocage;transmission:Mono plateau 9 vitesses', 'taille de roue:27,5 pouces;suspension:semi-rigide;poids (en kg):14,5 kg', 'bike'],
  ['velo', 'Vélo de route EDR CF 105', 'VAN RYSEL', 'vélo de route', 1799.99, 0, 'c', 'M', 'XS-XL', 'Cadre carbone et Shimano 105 pour les sorties longues et rapides.', 'légèreté:8,4 kg en taille M;rendement:Cadre carbone haute rigidité;transmission:Shimano 105 2x12 vitesses', 'matière du cadre de vélo:cadre carbone;nombre de vitesse:24 vitesses;type de freins:freins à disque hydrauliques', 'bike'],
  ['velo', 'Vélo électrique de ville Elops 920E', 'ELOPS', 'vélo électrique', 1299.99, 1499.99, 't', 'M', 'S-L', 'Moteur central et 90 km d’autonomie pour oublier les côtes.', 'autonomie:Jusqu’à 90 km;assistance:Moteur central 250 W;confort:Fourche suspendue et selle confort', 'assistance électrique:avec assistance;capacité de la batterie (en Wh):500 Wh;autonomie (en km):90 km', 'bike'],
  ['velo', 'Casque vélo route Racer 500', 'VAN RYSEL', 'casque de vélo', 49.99, 0, 'i', 'A', 'S-L', 'Léger et ventilé pour les sorties longues.', 'protection:Coque in-mold certifiée EN 1078;ventilation:18 aérations;légèreté:250 g en M', '', 'helmet'],
  ['velo', 'Kit éclairage vélo LED USB', 'ELOPS', 'éclairage de vélo', 19.99, 0, 'd', 'A', 'U', 'Être vu de loin, rechargé en une heure.', 'visibilité:Visible à 1 km;autonomie:8 h en mode fixe;praticité:Fixation sans outil', '', 'lamp'],
  ['velo', 'Antivol en U 900', 'ELOPS', 'antivol', 34.99, 0, 't', 'A', 'U', 'Le niveau de sécurité le plus élevé de notre gamme.', 'sécurité:Anse acier 14 mm, niveau 9/10;praticité:Support de fixation au cadre;durabilité:Serrure anti-crochetage', '', 'lock'],
  ['velo', 'Cuissard vélo route RC500', 'VAN RYSEL', 'cuissard', 39.99, 0, 'i', 'T', 'S-XXL', 'Une peau de chamois pensée pour 3 heures de selle.', 'confort:Peau de chamois haute densité;maintien:Bretelles en mesh;durabilité:Tissu anti-abrasion', '', 'shirt'],
  ['rando', 'Sac à dos de randonnée Arpenaz 20 L', 'QUECHUA', 'sac à dos', 12.99, 0, 'd', 'A', 'U', 'Le sac de la balade du dimanche, léger et simple.', 'légèreté:330 g;praticité:Poche frontale et porte-gourde;confort:Bretelles rembourrées'],
  ['rando', 'Sac à dos de trekking MT900 50+10 L', 'FORCLAZ', 'sac à dos de trekking', 199.99, 0, 'c', 'M', 'S-L', 'Un dos réglable et une ceinture qui porte 80 % de la charge.', 'portage:Dos réglable et ceinture pivotante;volume:50 L extensibles à 60 L;légèreté:1,6 kg', 'volume (en L):60 L;poids (en kg):1,6 kg;charge maximale:20 kg'],
  ['rando', 'Tente 2 Seconds Easy 2 places', 'QUECHUA', 'tente', 89.99, 0, 'd', 'M', 'U', 'Elle se monte en 2 secondes et se replie en 3 étapes.', 'montage:2 secondes, sans arceaux à glisser;imperméabilité:Double toit 2 000 mm;obscurité:Chambre Fresh&Black qui bloque 99 % de la lumière', 'nombre de places:2;poids (en kg):3,3 kg', 'tent'],
  ['rando', 'Sac de couchage trekking MT900 0°C', 'FORCLAZ', 'sac de couchage', 179.99, 0, 'c', 'M', 'M-L', 'Duvet de canard, 900 g, pour les nuits fraîches en altitude.', 'chaleur:Confort 0 °C, limite -6 °C;compacité:Se compresse à 6 L;légèreté:900 g', 'température confort:0 °C;garnissage:duvet 90/10;poids (en g):900 g', 'sleep'],
  ['rando', 'Lampe frontale HL900 USB', 'FORCLAZ', 'lampe frontale', 59.99, 0, 'i', 'A', 'U', '600 lumens et un mode réactif qui s’adapte à la lumière ambiante.', 'puissance:600 lumens;autonomie:Jusqu’à 50 h;intelligence:Éclairage réactif automatique', 'étanchéité:IPX4;recharge:USB-C', 'lamp'],
  ['rando', 'Chaussures de randonnée MH500 Mid imperméables', 'QUECHUA', 'chaussures de randonnée', 79.99, 89.99, 't', 'C', '38-46', 'Pieds au sec et chevilles maintenues sur tous les sentiers.', 'imperméabilité:Membrane imperméable et respirante;maintien:Tige montante;accroche:Semelle crampons 4 mm', '', 'shoe'],
  ['rando', 'Bâtons de trekking MT500 carbone', 'FORCLAZ', 'bâtons de randonnée', 59.99, 0, 'i', 'A', 'U', 'Moins de 200 g par bâton pour soulager les genoux en descente.', 'légèreté:195 g par bâton;réglage:Serrage rapide 100 à 130 cm;confort:Poignée liège', '', 'poles'],
  ['rando', 'Réchaud à gaz MT500', 'FORCLAZ', 'réchaud', 34.99, 0, 'c', 'M', 'U', 'Un litre d’eau bouillante en 3 minutes 30.', 'puissance:2 800 W;stabilité:Supports larges pour casseroles;compacité:Se range dans sa popote', 'type de gaz:cartouche à valve;poids (en g):180 g', 'flame'],
  ['rando', 'Veste polaire MH120', 'QUECHUA', 'veste polaire', 9.99, 0, 'd', 'T', 'S-XXL', 'La couche chaude toute simple, à prix doux.', 'chaleur:Polaire 200 g/m²;liberté de mouvement:Coupe ample;durabilité:Tissu anti-boulochage', '', 'shirt'],
  ['raq', 'Raquette de badminton BR 190', 'PERFLY', 'raquette de badminton', 9.99, 0, 'd', 'M', 'U', 'Pour jouer en famille, solide et maniable.', 'maniabilité:Raquette légère 95 g;durabilité:Cadre acier;polyvalence:Cordée, prête à jouer'],
  ['raq', 'Raquette de padel PR 990 Power', 'KUIKMA', 'raquette de padel', 149.99, 0, 'e', 'M', 'U', 'Forme diamant et carbone 18K pour des smashs dévastateurs.', 'puissance:Forme diamant, équilibre haut;rigidité:Carbone 18K;contrôle:Surface rugueuse pour l’effet', 'forme:diamant;poids (en g):365 g;matière:carbone 18K'],
  ['raq', 'Balles de tennis TB 920 (x4)', 'ARTENGO', 'balles de tennis', 6.99, 0, 't', 'A', 'U', 'Des balles pressurisées approuvées ITF, sur toutes surfaces.', 'rebond:Pressurisées, rebond homogène;durabilité:Feutre résistant toutes surfaces;homologation:Approuvées ITF', '', 'ball'],
  ['raq', 'Raquette de tennis de table TTR 500', 'PONGORI', 'raquette de ping-pong', 29.99, 0, 'i', 'M', 'U', 'Revêtements homologués ITTF pour progresser en club.', 'effet:Revêtements 2 mm adhérents;contrôle:Bois 5 plis;homologation:ITTF'],
  ['raq', 'Chaussures de tennis TS160', 'ARTENGO', 'chaussures de tennis', 34.99, 0, 'd', 'C', '36-46', 'Polyvalentes sur toutes surfaces pour débuter.', 'adhérence:Semelle multisurface;maintien:Renfort latéral;durabilité:Pointe renforcée', '', 'shoe'],
  ['raq', 'Volants de badminton plume FSC 990 (x6)', 'PERFLY', 'volants de badminton', 19.99, 0, 'c', 'A', 'U', 'La trajectoire des volants en plume, pour la compétition.', 'trajectoire:Plumes d’oie sélectionnées;durabilité:Tête liège naturel;vitesse:Vitesse 77', '', 'shuttle'],
  ['coll', 'Ballon de basketball BT500 Touch', 'TARMAK', 'ballon de basketball', 24.99, 0, 't', 'A', '5-7', 'Un toucher doux et une prise sûre, en salle comme dehors.', 'toucher de balle:Revêtement microfibre;adhérence:Rainures profondes;durabilité:Intérieur et extérieur', '', 'ball'],
  ['coll', 'Panier de basketball mural B100', 'TARMAK', 'panier de basketball', 69.99, 0, 'd', 'M', 'U', 'Le panier de la cour, réglable de 2,20 m à 3,05 m.', 'réglage:7 hauteurs de 2,20 m à 3,05 m;solidité:Panneau polypropylène;installation:Fixation murale en 30 minutes', '', 'hoop'],
  ['coll', 'Ballon de rugby R500 Offload', 'OFFLOAD', 'ballon de rugby', 14.99, 0, 't', 'A', '3-5', 'Une prise en main sûre même sous la pluie.', 'adhérence:Picots en relief;durabilité:4 couches de renfort;trajectoire:Coutures alignées', '', 'rugby'],
  ['coll', 'Chaussures de football Viralto III FG', 'KIPSTA', 'chaussures de football', 79.99, 0, 'i', 'C', '38-46', 'Une tige en maille 3D pour un toucher de balle précis.', 'toucher de balle:Tige en maille 3D;accroche:Crampons moulés FG;légèreté:210 g', 'surface:terrain sec;type de crampons:moulés', 'shoe'],
  ['coll', 'Protège-tibias F500', 'KIPSTA', 'protège-tibias', 9.99, 0, 'd', 'A', 'S-L', 'Protection et légèreté, avec chaussette de maintien.', 'protection:Coque rigide et mousse EVA;maintien:Chaussette intégrée;confort:Ajourés', '', 'shield'],
  ['coll', 'Ballon de volley-ball V100', 'ALLSIX', 'ballon de volley-ball', 9.99, 0, 'd', 'A', 'U', 'Doux pour les avant-bras, idéal pour débuter.', 'toucher de balle:Revêtement mousse;durabilité:Coutures renforcées;trajectoire:18 panneaux', '', 'ball'],
  ['coll', 'But de football pliable 1,50 m', 'KIPSTA', 'but de football', 49.99, 0, 'd', 'M', 'U', 'Se déplie en 30 secondes dans le jardin ou au parc.', 'montage:Dépliage en 30 secondes;stabilité:Piquets fournis;transport:Sac de rangement', '', 'goal'],
  ['aqua', 'Lunettes de natation Spirit', 'NABAIJI', 'lunettes de natation', 4.99, 0, 'd', 'A', 'U', 'Confortables et anti-buée pour la piscine.', 'confort:Joints souples;visibilité:Traitement anti-buée;réglage:Pont de nez ajustable', '', 'goggles'],
  ['aqua', 'Maillot de bain 1 pièce Kamiye', 'NABAIJI', 'maillot de bain', 14.99, 0, 't', 'T', 'XS-XL', 'Résistant au chlore pour nager toute l’année.', 'durabilité:Tissu résistant au chlore;maintien:Dos croisé;liberté de mouvement:Coupe nageur', '', 'shirt'],
  ['aqua', 'Palmes courtes Silifins', 'NABAIJI', 'palmes', 14.99, 0, 'i', 'A', '36-46', 'Des palmes courtes pour travailler les battements.', 'propulsion:Voilure courte;confort:Silicone souple;technique:Fréquence de battement naturelle', '', 'wave'],
  ['aqua', 'Stand up paddle gonflable 10’', 'ITIWIT', 'stand up paddle', 299.99, 349.99, 'd', 'M', 'U', 'Stable et rigide, gonflé en 10 minutes.', 'stabilité:Largeur 84 cm;rigidité:Drop-stitch 15 psi;transport:Sac à dos fourni', 'longueur:3,05 m;charge maximale:130 kg;pression (en bar):1 bar', 'board'],
  ['aqua', 'Combinaison de surf néoprène 4/3', 'OLAIAN', 'combinaison de surf', 129.99, 0, 'i', 'T', 'XS-XXL', 'Pour surfer dans une eau entre 13 et 17 °C.', 'chaleur:Néoprène 4/3 mm;souplesse:Néoprène stretch aux épaules;étanchéité:Coutures collées-cousues', 'épaisseur:4/3 mm;température de l’eau:13 à 17 °C', 'shirt'],
  ['aqua', 'Planche de surf mousse 8’', 'OLAIAN', 'planche de surf', 99.99, 0, 'd', 'M', 'U', 'La planche idéale pour se lever sur ses premières vagues.', 'stabilité:Volume 80 L;sécurité:Mousse souple;praticité:Leash et dérives fournis', 'longueur:2,44 m;volume:80 L', 'board'],
  ['aqua', 'Masque de snorkeling Easybreath 540', 'SUBEA', 'masque de snorkeling', 29.99, 0, 'd', 'A', 'S-L', 'Respirer par le nez et la bouche, comme à terre.', 'respiration:Masque intégral avec tuba;visibilité:Vision 180°;sécurité:Bouchon anti-entrée d’eau', '', 'goggles'],
  ['fit', 'Tapis de yoga 5 mm', 'KIMJALY', 'tapis de yoga', 14.99, 0, 'd', 'A', 'U', 'Antidérapant et confortable pour vos postures.', 'adhérence:Surface antidérapante;confort:Épaisseur 5 mm;transport:Sangle de portage', '', 'mat'],
  ['fit', 'Kit haltères 20 kg', 'DOMYOS', 'haltères', 49.99, 0, 't', 'A', 'U', 'Deux haltères réglables pour tout le corps à la maison.', 'polyvalence:Disques de 0,5 à 2 kg;sécurité:Écrous à vis;praticité:Mallette de rangement'],
  ['fit', 'Kettlebell fonte 12 kg', 'DOMYOS', 'kettlebell', 29.99, 0, 'i', 'A', 'U', 'Une fonte d’un bloc pour les swings et les squats.', 'solidité:Fonte d’un seul bloc;prise:Poignée large;protection:Base caoutchouc', '', 'kettle'],
  ['fit', 'Vélo d’appartement connecté EB 500', 'DOMYOS', 'vélo d’appartement', 399.99, 449.99, 'i', 'M', 'U', 'Silencieux, connecté, 16 niveaux de résistance.', 'silence:Résistance magnétique;connexion:Bluetooth, applications d’entraînement;réglages:Selle et guidon réglables', 'résistance:magnétique;niveaux:16;charge maximale:120 kg', 'cardio'],
  ['fit', 'Rameur RW 500', 'DOMYOS', 'rameur', 499.99, 0, 'c', 'M', 'U', '85 % des muscles du corps sollicités, repliable après la séance.', 'efficacité:Travail complet du corps;résistance:Air et magnétique combinés;rangement:Se replie à la verticale', 'résistance:air + magnétique;niveaux:10;charge maximale:130 kg', 'cardio'],
  ['fit', 'Élastiques de résistance (x3)', 'DOMYOS', 'élastiques de fitness', 7.99, 0, 'd', 'A', 'U', 'Trois résistances pour se renforcer partout.', 'polyvalence:3 niveaux de résistance;transport:Pochette de rangement;confort:Tissu antidérapant', '', 'mat'],
  ['fit', 'Banc de musculation pliable 500', 'DOMYOS', 'banc de musculation', 129.99, 0, 'c', 'M', 'U', 'Six inclinaisons pour développer, pompes et abdos.', 'polyvalence:6 positions d’inclinaison;stabilité:Charge max 200 kg;rangement:Se plie en 10 secondes', 'charge maximale:200 kg;positions:6', 'dumbbell'],
  ['glisse', 'Skis all mountain Boost 500', 'WEDZE', 'skis', 299.99, 349.99, 'i', 'M', '150-180', 'Accrocheurs sur piste dure, joueurs dans la poudreuse.', 'accroche:Carres acier pleine longueur;polyvalence:Rocker en spatule;stabilité:Noyau bois', 'longueur:150 à 180 cm;rayon:15 m;fixations:incluses', 'ski'],
  ['glisse', 'Snowboard All Road 500', 'DREAMSCAPE', 'snowboard', 249.99, 0, 'i', 'M', '145-160', 'Un board polyvalent pour progresser partout.', 'polyvalence:Profil hybride;stabilité:Noyau bois;tolérance:Flex moyen', 'longueur:145 à 160 cm;profil:hybride', 'board'],
  ['glisse', 'Casque de ski H-PST 500', 'WEDZE', 'casque de ski', 59.99, 0, 't', 'A', 'S-L', 'Coque hybride et molette de réglage pour un maintien parfait.', 'protection:Coque hybride certifiée;confort:Molette de réglage;chaleur:Cache-oreilles amovibles', '', 'helmet'],
  ['glisse', 'Skateboard complet Play 120', 'OXELO', 'skateboard', 39.99, 0, 'd', 'M', 'U', 'Un skate complet pour apprendre les bases.', 'stabilité:Plateau 7,75 pouces;roulement:Roulements ABEC 5;durabilité:Érable 7 plis', '', 'board'],
  ['glisse', 'Rollers fitness FIT500', 'OXELO', 'rollers', 69.99, 0, 't', 'C', '35-46', 'Confort et stabilité pour vos balades à rollers.', 'confort:Chausson rembourré;stabilité:Tige haute;glisse:Roues 80 mm', '', 'skate'],
  ['glisse', 'Masque de ski G 500', 'WEDZE', 'masque de ski', 29.99, 0, 't', 'A', 'U', 'Un écran adapté au soleil comme au brouillard.', 'visibilité:Écran catégorie 3;confort:Double mousse;compatibilité:Compatible casques', '', 'goggles'],
]

// ---------- Étape 10 : 55 articles de plus et 2 nouveaux univers ----------
Object.assign(CATS, {
  combat: {
    univers: 'Sports de combat', icon: 'glove', sports: ['boxe', 'kickboxing', 'judo', 'MMA'],
    situations: { boxe: 'Bandes sous les gants à chaque séance : elles protègent les poignets.', kickboxing: 'Travaillez la garde haute avant la puissance.', judo: 'Apprendre à chuter (ukemi) passe avant toutes les projections.', MMA: 'Protège-dents obligatoire dès le premier sparring.' },
    accessories: [['Bandes de boxe 4 m', 5.99, 'Protègent poignets et métacarpes.'], ['Protège-dents', 9.99, 'Indispensable en sparring.'], ['Sac de sport 30 L', 14.99, 'Une poche aérée pour les gants humides.']],
    secondLife: { score: 5, actions: [['Faire sécher', 'Ouvrez gants et protections après chaque séance pour éviter les odeurs.'], ['Donner', 'Les clubs de quartier récupèrent le matériel encore utilisable.']] },
  },
  equi: {
    univers: 'Équitation', icon: 'horse', sports: ['équitation', 'saut d’obstacles', 'randonnée équestre'],
    situations: { équitation: 'Vérifiez le sanglage avant de monter et après 10 minutes de travail.', 'saut d’obstacles': 'La protection dorsale est fortement conseillée dès les premiers obstacles.', 'randonnée équestre': 'Prévoyez de l’eau pour vous et des pauses pour le cheval toutes les heures.' },
    accessories: [['Gants d’équitation', 12.99, 'Les rênes ne glissent plus entre les doigts.'], ['Cure-pied', 2.99, 'À passer avant et après chaque sortie.'], ['Gilet réfléchissant', 9.99, 'Être vu sur la route en balade.']],
    secondLife: { score: 6, actions: [['Entretenir', 'Le cuir se nourrit une fois par mois avec une graisse adaptée.'], ['Revendre', 'Le matériel d’équitation se revend bien en Seconde Vie.']] },
  },
})

ITEMS.push(
  ['run', 'Chaussures de running Jogflow 500.1', 'KALENJI', 'chaussures de running', 49.99, 59.99, 't', 'C', '38-46', 'Plus d’amorti pour passer de 5 à 10 km sans douleur.', 'amorti:Mousse EVA 28 mm au talon;stabilité:Semelle large au talon;respirabilité:Tige en mesh aéré', 'drop:10 mm;poids (en g):285 g', 'shoe'],
  ['run', 'Short de running Dry+ 2 en 1', 'KALENJI', 'short de running', 14.99, 0, 't', 'T', 'S-XXL', 'Un cuissard intégré contre les frottements, une poche pour les clés.', 'confort:Cuissard intégré anti-frottements;praticité:Poche zippée;séchage rapide:Tissu léger qui évacue la sueur', '', 'shirt'],
  ['run', 'Collant de running chaud Warm', 'KIPRUN', 'collant de running', 24.99, 0, 'i', 'T', 'S-XXL', 'Un intérieur gratté pour courir au chaud quand il gèle.', 'chaleur:Intérieur gratté, jusqu’à -5 °C;visibilité:Détails réfléchissants;maintien:Ceinture large', 'température d’utilisation:-5 à 10 °C', 'shirt'],
  ['run', 'Gilet d’hydratation trail 10 L', 'EVADICT', 'gilet d’hydratation', 59.99, 0, 'c', 'A', 'S-L', 'Deux flasques à l’avant et 10 L pour l’ultra-trail.', 'hydratation:2 flasques souples de 500 ml;volume:10 L de rangement;maintien:Ne ballotte pas, même en descente', 'volume (en L):10 L;poids (en g):220 g', 'backpack', 'trail'],
  ['run', 'Ceinture de running porte-flasque', 'KALENJI', 'ceinture de running', 9.99, 0, 'd', 'A', 'U', 'Clés, téléphone et une flasque, sans rebond.', 'praticité:Poche pour smartphone 6,7 pouces;confort:Élastique large anti-rebond;hydratation:Flasque 250 ml incluse', '', 'bottle'],
  ['run', 'Casquette de running légère', 'KALENJI', 'casquette de running', 7.99, 0, 't', 'A', 'U', 'Protège du soleil et de la pluie fine, 40 g.', 'protection:Visière souple anti-UV;respirabilité:Panneaux ajourés;séchage rapide:Bandeau absorbant', '', 'shirt'],
  ['velo', 'Vélo enfant 16 pouces Robot 500', 'BTWIN', 'vélo enfant', 129.99, 0, 'd', 'M', 'U', 'Le vélo des 4-6 ans, avec stabilisateurs amovibles.', 'sécurité:Freins adaptés aux petites mains;apprentissage:Stabilisateurs amovibles;légèreté:Cadre aluminium 7,6 kg', 'taille de roue:16 pouces;âge:4 à 6 ans;poids (en kg):7,6 kg', 'bike', 'vélo'],
  ['velo', 'VTT électrique E-ST 900', 'ROCKRIDER', 'VTT électrique', 2199.99, 2499.99, 'c', 'M', 'S-XL', 'Moteur central puissant et 750 Wh pour grimper tous les sentiers.', 'assistance:Moteur central 85 Nm;autonomie:Batterie 750 Wh;suspension:Fourche 130 mm', 'assistance électrique:avec assistance;capacité de la batterie (en Wh):750 Wh;taille de roue:29 pouces;poids (en kg):24 kg', 'bike', 'vélo,VTT'],
  ['velo', 'Vélo pliant Fold 500', 'BTWIN', 'vélo pliant', 449.99, 0, 't', 'M', 'U', 'Se plie en 10 secondes pour le train et le bureau.', 'compacité:Pliage en 10 secondes;praticité:Roule plié comme une valise;polyvalence:6 vitesses', 'taille de roue:20 pouces;poids (en kg):13,5 kg;nombre de vitesse:6 vitesses', 'bike', 'mobilité urbaine,vélo'],
  ['velo', 'Gants vélo mi-saison 500', 'VAN RYSEL', 'gants de vélo', 19.99, 0, 'i', 'A', 'S-XL', 'Paumes rembourrées et doigts tactiles pour les matins frais.', 'confort:Gel sous la paume;chaleur:Tissu coupe-vent;praticité:Bouts des doigts tactiles', '', 'glove'],
  ['velo', 'Pompe à pied vélo avec manomètre', 'BTWIN', 'pompe à vélo', 19.99, 0, 't', 'A', 'U', 'Gonfler à la bonne pression, en quelques coups.', 'précision:Manomètre jusqu’à 11 bar;compatibilité:Valves Presta et Schrader;stabilité:Pied large', '', 'bike'],
  ['velo', 'Sacoche porte-bagage 20 L', 'ELOPS', 'sacoche de vélo', 29.99, 0, 'd', 'A', 'U', 'Imperméable, se clipse au porte-bagage en un geste.', 'imperméabilité:Tissu enduit et fermeture à enroulement;praticité:Fixation rapide;visibilité:Bandes réfléchissantes', 'volume (en L):20 L', 'backpack'],
  ['rando', 'Veste imperméable de randonnée MH500', 'QUECHUA', 'veste imperméable', 59.99, 69.99, 't', 'T', 'S-XXL', 'Une membrane imperméable et respirante pour rester au sec sous l’averse.', 'imperméabilité:Membrane 10 000 mm;respirabilité:Aérations sous les bras;protection:Capuche réglable', '', 'shirt'],
  ['rando', 'Pantalon de randonnée modulable MH150', 'QUECHUA', 'pantalon de randonnée', 24.99, 0, 'd', 'T', 'S-XXL', 'Se transforme en short en 30 secondes.', 'polyvalence:Jambes zippées amovibles;confort:Taille élastiquée;séchage rapide:Tissu léger', '', 'shirt'],
  ['rando', 'Tente familiale Arpenaz 4.1', 'QUECHUA', 'tente familiale', 149.99, 0, 'd', 'M', 'U', 'Une chambre et un séjour pour 4 personnes, montée en 20 minutes.', 'habitabilité:Séjour debout 1,90 m;imperméabilité:Double toit 2 000 mm;montage:Arceaux codés couleur', 'nombre de places:4;poids (en kg):11 kg', 'tent'],
  ['rando', 'Matelas de camping autogonflant 5 cm', 'FORCLAZ', 'matelas de camping', 39.99, 0, 't', 'A', 'U', 'Il se gonfle presque tout seul et isole du sol froid.', 'confort:Épaisseur 5 cm;isolation:Mousse isolante, valeur R 3,5;compacité:Se roule avec sa housse', 'poids (en g):980 g', 'sleep'],
  ['rando', 'Popote de randonnée inox 2 personnes', 'FORCLAZ', 'popote', 24.99, 0, 'i', 'A', 'U', 'Deux casseroles, une poêle et des poignées repliables.', 'compacité:Tout s’emboîte;durabilité:Inox résistant aux chocs;praticité:Poignées repliables', '', 'flame'],
  ['rando', 'Gourde filtrante 600 ml', 'FORCLAZ', 'gourde filtrante', 29.99, 0, 'c', 'A', 'U', 'Boire l’eau des torrents sans risque, filtre 0,1 micron.', 'sécurité:Filtre 99,99 % des bactéries;autonomie:Jusqu’à 1 000 L filtrés;légèreté:110 g', '', 'bottle'],
  ['raq', 'Raquette de tennis junior TR130 25 pouces', 'ARTENGO', 'raquette de tennis junior', 19.99, 0, 'd', 'M', 'U', 'Légère et maniable pour les 8-10 ans.', 'maniabilité:230 g;taille:25 pouces pour les 8-10 ans;confort:Tamis large et tolérant', 'âge:8 à 10 ans', 'racket', 'tennis'],
  ['raq', 'Raquette de padel PR 190 débutant', 'KUIKMA', 'raquette de padel', 29.99, 0, 'd', 'M', 'U', 'Forme ronde et mousse souple pour découvrir le padel.', 'tolérance:Forme ronde, grand point d’impact;confort:Mousse EVA souple;maniabilité:340 g', 'forme:ronde;poids (en g):340 g', 'racket', 'padel'],
  ['raq', 'Balles de padel PB 900 (x3)', 'KUIKMA', 'balles de padel', 5.99, 0, 't', 'A', 'U', 'Pressurisées pour un rebond régulier en match.', 'rebond:Pressurisées;durabilité:Feutre résistant;visibilité:Jaune fluo', '', 'ball', 'padel'],
  ['raq', 'Table de ping-pong extérieure PPT 530', 'PONGORI', 'table de ping-pong', 399.99, 449.99, 't', 'M', 'U', 'Résiste à la pluie et au soleil, se plie toute seule.', 'résistance:Plateau composite traité anti-UV et pluie;sécurité:Double système de blocage;praticité:Pliage facile et roues', 'dimensions:274 x 152,5 cm;usage:extérieur', 'racket', 'tennis de table'],
  ['raq', 'Sac de tennis 12 raquettes', 'ARTENGO', 'sac de tennis', 49.99, 0, 'c', 'A', 'U', 'Compartiment isotherme et poche chaussures ventilée.', 'protection:Compartiment isotherme;rangement:12 raquettes;confort:Bretelles sac à dos', '', 'backpack', 'tennis,padel'],
  ['coll', 'Ballon de handball H500', 'KIPSTA', 'ballon de handball', 14.99, 0, 't', 'A', '1-3', 'Une prise ferme avec ou sans résine.', 'adhérence:Revêtement grainé;durabilité:Cousu machine;toucher de balle:Mousse sous l’enveloppe', '', 'ball', 'handball'],
  ['coll', 'Maillot de football Essential', 'KIPSTA', 'maillot de football', 6.99, 0, 't', 'T', 'XS-XXL', 'Le maillot respirant des entraînements, en 8 couleurs.', 'respirabilité:Tissu ajouré;séchage rapide:Polyester qui évacue la sueur;durabilité:Ne bouloche pas', '', 'shirt', 'football'],
  ['coll', 'Gants de gardien de but F500', 'KIPSTA', 'gants de gardien', 19.99, 0, 'i', 'A', '6-11', 'Une mousse latex qui colle au ballon.', 'adhérence:Latex 4 mm;maintien:Poignet élastique;protection:Renforts au dos de la main', '', 'glove', 'football'],
  ['coll', 'Chaussures de futsal Ginka 500', 'KIPSTA', 'chaussures de futsal', 39.99, 0, 'i', 'C', '38-46', 'Semelle gomme non marquante pour les appuis en salle.', 'adhérence:Gomme non marquante;toucher de balle:Dessus en cuir synthétique;amorti:Talon amorti', 'surface:salle', 'shoe', 'futsal,football'],
  ['coll', 'Panier de basketball sur pied B500', 'TARMAK', 'panier de basketball sur pied', 299.99, 0, 'i', 'M', 'U', 'Réglable de 2,40 m à 3,05 m, transportable sur roues.', 'réglage:Hauteur de 2,40 à 3,05 m;stabilité:Base lestable 100 L;transport:Roues intégrées', 'hauteur:2,40 à 3,05 m', 'hoop', 'basketball'],
  ['aqua', 'Bonnet de bain silicone', 'NABAIJI', 'bonnet de bain', 4.99, 0, 't', 'A', 'U', 'Protège les cheveux du chlore, sans tirer.', 'confort:Silicone souple;durabilité:Ne se déchire pas;glisse:Surface lisse', '', 'goggles', 'natation'],
  ['aqua', 'Gilet d’aide à la flottabilité 50 N', 'ITIWIT', 'gilet de flottabilité', 34.99, 0, 'd', 'A', 'S-XL', 'Le gilet du kayak et du paddle, libre aux épaules.', 'sécurité:Flottabilité 50 N;liberté de mouvement:Emmanchures larges;réglage:3 sangles', 'norme:ISO 12402-5', 'shield', 'stand up paddle,kayak'],
  ['aqua', 'Sac étanche 20 L', 'ITIWIT', 'sac étanche', 14.99, 0, 't', 'A', 'U', 'Fermeture à enroulement : téléphone et habits restent au sec.', 'étanchéité:Fermeture à enroulement 3 tours;praticité:Bandoulière;durabilité:PVC épais', 'volume (en L):20 L', 'backpack', 'stand up paddle,kayak,surf'],
  ['aqua', 'Pagaie de paddle carbone réglable', 'ITIWIT', 'pagaie', 149.99, 0, 'c', 'A', 'U', 'Moins de 650 g pour ramer longtemps sans fatigue.', 'légèreté:640 g;rendement:Pale carbone rigide;réglage:Longueur de 170 à 220 cm', '', 'wave', 'stand up paddle'],
  ['aqua', 'Combinaison de triathlon Trifonction', 'NABAIJI', 'combinaison de triathlon', 89.99, 0, 'e', 'T', 'XS-XL', 'Nager, rouler et courir avec la même tenue.', 'polyvalence:Natation, vélo et course;confort:Peau de chamois fine;séchage rapide:Tissu hydrophobe', '', 'shirt', 'natation,triathlon'],
  ['fit', 'Tapis de course pliable T540', 'DOMYOS', 'tapis de course', 799.99, 899.99, 'c', 'M', 'U', 'Jusqu’à 16 km/h et 10 % de pente, se range debout.', 'performance:16 km/h et pente 10 %;amorti:Plateau amorti;rangement:Se plie à la verticale', 'vitesse maximale:16 km/h;charge maximale:130 kg', 'cardio', 'cardio-training,running'],
  ['fit', 'Corde à sauter lestée', 'DOMYOS', 'corde à sauter', 9.99, 0, 't', 'A', 'U', 'Le cardio le plus simple : 10 minutes suffisent.', 'efficacité:Poignées lestées;réglage:Longueur ajustable;confort:Roulements fluides', '', 'cardio', 'cardio-training,boxe'],
  ['fit', 'Barre de traction de porte', 'DOMYOS', 'barre de traction', 24.99, 0, 'i', 'A', 'U', 'S’installe dans l’encadrement d’une porte, sans perçage.', 'installation:Sans perçage;polyvalence:Tractions, pompes, abdos;confort:Poignées mousse', 'charge maximale:100 kg', 'dumbbell', 'musculation'],
  ['fit', 'Ballon de gym 65 cm', 'DOMYOS', 'ballon de gym', 12.99, 0, 'd', 'A', 'U', 'Renforce le dos et les abdos, même assis au bureau.', 'polyvalence:Gainage, étirements, assise;sécurité:Anti-éclatement;confort:Surface antidérapante', 'diamètre:65 cm', 'ball', 'pilates,yoga'],
  ['fit', 'Gants de musculation 500', 'DOMYOS', 'gants de musculation', 14.99, 0, 'i', 'A', 'S-XL', 'Paume renforcée et serre-poignet pour les charges lourdes.', 'protection:Paume renforcée;maintien:Serre-poignet intégré;respirabilité:Dos en mesh', '', 'glove', 'musculation'],
  ['glisse', 'Chaussures de ski Boost 500', 'WEDZE', 'chaussures de ski', 149.99, 0, 'i', 'C', '38-46', 'Un chausson thermoformable pour un confort toute la journée.', 'confort:Chausson thermoformable;précision:Flex 80;chaleur:Isolation renforcée', 'flex:80', 'ski', 'ski'],
  ['glisse', 'Gants de ski chauds 500', 'WEDZE', 'gants de ski', 24.99, 0, 't', 'A', 'S-XL', 'Imperméables et chauds jusqu’à -10 °C.', 'chaleur:Ouate isolante;imperméabilité:Membrane imperméable;praticité:Dragonnes', 'température d’utilisation:jusqu’à -10 °C', 'glove', 'ski,snowboard'],
  ['glisse', 'Veste de ski chaude 500', 'WEDZE', 'veste de ski', 69.99, 89.99, 't', 'T', 'S-XXL', 'Chaude, imperméable, avec jupe pare-neige.', 'chaleur:Ouate 120 g;imperméabilité:10 000 mm;protection:Jupe pare-neige', '', 'shirt', 'ski,snowboard'],
  ['glisse', 'Longboard Dancing 500', 'OXELO', 'longboard', 99.99, 0, 'i', 'M', 'U', 'Un long plateau souple pour glisser en douceur en ville.', 'stabilité:Plateau 42 pouces;confort:Roues souples 70 mm;polyvalence:Cruising et dancing', 'longueur:107 cm', 'board', 'skateboard'],
  ['glisse', 'Trottinette freestyle MF500', 'OXELO', 'trottinette freestyle', 79.99, 0, 'c', 'M', 'U', 'Un guidon monobloc et des roues alu pour le skatepark.', 'solidité:Guidon monobloc;glisse:Roues 110 mm cœur alu;freinage:Frein au pied', 'charge maximale:100 kg', 'scooter', 'trottinette freestyle'],
  ['combat', 'Gants de boxe 120', 'OUTSHOCK', 'gants de boxe', 19.99, 0, 'd', 'A', 'S-L', 'Pour débuter la boxe en salle, sur sac ou en cours.', 'protection:Mousse injectée;maintien:Fermeture auto-agrippante;respirabilité:Paume ajourée', 'poids:10 oz', 'glove', 'boxe,kickboxing'],
  ['combat', 'Sac de frappe 32 kg', 'OUTSHOCK', 'sac de frappe', 79.99, 0, 'i', 'M', 'U', 'Un sac lourd qui encaisse les enchaînements les plus durs.', 'solidité:Enveloppe synthétique renforcée;stabilité:Remplissage textile 32 kg;installation:Chaînes et émerillon fournis', 'poids (en kg):32 kg;hauteur:120 cm', 'glove', 'boxe,kickboxing,MMA'],
  ['combat', 'Kimono de judo 500', 'OUTSHOCK', 'kimono de judo', 34.99, 0, 't', 'T', '140-190', 'Un coton tissé solide qui résiste aux saisies.', 'solidité:Coton tissé 450 g/m²;confort:Coupe ample;durabilité:Coutures renforcées', 'grammage:450 g/m²', 'shirt', 'judo'],
  ['combat', 'Protège-dents 500', 'OUTSHOCK', 'protège-dents', 9.99, 0, 't', 'A', 'U', 'Se moule à vos dents en 2 minutes dans l’eau chaude.', 'protection:Double couche;confort:Thermoformable;praticité:Boîte de rangement', '', 'shield', 'boxe,MMA,kickboxing'],
  ['combat', 'Bandes de boxe 4 m', 'OUTSHOCK', 'bandes de boxe', 5.99, 0, 'd', 'A', 'U', 'Protègent poignets et métacarpes sous les gants.', 'maintien:Poignet stabilisé;protection:Métacarpes protégés;praticité:Passe-pouce', 'longueur:4 m', 'glove', 'boxe,kickboxing'],
  ['combat', 'Casque de boxe 500', 'OUTSHOCK', 'casque de boxe', 39.99, 0, 'c', 'A', 'S-L', 'Protection des joues et du front pour les sparrings.', 'protection:Mousse haute densité;visibilité:Champ de vision dégagé;maintien:Laçage arrière', '', 'helmet', 'boxe,kickboxing'],
  ['equi', 'Bombe d’équitation 500', 'FOUGANZA', 'casque d’équitation', 49.99, 0, 't', 'A', 'S-L', 'Ventilée et réglable, certifiée pour monter en sécurité.', 'protection:Certifiée VG1;ventilation:Aérations avant et arrière;réglage:Molette de serrage', 'norme:VG1 01.040', 'helmet'],
  ['equi', 'Boots d’équitation 500', 'FOUGANZA', 'boots d’équitation', 39.99, 0, 'd', 'C', '36-44', 'Un talon qui bloque le pied dans l’étrier.', 'sécurité:Talon anti-glisse dans l’étrier;confort:Doublure souple;praticité:Fermeture zip', '', 'shoe'],
  ['equi', 'Pantalon d’équitation 140', 'FOUGANZA', 'pantalon d’équitation', 24.99, 0, 'd', 'T', 'XS-XXL', 'Des basanes antiglisse pour une bonne tenue en selle.', 'adhérence:Basanes silicone;confort:Tissu stretch;liberté de mouvement:Coupe ajustée', '', 'shirt'],
  ['equi', 'Gilet de protection dorsale 500', 'FOUGANZA', 'protection dorsale', 89.99, 0, 'i', 'A', 'S-XL', 'Protège le dos et le torse lors des chutes, en obstacles.', 'protection:Mousses qui absorbent les chocs;maintien:Réglage aux épaules et à la taille;respirabilité:Doublure aérée', 'norme:EN 13158 niveau 3', 'shield', 'saut d’obstacles,équitation'],
  ['equi', 'Tapis de selle 500', 'FOUGANZA', 'tapis de selle', 29.99, 0, 't', 'A', 'U', 'Absorbe la transpiration du cheval et protège son dos.', 'confort:Mousse matelassée;absorption:Tissu absorbant;durabilité:Renforts aux sangles', '', 'horse'],
  ['equi', 'Kit de pansage complet', 'FOUGANZA', 'kit de pansage', 19.99, 0, 'd', 'A', 'U', 'Six brosses et un cure-pied pour soigner votre cheval.', 'polyvalence:6 brosses et un cure-pied;praticité:Sac de rangement;confort:Poignées ergonomiques', '', 'horse'],
)

const LEVEL_CODE = { d: ['débutant'], t: ['tous niveaux'], i: ['intermédiaire'], c: ['confirmé'], e: ['expert'] }
const PARENT_CODE = { M: 'MATERIEL', A: 'ACCESSOIRE', T: 'TEXTILE', C: 'CHAUSSURE' }
const LETTER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
function expandSizes(s) {
  if (s === 'U') return ['Taille unique']
  const [a, b] = s.split('-')
  if (LETTER_SIZES.includes(a)) return LETTER_SIZES.slice(LETTER_SIZES.indexOf(a), LETTER_SIZES.indexOf(b) + 1)
  const step = +b - +a > 20 ? 5 : 1
  const out = []
  for (let n = +a; n <= +b; n += step) out.push(String(n))
  return out
}
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const kv = (s) => (s ? s.split(';').map((x) => x.split(/:(.*)/s).slice(0, 2)) : [])

const REVIEW_TPL = {
  debutant: (n) => ['Parfait pour commencer', `Simple à utiliser, je recommande ce ${n} à ceux qui débutent.`, ['confort', 'prix']],
  intermediaire: (n) => ['Fiable au quotidien', `Après plusieurs mois d’utilisation régulière, ce ${n} tient très bien.`, ['durabilité', 'polyvalence']],
  expert: (n) => ['Bon rapport performance / prix', `Pour un ${n}, les caractéristiques sont au niveau. Quelques compromis sur le poids.`, ['performance', 'poids']],
}

for (const [cat, name, brand, nature, price, prev, lvl, parent, sizes, catchline, ben, struct = '', icon, only] of ITEMS) {
  const c = CATS[cat]
  const h = hash(name)
  const benefits = kv(ben)
  const sz = expandSizes(sizes)
  // « only » : les sports exacts de l'article (sinon tirés de l'univers)
  const sports = only ? only.split(',') : c.sports.filter((_, i) => (h >> i) & 1 || i === 0).slice(0, 3)
  const funcs = [...benefits.map(([l, v]) => [l.toUpperCase(), v]), ...kv(struct).map(([k, v]) => [k.toUpperCase(), v])]
  if (cat === 'velo' && parent === 'M' && sz.length > 1) {
    const ranges = { XS: '150 - 162', S: '162 - 172', M: '172 - 182', L: '182 - 192', XL: '192 - 202' }
    funcs.push(['CHOISIR LA TAILLE DE MON VELO', sz.map((s) => `${s} : ${ranges[s] || '172 - 182'} cm`).join('\n')])
  }
  const ratingBase = { d: 4.5, t: 4.4, i: 4.3, c: 4.5, e: 4.6 }[lvl]
  P.push({
    id: `demo-${slugify(name)}`.slice(0, 48),
    nature, parent: PARENT_CODE[parent], group: c.univers, brand, name, price, previousPrice: prev || undefined,
    sizes: sz, colors: [['coloris principal', ['#2d3a8c', '#1f6f5c', '#c2410c', '#3f3f46', '#7c3aed'][h % 5]]],
    level: LEVEL_CODE[lvl], sports, rating: Math.round((ratingBase + ((h % 30) - 15) / 100) * 100) / 100, reviews: 40 + (h % 4000),
    guarantee: parent === 'M' ? '2' : '1', weight: '', catchline,
    designedFor: `${LEVEL_CODE[lvl][0] === 'tous niveaux' ? 'Tous les pratiquants' : `Le pratiquant ${LEVEL_CODE[lvl][0]}`} en ${sports.join(', ')}.`,
    benefits, funcs, struct: Object.fromEntries(kv(struct)),
    care: parent === 'T' ? ['Lavage en machine à 30 °C.', 'Ne pas repasser.'] : ['Nettoyer avec un chiffon humide.'],
    maintenance: parent === 'T' ? 'Laver à 30 °C sur l’envers, sécher à l’air libre.' : 'Nettoyer après usage et ranger à l’abri de l’humidité.',
    co2: parent === 'T' ? Math.round((2 + (h % 60) / 10) * 10) / 10 : null,
    enrich: {
      icon: icon || c.icon,
      tagline: catchline.split(/[,.]/)[0] + '.',
      situations: c.situations,
      accessories: c.accessories,
      secondLife: { ...c.secondLife, score: Math.min(10, Math.max(2, c.secondLife.score + ((h % 5) - 2))) },
      workshop: parent === 'M' ? c.workshop : undefined,
      sizeGuide: parent === 'C' ? { type: 'shoe' } : undefined,
      reviews: ['debutant', 'intermediaire', 'expert'].map((l, i) => [l, Math.min(5, Math.max(3, Math.round(ratingBase + ((h >> i) % 3) - 1))), ...REVIEW_TPL[l](nature)]),
    },
  })
}

const raw = (p) => ({
  _demo: true,
  _univers: p.group,
  supermodelId: p.id,
  webLabel: p.name,
  brandLabel: p.brand,
  natureLabel: p.nature,
  parentProductNatureLabel: p.parent,
  productNatureGroupLevel1: { label: p.group },
  catchline: p.catchline,
  designedFor: p.designedFor,
  description: `<p>${p.designedFor}</p>`,
  sports: p.sports.map((s, i) => ({ sportId: i, sportLabel: s })),
  reviews: { notation: p.rating, count: p.reviews },
  guarantee: p.guarantee,
  communicationWeight: p.weight,
  climateImpactKgCO2e: p.co2 ? { total: String(p.co2), production: String(p.co2 * 0.8), transport: String(p.co2 * 0.1), use: String(p.co2 * 0.05), endOfLife: String(p.co2 * 0.05) } : null,
  productBenefits: p.benefits.map(([l, v]) => ({ productBenefitLabel: l, productBenefitValue: v })),
  functionalities: p.funcs.map(([t, v]) => ({ functionalityTitle: t, functionalityValue: v })),
  structurationValues: [
    ...p.level.map((l) => ({ structurationTypeLabel: 'niveau de pratique', structurationValueLabel: l })),
    ...Object.entries(p.struct || {}).map(([k, v]) => ({ structurationTypeLabel: k, structurationValueLabel: v })),
  ],
  careSymbols: p.care.map((c) => ({ careSymbolLabel: c })),
  maintenanceAdv: p.maintenance,
  storageAdv: null,
  usageRestriction: p.usage || null,
  labTests: 'Données de démonstration : produit ajouté pour illustrer le moteur caméléon.',
  url: `p/${p.id}`,
  models: p.colors.map(([label, hex], i) => ({
    modelId: `${p.id}-${i}`,
    webLabel: `${p.name} ${label}`,
    isModelAvailable: true,
    colors: [{ colorLabel: label, colorHexa: hex }],
    composition: '',
    medias: { images: { product: [] } },
    leadTimes: [{ values: [{ id: 'ud-0-72' }] }],
    skus: p.sizes.map((size, j) => ({
      size,
      price: p.price,
      previousPrice: p.previousPrice || null,
      discountRate: p.previousPrice ? Math.round((1 - p.price / p.previousPrice) * 100) : null,
      availability: !(i === 0 && j === p.sizes.length - 1 && p.sizes.length > 2),
      availableInStores: Array.from({ length: (p.id.length * (j + 3)) % 17 }, (_, k) => String(k)),
      itemQuantity: 1,
    })),
  })),
})

const enrich = {}
for (const p of P) {
  const e = p.enrich
  enrich[p.id] = {
    ...e,
    accessories: e.accessories.map(([name, price, why, fromData]) => ({ name, price, why, fromData: !!fromData })),
    secondLife: { score: e.secondLife.score, actions: e.secondLife.actions.map(([title, text]) => ({ title, text })) },
    workshop: e.workshop?.map(([title, duration, price]) => ({ title, duration, price })),
    reviews: e.reviews.map(([level, rating, title, text, tags]) => ({ level, rating, title, text, tags })),
  }
}
writeFileSync(new URL('../data/raw/demo-catalog.json', import.meta.url), JSON.stringify(P.map(raw)))
writeFileSync(new URL('../src/data/demo-enrichment.json', import.meta.url), JSON.stringify(enrich))
console.log(`${P.length} produits de démo générés`)
