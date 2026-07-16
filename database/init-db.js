// Initialise la base : schéma + données de démo + comptes de test
// Usage : npm run init-db
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  console.log('▶ Création du schéma...');
  await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  const [rows] = await conn.query('SELECT COUNT(*) AS n FROM site_voyage.destinations');
  if (rows[0].n > 0) {
    console.log('ℹ La base contient déjà des données, seed ignoré.');
  } else {
    console.log('▶ Insertion des données de démonstration...');
    await conn.query(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));

    console.log('▶ Création des comptes de test...');
    const hashAdmin = await bcrypt.hash('Admin123!', 10);
    const hashClient = await bcrypt.hash('Client123!', 10);
    await conn.query(
      `INSERT INTO site_voyage.users (nom, prenom, email, mot_de_passe, telephone, role) VALUES
       ('Admin', 'Principal', 'admin@voyage.com', ?, '+243900000000', 'admin'),
       ('Ngomb', 'Jean', 'client@voyage.com', ?, '+243911111111', 'utilisateur')`,
      [hashAdmin, hashClient]
    );

  }

  await conn.end();
  console.log('✅ Base de données prête.');
  console.log('   Compte admin  : admin@voyage.com  / Admin123!');
  console.log('   Compte client : client@voyage.com / Client123!');
}

main().catch((e) => { console.error('❌ Erreur init-db :', e.message); process.exit(1); });
