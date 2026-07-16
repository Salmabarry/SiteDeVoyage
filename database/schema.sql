-- ============================================
-- SITE WEB DE VOYAGE — Schéma de base de données
-- Compatible MySQL 8 / MariaDB
-- ============================================

CREATE DATABASE IF NOT EXISTS site_voyage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE site_voyage;

-- Utilisateurs (visiteurs inscrits + administrateurs)
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(100) NOT NULL,
  prenom        VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(255) NOT NULL,        -- hash bcrypt
  telephone     VARCHAR(30),
  role          ENUM('utilisateur','admin') NOT NULL DEFAULT 'utilisateur',
  actif         TINYINT(1) NOT NULL DEFAULT 1,
  cree_le       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Destinations touristiques
CREATE TABLE IF NOT EXISTS destinations (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  nom               VARCHAR(150) NOT NULL,
  pays              VARCHAR(100) NOT NULL,
  ville             VARCHAR(100),
  description       TEXT,
  image_principale  VARCHAR(500),
  cree_le           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Galerie photos des destinations
CREATE TABLE IF NOT EXISTS photos_destinations (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  destination_id INT NOT NULL,
  url            VARCHAR(500) NOT NULL,
  legende        VARCHAR(255),
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Offres de voyage
CREATE TABLE IF NOT EXISTS offres (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  destination_id     INT NOT NULL,
  titre              VARCHAR(200) NOT NULL,
  description        TEXT,
  type_voyage        ENUM('vacances','affaires','aventure','famille','luxe') NOT NULL DEFAULT 'vacances',
  prix_par_personne  DECIMAL(10,2) NOT NULL,
  date_depart        DATE NOT NULL,
  date_retour        DATE NOT NULL,
  places_disponibles INT NOT NULL DEFAULT 20,
  image              VARCHAR(500),
  active             TINYINT(1) NOT NULL DEFAULT 1,
  cree_le            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Réservations
-- Deux cas : réservation d'une OFFRE (offre_id, dates de l'offre)
--            ou voyage SUR MESURE vers une destination (destination_id + dates choisies par le client)
CREATE TABLE IF NOT EXISTS reservations (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  offre_id       INT NULL,
  destination_id INT NULL,
  nb_voyageurs   INT NOT NULL,
  date_depart    DATE NULL,          -- renseigné uniquement pour le sur mesure
  date_retour    DATE NULL,
  montant_total  DECIMAL(10,2) NOT NULL,
  statut         ENUM('en_attente','confirmee','refusee','annulee') NOT NULL DEFAULT 'en_attente',
  cree_le        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (offre_id) REFERENCES offres(id) ON DELETE CASCADE,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Paiements (historique des transactions)
CREATE TABLE IF NOT EXISTS paiements (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT NOT NULL,
  montant        DECIMAL(10,2) NOT NULL,
  methode        ENUM('carte','wave','orange_money') NOT NULL,
  reference      VARCHAR(100) NOT NULL,
  statut         ENUM('paye','rembourse') NOT NULL DEFAULT 'paye',
  paye_le        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Avis clients sur les destinations
-- Modération : un avis est 'en_attente' à sa création, seul l'admin peut l'approuver.
-- Seuls les avis 'approuve' sont visibles sur le site public.
CREATE TABLE IF NOT EXISTS avis (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  destination_id INT NOT NULL,
  note           TINYINT NOT NULL,            -- 1 à 5
  commentaire    TEXT,
  statut         ENUM('en_attente','approuve') NOT NULL DEFAULT 'en_attente',
  cree_le        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Messages du formulaire de contact
CREATE TABLE IF NOT EXISTS messages_contact (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  nom     VARCHAR(150) NOT NULL,
  email   VARCHAR(190) NOT NULL,
  sujet   VARCHAR(200),
  message TEXT NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Compteur de visites (statistiques)
CREATE TABLE IF NOT EXISTS stats_visites (
  jour     DATE PRIMARY KEY,
  compteur INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
