# 📦 Guide d'installation — ÉvasionVoyage

Ce guide explique comment installer et lancer le site sur un nouvel ordinateur (Windows), étape par étape. Aucune connaissance avancée n'est nécessaire.

## 1. Ce qu'il faut installer (une seule fois)

### a) Node.js (fait tourner le site)
1. Aller sur **https://nodejs.org**
2. Télécharger la version **LTS** (bouton vert)
3. Installer en cliquant sur « Suivant » à chaque étape

### b) MariaDB ou MySQL (la base de données)
Deux options au choix :

- **Option simple — XAMPP** : télécharger sur **https://www.apachefriends.org**, installer, ouvrir le « XAMPP Control Panel » et cliquer sur **Start** à côté de *MySQL*.
- **Option classique — MariaDB** : télécharger sur **https://mariadb.org/download**, installer (laisser le mot de passe root vide ou le noter précieusement).

## 2. Installer le projet

1. Copier le dossier `site-voyage` de la clé USB vers `Documents` (ou ailleurs)
2. Ouvrir une **invite de commandes** dans ce dossier :
   - ouvrir le dossier dans l'Explorateur → cliquer dans la barre d'adresse → taper `cmd` → Entrée
3. Taper :
   ```
   npm install
   ```
   (télécharge les bibliothèques nécessaires, ~1 minute)

## 3. Mettre en place la base de données

**Option A — repartir avec les données de démonstration :**
```
npm run init-db
```

**Option B — restaurer les données existantes** (destinations, offres, comptes et réservations au moment de la livraison) :
```
mysql -u root < database\sauvegarde-complete.sql
```
(avec XAMPP : `C:\xampp\mysql\bin\mysql.exe -u root < database\sauvegarde-complete.sql`)

> ⚠️ Si votre MySQL a un mot de passe root, ouvrez le fichier `.env` avec le Bloc-notes et renseignez `DB_PASSWORD=votre_mot_de_passe`.

## 4. Lancer le site

```
npm start
```

Le message « ✈️ Site Voyage démarré » s'affiche → ouvrir **http://localhost:3000** dans le navigateur.

> La fenêtre de commandes doit **rester ouverte** tant que le site tourne. Pour arrêter : `Ctrl + C`.

## 5. Comptes d'accès

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@voyage.com | Admin123! |
| Client de test | client@voyage.com | Client123! |

**⚠️ Important : changez le mot de passe administrateur dès la première connexion** (menu → Mon profil → Changer de mot de passe).

## 6. En cas de problème

| Symptôme | Solution |
|---|---|
| « npm n'est pas reconnu » | Node.js n'est pas installé (étape 1a), ou redémarrer l'ordinateur après l'installation |
| « ECONNREFUSED 127.0.0.1:3306 » | La base de données n'est pas démarrée (démarrer MySQL dans XAMPP, ou le service MariaDB) |
| Page inaccessible | Le site n'est pas lancé — refaire l'étape 4 |
| « Access denied for user 'root' » | Mot de passe MySQL incorrect dans le fichier `.env` |

## 7. Documentation complète

- `docs/documentation-utilisateur.md` — comment utiliser le site (client et administrateur)
- `docs/documentation-technique.md` — architecture, API, sécurité, déploiement en ligne
- `README.md` — vue d'ensemble du projet
