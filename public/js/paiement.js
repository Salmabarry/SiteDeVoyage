/* ============================================
   Module de réservation + paiement partagé
   Utilisé par offre.html (offres) et destinations.html (sur mesure)
   Usage : demarrerReservation({ titre, destination, pays, dateDepart,
           dateRetour, prixParPersonne, nbVoyageurs, corps })
   `corps` = { offre_id } OU { destination_id, date_depart, date_retour }
   ============================================ */

let _resaConfig = null;
let _resaEnCours = null;

/* ---------- Modal injecté une seule fois ---------- */
function _modalPaiement() {
  if (!document.getElementById('modal-reservation')) {
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="modal fade" id="modal-reservation" tabindex="-1">
        <div class="modal-dialog modal-lg"><div class="modal-content" id="modal-contenu"></div></div>
      </div>`;
    document.body.appendChild(div.firstElementChild);
  }
  return bootstrap.Modal.getOrCreateInstance('#modal-reservation');
}

/* ---------- Étape 1 : récapitulatif ---------- */
function demarrerReservation(config) {
  _resaConfig = config;
  const c = config;
  const total = c.nbVoyageurs * c.prixParPersonne;
  document.getElementById('modal-contenu') || _modalPaiement();
  _modalPaiement();
  document.getElementById('modal-contenu').innerHTML = `
    <div class="modal-header">
      <h5 class="modal-title"><i class="bi bi-cart3 me-2"></i>Récapitulatif de votre réservation</h5>
      <button class="btn-close" data-bs-dismiss="modal"></button>
    </div>
    <div class="modal-body">
      <table class="table">
        <tr><th>Voyage</th><td>${echap(c.titre)}</td></tr>
        <tr><th>Destination</th><td>${echap(c.destination)} (${echap(c.pays)})</td></tr>
        <tr><th>Dates</th><td>${fmtDate(c.dateDepart)} → ${fmtDate(c.dateRetour)}</td></tr>
        <tr><th>Voyageurs</th><td>${c.nbVoyageurs}</td></tr>
        <tr><th>Prix / personne</th><td>${fmtPrix(c.prixParPersonne)}</td></tr>
        <tr class="table-light"><th>Montant total</th><td class="prix">${fmtPrix(total)}</td></tr>
      </table>
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline-secondary rounded-pill" data-bs-dismiss="modal">Annuler</button>
      <button class="btn btn-action" onclick="_validerPanier()">Valider et payer <i class="bi bi-arrow-right ms-1"></i></button>
    </div>`;
  _modalPaiement().show();
}

/* ---------- Étape 2 : création de la réservation puis paiement ---------- */
async function _validerPanier() {
  try {
    _resaEnCours = await api('/api/reservations', {
      method: 'POST',
      body: { ..._resaConfig.corps, nb_voyageurs: _resaConfig.nbVoyageurs }
    });
    _etapePaiement();
  } catch (err) { notifier(err.message, 'danger'); }
}

function _qrPaiement(methode, montant) {
  const donnees = `EVASIONVOYAGE|${methode.toUpperCase()}|RES-${_resaEnCours.reservation_id}|${montant} FCFA`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(donnees)}`;
}

function _etapePaiement() {
  const montant = _resaEnCours.montant_total;
  document.getElementById('modal-contenu').innerHTML = `
    <div class="modal-header">
      <h5 class="modal-title"><i class="bi bi-credit-card me-2"></i>Paiement sécurisé</h5>
      <button class="btn-close" data-bs-dismiss="modal"></button>
    </div>
    <div class="modal-body">
      <p class="text-muted small"><i class="bi bi-lock-fill me-1"></i>Transaction chiffrée — démonstration (aucun débit réel).</p>
      <p>Montant à payer : <span class="prix">${fmtPrix(montant)}</span></p>
      <div class="alert alert-danger small d-none" id="erreur-paiement"></div>
      <ul class="nav nav-pills mb-3" role="tablist">
        <li class="nav-item"><button class="nav-link active" data-bs-toggle="pill" data-bs-target="#volet-carte">💳 Carte bancaire</button></li>
        <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#volet-wave">🌊 Wave</button></li>
        <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#volet-orange">🟠 Orange Money</button></li>
      </ul>
      <div class="tab-content">
        <div class="tab-pane fade show active" id="volet-carte">
          <div class="row g-2">
            <div class="col-12"><input class="form-control" id="carte-numero" placeholder="Numéro de carte (ex : 4242 4242 4242 4242)" maxlength="19" inputmode="numeric"></div>
            <div class="col-6"><input class="form-control" id="carte-exp" placeholder="MM/AA" maxlength="5" inputmode="numeric"></div>
            <div class="col-6"><input class="form-control" id="carte-cvc" placeholder="CVC" maxlength="4" inputmode="numeric"></div>
            <div class="col-12"><input class="form-control" id="carte-nom" placeholder="Nom sur la carte"></div>
          </div>
          <button class="btn btn-action w-100 mt-3" onclick="payer('carte')">Payer ${fmtPrix(montant)}</button>
        </div>
        <div class="tab-pane fade" id="volet-wave">
          <div class="text-center mb-3">
            <img src="${_qrPaiement('wave', montant)}" alt="QR code Wave" width="160" height="160" class="border rounded p-1">
            <p class="small text-muted mt-2 mb-0"><i class="bi bi-qr-code-scan me-1"></i>Scannez ce code avec l'application <strong>Wave</strong> pour payer ${fmtPrix(montant)}</p>
          </div>
          <p class="small text-center text-muted">— ou saisissez votre numéro —</p>
          <input class="form-control" id="wave-tel" placeholder="Numéro Wave (ex : +221 77 000 00 00)" inputmode="tel">
          <button class="btn btn-action w-100 mt-3" onclick="payer('wave')">Confirmer le paiement Wave</button>
        </div>
        <div class="tab-pane fade" id="volet-orange">
          <div class="text-center mb-3">
            <img src="${_qrPaiement('orange_money', montant)}" alt="QR code Orange Money" width="160" height="160" class="border rounded p-1">
            <p class="small text-muted mt-2 mb-0"><i class="bi bi-qr-code-scan me-1"></i>Scannez ce code avec <strong>Orange Money</strong> (Maxit) pour payer ${fmtPrix(montant)}</p>
          </div>
          <p class="small text-center text-muted">— ou saisissez vos informations (code généré via #144#) —</p>
          <div class="row g-2">
            <div class="col-md-6"><input class="form-control" id="om-tel" placeholder="Numéro Orange Money" inputmode="tel"></div>
            <div class="col-md-6"><input class="form-control" id="om-code" placeholder="Code de confirmation" maxlength="6" inputmode="numeric"></div>
          </div>
          <button class="btn btn-action w-100 mt-3" onclick="payer('orange_money')">Confirmer le paiement Orange Money</button>
        </div>
      </div>
    </div>`;
}

/* ---------- Validation des informations de paiement ---------- */

// Algorithme de Luhn : détecte les numéros de carte invalides (utilisé par les vraies banques)
function luhnValide(numero) {
  const chiffres = numero.replace(/\D/g, '');
  let somme = 0, alterne = false;
  for (let i = chiffres.length - 1; i >= 0; i--) {
    let n = Number(chiffres[i]);
    if (alterne) { n *= 2; if (n > 9) n -= 9; }
    somme += n;
    alterne = !alterne;
  }
  return somme % 10 === 0;
}

function telephoneValide(tel) {
  return /^\+?[0-9][0-9 ]{6,17}[0-9]$/.test(String(tel || '').trim());
}

function erreurPaiement(msg) {
  const zone = document.getElementById('erreur-paiement');
  zone.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-1"></i>' + msg;
  zone.classList.remove('d-none');
}

function validerPaiement(methode) {
  const v = (id) => (document.getElementById(id)?.value || '').trim();
  document.getElementById('erreur-paiement').classList.add('d-none');

  if (methode === 'carte') {
    const numero = v('carte-numero').replace(/\s/g, '');
    if (!/^[0-9]{16}$/.test(numero)) return erreurPaiement('Le numéro de carte doit contenir exactement <strong>16 chiffres</strong>.'), false;
    if (!luhnValide(numero)) return erreurPaiement('Ce numéro de carte est <strong>invalide</strong> (échec de la vérification bancaire). Essayez 4242 4242 4242 4242 pour la démonstration.'), false;
    const exp = v('carte-exp');
    const m = exp.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/);
    if (!m) return erreurPaiement('La date d\'expiration doit être au format <strong>MM/AA</strong> (ex : 09/27).'), false;
    const finMois = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
    if (finMois < new Date()) return erreurPaiement('Cette carte est <strong>expirée</strong> (' + exp + ').'), false;
    if (!/^[0-9]{3,4}$/.test(v('carte-cvc'))) return erreurPaiement('Le CVC doit contenir <strong>3 ou 4 chiffres</strong> (au dos de la carte).'), false;
    if (v('carte-nom').length < 3) return erreurPaiement('Indiquez le <strong>nom figurant sur la carte</strong>.'), false;
  }
  if (methode === 'wave') {
    if (!telephoneValide(v('wave-tel'))) return erreurPaiement('Indiquez un <strong>numéro Wave valide</strong> (ex : +221 77 000 00 00), ou scannez le QR code.'), false;
  }
  if (methode === 'orange_money') {
    if (!telephoneValide(v('om-tel'))) return erreurPaiement('Indiquez un <strong>numéro Orange Money valide</strong>, ou scannez le QR code.'), false;
    if (!/^[0-9]{4,6}$/.test(v('om-code'))) return erreurPaiement('Indiquez le <strong>code de confirmation</strong> (4 à 6 chiffres, généré via #144#).'), false;
  }
  return true;
}

// Formatage automatique pendant la saisie (espaces carte, / dans la date)
document.addEventListener('input', (e) => {
  if (e.target.id === 'carte-numero') {
    e.target.value = e.target.value.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
  }
  if (e.target.id === 'carte-exp') {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    e.target.value = val.length > 2 ? val.substring(0, 2) + '/' + val.substring(2) : val;
  }
  if (e.target.id === 'carte-cvc' || e.target.id === 'om-code') {
    e.target.value = e.target.value.replace(/\D/g, '');
  }
});

/* ---------- Étape 3 : paiement et confirmation ---------- */
async function payer(methode) {
  if (!validerPaiement(methode)) return;
  try {
    const r = await api(`/api/reservations/${_resaEnCours.reservation_id}/paiement`, { method: 'POST', body: { methode } });
    document.getElementById('modal-contenu').innerHTML = `
      <div class="modal-body text-center py-5">
        <div class="display-3 text-success mb-3"><i class="bi bi-check-circle-fill"></i></div>
        <h4>Réservation confirmée ! 🎉</h4>
        <p class="text-muted">Référence de paiement : <strong>${echap(r.reference)}</strong><br>
        Un e-mail de confirmation vous a été envoyé.</p>
        ${r.apercu_email ? `<p class="small"><a href="${echap(r.apercu_email)}" target="_blank" rel="noopener"><i class="bi bi-envelope-open me-1"></i>Voir l'e-mail envoyé (aperçu de démonstration)</a></p>` : ''}
        <a href="/compte/reservations.html" class="btn btn-action mt-2">Voir mes réservations</a>
      </div>`;
  } catch (err) { notifier(err.message, 'danger'); }
}
