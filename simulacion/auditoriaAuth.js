// Clave usada para guardar los eventos de auditoría en localStorage.
const AUDIT_KEY = 'pqrsAuditoriaAuth';
const memoryStorage = {};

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

// Registra un evento de autenticación en la bitácora simulada.
export function registrarEventoAuditoria({ tipo, usuario, detalle }) {
  const eventos = obtenerAuditoria();
  const registro = {
    id: Date.now(),
    tipo,
    usuario: usuario || 'desconocido',
    detalle,
    fecha: new Date().toISOString(),
  };

  eventos.push(registro);
  getStorageInstance().setItem(AUDIT_KEY, JSON.stringify(eventos));

  return registro;
}

// Retorna todos los eventos registrados en la auditoría.
export function obtenerAuditoria() {
  const datos = getStorageInstance().getItem(AUDIT_KEY);

  if (!datos) {
    return [];
  }

  try {
    return JSON.parse(datos);
  } catch {
    return [];
  }
}

// Elimina la auditoría almacenada en localStorage.
export function limpiarAuditoria() {
  getStorageInstance().removeItem(AUDIT_KEY);
}
