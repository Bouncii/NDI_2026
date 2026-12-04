SET NAMES utf8mb4;

-- Ce script est rejoué à chaque démarrage du serveur (src/db/migrate.js) : tout doit rester
-- idempotent (CREATE TABLE IF NOT EXISTS). Une colonne ajoutée à une table existante se déclare
-- aussi dans src/db/migrate.js, pour les volumes MySQL déjà créés.

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  pseudo VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  time_total INT DEFAULT 0,
  sold FLOAT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  description TEXT,
  annee DATE,
  image VARCHAR(255),
  room_id INT,
  price FLOAT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_cards (
  id_user INT NOT NULL,
  id_card INT NOT NULL,
  PRIMARY KEY (id_user, id_card)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enigma (
  id INT AUTO_INCREMENT PRIMARY KEY,
  description TEXT,
  code VARCHAR(4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS room (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enigma_id INT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS checked_rooms (
  id_room INT NOT NULL,
  user_id INT NOT NULL,
  PRIMARY KEY (id_room, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sessions de connexion : seul le hachage SHA-256 du jeton est gardé.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  INDEX idx_sessions_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Évènements de partie envoyés par le musée (js/suivi.js). « id » est l'UUID créé par le
-- navigateur : un lot reçu deux fois n'est enregistré qu'une fois.
CREATE TABLE IF NOT EXISTS game_events (
  id VARCHAR(64) PRIMARY KEY,
  joueur VARCHAR(64) NOT NULL,
  user_id INT NULL,
  type VARCHAR(64) NOT NULL,
  salle VARCHAR(16) NULL,
  le DATETIME NOT NULL,
  donnees TEXT NULL,
  recu_le TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_events_user (user_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Réglages internes (version du contenu chargé par 002_seed.sql).
CREATE TABLE IF NOT EXISTS app_meta (
  k VARCHAR(64) PRIMARY KEY,
  v VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
