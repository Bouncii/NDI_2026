SET NAMES utf8mb4;

-- Contenu du musée : mêmes textes que js/salles.js (généré à partir de ce fichier).
-- Les lignes existantes sont mises à jour (ON DUPLICATE KEY UPDATE) : ce script peut être rejoué.
-- Le serveur le rejoue au démarrage quand la version (app_meta.seed_version, en bas) change.

INSERT IGNORE INTO users (id, email, pseudo, time_total, sold) VALUES
  (1, 'simon@ndi2026.fr', 'Simon', 340, 150.0),
  (2, 'alice@ndi2026.fr', 'Alice', 120, 10.0),
  (3, 'bob@ndi2026.fr', 'Bob', 0, 500.0);

INSERT INTO enigma (id, description, code) VALUES
  (1, 'Composez le code à 4 chiffres à partir des indices d''archive : [Dernier chiffre de 2007] + [3e chiffre de 2012] + [Nombre de guides ARN notés] + [Écart 2012 − 2007].', '7125'),
  (2, 'Déduisez le code à 4 chiffres : [Chiffre des unités de 2020] + [Nombre de règles de sobriété cités] + [Chiffre des dizaines de 2024] + [Dernier chiffre de 2026].', '0326'),
  (3, 'Calibrez le code à 4 chiffres : [Nombre de piliers du micro-réseau] + [Chiffre des unités de 2032] + [Chiffre des dizaines de 2035] + [Dernier chiffre de 2036].', '4236'),
  (4, 'Dernier code à 4 chiffres : [Nombre de modules de la serre cités] + [Chiffre des dizaines de 2041] + [Chiffre des unités de 2044] + [Dernier chiffre de 2046].', '2446')
ON DUPLICATE KEY UPDATE description = VALUES(description), code = VALUES(code);

-- La salle 05 n'a pas d'énigme : ses « inventions » sont les souvenirs (description = question, annee = réponse).
INSERT INTO room (id, enigma_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3),
  (4, 4),
  (5, NULL)
ON DUPLICATE KEY UPDATE enigma_id = VALUES(enigma_id);

INSERT INTO inventions (id, name, description, annee, image, room_id, price) VALUES
  (1, 'Smartphone Multi-Touch Grand Public', 'L''interface tactile capacitive redéfinit l''accès quotidien à la cartographie, aux messages et aux services nomades.', '2007-01-01', NULL, 1, 250),
  (2, 'Édition Génétique CRISPR-Cas9', 'Une méthode programmable permet de cibler et modifier des séquences d''ADN avec une rapidité sans précédent.', '2012-01-01', NULL, 1, 250),
  (3, 'Essor des CubeSats & Micro-Satellites', 'Des formats standards réduisent les coûts d''accès à l''orbite basse pour la télédétection et la recherche.', '2014-01-01', NULL, 1, 250),
  (4, 'Apprentissage Profond & Planification', 'Les réseaux profonds transforment la vision par ordinateur, la reconnaissance vocale et la recherche de stratégies.', '2016-01-01', NULL, 1, 250),
  (5, 'Télémédecine & Plateformes ARN', 'La mutualisation des données scientifiques et les consultations à distance accélèrent l''adaptation des systèmes de santé.', '2020-01-01', NULL, 2, 250),
  (6, 'Modèles Multimodaux & Copilotes Techniques', 'La synthèse de texte, de schémas et de code accélère le prototypage et l''analyse documentaire.', '2023-01-01', NULL, 2, 250),
  (7, 'Mesure d''Impact & Sobriété Logicielle', 'La réduction du poids des pages, l''optimisation des requêtes et l''allongement de vie des terminaux deviennent des critères clés.', '2024-01-01', NULL, 2, 250),
  (8, 'Hackathons & Communs Numériques', 'Des équipes étudiantes et ingénieurs conçoivent en quelques heures des prototypes ouverts et documentés.', '2026-01-01', NULL, 2, 250),
  (9, 'Batteries Sodium-Ion & Stockage Local', 'Des chimies alternatives sans cobalt ni nickel renforcent la résilience des réseaux électriques locaux.', '2029-01-01', NULL, 3, 250),
  (10, 'Maillage Pair-à-Pair & Continuité Locale', 'Les échanges de proximité restent opérationnels même lorsque les liaisons centrales sont saturées ou hors ligne.', '2032-01-01', NULL, 3, 250),
  (11, 'Liants Bas-Carbone & Recyclage Avancé', 'Les filières industrielles diminuent nettement l''empreinte carbone des chantiers et des composants électroniques.', '2035-01-01', NULL, 3, 250),
  (12, 'Jumeaux Numériques Territoriaux', 'Les modèles haute résolution aident les communes à planifier l''eau, l''ombre urbaine et les infrastructures.', '2036-01-01', NULL, 3, 250),
  (13, 'Biomarqueurs Non Invasifs & Prévention', 'Le suivi physiologique doux favorise la détection précoce et l''accompagnement personnalisé.', '2039-01-01', NULL, 4, 250),
  (14, 'Calcul Quantique Tolérant aux Fautes', 'La correction d''erreurs matérielle ouvre des simulations moléculaires rapides pour la santé et l''énergie.', '2041-01-01', NULL, 4, 250),
  (15, 'Villes Régénératives & Îlots Frais', 'La végétalisation, la perméabilité des sols et les mobilités douces apaisent l''espace urbain.', '2044-01-01', NULL, 4, 250),
  (16, 'Musée des Réussites de l''Humanité', 'Synthèse de quarante années d''innovations humaines et technologiques (2006–2046) transmises aux générations futures.', '2046-01-01', NULL, 4, 250),
  (17, 'Smartphone Multi-Touch Grand Public', 'Je tiens dans la poche et on me touche du doigt. En quelle année suis-je arrivé ?', '2007-01-01', NULL, 5, 0),
  (18, 'Modèles Multimodaux & Copilotes Techniques', 'Je lis, je regarde et j''écris du code. En quelle année suis-je devenu copilote ?', '2023-01-01', NULL, 5, 0),
  (19, 'Batteries Sodium-Ion & Stockage Local', 'Je garde l''énergie du quartier grâce au sodium. En quelle année ?', '2029-01-01', NULL, 5, 0),
  (20, 'Calcul Quantique Tolérant aux Fautes', 'Je calcule en quantique et je corrige mes erreurs. En quelle année ?', '2041-01-01', NULL, 5, 0)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), annee = VALUES(annee),
  image = VALUES(image), room_id = VALUES(room_id), price = VALUES(price);

INSERT INTO app_meta (k, v) VALUES ('seed_version', 'musee-2046-v1')
ON DUPLICATE KEY UPDATE v = VALUES(v);
