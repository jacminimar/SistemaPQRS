import { hashPassword } from './passwordUtils.js';

// Clave usada para guardar los usuarios simulados en localStorage.
const STORAGE_KEY = 'pqrsUsuariosSimulados';
let memoryStorage = {};

function getStorageInstance() {
  if (typeof globalThis !== 'undefined' && typeof globalThis.localStorage !== 'undefined') {
    return globalThis.localStorage;
  }

  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
    },
    setItem(key, value) {
      memoryStorage[key] = String(value);
    },
    removeItem(key) {
      delete memoryStorage[key];
    },
  };
}

// Usuarios iniciales disponibles para probar el login y el registro.
export const usuariosBase = [
  {
    id: 1,
    usuario: 'admin',
    email: 'admin@pqrs.com',
    password: hashPassword('Admin123'),
    nombre: 'Administrador',
    rol: 'admin',
  },
  {
    id: 2,
    usuario: 'cliente',
    email: 'cliente@pqrs.com',
    password: hashPassword('Cliente123'),
    nombre: 'Cliente Demo',
    rol: 'usuario',
  },
];

// Carga los usuarios desde localStorage o crea la base inicial si no existe.
export function cargarUsuarios() {
  const storage = getStorageInstance();
  const datosGuardados = storage.getItem(STORAGE_KEY);

  if (!datosGuardados) {
    const inicial = usuariosBase.map((usuario) => ({ ...usuario }));
    storage.setItem(STORAGE_KEY, JSON.stringify(inicial));
    return inicial;
  }

  try {
    const usuarios = JSON.parse(datosGuardados);
    if (!Array.isArray(usuarios)) {
      throw new Error('Formato inválido de usuarios');
    }
    return usuarios;
  } catch {
    const inicial = usuariosBase.map((usuario) => ({ ...usuario }));
    storage.setItem(STORAGE_KEY, JSON.stringify(inicial));
    return inicial;
  }
}

// Guarda la lista actual de usuarios en localStorage.
export function guardarUsuarios(usuarios) {
  const lista = Array.isArray(usuarios) ? usuarios : [];
  const storage = getStorageInstance();
  storage.setItem(STORAGE_KEY, JSON.stringify(lista));
  return lista;
}

export function resetUsuariosData() {
  memoryStorage = {};
  const storage = getStorageInstance();
  if (typeof storage.removeItem === 'function') {
    storage.removeItem(STORAGE_KEY);
  }
  return [];
}

export function getStorage() {
  return getStorageInstance();
}

// Devuelve la lista actual de usuarios simulados.
export function obtenerUsuarios() {
  return cargarUsuarios();
}
