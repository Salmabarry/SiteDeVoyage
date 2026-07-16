# ✈️ ÉvasionVoyage — Site Web de Voyage

Plateforme de réservation touristique en ligne (version 1.0) : découverte de destinations, recherche d'offres, réservation, paiement en ligne (simulé) et administration complète.

## Stack technique

| Couche | Technologie |
|---|---|
| Front-end | HTML5, CSS3, JavaScript, Bootstrap 5 |
| Back-end | Node.js + Express |
| Base de données | MySQL / MariaDB |
| Authentification | Sessions + mots de passe hachés (bcrypt) |

## Démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer la base (fichier .env) puis créer schéma + données de démo
npm run init-db

# 3. Lancer le serveur
npm start
# → http://localhost:3000
```

> La base MariaDB portable installée avec ce projet se démarre avec :
> `%LOCALAPPDATA%\Programs\mariadb\bin\mariadbd.exe --datadir=%LOCALAPPDATA%\Programs\mariadb\data --port=3306`

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@voyage.com | Admin123! |
| Client | client@voyage.com | Client123! |

## Structure du projet

```
site-voyage/
├── server.js              # Point d'entrée Express
├── .env                   # Configuration (port, base de données)
├── database/
│   ├── schema.sql         # Schéma MySQL complet
│   ├── seed.sql           # Données de démonstration
│   └── init-db.js         # Script d'initialisation (npm run init-db)
├── src/
│   ├── db.js              # Pool de connexions MySQL
│   ├── middleware/auth.js # Gardes connexion / admin
│   └── routes/            # API REST (auth, destinations, offres, réservations, avis, contact, admin)
├── public/                # Front-end (pages publiques, espace client /compte, admin /admin)
└── docs/                  # Documentation technique et utilisateur
```

## Documentation

- [Documentation technique](docs/documentation-technique.md)
- [Documentation utilisateur](docs/documentation-utilisateur.md)
