import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-cambiar-en-produccion';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

export function generarToken(usuario) {
  return jwt.sign(
    {
      idUsuario: usuario.IDUSUARIO,
      nombreUsuario: usuario.nombreUsuario,
      idAcceso: usuario.IDACCESO,
      cargoEmpleado: usuario.CARGOEMPLEADO,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES },
  );
}

// --- Roles basados en CARGOEMPLEADO (tblcargos) ---
// 1 = Propietario (creador/owner), 2 = Administrador.
const PROPIETARIO = 1;
const ADMINISTRADOR = 2;

export const ROLES = { PROPIETARIO, ADMINISTRADOR };
// Owner: creador, único con acceso a "vaciar BD".
export const esOwner = (auth) => auth && auth.cargoEmpleado === PROPIETARIO;
// Admin: propietario o administrador. Puede crear/editar/reactivar/desactivar y reasignar,
// pero NUNCA eliminar información (no hard-delete, no vaciar BD).
export const esAdmin = (auth) => auth && (auth.cargoEmpleado === PROPIETARIO || auth.cargoEmpleado === ADMINISTRADOR);


export function buildCookieOptions() {
  const parts = ['HttpOnly', 'Path=/', 'SameSite=Lax', 'Max-Age=28800'];
  if (process.env.COOKIE_SECURE === 'true') parts.push('Secure');
  return parts.join('; ');
}

function parseCookies(header) {
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (!name) continue;
    cookies[name.trim()] = decodeURIComponent(rest.join('='));
  }
  return cookies;
}

export function aplicarCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}

export async function verificarToken(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.token;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}
