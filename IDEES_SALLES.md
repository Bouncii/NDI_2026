# Musée des Réussites 2046 : idées pour les 5 salles

Document de travail de l'équipe. Cochez ce qui est retenu, barrez le reste.
**Rendu : vendredi 4 décembre à 08:01.**

## Ce que demande le sujet

- Un musée des réussites de l'Humanité entre **2006 et 2046** : inventions, découvertes, aventures humaines, hasards heureux.
- Formes possibles : visites guidées, salles thématiques, collections insolites, expositions permanentes ou éphémères.
- **Ouvert à toutes et tous, accessible au plus grand nombre.**
- Transmettre, inspirer, donner envie de construire cet avenir.
- Ambiance : nous revenons de 2046, **les souvenirs s'effacent et le temps presse**.

## Vue d'ensemble

| Salle | Période | Thème | Aujourd'hui | Mécanique proposée | Effort estimé |
|---|---|---|---|---|---|
| 01 | 2006–2016 | Éveil connecté et génétique | 3D : régler pour lire, code 7125 | Remettre la frise dans l'ordre | moins d'1 h |
| 02 | 2016–2026 | IA générative et sobriété | 3D : régler pour lire, code 0326 | Alléger une page trop lourde | 1 à 2 h |
| 03 | 2026–2036 | Énergie et réseaux résilients | 3D : régler pour lire, code 4236 | Équilibrer un micro-réseau pendant une coupure | 1 à 2 h |
| 04 | 2036–2046 | Symbiose et horizons 2046 | 3D : régler pour lire, code 2446 | Associer chaque invention au problème résolu | moins d'1 h |
| 05 | 2046 → 2026 | La mémoire s'efface | **3D : tourner pour lire, une année par souvenir** | Reste la promesse finale | moins d'1 h |

Aujourd'hui les 5 salles partagent l'énigme à régler en 3D (`js/scene-enigme.js`) et le même digicode. **Une mécanique par salle** rendrait la visite bien plus mémorable.

## Accueil en 3D : la tour et les étages

**Modèle retenu : la salle ouverte** (le couloir a été retiré, il reste dans l'historique git) : deux murs d'expositions, l'énigme dans l'angle, et le vide devant, par lequel on retourne à la tour.

**En place**
- [x] La tour (3e personne, comme la maquette 4) : un étage par salle, l'ascenseur monte à l'étage choisi.
- [x] **L'énigme d'abord** : un second clic ouvre l'énigme de l'étage ; une fois résolue, l'étage se visite en 3D et l'énigme suivante devient accessible.
- [x] L'intérieur d'un étage (1re personne) : quatre inventions exposées, le panneau de l'énigme dans l'angle, deux pupitres vers la boutique et les jeux.
- [x] **Boutique et classeur** (`boutique.html`) : une énigme résolue rapporte 300 bons et met en vente les quatre cartes de son étage.
- [x] Salle des jeux : la page de `gambling_dev`, reprise telle quelle, avec le même solde.
- [x] Marcher (ZQSD, flèches ou boutons), glisser pour regarder, cliquer une exposition pour rouvrir sa fiche.
- [x] Un étage garde son cadenas tant que son énigme n'est pas résolue, et s'allume quand elle devient accessible.
- [x] Le tableau de bord reste en dessous : tout se fait aussi sans la 3D.
- [x] Identifiant du joueur et temps de résolution enregistrés, prêts pour le back end (voir `BACKEND.md`).

**Idées ensuite**
- [ ] L'écran du wrapped de fin (les données sont prêtes : `Suivi.wrapped()`).
- [ ] La tour se décolore tant que la salle 05 n'est pas résolue.
- [ ] À discuter : une carte achetée montre son année, ce qui aide en salle 05.
- [ ] À discuter : la salle des jeux reprend-elle l'habillage du musée ?

## Règle commune : la 3D se règle à la main

Dans toutes les salles, **rien ne s'enclenche tout seul** : c'est le visiteur qui règle la vue jusqu'à pouvoir lire, puis il répond au clavier.

- Un réglage fin (glisser, flèches maintenues) et une jauge de netteté.
- Le réglage est gardé si le visiteur va chercher un indice ailleurs.
- Une version texte, sur demande, pour qui ne peut pas manipuler la vue.

## Règle commune : réel ou imaginé

Afficher sur chaque fiche **[réel]** (jusqu'en 2026) ou **[imaginé]** (après 2026), pour ne pas faire passer notre futur pour des faits.

---

## Salle 01 : L'Éveil connecté et génétique (2006–2016)

**En place :** smartphone tactile (2007), CRISPR-Cas9 (2012), CubeSats (2014), apprentissage profond (2016).

**Mécanique**
- [ ] Frise à remettre dans l'ordre, avec des boutons « monter » et « descendre » (utilisable au clavier, sans glisser-déposer).
- [ ] Ou garder le digicode : une première salle simple apprend les règles.

**Contenu à ajouter, aventures humaines [réel]**
- [ ] Boson de Higgs observé au CERN (2012).
- [ ] Atterrisseur Philae posé sur une comète (2014).
- [ ] Ondes gravitationnelles détectées (2015).
- [ ] Rendre la fiche 2016 plus parlante : AlphaGo bat Lee Sedol au go.

## Salle 02 : L'ère générative et la sobriété numérique (2016–2026)

**En place :** télémédecine et ARN (2020), modèles multimodaux (2023), éco-conception (2024), hackathons (2026).

**Mécanique**
- [ ] « La page obèse » : le visiteur retire le superflu (vidéo automatique, polices en trop, traceurs) jusqu'à passer sous un poids cible. La salle s'ouvre quand la page reste lisible.
- [ ] Variante rapide : vrai ou faux sur 4 gestes de sobriété.

**Contenu à ajouter [réel]**
- [ ] Première image d'un trou noir (2019).
- [ ] AlphaFold prédit la forme des protéines (2020), prix Nobel de chimie en 2024.
- [ ] Lancement du télescope James Webb (2021).
- [ ] La 20e Nuit de l'Info : clin d'œil à glisser dans la fiche hackathons.

## Salle 03 : Énergie bas-carbone et réseaux résilients (2026–2036)

**En place :** batteries sodium-ion (2029), maillage pair-à-pair (2032), liants bas-carbone (2035), jumeaux numériques (2036). Tout est [imaginé].

**À corriger :** les batteries sodium-ion existent déjà avant 2026. Écrire plutôt « le stockage sodium-ion se généralise dans les quartiers ».

**Mécanique**
- [ ] Coupure générale : répartir soleil, vent, batteries et consommation pour garder l'école et le dispensaire allumés.
- [ ] Variante rapide : choisir 3 équipements sur 6 avec un budget limité.

**Contenu à ajouter [imaginé]**
- [ ] Un collectif d'habitants qui répare et partage son réseau (aventure humaine).
- [ ] Un hasard heureux : un matériau découvert en ratant une expérience.

## Salle 04 : Symbiose humaine et horizons 2046 (2036–2046)

**En place :** biomarqueurs non invasifs (2039), calcul quantique (2041), villes régénératives (2044), musée (2046). Tout est [imaginé].

**Mécanique**
- [ ] Associer 4 inventions à 4 problèmes : santé, simulation, canicule, mémoire.
- [ ] Variante ambitieuse : rafraîchir un quartier en plaçant arbres, eau et sols perméables sur une grille.

**Contenu à ajouter [imaginé]**
- [ ] Une « collection insolite » : l'objet le plus banal de 2046.
- [ ] Un témoignage court d'une personne de 2046.

## Salle 05 : La mémoire s'efface (2046 → 2026)

**En place :** 4 souvenirs sans date, à retrouver dans les salles 01 à 04. Son réglage en 3D a été repris dans les autres salles.

**Mécanique**
- [x] Chaque souvenir est éclaté en 3D : le visiteur le règle lui-même jusqu'à lire son énigme.
- [x] Un indice clair sous la vue (comment régler, quelle salle visiter), et l'énigme en texte sur demande.
- [x] Une année par souvenir au lieu d'un seul code : le retour est immédiat.

**Final**
- [ ] « Qu'allez-vous construire ? » : le visiteur écrit ou choisit une promesse, affichée ensuite sur l'accueil (gardée sur son appareil).
- [ ] Récapitulatif de l'expédition (wrapped) : temps par salle et souvenirs sauvés.

---

## Pour tout le musée

**Accessibilité (demandée par le sujet)**
- [ ] **Visite libre** sur l'accueil : ouvre toutes les salles sans énigme. Aujourd'hui, un code non trouvé bloque la suite.
- [ ] Même chose pour le sas captcha d'entrée : prévoir une « entrée libre ».
- [ ] Taper le code au clavier physique, pas seulement en cliquant.
- [ ] Chrono masquable : certaines personnes sont gênées par la pression du temps.
- [ ] Vérifier contrastes, focus visible, lecteur d'écran, animations réduites.

**Inspirer**
- [ ] Visite guidée : un fil de 2 minutes qui présente une invention par salle.
- [ ] Exposition éphémère : « l'invention du jour ».
- [ ] Sur chaque fiche d'avenir : « et vous, comment commencer en 2026 ? ».

## Ordre conseillé

1. Visite libre, mention réel ou imaginé, correction sodium-ion.
2. Salle 05 : effacement et promesse, c'est notre salle.
3. Les mécaniques rapides : salle 01, puis salle 04.
4. Salles 02 et 03 s'il reste du temps.
5. Garder la dernière heure pour tester et mettre en ligne.

## À savoir

- Dans les maquettes, l'énigme de la salle 01 est fausse : « 2e chiffre de 2012 » vaut 0, alors que le code attend 1 (3e chiffre). Corrigé dans notre version.
- Textes, fiches et codes se modifient dans `js/salles.js`.

## Notes de l'équipe

-
