import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { dbConfig } from '../config/db.js';

const INIT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../db/init');

// Colonnes ajoutées après la création du schéma : un volume MySQL déjà créé ne rejoue pas
// db/init, elles sont donc ajoutées ici si elles manquent.
const COLONNES = [
  { table: 'users', colonne: 'password_hash', definition: 'VARCHAR(255) NULL' },
];

const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connecter(essais, delaiMs) {
  for (let i = 1; ; i += 1) {
    try {
      return await mysql.createConnection({ ...dbConfig, multipleStatements: true });
    } catch (err) {
      if (i >= essais) throw err;
      console.log(`Base de données indisponible (${err.code || err.message}), nouvel essai ${i}/${essais - 1}…`);
      await attendre(delaiMs);
    }
  }
}

/**
 * Met la base à niveau : schéma (idempotent), colonnes manquantes, puis contenu du musée
 * (002_seed.sql) lorsque sa version a changé.
 */
export async function migrate({ essais = 30, delaiMs = 2000 } = {}) {
  const conn = await connecter(essais, delaiMs);
  try {
    await conn.query(await fs.readFile(path.join(INIT_DIR, '001_schema.sql'), 'utf8'));

    for (const { table, colonne, definition } of COLONNES) {
      const [lignes] = await conn.query(
        'SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
        [table, colonne]
      );
      if (!lignes.length) {
        await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${colonne}\` ${definition}`);
        console.log(`Colonne ajoutée : ${table}.${colonne}`);
      }
    }

    const seed = await fs.readFile(path.join(INIT_DIR, '002_seed.sql'), 'utf8');
    const version = seed.match(/'seed_version',\s*'([^']+)'/)?.[1];
    const [[actuelle]] = await conn.query("SELECT v FROM app_meta WHERE k = 'seed_version'");
    if (version && actuelle?.v !== version) {
      await conn.query(seed);
      console.log(`Contenu du musée chargé (${version}).`);
    }
  } finally {
    await conn.end();
  }
}
