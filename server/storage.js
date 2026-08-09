import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from '../simulacion/passwordUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORAGE_FILE = path.join(__dirname, '..', 'data', 'usuarios.json');

const DEFAULT_USERS = [
  {
    id: 1,
    usuario: 'admin',
    email: 'admin@pqrs.com',
    password: hashPassword('Admin123'),
    nombre: 'Administrador',
    rol: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    usuario: 'cliente',
    email: 'cliente@pqrs.com',
    password: hashPassword('Cliente123'),
    nombre: 'Cliente Demo',
    rol: 'usuario',
    createdAt: new Date().toISOString(),
  },
];

function ensureStorageFile() {
  fs.mkdirSync(path.dirname(STORAGE_FILE), { recursive: true });
  if (!fs.existsSync(STORAGE_FILE)) {
    fs.writeFileSync(STORAGE_FILE, '[]', 'utf8');
    return true;
  }

  return false;
}

function normalizeUsuarios(usuarios) {
  return (Array.isArray(usuarios) ? usuarios : []).map((usuario) => {
    if (typeof usuario.password === 'string' && !usuario.password.startsWith('sha256:')) {
      return {
        ...usuario,
        password: hashPassword(usuario.password),
      };
    }

    return usuario;
  });
}

export function loadUsuariosData() {
  const created = ensureStorageFile();

  try {
    const content = fs.readFileSync(STORAGE_FILE, 'utf8');
    const parsed = JSON.parse(content);
    const usuarios = normalizeUsuarios(parsed);

    if (created || usuarios.length === 0) {
      saveUsuariosData(DEFAULT_USERS);
      return DEFAULT_USERS;
    }

    return usuarios;
  } catch {
    saveUsuariosData(DEFAULT_USERS);
    return DEFAULT_USERS;
  }
}

export function saveUsuariosData(usuarios) {
  ensureStorageFile();
  const normalized = normalizeUsuarios(Array.isArray(usuarios) ? usuarios : []);
  fs.writeFileSync(STORAGE_FILE, JSON.stringify(normalized, null, 2), 'utf8');
  return normalized;
}

export function resetUsuariosData() {
  return saveUsuariosData([]);
}
