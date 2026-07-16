const express = require('express');
const db = require('../db');
const { exigeConnexion } = require('../middleware/auth');

const router = express.Router();

// POST /api/avis — déposer un avis sur une destination
router.post('/', exigeConnexion, async (req, res, next) => {
  try {
    const { destination_id, note, commentaire } = req.body;
    const n = Number(note);
    if (!destination_id || !n || n < 1 || n > 5) {
      return res.status(400).json({ erreur: 'Destination et note (1 à 5) obligatoires' });
    }
    // L'avis est créé 'en_attente' : il ne sera visible qu'après validation par l'administrateur
    await db.query(
      'INSERT INTO avis (user_id, destination_id, note, commentaire) VALUES (?, ?, ?, ?)',
      [req.session.utilisateur.id, destination_id, n, commentaire || null]
    );
    res.status(201).json({ message: 'Merci ! Votre avis sera publié après validation par notre équipe.' });
  } catch (e) { next(e); }
});

module.exports = router;
