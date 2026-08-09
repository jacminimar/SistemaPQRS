import { validateUsuarioData as sharedValidateUsuarioData } from '../src/utils/validation.js';
import { loadUsuariosData, saveUsuariosData } from './storage.js';
import { hashPassword } from '../simulacion/passwordUtils.js';

export { sharedValidateUsuarioData as validateUsuarioData };

function getUsuariosSnapshot() {
  return loadUsuariosData();
}

export function resetUsuarios() {
  saveUsuariosData([]);
}

export function listUsuarios() {
  return getUsuariosSnapshot();
}

export function getUsuarioById(id) {
  return getUsuariosSnapshot().find((usuario) => usuario.id === Number(id)) || null;
}

export function createUsuario(payload) {
  const errors = sharedValidateUsuarioData(payload);
  if (Object.keys(errors).length > 0) {
    const error = new Error('Datos inválidos');
    error.details = errors;
    throw error;
  }

  const usuarios = getUsuariosSnapshot();
  const existeUsuario = payload.usuario
    ? usuarios.some((usuario) => usuario.usuario === payload.usuario)
    : false;
  const existeEmail = payload.email
    ? usuarios.some((usuario) => usuario.email === payload.email)
    : false;
  const existeIdentificacion = payload.identificacion
    ? usuarios.some((usuario) => usuario.identificacion === payload.identificacion)
    : false;

  if (existeUsuario || existeEmail || existeIdentificacion) {
    const error = new Error('El usuario, correo o identificación ya existe');
    error.statusCode = 409;
    throw error;
  }

  const nextId = usuarios.length > 0 ? usuarios[usuarios.length - 1].id + 1 : 1;
  const nombre = payload.nombre
    || [
      payload.primerNombre,
      payload.segundoNombre,
      payload.primerApellido,
      payload.segundoApellido,
    ].filter(Boolean).join(' ');
  const usuario = {
    id: nextId,
    ...payload,
    nombre,
    createdAt: new Date().toISOString(),
    rol: payload.rol || 'usuario',
    password: payload.password ? hashPassword(payload.password) : payload.password,
  };

  const usuariosActualizados = [...usuarios, usuario];
  saveUsuariosData(usuariosActualizados);
  return usuario;
}

export function updateUsuario(id, payload) {
  const usuarios = getUsuariosSnapshot();
  const index = usuarios.findIndex((usuario) => usuario.id === Number(id));
  if (index === -1) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...usuarios[index],
    ...payload,
    password: payload.password ? hashPassword(payload.password) : usuarios[index].password,
  };

  const usuariosActualizados = [
    ...usuarios.slice(0, index),
    updated,
    ...usuarios.slice(index + 1),
  ];
  saveUsuariosData(usuariosActualizados);
  return updated;
}

export function deleteUsuario(id) {
  const usuarios = getUsuariosSnapshot();
  const index = usuarios.findIndex((usuario) => usuario.id === Number(id));
  if (index === -1) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 404;
    throw error;
  }

  const [deleted] = usuarios.splice(index, 1);
  saveUsuariosData(usuarios);
  return deleted;
}
