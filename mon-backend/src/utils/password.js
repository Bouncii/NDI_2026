import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const LONGUEUR = 64;

// Format stocké : scrypt$<sel hex>$<hachage hex>
export async function hashPassword(password) {
  const sel = crypto.randomBytes(16);
  const hache = await scrypt(String(password), sel, LONGUEUR);
  return `scrypt$${sel.toString('hex')}$${hache.toString('hex')}`;
}

export async function verifyPassword(password, stocke) {
  if (typeof stocke !== 'string') return false;
  const [algo, selHex, hacheHex] = stocke.split('$');
  if (algo !== 'scrypt' || !selHex || !hacheHex) return false;
  const attendu = Buffer.from(hacheHex, 'hex');
  const calcule = await scrypt(String(password), Buffer.from(selHex, 'hex'), attendu.length);
  return attendu.length === calcule.length && crypto.timingSafeEqual(attendu, calcule);
}

export function newToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}
