/* ============================================
   SITE VOYAGE — Script commun à toutes les pages
   Navbar, footer, session, helpers API
   ============================================ */

const TYPES_VOYAGE = ['vacances', 'affaires', 'aventure', 'famille', 'luxe'];
const LIBELLES_STATUT = {
  en_attente: 'En attente', confirmee: 'Confirmée', refusee: 'Refusée', annulee: 'Annulée'
};

let utilisateurCourant = null;

/* ---------- Appels API ---------- */
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erreur || 'Une erreur est survenue');
  return data;
}

/* ---------- Formatage ---------- */
const fmtPrix = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' FCFA';
const LIBELLES_PAIEMENT = { carte: 'Carte bancaire', wave: 'Wave', orange_money: 'Orange Money', mobile: 'Paiement mobile' };
const fmtDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const echap = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const etoiles = (note) => '★'.repeat(Math.round(note)) + '☆'.repeat(5 - Math.round(note));
const imgFallback = "this.onerror=null;this.src='https://placehold.co/900x600/0d5bd1/ffffff?text=Voyage'";

/* ---------- Validation du format e-mail ----------
   Forme attendue : nom@domaine.extension (ex : nom@gmail.com) */
const EMAIL_REGEX = /^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/;
const emailValide = (email) => EMAIL_REGEX.test(String(email || '').trim());

/* ---------- Afficher / masquer un mot de passe ---------- */
function basculerMdp(bouton) {
  const champ = bouton.parentElement.querySelector('input');
  const visible = champ.type === 'text';
  champ.type = visible ? 'password' : 'text';
  bouton.innerHTML = `<i class="bi bi-eye${visible ? '' : '-slash'}"></i>`;
}

/* ---------- Suggestions pays / villes dans la recherche ----------
   Remplit des <datalist> avec les pays et villes réellement en base,
   pour éviter les recherches vides à cause d'une faute d'orthographe.
   Les villes proposées sont filtrées selon le pays saisi. */
async function ajouterSuggestionsRecherche(form) {
  try {
    const { destinations } = await api('/api/destinations');
    // Comparaison insensible aux accents et à la casse (ex : "emirats" trouve "Émirats")
    const normaliser = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const uniques = (valeurs) => [...new Set(valeurs.filter(Boolean))].sort();
    const creerDatalist = (id, valeurs) => {
      let dl = document.getElementById(id);
      if (!dl) { dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
      dl.innerHTML = valeurs.map(v => `<option value="${echap(v)}">`).join('');
    };

    creerDatalist('suggestions-pays', uniques(destinations.map(d => d.pays)));

    // Ne propose que les villes du pays saisi (toutes les villes si aucun pays)
    const majVilles = () => {
      const saisiePays = normaliser(form.elements.pays ? form.elements.pays.value : '');
      const duPays = saisiePays ? destinations.filter(d => normaliser(d.pays).includes(saisiePays)) : [];
      const source = duPays.length ? duPays : destinations;
      creerDatalist('suggestions-villes', uniques(source.map(d => d.ville)));

      // Si la ville déjà saisie n'appartient pas au pays choisi, on la retire
      if (form.elements.ville && form.elements.ville.value && duPays.length) {
        const villesDuPays = new Set(duPays.map(d => normaliser(d.ville)));
        if (!villesDuPays.has(normaliser(form.elements.ville.value))) form.elements.ville.value = '';
      }
    };

    if (form.elements.pays) {
      form.elements.pays.setAttribute('list', 'suggestions-pays');
      form.elements.pays.addEventListener('input', majVilles);
    }
    if (form.elements.ville) form.elements.ville.setAttribute('list', 'suggestions-villes');
    majVilles();
  } catch { /* les suggestions ne doivent jamais bloquer la page */ }
}

/* ---------- Notifications (toast Bootstrap) ---------- */
function notifier(message, type = 'success') {
  let zone = document.getElementById('zone-toasts');
  if (!zone) {
    zone = document.createElement('div');
    zone.id = 'zone-toasts';
    zone.className = 'toast-container position-fixed top-0 end-0 p-3';
    zone.style.zIndex = 2000;
    document.body.appendChild(zone);
  }
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${type} border-0 show`;
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${echap(message)}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  zone.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

/* ---------- Navbar + footer ---------- */
function rendreNavbar(actif = '') {
  const conteneur = document.getElementById('navbar');
  if (!conteneur) return;
  const lien = (href, label, cle) =>
    `<li class="nav-item"><a class="nav-link ${actif === cle ? 'active' : ''}" href="${href}">${label}</a></li>`;

  let menuDroite;
  if (utilisateurCourant) {
    const admin = utilisateurCourant.role === 'admin'
      ? '<li><a class="dropdown-item" href="/admin/index.html"><i class="bi bi-speedometer2 me-2"></i>Administration</a></li>' : '';
    menuDroite = `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown">
          <i class="bi bi-person-circle me-1"></i>${echap(utilisateurCourant.prenom)}
        </a>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" href="/compte/tableau-de-bord.html"><i class="bi bi-grid me-2"></i>Tableau de bord</a></li>
          <li><a class="dropdown-item" href="/compte/reservations.html"><i class="bi bi-ticket-perforated me-2"></i>Mes réservations</a></li>
          <li><a class="dropdown-item" href="/compte/historique.html"><i class="bi bi-clock-history me-2"></i>Historique</a></li>
          <li><a class="dropdown-item" href="/compte/profil.html"><i class="bi bi-person me-2"></i>Mon profil</a></li>
          ${admin}
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item text-danger" href="#" onclick="deconnexion()"><i class="bi bi-box-arrow-right me-2"></i>Déconnexion</a></li>
        </ul>
      </li>`;
  } else {
    menuDroite = `
      <li class="nav-item"><a class="nav-link" href="/connexion.html">Connexion</a></li>
      <li class="nav-item ms-lg-2"><a class="btn btn-action btn-sm mt-1" href="/inscription.html">S'inscrire</a></li>`;
  }

  // Menu fixe : la classe sticky doit être sur le CONTENEUR (un élément sticky
  // à l'intérieur d'un div de la même hauteur que lui ne peut pas coller)
  conteneur.classList.add('sticky-top');
  conteneur.style.zIndex = '1030';

  conteneur.innerHTML = `
  <nav class="navbar navbar-expand-lg navbar-dark navbar-voyage">
    <div class="container">
      <a class="navbar-brand" href="/index.html"><i class="bi bi-airplane-fill me-2" style="color:var(--orange-action)"></i>Évasion<span style="color:var(--orange-action)">Voyage</span></a>
      <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menuPrincipal">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="menuPrincipal">
        <ul class="navbar-nav me-auto">
          ${lien('/index.html', 'Accueil', 'accueil')}
          ${lien('/destinations.html', 'Destinations', 'destinations')}
          ${lien('/offres.html', 'Offres de voyage', 'offres')}
          ${lien('/apropos.html', 'À propos', 'apropos')}
          ${lien('/contact.html', 'Contact', 'contact')}
        </ul>
        <ul class="navbar-nav">${menuDroite}</ul>
      </div>
    </div>
  </nav>`;
}

function rendreFooter() {
  const conteneur = document.getElementById('footer');
  if (!conteneur) return;
  conteneur.innerHTML = `
  <footer class="footer-voyage">
    <div class="container">
      <div class="row g-4">
        <div class="col-md-4">
          <h5 class="text-white"><i class="bi bi-airplane-fill me-2" style="color:var(--orange-action)"></i>Évasion<span style="color:var(--orange-action)">Voyage</span></h5>
          <p class="small">Votre partenaire de confiance pour découvrir le monde. Réservez, payez et voyagez en toute sérénité.</p>
        </div>
        <div class="col-md-2">
          <h6 class="text-white">Navigation</h6>
          <ul class="list-unstyled small">
            <li><a href="/destinations.html">Destinations</a></li>
            <li><a href="/offres.html">Offres</a></li>
            <li><a href="/apropos.html">À propos</a></li>
            <li><a href="/contact.html">Contact</a></li>
          </ul>
        </div>
        <div class="col-md-3">
          <h6 class="text-white">Mon compte</h6>
          <ul class="list-unstyled small">
            <li><a href="/connexion.html">Connexion</a></li>
            <li><a href="/inscription.html">Inscription</a></li>
            <li><a href="/compte/reservations.html">Mes réservations</a></li>
          </ul>
        </div>
        <div class="col-md-3">
          <h6 class="text-white">Contact</h6>
          <p class="small mb-1"><i class="bi bi-envelope me-2"></i>contact@evasionvoyage.com</p>
          <p class="small mb-1"><a href="https://wa.me/221771454928" target="_blank" rel="noopener"><i class="bi bi-whatsapp me-2"></i>+221 77 145 49 28 (WhatsApp)</a></p>
          <p class="small"><i class="bi bi-geo-alt me-2"></i>Dakar, Sénégal</p>
        </div>
      </div>
      <hr class="border-secondary">
      <p class="text-center small mb-0">© 2026 ÉvasionVoyage — Tous droits réservés</p>
    </div>
  </footer>`;
}

/* ---------- Session ---------- */
async function chargerSession() {
  try {
    const { utilisateur } = await api('/api/auth/moi');
    utilisateurCourant = utilisateur;
  } catch { utilisateurCourant = null; }
}

async function deconnexion() {
  await api('/api/auth/deconnexion', { method: 'POST' });
  window.location.href = '/index.html';
}

// Redirige vers la connexion si non connecté (pages privées)
function exigerConnexion() {
  if (!utilisateurCourant) {
    window.location.href = '/connexion.html?redirection=' + encodeURIComponent(window.location.pathname);
    return false;
  }
  return true;
}

/* ---------- Initialisation commune ----------
   Chaque page définit window.initPage() puis ce script l'appelle. */
document.addEventListener('DOMContentLoaded', async () => {
  await chargerSession();
  rendreNavbar(document.body.dataset.page || '');
  rendreFooter();
  if (typeof window.initPage === 'function') window.initPage();
});
