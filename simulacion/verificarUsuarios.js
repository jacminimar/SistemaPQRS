// Este módulo queda como compatibilidad histórica.
// El sistema real de usuarios ahora vive en server/storage.js y server/usuariosApi.js.
import { registrarEventoAuditoria } from './auditoriaAuth.js';
import { comparePassword, hashPassword } from './passwordUtils.js';
import { loadUsuariosData, saveUsuariosData } from '../server/storage.js';

const SESSION_KEY = 'pqrsUsuarioActual';

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }

  return {
    getItem(key) {
      return globalThis.__pqrsSession?.[key] ?? null;
    },
    setItem(key, value) {
      globalThis.__pqrsSession ??= {};
      globalThis.__pqrsSession[key] = String(value);
    },
    removeItem(key) {
      delete globalThis.__pqrsSession?.[key];
    },
  };
}

export function verificarUsuario({ usuario, password }) {
  const usuarios = loadUsuariosData();
  const encontrado = usuarios.find(
    (item) => (item.usuario === usuario || item.email === usuario) && comparePassword(password, item.password),
  );

  if (encontrado) {
    registrarEventoAuditoria({
      tipo: 'login_exitoso',
      usuario: encontrado.usuario,
      detalle: 'Inicio de sesión correcto',
    });
    return encontrado;
  }

  registrarEventoAuditoria({
    tipo: 'login_fallido',
    usuario: usuario || 'desconocido',
    detalle: 'Intento de inicio de sesión fallido',
  });

  return null;
}

export function verificarUsuarioExistente({ usuario, email }) {
  const usuarios = loadUsuariosData();
  return usuarios.some((item) => item.usuario === usuario || item.email === email);
}

export function registrarUsuario(nuevoUsuario) {
  const usuarios = loadUsuariosData();
  const existe = usuarios.some(
    (item) => item.usuario === nuevoUsuario.usuario || item.email === nuevoUsuario.email,
  );

  if (existe) {
    registrarEventoAuditoria({
      tipo: 'registro_rechazado',
      usuario: nuevoUsuario.usuario,
      detalle: 'Intento de registro rechazado por usuario o correo duplicado',
    });
    return { ok: false, message: 'El usuario o correo ya existe en la base de datos.' };
  }

  const usuarioRegistrado = {
    id: Date.now(),
    rol: 'usuario',
    ...nuevoUsuario,
    password: hashPassword(nuevoUsuario.password),
  };

  const usuariosActualizados = [...usuarios, usuarioRegistrado];
  saveUsuariosData(usuariosActualizados);

  registrarEventoAuditoria({
    tipo: 'registro_exitoso',
    usuario: usuarioRegistrado.usuario,
    detalle: 'Usuario creado correctamente',
  });

  return { ok: true, usuario: usuarioRegistrado };
}

export function guardarUsuarioActual(usuario) {
  const storage = getStorage();
  storage.setItem(SESSION_KEY, JSON.stringify(usuario));
}

export function obtenerUsuarioActual() {
  const storage = getStorage();
  const datos = storage.getItem(SESSION_KEY);
  return datos ? JSON.parse(datos) : null;
}

export function cerrarSesion() {
  const storage = getStorage();
  storage.removeItem(SESSION_KEY);
}
