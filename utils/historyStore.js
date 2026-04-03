// Simple file-based store (acts like a lightweight DB for demo purposes)
// In production, replace with MongoDB
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '../data/history.json');

const ensureDB = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
};

export const getAll = () => {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
};

export const saveAnalysis = (data) => {
  ensureDB();
  const history = getAll();
  const entry = { id: Date.now().toString(), ...data };
  history.unshift(entry); // newest first
  // Keep only last 50 entries
  const trimmed = history.slice(0, 50);
  fs.writeFileSync(DB_PATH, JSON.stringify(trimmed, null, 2));
  return entry;
};

export const deleteById = (id) => {
  ensureDB();
  const history = getAll();
  const filtered = history.filter((h) => h.id !== id);
  fs.writeFileSync(DB_PATH, JSON.stringify(filtered, null, 2));
  return filtered.length < history.length;
};
