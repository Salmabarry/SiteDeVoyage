# Documentation technique — ÉvasionVoyage v1.0

## 1. Architecture

Application web classique en 3 couches :

1. **Front-end** : pages HTML statiques servies par Express, stylées avec Bootstrap 5 + `public/css/style.css`. Chaque page appelle l'API en JavaScript (`fetch`). Le script commun `public/js/app.js` gère la navbar, le footer, la session et les appels API.
2. **Back-end** : API REST Node.js/Express (`server.js` + `src/routes/`). Sessions gérées côté serveur (`express-session`).
3. **Base de données** : MySQL/MariaDB, schéma dans `database/schema.sql`.

## 2. Base de données

| Table | Rôle |
|---|---|
| `users` | Comptes (rôles `utilisateur` / `admin`, champ `actif` pour la désactivation) |
| `destinations` | Destinations touristiques |
| `photos_destinations` | Galerie photos (1-N avec destinations) |
| `offres` | Offres de voyage (type, tarif, dates, places) |
| `reservations` | Réservations (statuts : `en_attente`, `confirmee`, `refusee`, `annulee`) |
| `paiements` | Historique des transactions (`paye`, `rembourse`) |
| `avis` | Avis clients (note 1-5 + commentaire) |
| `messages_contact` | Messages du formulaire de contact |
| `stats_visites` | Compteur de visites par jour |

Les clés étrangères sont en `ON DELETE CASCADE` : supprimer une destination supprime ses offres, réservations et photos liées.

## 3. API REST (principales routes)

### Public
- `POST /api/auth/inscription` · `POST /api/auth/connexion` · `POST /api/auth/deconnexion` · `GET /api/auth/moi`
- `GET /api/destinations` · `GET /api/destinations/:id`
- `GET /api/offres?pays=&ville=&date_depart=&date_retour=&budget=&voyageurs=&type=` · `GET /api/offres/:id`
- `POST /api/contact`

### Connecté (session requise)
- `GET/PUT /api/auth/profil`
- `POST /api/reservations` · `GET /api/reservations` · `POST /api/reservations/:id/paiement` · `POST /api/reservations/:id/annuler`
- `POST /api/avis`

### Administrateur (rôle admin requis)
- `GET/POST/PUT/DELETE /api/admin/utilisateurs[/:id]`
- `POST/PUT/DELETE /api/admin/destinations[/:id]` · `POST /api/admin/destinations/:id/photos` · `DELETE /api/admin/photos/:id`
- `GET/POST/PUT/DELETE /api/admin/offres[/:id]`
- `GET /api/admin/reservations` · `PUT /api/admin/reservations/:id/statut`
- `GET /api/admin/stats` · `GET /api/admin/messages`

## 4. Sécurité

- **Mots de passe** : hachés avec bcrypt (10 rounds), jamais stockés en clair.
- **Injections SQL** : toutes les requêtes utilisent des paramètres préparés (`?` avec mysql2).
- **XSS** : tout contenu dynamique affiché côté client passe par la fonction `echap()` (échappement HTML).
- **Sessions** : cookies `httpOnly`, secret configurable via `.env` (`SESSION_SECRET`).
- **Contrôle d'accès** : middlewares `exigeConnexion` et `exigeAdmin` sur toutes les routes privées ; un compte désactivé ne peut plus se connecter.
- **CSRF** : l'API n'utilise que des requêtes JSON same-origin avec cookie `httpOnly`. Pour un déploiement public, ajouter un middleware de jeton CSRF (ex. `csrf-csrf`) et régler le cookie en `SameSite=Strict; Secure`.
- **SSL** : en production, déployer derrière un reverse proxy HTTPS (Nginx + Let's Encrypt) et activer `cookie.secure = true`.

## 5. Paiement et e-mails

Le paiement est **simulé** (aucune passerelle réelle) : la route `POST /api/reservations/:id/paiement` enregistre une transaction avec une référence unique et confirme la réservation. Pour la production :

- brancher **Stripe** (carte) ou **CinetPay / Flutterwave** (mobile money) dans `src/routes/reservations.js`.

L'e-mail de confirmation est **réellement envoyé** via Nodemailer (`src/mailer.js`) après chaque paiement :
- **en local** (aucun SMTP configuré) : un compte de test **Ethereal** est créé automatiquement ; l'e-mail n'est pas délivré au destinataire mais un **lien d'aperçu** s'affiche dans la console du serveur et dans la fenêtre de confirmation ;
- **en production** : renseigner `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (et `SMTP_FROM`) dans `.env` — par exemple avec Brevo (300 e-mails/jour gratuits) ou Gmail (mot de passe d'application).

## 6. Déploiement

1. Provisionner un serveur avec Node.js ≥ 18 et MySQL 8 (ou MariaDB ≥ 10.6).
2. Copier le projet, renseigner `.env` (mot de passe DB fort, `SESSION_SECRET` aléatoire).
3. `npm install --omit=dev` puis `npm run init-db` (retirer les comptes de démo ensuite).
4. Lancer avec un gestionnaire de processus : `pm2 start server.js --name site-voyage`.
5. Configurer Nginx en reverse proxy + certificat SSL Let's Encrypt.
6. Mettre en place une sauvegarde quotidienne : `mysqldump site_voyage > backup_$(date +%F).sql` (cron).

## 7. Environnement local installé

- Node.js portable : `%LOCALAPPDATA%\Programs\nodejs`
- MariaDB portable : `%LOCALAPPDATA%\Programs\mariadb` (données dans `\data`)
- Les deux sont ajoutés au PATH utilisateur.
- Démarrer MariaDB : `mariadbd --datadir=%LOCALAPPDATA%\Programs\mariadb\data --port=3306`
- L'utilisateur MySQL est `root` sans mot de passe (développement local uniquement — **à changer en production**).
