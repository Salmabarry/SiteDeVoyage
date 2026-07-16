const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { exigeAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(exigeAdmin);

/* ============ GESTION DES UTILISATEURS ============ */

router.get('/utilisateurs', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nom, prenom, email, telephone, role, actif, cree_le FROM users ORDER BY cree_le DESC');
    res.json({ utilisateurs: rows });
  } catch (e) { next(e); }
});

// Forme attendue : nom@domaine.extension (ex : nom@gmail.com)
const EMAIL_REGEX = /^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/;

router.post('/utilisateurs', async (req, res, next) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone, role } = req.body;
    if (!nom || !prenom || !email || !mot_de_passe) return res.status(400).json({ erreur: 'Champs obligatoires manquants' });
    if (!EMAIL_REGEX.test(String(email).trim())) return res.status(400).json({ erreur: 'Adresse e-mail invalide (forme attendue : nom@domaine.com)' });
    const [existe] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existe.length > 0) return res.status(409).json({ erreur: 'E-mail déjà utilisé' });
    const hash = await bcrypt.hash(mot_de_passe, 10);
    await db.query(
      'INSERT INTO users (nom, prenom, email, mot_de_passe, telephone, role) VALUES (?, ?, ?, ?, ?, ?)',
      [nom, prenom, email, hash, telephone || null, role === 'admin' ? 'admin' : 'utilisateur']);
    res.status(201).json({ message: 'Utilisateur créé' });
  } catch (e) { next(e); }
});

router.put('/utilisateurs/:id', async (req, res, next) => {
  try {
    const { nom, prenom, telephone, role, actif, mot_de_passe } = req.body;
    await db.query(
      'UPDATE users SET nom = ?, prenom = ?, telephone = ?, role = ?, actif = ? WHERE id = ?',
      [nom, prenom, telephone || null, role === 'admin' ? 'admin' : 'utilisateur', actif ? 1 : 0, req.params.id]);
    if (mot_de_passe) {
      const hash = await bcrypt.hash(mot_de_passe, 10);
      await db.query('UPDATE users SET mot_de_passe = ? WHERE id = ?', [hash, req.params.id]);
    }
    res.json({ message: 'Utilisateur mis à jour' });
  } catch (e) { next(e); }
});

router.delete('/utilisateurs/:id', async (req, res, next) => {
  try {
    if (Number(req.params.id) === req.session.utilisateur.id) {
      return res.status(400).json({ erreur: 'Impossible de supprimer votre propre compte' });
    }
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Utilisateur supprimé' });
  } catch (e) { next(e); }
});

/* ============ GESTION DES DESTINATIONS ============ */

router.post('/destinations', async (req, res, next) => {
  try {
    const { nom, pays, ville, description, image_principale } = req.body;
    if (!nom || !pays) return res.status(400).json({ erreur: 'Nom et pays obligatoires' });
    const [r] = await db.query(
      'INSERT INTO destinations (nom, pays, ville, description, image_principale) VALUES (?, ?, ?, ?, ?)',
      [nom, pays, ville || null, description || null, image_principale || null]);
    res.status(201).json({ message: 'Destination créée', id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/destinations/:id', async (req, res, next) => {
  try {
    const { nom, pays, ville, description, image_principale } = req.body;
    await db.query(
      'UPDATE destinations SET nom = ?, pays = ?, ville = ?, description = ?, image_principale = ? WHERE id = ?',
      [nom, pays, ville || null, description || null, image_principale || null, req.params.id]);
    res.json({ message: 'Destination mise à jour' });
  } catch (e) { next(e); }
});

router.delete('/destinations/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM destinations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Destination supprimée' });
  } catch (e) { next(e); }
});

router.post('/destinations/:id/photos', async (req, res, next) => {
  try {
    const { url, legende } = req.body;
    if (!url) return res.status(400).json({ erreur: 'URL de la photo obligatoire' });
    await db.query('INSERT INTO photos_destinations (destination_id, url, legende) VALUES (?, ?, ?)',
      [req.params.id, url, legende || null]);
    res.status(201).json({ message: 'Photo ajoutée' });
  } catch (e) { next(e); }
});

router.delete('/photos/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM photos_destinations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Photo supprimée' });
  } catch (e) { next(e); }
});

/* ============ GESTION DES OFFRES ============ */

router.get('/offres', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, d.nom AS destination_nom FROM offres o
       JOIN destinations d ON d.id = o.destination_id ORDER BY o.date_depart DESC`);
    res.json({ offres: rows });
  } catch (e) { next(e); }
});

router.post('/offres', async (req, res, next) => {
  try {
    const { destination_id, titre, description, type_voyage, prix_par_personne, date_depart, date_retour, places_disponibles, image } = req.body;
    if (!destination_id || !titre || !prix_par_personne || !date_depart || !date_retour) {
      return res.status(400).json({ erreur: 'Champs obligatoires manquants' });
    }
    const [r] = await db.query(
      `INSERT INTO offres (destination_id, titre, description, type_voyage, prix_par_personne, date_depart, date_retour, places_disponibles, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [destination_id, titre, description || null, type_voyage || 'vacances', prix_par_personne,
       date_depart, date_retour, places_disponibles || 20, image || null]);
    res.status(201).json({ message: 'Offre créée', id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/offres/:id', async (req, res, next) => {
  try {
    const { destination_id, titre, description, type_voyage, prix_par_personne, date_depart, date_retour, places_disponibles, image, active } = req.body;
    await db.query(
      `UPDATE offres SET destination_id = ?, titre = ?, description = ?, type_voyage = ?, prix_par_personne = ?,
       date_depart = ?, date_retour = ?, places_disponibles = ?, image = ?, active = ? WHERE id = ?`,
      [destination_id, titre, description || null, type_voyage || 'vacances', prix_par_personne,
       date_depart, date_retour, places_disponibles || 0, image || null, active ? 1 : 0, req.params.id]);
    res.json({ message: 'Offre mise à jour' });
  } catch (e) { next(e); }
});

router.delete('/offres/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM offres WHERE id = ?', [req.params.id]);
    res.json({ message: 'Offre supprimée' });
  } catch (e) { next(e); }
});

/* ============ GESTION DES RÉSERVATIONS ============ */

router.get('/reservations', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.nb_voyageurs, r.montant_total, r.statut, r.cree_le,
              COALESCE(o.titre, CONCAT('Voyage sur mesure — ', dd.nom)) AS titre,
              COALESCE(r.date_depart, o.date_depart) AS date_depart,
              COALESCE(r.date_retour, o.date_retour) AS date_retour,
              COALESCE(dd.nom, do2.nom) AS destination_nom,
              u.nom AS client_nom, u.prenom AS client_prenom, u.email AS client_email,
              p.reference AS paiement_reference, p.statut AS paiement_statut
       FROM reservations r
       LEFT JOIN offres o ON o.id = r.offre_id
       LEFT JOIN destinations do2 ON do2.id = o.destination_id
       LEFT JOIN destinations dd ON dd.id = r.destination_id
       JOIN users u ON u.id = r.user_id
       LEFT JOIN paiements p ON p.reservation_id = r.id AND p.statut IN ('paye','rembourse')
       ORDER BY r.cree_le DESC`);
    res.json({ reservations: rows });
  } catch (e) { next(e); }
});

router.put('/reservations/:id/statut', async (req, res, next) => {
  try {
    const { statut } = req.body; // confirmee | refusee | annulee
    if (!['confirmee', 'refusee', 'annulee'].includes(statut)) return res.status(400).json({ erreur: 'Statut invalide' });
    const [rows] = await db.query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ erreur: 'Réservation introuvable' });
    const resa = rows[0];

    await db.query('UPDATE reservations SET statut = ? WHERE id = ?', [statut, req.params.id]);
    // Si on refuse/annule une réservation non annulée : on rend les places (offres uniquement) et on rembourse
    if (['refusee', 'annulee'].includes(statut) && !['refusee', 'annulee'].includes(resa.statut)) {
      if (resa.offre_id) {
        await db.query('UPDATE offres SET places_disponibles = places_disponibles + ? WHERE id = ?', [resa.nb_voyageurs, resa.offre_id]);
      }
      await db.query('UPDATE paiements SET statut = "rembourse" WHERE reservation_id = ? AND statut = "paye"', [resa.id]);
    }
    res.json({ message: 'Statut mis à jour' });
  } catch (e) { next(e); }
});

/* ============ MODÉRATION DES AVIS ============ */

router.get('/avis', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, u.prenom, u.nom, u.email, d.nom AS destination_nom, d.pays
       FROM avis a
       JOIN users u ON u.id = a.user_id
       JOIN destinations d ON d.id = a.destination_id
       ORDER BY (a.statut = 'en_attente') DESC, a.cree_le DESC`);
    res.json({ avis: rows });
  } catch (e) { next(e); }
});

router.put('/avis/:id/approuver', async (req, res, next) => {
  try {
    await db.query("UPDATE avis SET statut = 'approuve' WHERE id = ?", [req.params.id]);
    res.json({ message: 'Avis approuvé et publié' });
  } catch (e) { next(e); }
});

router.delete('/avis/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM avis WHERE id = ?', [req.params.id]);
    res.json({ message: 'Avis supprimé' });
  } catch (e) { next(e); }
});

/* ============ STATISTIQUES ============ */

router.get('/stats', async (req, res, next) => {
  try {
    const [[visites]] = await db.query('SELECT COALESCE(SUM(compteur),0) AS total FROM stats_visites');
    const [[reservations]] = await db.query('SELECT COUNT(*) AS total FROM reservations');
    const [[ca]] = await db.query(
      `SELECT COALESCE(SUM(p.montant),0) AS total FROM paiements p WHERE p.statut = 'paye'`);
    const [[utilisateurs]] = await db.query("SELECT COUNT(*) AS total FROM users WHERE role = 'utilisateur'");
    const [topDestinations] = await db.query(
      `SELECT d.nom, d.pays, COUNT(r.id) AS nb_reservations, COALESCE(SUM(CASE WHEN p.statut='paye' THEN p.montant END),0) AS chiffre_affaires
       FROM reservations r
       LEFT JOIN offres o ON o.id = r.offre_id
       JOIN destinations d ON d.id = COALESCE(r.destination_id, o.destination_id)
       LEFT JOIN paiements p ON p.reservation_id = r.id
       GROUP BY d.id ORDER BY nb_reservations DESC LIMIT 5`);
    const [visitesParJour] = await db.query(
      'SELECT jour, compteur FROM stats_visites ORDER BY jour DESC LIMIT 14');
    const [[messages]] = await db.query('SELECT COUNT(*) AS total FROM messages_contact');
    const [[avisAttente]] = await db.query("SELECT COUNT(*) AS total FROM avis WHERE statut = 'en_attente'");
    res.json({
      avis_en_attente: avisAttente.total,
      visiteurs: visites.total,
      reservations: reservations.total,
      chiffre_affaires: ca.total,
      utilisateurs: utilisateurs.total,
      messages: messages.total,
      top_destinations: topDestinations,
      visites_par_jour: visitesParJour.reverse()
    });
  } catch (e) { next(e); }
});

router.get('/messages', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM messages_contact ORDER BY cree_le DESC');
    res.json({ messages: rows });
  } catch (e) { next(e); }
});

module.exports = router;
