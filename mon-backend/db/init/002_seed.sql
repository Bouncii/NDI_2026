SET NAMES utf8mb4;

INSERT IGNORE INTO users (id, email, pseudo, time_total, sold) VALUES
  (1, 'simon@ndi2026.fr', 'Simon', 340, 150.0),
  (2, 'alice@ndi2026.fr', 'Alice', 120, 10.0),
  (3, 'bob@ndi2026.fr', 'Bob', 0, 500.0);

INSERT IGNORE INTO enigma (id, description, code) VALUES
  (1, 'En quelle année Gutenberg a-t-il achevé sa célèbre Bible imprimée ?', '1455'),
  (2, 'Additionnez les derniers chiffres de 1876 (téléphone) et 1879 (ampoule), puis multipliez par 100.', '1500'),
  (3, 'Combien de roues possédait la Pascaline originale (format 4 chiffres, ex: 0006) ?', '0006');

INSERT IGNORE INTO room (id, enigma_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3);

INSERT IGNORE INTO inventions (id, name, description, annee, image, room_id, price) VALUES
  (1, 'Presse de Gutenberg', 'Presse typographique à caractères métalliques mobiles.', '1450-01-01', '/uploads/gutenberg.jpg', 1, 40.0),
  (2, 'Lunettes de vue', 'Premières lentilles convergentes montées pour corriger la vue.', '1286-01-01', '/uploads/lunettes.jpg', 1, 25.0),
  (3, 'Téléphone', 'Transmission de la voix par signal électrique par Graham Bell.', '1876-03-07', '/uploads/telephone.jpg', 2, 60.0),
  (4, 'Ampoule électrique', 'Lampe à incandescence perfectionnée par Thomas Edison.', '1879-10-21', '/uploads/ampoule.jpg', 2, 50.0),
  (5, 'La Pascaline', 'Première machine à calculer mécanique conçue par Blaise Pascal.', '1642-01-01', '/uploads/pascaline.jpg', 3, 120.0);

INSERT IGNORE INTO user_cards (id_user, id_card) VALUES
  (1, 2);

INSERT IGNORE INTO checked_rooms (id_room, user_id) VALUES
  (1, 1);