const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/offres — recherche multicritères
// Filtres : pays, ville, date_depart, date_retour, budget, voyageurs, type
router.get('/', async (req, res, next) => {
  try {
    const { pays, ville, date_depart, date_retour, budget, voyageurs, type } = req.query;
    let sql = `SELECT o.*, d.nom AS destination_nom, d.pays, d.ville, d.image_principale AS destination_image
               FROM offres o JOIN destinations d ON d.id = o.destination_id
               WHERE o.active = 1 AND o.date_depart >= CURDATE()`;
    const params = [];

    if (pays)        { sql += ' AND d.pays LIKE ?';           params.push(`%${pays}%`); }
    if (ville)       { sql += ' AND d.ville LIKE ?';          params.push(`%${ville}%`); }
    if (date_depart) { sql += ' AND o.date_depart >= ?';      params.push(date_depart); }
    if (date_retour) { sql += ' AND o.date_retour <= ?';      params.push(date_retour); }
    if (budget)      { sql += ' AND o.prix_par_personne <= ?';params.push(Number(budget)); }
    if (voyageurs)   { sql += ' AND o.places_disponibles >= ?';params.push(Number(voyageurs)); }
    if (type)        { sql += ' AND o.type_voyage = ?';       params.push(type); }

    sql += ' ORDER BY o.date_depart LIMIT 100';
    const [rows] = await db.query(sql, params);
    res.json({ offres: rows });
  } catch (e) { next(e); }
});

// GET /api/offres/:id — détail d'une offre
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, d.nom AS destination_nom, d.pays, d.ville, d.description AS destination_description,
              d.image_principale AS destination_image, d.id AS dest_id
       FROM offres o JOIN destinations d ON d.id = o.destination_id WHERE o.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ erreur: 'Offre introuvable' });
    const [photos] = await db.query('SELECT * FROM photos_destinations WHERE destination_id = ?', [rows[0].dest_id]);
    const [avis] = await db.query(
      `SELECT a.note, a.commentaire, a.cree_le, u.prenom, u.nom
       FROM avis a JOIN users u ON u.id = a.user_id
       WHERE a.destination_id = ? AND a.statut = 'approuve' ORDER BY a.cree_le DESC LIMIT 10`, [rows[0].dest_id]);
    res.json({ offre: rows[0], photos, avis });
  } catch (e) { next(e); }
});

module.exports = router;
