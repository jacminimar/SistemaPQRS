const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.message || 'Error en la solicitud'), { statusCode: response.status, code: data.code });
  }

  return data;
}

export async function loginFuncionario(credentials) {
  return requestJson('/api/funcionario/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

const STORAGE_KEY = 'pqrsFuncionarioActual';

export function guardarFuncionario(funcionario) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(funcionario));
}

export function obtenerFuncionario() {
  if (typeof window === 'undefined') return null;
  const datos = window.localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos) : null;
}

export function cerrarSesionFuncionario() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function funcionarioTienePermiso(funcionario, formulario) {
  return Boolean(funcionario?.permiso?.[formulario]);
}

export async function listarPqrs(params = {}) {
  const q = new URLSearchParams(params).toString();
  return requestJson(`/api/pqrs?${q}`);
}

export async function listarEstados() {
  return requestJson('/api/estados');
}

export async function estadisticasPqrs(responsableId) {
  return requestJson(`/api/pqrs/stats?responsableId=${encodeURIComponent(responsableId)}`);
}

export async function cambiarEstadoPqrs(idradicado, { estadosolicitud, usuarioResponsableId, motivo }) {
  return requestJson(`/api/pqrs/${idradicado}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estadosolicitud, usuarioResponsableId, motivo }),
  });
}

// --- Roles del funcionario (viene en el token/login: CARGOEMPLEADO) ---
// 1 = Propietario (owner), 2 = Administrador.
export const isOwner = (f) => Number(f?.CARGOEMPLEADO) === 1;
export const isAdmin = (f) => isOwner(f) || Number(f?.CARGOEMPLEADO) === 2;

// --- Consola de administración (owner/admin) ---
export async function listarFuncionarios() {
  return requestJson('/api/funcionarios');
}

export async function resetearPassword(id) {
  return requestJson(`/api/funcionarios/${id}/reset`, { method: 'POST' });
}

export async function cambiarPasswordFuncionario(id, password) {
  return requestJson(`/api/funcionarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });
}

export async function desactivarFuncionario(id, reasignarA) {
  const url = reasignarA ? `/api/funcionarios/${id}?reasignarA=${encodeURIComponent(reasignarA)}` : `/api/funcionarios/${id}`;
  return requestJson(url, { method: 'DELETE' });
}

export async function activarFuncionario(id) {
  return requestJson(`/api/funcionarios/${id}/activar`, { method: 'POST' });
}

export async function listarPqrsAdmin() {
  return requestJson('/api/admin/pqrs');
}

export async function reasignarPqrsAdmin(idradicado, newResponsableId, motivo = '') {
  return requestJson(`/api/pqrs/${idradicado}/reasignar`, {
    method: 'PUT',
    body: JSON.stringify({ newResponsableId, motivo }),
  });
}

export async function vaciarBd(payload = {}) {
  return requestJson('/api/admin/vaciar-bd', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Cambio de contraseña propia (cualquier funcionario autenticado).
export async function cambiarMiPassword(passwordActual, passwordNueva) {
  return requestJson('/api/funcionario/cambiar-password', {
    method: 'POST',
    body: JSON.stringify({ passwordActual, passwordNueva }),
  });
}

// Eliminación física permanente: SOLO el Propietario (owner). admin2 no puede.
export async function eliminarFuncionarioPermanente(id, reasignarA) {
  const url = reasignarA
    ? `/api/funcionarios/${id}/permanente?reasignarA=${encodeURIComponent(reasignarA)}`
    : `/api/funcionarios/${id}/permanente`;
  return requestJson(url, { method: 'DELETE' });
}
