/* ============================================
   Espace administrateur — layout et garde d'accès
   Chaque page admin définit window.initAdmin()
   ============================================ */

function rendreSidebar(actif) {
  const lien = (href, icone, label, cle) =>
    `<a href="${href}" class="${actif === cle ? 'active' : ''}"><i class="bi ${icone} me-2"></i>${label}</a>`;
  document.getElementById('sidebar').innerHTML = `
    <div class="p-3">
      <h5 class="text-white mb-4"><i class="bi bi-airplane-fill me-2" style="color:var(--orange-action)"></i>Admin <span style="color:var(--orange-action)">Voyage</span></h5>
      ${lien('/admin/index.html', 'bi-speedometer2', 'Tableau de bord', 'dashboard')}
      ${lien('/admin/utilisateurs.html', 'bi-people', 'Utilisateurs', 'utilisateurs')}
      ${lien('/admin/destinations.html', 'bi-geo-alt', 'Destinations', 'destinations')}
      ${lien('/admin/offres.html', 'bi-tags', 'Offres', 'offres')}
      ${lien('/admin/reservations.html', 'bi-ticket-perforated', 'Réservations', 'reservations')}
      ${lien('/admin/avis.html', 'bi-chat-square-heart', 'Avis', 'avis')}
      ${lien('/admin/statistiques.html', 'bi-bar-chart', 'Statistiques', 'statistiques')}
      <hr class="border-secondary">
      ${lien('/index.html', 'bi-house', 'Retour au site', '')}
      <a href="#" onclick="deconnexion()"><i class="bi bi-box-arrow-right me-2"></i>Déconnexion</a>
    </div>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  await chargerSession();
  if (!utilisateurCourant) {
    // Pas connecté → page de connexion, puis retour automatique ici
    window.location.href = '/connexion.html?redirection=' + encodeURIComponent(window.location.pathname);
    return;
  }
  if (utilisateurCourant.role !== 'admin') {
    // Connecté mais pas administrateur → on explique au lieu de rediriger en silence
    alert(`Accès refusé : le compte « ${utilisateurCourant.email} » n'est pas administrateur.\n\nDéconnectez-vous puis connectez-vous avec un compte admin (ex : admin@voyage.com).`);
    window.location.href = '/index.html';
    return;
  }
  rendreSidebar(document.body.dataset.admin || '');
  if (typeof window.initAdmin === 'function') window.initAdmin();
});
