import bcrypt from 'bcryptjs';
import { query } from './db.js';

const MAX_INTENTOS = 3;
const BLOQUEO_MS = 15 * 60 * 1000; // 15 minutos

export async function loginFuncionario(nombreUsuario, password) {
  const sql = `
    SELECT
      u.IDUSUARIO,
      u.nombreUsuario,
      u.password_hash,
      u.ACTIVO,
      u.IDACCESO,
      u.DEPENDENCIA,
      u.CARGOEMPLEADO,
      u.intentos_fallidos,
      u.bloqueado_hasta,
      p.NOMBREFORMULARIO AS permiso_formulario,
      p.PERMISO AS permiso_valor
    FROM fundusuariosbd u
    LEFT JOIN fundpermisosusuarios p ON p.IDUSUARIO = u.IDUSUARIO
    WHERE u.nombreUsuario = ? OR u.IDUSUARIO = ?
    LIMIT 1
  `;

  const [rows] = await query(sql, [nombreUsuario, nombreUsuario]);
  const usuario = rows?.[0];

  if (!usuario) {
    throw Object.assign(new Error('Credenciales inválidas'), { statusCode: 401, code: 'BAD_CREDENTIALS' });
  }

  if (!usuario.ACTIVO) {
    throw Object.assign(new Error('Usuario inactivo. Contacte al administrador.'), { statusCode: 403, code: 'INACTIVE' });
  }

  const ahora = new Date();
  if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta).getTime() > ahora.getTime()) {
    throw Object.assign(new Error('Usuario bloqueado por intentos fallidos. Intente más tarde.'), { statusCode: 403, code: 'LOCKED' });
  }

  const passwordValida = usuario.password_hash
    ? await bcrypt.compare(String(password), usuario.password_hash)
    : false;

  if (!passwordValida) {
    const nuevosIntentos = Number(usuario.intentos_fallidos || 0) + 1;
    if (nuevosIntentos >= MAX_INTENTOS) {
      const hasta = new Date(Date.now() + BLOQUEO_MS);
      await query(
        'UPDATE fundusuariosbd SET intentos_fallidos = 0, bloqueado_hasta = ? WHERE IDUSUARIO = ?',
        [hasta, usuario.IDUSUARIO],
      );
      throw Object.assign(new Error('Usuario bloqueado por intentos fallidos. Intente más tarde.'), { statusCode: 403, code: 'LOCKED' });
    }

    await query(
      'UPDATE fundusuariosbd SET intentos_fallidos = ? WHERE IDUSUARIO = ?',
      [nuevosIntentos, usuario.IDUSUARIO],
    );

    throw Object.assign(new Error('Credenciales inválidas'), { statusCode: 401, code: 'BAD_CREDENTIALS' });
  }

  await query('UPDATE fundusuariosbd SET intentos_fallidos = 0, bloqueado_hasta = NULL, fecha_ultimo_acceso = ? WHERE IDUSUARIO = ?', [new Date(), usuario.IDUSUARIO]);

  const { password_hash, bloqueado_hasta, intentos_fallidos, ...safe } = usuario;

  const permisos = {};
  for (const row of rows) {
    if (row.permiso_formulario) {
      permisos[row.permiso_formulario] = row.permiso_valor;
    }
  }

  return { ...safe, permiso: permisos };
}
