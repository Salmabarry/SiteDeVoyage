const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/destinations — liste publique
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, (SELECT COUNT(*) FROM offres o WHERE o.destination_id = d.id AND o.active = 1) AS nb_offres,
              (SELECT ROUND(AVG(a.note), 1) FROM avis a WHERE a.destination_id = d.id AND a.statut = 'approuve') AS note_moyenne
       FROM destinations d ORDER BY d.nom`
    );
    res.json({ destinations: rows });
  } catch (e) { next(e); }
});

// GET /api/destinations/:id — détail + photos + avis + offres
router.get('/:id', async (req, res, next) => {
  try {
    const [dest] = await db.query('SELECT * FROM destinations WHERE id = ?', [req.params.id]);
    if (dest.length === 0) return res.status(404).json({ erreur: 'Destination introuvable' });
    const [photos] = await db.query('SELECT * FROM photos_destinations WHERE destination_id = ?', [req.params.id]);
    const [avis] = await db.query(
      `SELECT a.note, a.commentaire, a.cree_le, u.prenom, u.nom
       FROM avis a JOIN users u ON u.id = a.user_id
       WHERE a.destination_id = ? AND a.statut = 'approuve' ORDER BY a.cree_le DESC LIMIT 20`, [req.params.id]);
    const [offres] = await db.query(
      'SELECT * FROM offres WHERE destination_id = ? AND active = 1 AND date_depart >= CURDATE() ORDER BY date_depart',
      [req.params.id]);
    res.json({ destination: dest[0], photos, avis, offres });
  } catch (e) { next(e); }
});

module.exports = router;
