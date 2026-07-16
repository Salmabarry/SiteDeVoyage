// Bloque l'accès si l'utilisateur n'est pas connecté
function exigeConnexion(req, res, next) {
  if (!req.session.utilisateur) {
    return res.status(401).json({ erreur: 'Connexion requise' });
  }
  next();
}

// Bloque l'accès si l'utilisateur n'est pas administrateur
function exigeAdmin(req, res, next) {
  if (!req.session.utilisateur || req.session.utilisateur.role !== 'admin') {
    return res.status(403).json({ erreur: 'Accès réservé à l\'administrateur' });
  }
  next();
}

module.exports = { exigeConnexion, exigeAdmin };
