const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/usuarios';

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Error en la solicitud');
  }

  return data;
}

export async function verificarUsuario(credentials) {
  return requestJson('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function verificarUsuarioExistente({ usuario, email }) {
  const usuarios = await requestJson('');
  return usuarios.some((item) => item.usuario === usuario || item.email === email);
}

export async function registrarUsuario(payload) {
  return requestJson('', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listarUsuarios() {
  return requestJson('');
}

export async function crearUsuario(payload) {
  return requestJson('', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function actualizarUsuario(id, payload) {
  return requestJson(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function eliminarUsuario(id) {
  return requestJson(`/${id}`, {
    method: 'DELETE',
  });
}

export function guardarUsuarioActual(usuario) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem('pqrsUsuarioActual', JSON.stringify(usuario));
}

export function obtenerUsuarioActual() {
  if (typeof window === 'undefined') {
    return null;
  }

  const datos = window.localStorage.getItem('pqrsUsuarioActual');
  return datos ? JSON.parse(datos) : null;
}

export function cerrarSesion() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem('pqrsUsuarioActual');
}
