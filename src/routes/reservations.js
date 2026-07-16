const express = require('express');
const db = require('../db');
const { exigeConnexion } = require('../middleware/auth');
const { envoyerConfirmationReservation } = require('../mailer');

const router = express.Router();
router.use(exigeConnexion);

// Un administrateur gère les voyages, il ne les réserve pas :
// ses réservations fausseraient les statistiques et le chiffre d'affaires.
function bloqueAdmin(req, res, next) {
  if (req.session.utilisateur.role === 'admin') {
    return res.status(403).json({ erreur: 'Un compte administrateur ne peut pas réserver de voyage. Utilisez un compte client.' });
  }
  next();
}

// POST /api/reservations — deux cas :
//   { offre_id, nb_voyageurs }                                → réservation d'une offre (dates fixées par l'offre)
//   { destination_id, date_depart, date_retour, nb_voyageurs } → voyage sur mesure (dates choisies par le client)
router.post('/', bloqueAdmin, async (req, res, next) => {
  try {
    const { offre_id, destination_id, date_depart, date_retour, nb_voyageurs } = req.body;
    const nb = Number(nb_voyageurs);
    if (!nb || nb < 1) return res.status(400).json({ erreur: 'Nombre de voyageurs requis' });

    /* ----- Cas 1 : réservation d'une offre ----- */
    if (offre_id) {
      const [offres] = await db.query('SELECT * FROM offres WHERE id = ? AND active = 1', [offre_id]);
      if (offres.length === 0) return res.status(404).json({ erreur: 'Offre introuvable' });
      const offre = offres[0];
      if (offre.places_disponibles < nb) {
        return res.status(400).json({ erreur: `Seulement ${offre.places_disponibles} place(s) disponible(s)` });
      }
      const montant = Number(offre.prix_par_personne) * nb;
      const [r] = await db.query(
        'INSERT INTO reservations (user_id, offre_id, nb_voyageurs, montant_total) VALUES (?, ?, ?, ?)',
        [req.session.utilisateur.id, offre_id, nb, montant]
      );
      await db.query('UPDATE offres SET places_disponibles = places_disponibles - ? WHERE id = ?', [nb, offre_id]);
      return res.status(201).json({ message: 'Réservation créée, en attente de paiement', reservation_id: r.insertId, montant_total: montant });
    }

    /* ----- Cas 2 : voyage sur mesure vers une destination ----- */
    if (destination_id) {
      if (!date_depart || !date_retour) return res.status(400).json({ erreur: 'Dates de départ et de retour requises' });
      const depart = new Date(date_depart), retour = new Date(date_retour);
      const aujourdhui = new Date(); aujourdhui.setHours(0, 0, 0, 0);
      if (isNaN(depart) || isNaN(retour)) return res.status(400).json({ erreur: 'Dates invalides' });
      if (depart < aujourdhui) return res.status(400).json({ erreur: 'La date de départ doit être dans le futur' });
      if (retour <= depart) return res.status(400).json({ erreur: 'La date de retour doit être après la date de départ' });

      const [dests] = await db.query('SELECT * FROM destinations WHERE id = ?', [destination_id]);
      if (dests.length === 0) return res.status(404).json({ erreur: 'Destination introuvable' });

      // Tarif du sur mesure : le prix par personne le plus bas des offres actives de la destination
      const [[tarif]] = await db.query(
        'SELECT MIN(prix_par_personne) AS prix FROM offres WHERE destination_id = ? AND active = 1', [destination_id]);
      if (!tarif.prix) {
        return res.status(400).json({ erreur: 'Aucun tarif disponible pour cette destination — contactez-nous pour un devis.' });
      }
      const montant = Number(tarif.prix) * nb;
      const [r] = await db.query(
        'INSERT INTO reservations (user_id, destination_id, nb_voyageurs, date_depart, date_retour, montant_total) VALUES (?, ?, ?, ?, ?, ?)',
        [req.session.utilisateur.id, destination_id, nb, date_depart, date_retour, montant]
      );
      return res.status(201).json({ message: 'Réservation créée, en attente de paiement', reservation_id: r.insertId, montant_total: montant });
    }

    res.status(400).json({ erreur: 'Offre ou destination requise' });
  } catch (e) { next(e); }
});

// POST /api/reservations/:id/paiement — paiement simulé (carte, wave, orange money)
router.post('/:id/paiement', bloqueAdmin, async (req, res, next) => {
  try {
    const { methode } = req.body;
    if (!['carte', 'wave', 'orange_money'].includes(methode)) return res.status(400).json({ erreur: 'Méthode de paiement invalide' });

    const [rows] = await db.query('SELECT * FROM reservations WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.utilisateur.id]);
    if (rows.length === 0) return res.status(404).json({ erreur: 'Réservation introuvable' });
    const resa = rows[0];
    if (resa.statut !== 'en_attente') return res.status(400).json({ erreur: 'Cette réservation n\'est plus en attente de paiement' });

    const [deja] = await db.query('SELECT id FROM paiements WHERE reservation_id = ? AND statut = "paye"', [resa.id]);
    if (deja.length > 0) return res.status(400).json({ erreur: 'Réservation déjà payée' });

    // Paiement simulé : en production, brancher ici une passerelle (Stripe, CinetPay, etc.)
    const reference = 'PAY-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    await db.query(
      'INSERT INTO paiements (reservation_id, montant, methode, reference, statut) VALUES (?, ?, ?, ?, "paye")',
      [resa.id, resa.montant_total, methode, reference]
    );
    await db.query('UPDATE reservations SET statut = "confirmee" WHERE id = ?', [resa.id]);

    // E-mail de confirmation (Ethereal en local, vrai SMTP si configuré dans .env)
    let apercuEmail = null;
    try {
      let voyage;
      if (resa.offre_id) {
        const [[offre]] = await db.query('SELECT titre, date_depart, date_retour FROM offres WHERE id = ?', [resa.offre_id]);
        voyage = offre;
      } else {
        const [[dest]] = await db.query('SELECT nom FROM destinations WHERE id = ?', [resa.destination_id]);
        voyage = { titre: 'Voyage sur mesure — ' + dest.nom, date_depart: resa.date_depart, date_retour: resa.date_retour };
      }
      apercuEmail = await envoyerConfirmationReservation({
        destinataire: req.session.utilisateur.email,
        prenom: req.session.utilisateur.prenom,
        reservation: resa,
        offre: voyage,
        reference,
        methode
      });
    } catch (e) {
      // L'échec d'envoi (pas d'internet, SMTP indisponible...) ne doit pas annuler le paiement
      console.error('Envoi e-mail impossible :', e.message);
    }

    res.json({ message: 'Paiement accepté, réservation confirmée', reference, apercu_email: apercuEmail });
  } catch (e) { next(e); }
});

// GET /api/reservations — mes réservations (offres ET voyages sur mesure)
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.nb_voyageurs, r.montant_total, r.statut, r.cree_le, r.offre_id,
              COALESCE(o.titre, CONCAT('Voyage sur mesure — ', dd.nom)) AS titre,
              COALESCE(r.date_depart, o.date_depart) AS date_depart,
              COALESCE(r.date_retour, o.date_retour) AS date_retour,
              COALESCE(o.image, dd.image_principale) AS image,
              COALESCE(dd.nom, do2.nom) AS destination_nom,
              COALESCE(dd.pays, do2.pays) AS pays,
              COALESCE(dd.ville, do2.ville) AS ville,
              p.reference AS paiement_reference, p.methode AS paiement_methode, p.paye_le
       FROM reservations r
       LEFT JOIN offres o ON o.id = r.offre_id
       LEFT JOIN destinations do2 ON do2.id = o.destination_id
       LEFT JOIN destinations dd ON dd.id = r.destination_id
       LEFT JOIN paiements p ON p.reservation_id = r.id AND p.statut = 'paye'
       WHERE r.user_id = ? ORDER BY r.cree_le DESC`,
      [req.session.utilisateur.id]
    );
    res.json({ reservations: rows });
  } catch (e) { next(e); }
});

// POST /api/reservations/:id/annuler
router.post('/:id/annuler', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM reservations WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.utilisateur.id]);
    if (rows.length === 0) return res.status(404).json({ erreur: 'Réservation introuvable' });
    const resa = rows[0];
    if (['annulee', 'refusee'].includes(resa.statut)) return res.status(400).json({ erreur: 'Réservation déjà annulée ou refusée' });

    await db.query('UPDATE reservations SET statut = "annulee" WHERE id = ?', [resa.id]);
    if (resa.offre_id) {
      await db.query('UPDATE offres SET places_disponibles = places_disponibles + ? WHERE id = ?', [resa.nb_voyageurs, resa.offre_id]);
    }
    await db.query('UPDATE paiements SET statut = "rembourse" WHERE reservation_id = ? AND statut = "paye"', [resa.id]);
    res.json({ message: 'Réservation annulée' });
  } catch (e) { next(e); }
});

module.exports = router;
