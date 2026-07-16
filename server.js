const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const session = require('express-session');

const db = require('./src/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'secret-dev',
  resave: false,
  saveUninitialized: false,
  // httpOnly : cookie inaccessible en JavaScript (anti-XSS)
  // sameSite strict : le cookie n'est jamais envoyé depuis un autre site (anti-CSRF)
  cookie: { httpOnly: true, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 24 } // 24 h
}));

// Comptage des visiteurs : une visite par session
app.use(async (req, res, next) => {
  if (!req.session.visiteComptee) {
    req.session.visiteComptee = true;
    try {
      await db.query(
        `INSERT INTO stats_visites (jour, compteur) VALUES (CURDATE(), 1)
         ON DUPLICATE KEY UPDATE compteur = compteur + 1`
      );
    } catch (e) { /* la statistique ne doit jamais bloquer la navigation */ }
  }
  next();
});

// Fichiers statiques (front-end)
app.use(express.static(path.join(__dirname, 'public')));

// Routes API
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/destinations', require('./src/routes/destinations'));
app.use('/api/offres', require('./src/routes/offres'));
app.use('/api/reservations', require('./src/routes/reservations'));
app.use('/api/avis', require('./src/routes/avis'));
app.use('/api/contact', require('./src/routes/contact'));
app.use('/api/admin', require('./src/routes/admin'));

// 404 pour l'API
app.use('/api', (req, res) => res.status(404).json({ erreur: 'Route introuvable' }));

// Gestion centralisée des erreurs
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.log(`✈️  Site Voyage démarré : http://localhost:${PORT}`);
});
