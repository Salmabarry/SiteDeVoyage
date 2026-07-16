# Documentation utilisateur — ÉvasionVoyage v1.0

## 1. Visiteur (sans compte)

- **Accueil** : bannière, barre de recherche rapide, destinations populaires, offres du moment et avis clients.
- **Destinations** : parcourir toutes les destinations ; cliquer sur une carte pour voir le détail, la galerie photos, les offres et les avis.
- **Offres de voyage** : recherche multicritères (pays, ville, dates, budget, nombre de voyageurs, type de voyage).
- **Contact** : formulaire pour écrire à l'agence.
- **Inscription** : prénom, nom, e-mail, mot de passe (8 caractères minimum).

## 2. Client connecté

### Réserver un voyage
1. Ouvrir une offre et choisir le **nombre de voyageurs** (le total se calcule automatiquement).
2. Cliquer sur **Réserver maintenant** → vérifier le récapitulatif.
3. **Valider et payer** : choisir carte bancaire ou paiement mobile (démonstration — aucun débit réel).
4. La confirmation s'affiche immédiatement avec la référence de paiement.

### Gérer ses réservations
- **Mes réservations** : suivre le statut (En attente, Confirmée, Refusée, Annulée), annuler une réservation, et pour les réservations confirmées **afficher / imprimer la confirmation** (bouton Imprimer → PDF).
- **Historique des voyages** : voyages passés et réservations annulées.
- **Mon profil** : modifier nom, prénom, téléphone et mot de passe.
- **Tableau de bord** : vue d'ensemble (voyages à venir, dépenses totales, accès rapides).

## 3. Administrateur

Connectez-vous avec un compte admin puis ouvrez **Administration** (menu utilisateur) ou `/admin/index.html`.

- **Tableau de bord** : visiteurs, réservations, chiffre d'affaires, clients inscrits, top destinations, derniers messages.
- **Utilisateurs** : ajouter, modifier, désactiver/réactiver (bouton ⏻) ou supprimer un compte ; promouvoir un utilisateur en administrateur.
- **Destinations** : créer/modifier/supprimer une destination, gérer sa galerie photos (bouton Photos).
- **Offres** : créer/modifier/supprimer une offre, définir le tarif, les dates, les places et l'activer/désactiver.
- **Réservations** : filtrer par statut ; **valider** ✔ ou **refuser** ✖ les réservations en attente ; annuler une réservation confirmée (les places sont rendues et le paiement marqué remboursé).
- **Statistiques** : graphique des visites sur 14 jours et classement des destinations les plus réservées.

## 4. Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@voyage.com | Admin123! |
| Client | client@voyage.com | Client123! |
