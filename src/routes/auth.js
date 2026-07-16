const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { exigeConnexion } = require('../middleware/auth');

const router = express.Router();

// Forme attendue : nom@domaine.extension (ex : nom@gmail.com)
const EMAIL_REGEX = /^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/;

// POST /api/auth/inscription
router.post('/inscription', async (req, res, next) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone } = req.body;
    if (!nom || !prenom || !email || !mot_de_passe) {
      return res.status(400).json({ erreur: 'Champs obligatoires manquants' });
    }
    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ erreur: 'Adresse e-mail invalide : la forme attendue est nom@domaine.com (ex : nom@gmail.com)' });
    }
    if (mot_de_passe.length < 8) {
      return res.status(400).json({ erreur: 'Le mot de passe doit contenir au moins 8 caractères' });
    }
    const [existe] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.status(409).json({ erreur: 'Cet e-mail est déjà utilisé' });
    }
    const hash = await bcrypt.hash(mot_de_passe, 10);
    const [r] = await db.query(
      'INSERT INTO users (nom, prenom, email, mot_de_passe, telephone) VALUES (?, ?, ?, ?, ?)',
      [nom, prenom, email, hash, telephone || null]
    );
    req.session.utilisateur = { id: r.insertId, nom, prenom, email, role: 'utilisateur' };
    res.status(201).json({ message: 'Inscription réussie', utilisateur: req.session.utilisateur });
  } catch (e) { next(e); }
});

// POST /api/auth/connexion
router.post('/connexion', async (req, res, next) => {
  try {
    const { email, mot_de_passe } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ erreur: 'E-mail ou mot de passe incorrect' });
    const u = rows[0];
    if (!u.actif) return res.status(403).json({ erreur: 'Ce compte est désactivé' });
    const ok = await bcrypt.compare(mot_de_passe || '', u.mot_de_passe);
    if (!ok) return res.status(401).json({ erreur: 'E-mail ou mot de passe incorrect' });
    req.session.utilisateur = { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role };
    res.json({ message: 'Connexion réussie', utilisateur: req.session.utilisateur });
  } catch (e) { next(e); }
});

// POST /api/auth/deconnexion
router.post('/deconnexion', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Déconnecté' }));
});

// GET /api/auth/moi — utilisateur connecté (ou null)
router.get('/moi', (req, res) => {
  res.json({ utilisateur: req.session.utilisateur || null });
});

// GET /api/auth/profil — informations complètes du profil
router.get('/profil', exigeConnexion, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nom, prenom, email, telephone, role, cree_le FROM users WHERE id = ?',
      [req.session.utilisateur.id]
    );
    res.json({ profil: rows[0] });
  } catch (e) { next(e); }
});

// PUT /api/auth/profil — modifier son profil
router.put('/profil', exigeConnexion, async (req, res, next) => {
  try {
    const { nom, prenom, telephone, mot_de_passe } = req.body;
    if (!nom || !prenom) return res.status(400).json({ erreur: 'Nom et prénom obligatoires' });
    await db.query('UPDATE users SET nom = ?, prenom = ?, telephone = ? WHERE id = ?',
      [nom, prenom, telephone || null, req.session.utilisateur.id]);
    if (mot_de_passe) {
      if (mot_de_passe.length < 8) return res.status(400).json({ erreur: 'Mot de passe trop court (8 caractères min.)' });
      const hash = await bcrypt.hash(mot_de_passe, 10);
      await db.query('UPDATE users SET mot_de_passe = ? WHERE id = ?', [hash, req.session.utilisateur.id]);
    }
    req.session.utilisateur.nom = nom;
    req.session.utilisateur.prenom = prenom;
    res.json({ message: 'Profil mis à jour' });
  } catch (e) { next(e); }
});

module.exports = router;
