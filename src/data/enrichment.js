// Données ajoutées à la main pour enrichir le JSON fourni (autorisé par le défi).
// Les références d'accessoires marquées `fromData` viennent du texte produit lui-même.

export const enrichment = {
  // Chaussettes Artengo RS 100
  '300219': {
    icon: 'socks',
    tagline: 'Simple. Solide. Par 3.',
    accessories: [
      { name: 'Balles de tennis TB 920 (x4)', price: 6.99, why: 'Le duo classique pour vos premières séances.' },
      { name: 'Serre-poignets éponge (x2)', price: 3.5, why: 'Même coton bouclette, contre la transpiration.' },
      { name: 'Sac de sport 30 L', price: 14.99, why: 'Une poche séparée pour le linge sale.' },
    ],
    secondLife: {
      score: 3,
      actions: [
        { title: 'Faire durer', text: 'Laver à 30 °C sur l’envers : la bouclette garde son épaisseur deux fois plus longtemps.' },
        { title: 'Réparer', text: 'Un trou à la pointe ? Le renfort tient encore : un point de reprise suffit.' },
        { title: 'Recycler', text: 'Déposez vos paires usées dans le bac textile en magasin : elles deviennent de l’isolant.' },
      ],
    },
    // « Mise en situation » : chaque sport du JSON a son conseil d’usage
    situations: {
      tennis: 'Démarrages et freinages latéraux : la bouclette sous la plante amortit les appuis.',
      padel: 'Surface synthétique abrasive : le talon renforcé limite l’usure.',
      badminton: 'Sauts répétés : la tige haute évite que la chaussette ne glisse.',
      squash: 'Salle chaude : préférez 2 lots pour alterner entre deux séances.',
    },
    reviews: [
      { level: 'debutant', rating: 5, title: 'Parfaites pour débuter', text: 'Confortables dès la première séance, pas d’ampoule.', tags: ['confort'] },
      { level: 'debutant', rating: 5, title: 'Bon rapport qualité-prix', text: 'Moins de 1,40 € la paire, difficile de faire mieux.', tags: ['prix'] },
      { level: 'intermediaire', rating: 4, title: 'Tiennent bien au lavage', text: 'Après 6 mois à 2 séances par semaine, toujours en bon état.', tags: ['durabilité'] },
      { level: 'expert', rating: 4, title: 'Correctes, sans plus', text: 'Pour la compétition je préfère une chaussette technique plus fine, mais pour l’entraînement c’est très bien.', tags: ['performance'] },
      { level: 'intermediaire', rating: 3, title: 'Un peu épaisses en été', text: 'Le coton garde la chaleur lors des longs matchs.', tags: ['confort'] },
    ],
  },
  // Vélo Gravel Van Rysel GRVL AF
  '342976': {
    icon: 'bike',
    tagline: 'Hors des sentiers battus.',
    accessories: [
      { name: 'Pédales automatiques SPD', price: 39.99, why: 'Le produit les recommande pour exploiter tout le potentiel du vélo.', fromData: true },
      { name: 'Valves tubeless (réf. 8551979)', price: 12.99, why: 'Passer les Hutchinson Touareg en tubeless.', fromData: true },
      { name: 'Liquide préventif (réf. 8363393)', price: 9.99, why: 'Indispensable avec les valves tubeless.', fromData: true },
      { name: 'Stickers protection cadre (réf. 8486947)', price: 14.99, why: 'Protège le cadre des frottements de sacoches.', fromData: true },
      { name: 'Sacoche de fourche 4 L', price: 29.99, why: 'Se fixe sur les 3 inserts de la fourche carbone.' },
      { name: 'Casque gravel GRVL 500', price: 59.99, why: 'Visière et ventilation pour les chemins.' },
      { name: 'Gants gravel mi-saison', price: 19.99, why: 'Paumes rembourrées contre les vibrations des chemins.' },
      { name: 'Kit éclairage USB avant/arrière', price: 24.99, why: 'Plus puissant que l’éclairage fourni, pour les retours à la nuit tombée.' },
      { name: 'Antivol en U 900', price: 34.99, why: 'Pour protéger un vélo à plus de 1 000 € lors des pauses.' },
    ],
    secondLife: {
      score: 9,
      actions: [
        { title: 'Garantie à vie', text: 'Le cadre est garanti à vie, la fourche carbone 5 ans.' },
        { title: 'Pièces détachées', text: 'Toutes les pièces d’usure sont vendues séparément, même plusieurs années après.' },
        { title: 'Revendre', text: 'Rachat en magasin via le service Seconde Vie : estimez la valeur de reprise ci-dessous.' },
      ],
    },
    workshop: [
      { title: 'Réglage offert à 1 mois', duration: '30 min', price: 0 },
      { title: 'Passage en tubeless', duration: '45 min', price: 25 },
      { title: 'Révision complète', duration: '1 h 30', price: 69 },
    ],
    terrains: [
      { id: 'route', label: 'Route & bitume', factor: 1, icon: '▬' },
      { id: 'gravier', label: 'Gravier roulant', factor: 0.6, icon: '∴' },
      { id: 'boue', label: 'Boue & sous-bois', factor: 0.25, icon: '≈' },
      { id: 'rocaille', label: 'Rocaille', factor: 0.4, icon: '▲' },
    ],
    reviews: [
      { level: 'debutant', rating: 5, title: 'Mon premier gravel', text: 'Je viens du VTC, la prise en main est très rassurante, les freins sont puissants.', tags: ['confort', 'sécurité'] },
      { level: 'intermediaire', rating: 5, title: 'Parfait pour le bikepacking', text: 'Trois jours avec sacoches sur la fourche, aucun souci. Les 12 vitesses passent partout.', tags: ['polyvalence'] },
      { level: 'expert', rating: 4, title: 'Excellent rapport poids/prix', text: '10,9 kg en M, transmission Apex XPLR fiable. Je regrette juste les roues un peu lourdes (1877 g).', tags: ['performance', 'poids'] },
      { level: 'expert', rating: 4, title: 'Géométrie bien pensée', text: 'Flare 16° et reach court : on reste à l’aise dans les descentes techniques. Passage en tubeless conseillé.', tags: ['géométrie'] },
      { level: 'debutant', rating: 4, title: 'Bien conseillé en magasin', text: 'Le guide des tailles tombe juste (M pour 1,76 m).', tags: ['taille'] },
      { level: 'intermediaire', rating: 3, title: 'Pédales plates basiques', text: 'Il faut prévoir des pédales auto dès l’achat.', tags: ['équipement'] },
    ],
  },
}

// Glossaire utilisé par le moteur de vulgarisation (niveau débutant)
export const glossary = {
  tubeless: 'pneu sans chambre à air : moins de crevaisons, pression plus basse possible',
  cassette: 'ensemble des pignons à l’arrière ; 11/44 = du plus petit au plus grand',
  'mono plateau': 'un seul plateau à l’avant : moins de réglages, moins de risques de déraillement',
  flare: 'les bas du guidon s’écartent vers l’extérieur pour plus de contrôle',
  'fourche carbone': 'pièce qui tient la roue avant, en carbone pour absorber les vibrations',
  'freins à disque hydrauliques': 'freins puissants même sous la pluie, qui demandent peu d’effort',
  '700x45c': 'roue de 700 mm avec pneu de 45 mm de large : roulant et accrocheur',
  centerlock: 'système de fixation rapide des disques de frein',
  'gps double fréquence': 'deux signaux satellites combinés : la position reste juste en ville et en forêt',
  'plaque carbone': 'lame rigide dans la semelle qui renvoie l’énergie à chaque foulée',
  drop: 'différence de hauteur entre le talon et l’avant du pied',
  'drop-stitch': 'milliers de fils qui relient le dessus et le dessous : le gonflable devient rigide',
  'peba': 'mousse très légère et très dynamique, utilisée en compétition',
  'in²': 'pouces carrés : la surface du tamis de la raquette',
  '16x19': 'nombre de cordes verticales et horizontales : plus il y en a, plus c’est précis',
  'ipx4': 'résiste aux projections d’eau, pas à l’immersion',
  'atm': 'unité d’étanchéité : 5 ATM permet de nager',
  'rocker': 'spatule relevée qui facilite les virages et la flottaison en poudreuse',
  'néoprène 4/3': 'combinaison épaisse de 4 mm au torse et 3 mm aux membres',
  bouclette: 'tissu bouclé plus épais qui amortit et protège des frottements',
  élasthanne: 'fibre élastique qui fait tenir la chaussette en place',
}
