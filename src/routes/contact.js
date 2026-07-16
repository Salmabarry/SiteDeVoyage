const express = require('express');
const db = require('../db');

const router = express.Router();

// POST /api/contact — formulaire de contact public
router.post('/', async (req, res, next) => {
  try {
    const { nom, email, sujet, message } = req.body;
    if (!nom || !email || !message) return res.status(400).json({ erreur: 'Nom, e-mail et message obligatoires' });
    if (!/^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/.test(String(email).trim())) {
      return res.status(400).json({ erreur: 'Adresse e-mail invalide (forme attendue : nom@domaine.com)' });
    }
    await db.query(
      'INSERT INTO messages_contact (nom, email, sujet, message) VALUES (?, ?, ?, ?)',
      [nom, email, sujet || null, message]
    );
    res.status(201).json({ message: 'Message envoyé, nous vous répondrons rapidement.' });
  } catch (e) { next(e); }
});

module.exports = router;
