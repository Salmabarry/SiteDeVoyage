/* ============================================
   Envoi d'e-mails (Nodemailer)
   - Si SMTP_HOST est renseigné dans .env → vrai serveur SMTP (production)
   - Sinon → compte de test Ethereal : l'e-mail n'est pas vraiment délivré,
     mais un lien d'aperçu s'affiche dans la console du serveur.
   ============================================ */
const nodemailer = require('nodemailer');

let transporteurPromesse = null;

function obtenirTransporteur() {
  if (!transporteurPromesse) {
    if (process.env.SMTP_HOST) {
      transporteurPromesse = Promise.resolve(nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      }));
    } else {
      // Mode démonstration : boîte de test Ethereal créée automatiquement
      transporteurPromesse = nodemailer.createTestAccount().then((compte) =>
        nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          auth: { user: compte.user, pass: compte.pass }
        })
      );
    }
  }
  return transporteurPromesse;
}

async function envoyerConfirmationReservation({ destinataire, prenom, reservation, offre, reference, methode }) {
  const fmt = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' FCFA';
  const fmtDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const libellesMethode = { carte: 'Carte bancaire', wave: 'Wave', orange_money: 'Orange Money' };

  const html = `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
    <div style="background:#083b8a;color:#fff;padding:24px;text-align:center">
      <h1 style="margin:0;font-size:22px">✈️ ÉvasionVoyage</h1>
      <p style="margin:6px 0 0;opacity:.85">Confirmation de réservation</p>
    </div>
    <div style="padding:24px">
      <p>Bonjour <strong>${prenom}</strong>,</p>
      <p>Bonne nouvelle : votre paiement a été accepté et votre réservation est <strong style="color:#2eb872">confirmée</strong> ! 🎉</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">N° de réservation</td><td style="padding:8px;border-bottom:1px solid #eee"><strong>RES-${String(reservation.id).padStart(6, '0')}</strong></td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">Voyage</td><td style="padding:8px;border-bottom:1px solid #eee">${offre.titre}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">Dates</td><td style="padding:8px;border-bottom:1px solid #eee">${fmtDate(offre.date_depart)} → ${fmtDate(offre.date_retour)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">Voyageurs</td><td style="padding:8px;border-bottom:1px solid #eee">${reservation.nb_voyageurs}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">Montant payé</td><td style="padding:8px;border-bottom:1px solid #eee"><strong style="color:#ff7a00">${fmt(reservation.montant_total)}</strong></td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;color:#666">Paiement</td><td style="padding:8px;border-bottom:1px solid #eee">${libellesMethode[methode] || methode} — réf. ${reference}</td></tr>
      </table>
      <p style="font-size:14px;color:#666">Retrouvez votre confirmation imprimable à tout moment dans <strong>Mes réservations</strong> sur notre site.</p>
      <p>Bon voyage ! 🌍<br>L'équipe ÉvasionVoyage</p>
    </div>
    <div style="background:#f7fafc;padding:14px;text-align:center;font-size:12px;color:#999">
      © 2026 ÉvasionVoyage — Dakar, Sénégal — contact@evasionvoyage.com — WhatsApp : +221 77 145 49 28
    </div>
  </div>`;

  const transporteur = await obtenirTransporteur();
  const info = await transporteur.sendMail({
    from: process.env.SMTP_FROM || '"ÉvasionVoyage" <no-reply@evasionvoyage.com>',
    to: destinataire,
    subject: `✅ Réservation confirmée — ${offre.titre}`,
    html
  });

  // En mode test Ethereal, on affiche le lien pour visualiser l'e-mail
  const apercu = nodemailer.getTestMessageUrl(info);
  if (apercu) console.log(`📧 E-mail de confirmation envoyé à ${destinataire} — aperçu : ${apercu}`);
  else console.log(`📧 E-mail de confirmation envoyé à ${destinataire}`);
  return apercu;
}

module.exports = { envoyerConfirmationReservation };
