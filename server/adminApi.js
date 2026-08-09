import bcrypt from 'bcryptjs';
import { query } from './db.js';

export async function listarFuncionarios() {
  const sql = `
    SELECT
      u.IDUSUARIO, u.nombreUsuario, u.ACTIVO, u.IDACCESO, u.DEPENDENCIA, u.CARGOEMPLEADO,
      u.intentos_fallidos, u.bloqueado_hasta, u.requiere_cambio_password, u.proveedor_autenticacion,
      c.descCargo    AS cargo,
      d.nombredependencia AS dependencia
    FROM fundusuariosbd u
    LEFT JOIN tblcargos c ON c.idCargo = u.CARGOEMPLEADO
    LEFT JOIN tbldependencias d ON d.codigodependencia = u.DEPENDENCIA
    ORDER BY u.IDUSUARIO
  `;
  const [rows] = await query(sql);
  return rows;
}

export async function listarCargos() {
  const [rows] = await query('SELECT idCargo AS id, descCargo AS nombre FROM tblcargos ORDER BY idCargo');
  return rows;
}

export async function listarDependencias() {
  const [rows] = await query('SELECT codigodependencia AS id, nombredependencia AS nombre FROM tbldependencias ORDER BY codigodependencia');
  return rows;
}

export async function listarPersonas(busqueda = '') {
  const like = busqueda ? `%${busqueda}%` : '%';
  const sql = `
    SELECT p.USUCONSECUTIVO, p.TPD, p.IDENTIFICACION, p.PRIMERAPELLIDO, p.SEGUNDONOMBRE,
           p.PRIMERNOMBRE, p.SEGUNDONOMBRE AS seg, p.SEXO, p.CODIGOUSUARIO,
           d.DESDOCUMENTO AS tipoDocumento
    FROM fundusuario p
    LEFT JOIN fundtipodocumentos d ON d.IDTIPODOC = p.TPD
    WHERE p.PRIMERAPELLIDO LIKE ? OR p.PRIMERNOMBRE LIKE ? OR p.IDENTIFICACION LIKE ?
    ORDER BY p.USUCONSECUTIVO LIMIT 100
  `;
  const [rows] = await query(sql, [like, like, like]);
  return rows;
}

export async function detalleFuncionario(id) {
  const [rows] = await query(
    'SELECT IDUSUARIO, nombreUsuario, ACTIVO, IDACCESO, DEPENDENCIA, CARGOEMPLEADO, requiere_cambio_password FROM fundusuariosbd WHERE IDUSUARIO = ?',
    [id],
  );
  return rows[0] || null;
}

export async function actualizarFuncionario(id, datos) {
  protegerOwner(id);
  const fields = [];
  const params = [];
  const allowed = ['nombreUsuario', 'IDACCESO', 'DEPENDENCIA', 'CARGOEMPLEADO', 'ACTIVO'];
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(datos, key) && datos[key] !== undefined && datos[key] !== '') {
      fields.push(`\`${key}\` = ?`);
      params.push(datos[key]);
    }
  }

  if (datos.password) {
    fields.push('`password_hash` = ?');
    params.push(await bcrypt.hash(String(datos.password), 10));
    fields.push('`requiere_cambio_password` = ?');
    params.push(1);
  }

  if (fields.length === 0) return { message: 'Nada que actualizar' };
  params.push(id);
  const [r] = await query(`UPDATE fundusuariosbd SET ${fields.join(', ')} WHERE IDUSUARIO = ?`, params);
  return { ok: true, affected: r.affectedRows };
}

export async function resetearPassword(id, password = 'Temp123!') {
  protegerOwner(id);
  const hash = await bcrypt.hash(password, 10);
  const [r] = await query(
    'UPDATE fundusuariosbd SET password_hash = ?, intentos_fallidos = 0, bloqueado_hasta = NULL, requiere_cambio_password = 1 WHERE IDUSUARIO = ?',
    [hash, id],
  );
  return { ok: true, affected: r.affectedRows, tempPassword: password };
}

// El Propietario (jmnikaso) es intocable: nadie (ni otro admin ni él mismo) puede
// modificarlo, desactivarlo o eliminarlo. Solo es visible.
const ID_PROPIETARIO = 14;
function protegerOwner(id) {
  if (Number(id) === ID_PROPIETARIO) {
    throw Object.assign(new Error('El Propietario (jmnikaso) no puede ser modificado ni eliminado'), { statusCode: 403 });
  }
}

// Cambio de contraseña propia (cualquier funcionario autenticado).
export async function cambiarPasswordPropia(idUsuario, passwordActual, passwordNueva) {
  if (!passwordActual || !passwordNueva) {
    throw Object.assign(new Error('Ingrese contraseña actual y nueva'), { statusCode: 400 });
  }
  if (String(passwordNueva).length < 6) {
    throw Object.assign(new Error('La nueva contraseña debe tener al menos 6 caracteres'), { statusCode: 400 });
  }
  const [rows] = await query('SELECT password_hash FROM fundusuariosbd WHERE IDUSUARIO = ?', [idUsuario]);
  const u = rows[0];
  if (!u) throw Object.assign(new Error('Usuario no encontrado'), { statusCode: 404 });
  const valida = u.password_hash ? await bcrypt.compare(String(passwordActual), u.password_hash) : false;
  if (!valida) throw Object.assign(new Error('La contraseña actual es incorrecta'), { statusCode: 400 });
  const hash = await bcrypt.hash(String(passwordNueva), 10);
  await query(
    'UPDATE fundusuariosbd SET password_hash = ?, requiere_cambio_password = 0, intentos_fallidos = 0, bloqueado_hasta = NULL WHERE IDUSUARIO = ?',
    [hash, idUsuario],
  );
  return { ok: true };
}

// Eliminación física SOLO para el Propietario. Se reasigna primero su información
// operativa (radicados, seguimientos, respuestas) al nuevo responsable y luego se
// borra el funcionario (y su persona si solo era suya).
export async function eliminarFuncionarioPermanente(id, reasignarA) {
  protegerOwner(id);
  const conn = await (await import('./db.js')).default.getConnection();
  try {
    await conn.beginTransaction();
    const reasignar = reasignarA || ID_PROPIETARIO;
    await conn.query('UPDATE tblrecibida SET usuarioresponsable = ? WHERE usuarioresponsable = ?', [reasignar, id]);
    await conn.query('UPDATE tblseguimientos_pqrs SET usuario_id = ? WHERE usuario_id = ?', [reasignar, id]);
    await conn.query('UPDATE tblrespuesta SET responsablecontesta = ? WHERE responsablecontesta = ?', [reasignar, id]);
    const [[row]] = await conn.query('SELECT consecutivo_persona FROM fundusuariosbd WHERE IDUSUARIO = ?', [id]);
    await conn.query('DELETE FROM fundusuariosbd WHERE IDUSUARIO = ?', [id]);
    if (row && row.consecutivo_persona) {
      await conn.query('DELETE FROM fundusuario WHERE CODIGOUSUARIO = ?', [row.consecutivo_persona]);
    }
    await conn.commit();
    return { ok: true, idEliminado: id, reasignadoA: reasignar };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function crearFuncionario(datos) {
  const { nombreUsuario, password, idAcceso, cargoEmpleado, dependencia, persona } = datos;
  if (!nombreUsuario || !password || !persona) {
    throw Object.assign(new Error('nombreUsuario, password y persona son obligatorios'), { statusCode: 400 });
  }

  const conn = await (await import('./db.js')).default.getConnection();
  try {
    await conn.beginTransaction();
    // CODIGOUSUARIO es BIGINT(>2^53). Con supportBigNumbers/bigNumberStrings el
    // MAX llega como string; usamos BigInt para +1 exacto y evitar colisiones por
    // precisión de Number. Se reintenta hasta 10 veces por si hay concurrencia.
    let codigoUsuario;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const [r] = await conn.query("SELECT CAST(IFNULL(MAX(CODIGOUSUARIO),0)+1 AS CHAR) AS `next` FROM fundusuario");
      codigoUsuario = String(r[0].next);
      const [e] = await conn.query('SELECT 1 FROM fundusuario WHERE CODIGOUSUARIO = ? LIMIT 1', [codigoUsuario]);
      if (!e.length) break;
    }

    const p = persona;
    await conn.query(
      `INSERT INTO fundusuario (TPD, IDENTIFICACION, PRIMERAPELLIDO, SEGUNDOAPELLIDO, PRIMERNOMBRE, SEGUNDONOMBRE, SEXO, CODIGOUSUARIO)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.tpd || 1, p.identificacion, p.primerApellido, p.segundoApellido || null, p.primerNombre, p.segundoNombre || null, p.sexo || 'M', codigoUsuario],
    );

    const hash = await bcrypt.hash(String(password), 10);
    const [ins] = await conn.query(
      `INSERT INTO fundusuariosbd (nombreUsuario, IDACCESO, ACTIVO, TIPOVINCULACION, CARGOEMPLEADO, DEPENDENCIA, consecutivo_persona, password_hash, fecha_creacion)
       VALUES (?, ?, 1, 1, ?, ?, ?, ?, NOW())`,
      [nombreUsuario, idAcceso || 0, cargoEmpleado || 1, dependencia || null, codigoUsuario, hash],
    );
    await conn.commit();
    return { ok: true, IDUSUARIO: ins.insertId, codigoUsuario, nombreUsuario };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function reasignarPqrs(idradicado, newResponsableId, motivo = '') {
  const conn = (await import('./db.js')).default.getConnection ? await (await import('./db.js')).default.getConnection() : null;
  if (!conn) throw new Error('pool sin getConnection');
  try {
    await conn.beginTransaction();
    await conn.query('UPDATE tblrecibida SET usuarioresponsable = ? WHERE idradicado = ?', [newResponsableId, idradicado]);
    if (motivo) {
      await conn.query(
        'INSERT INTO tblseguimientos_pqrs (pqrs_id, usuario_id, descripcion, estado_nuevo) VALUES (?, ?, ?, ?)',
        [idradicado, newResponsableId, motivo, null],
      );
    }
    await conn.commit();
    return { ok: true, idradicado, newResponsableId };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

// Se desactiva (soft-delete) el funcionario. Se NUNCA borra físicamente: la
// normativa exige conservar el histórico (radicados, seguimientos, respuestas).
export async function desactivarFuncionario(id, newResponsableId) {
  protegerOwner(id);
  const conn = await (await import('./db.js')).default.getConnection();
  try {
    await conn.beginTransaction();
    // Reasignar su información operativa al nuevo responsable
    await conn.query('UPDATE tblrecibida SET usuarioresponsable = ? WHERE usuarioresponsable = ? AND usuarioresponsable IS NOT NULL', [newResponsableId, id]);
    await conn.query('UPDATE tblseguimientos_pqrs SET usuario_id = ? WHERE usuario_id = ?', [newResponsableId, id]);
    await conn.query('UPDATE tblrespuesta SET responsablecontesta = ? WHERE responsablecontesta = ?', [newResponsableId, id]);
    // Desactivar (no eliminar). Se conserva la fila y la persona asociada.
    const [r] = await conn.query('UPDATE fundusuariosbd SET ACTIVO = 0 WHERE IDUSUARIO = ?', [id]);
    await conn.commit();
    return { ok: true, idDesactivado: id, reasignadoA: newResponsableId, affected: r.affectedRows };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

// Reactivar un funcionario desactivado.
export async function activarFuncionario(id) {
  protegerOwner(id);
  const [r] = await query('UPDATE fundusuariosbd SET ACTIVO = 1 WHERE IDUSUARIO = ?', [id]);
  return { ok: true, idActivado: id, affected: r.affectedRows };
}

// Eliminar TODA la información operativa de PQRS, conservando los datos ya cargados
// (funcionarios, personas, cargos, dependencias, estados, tipos de documento).
// SOLO el Propietario (owner) puede ejecutarlo, y requiere confirmación explícita.
export const ADVERTENCIAS_VACIAR_BD = [
  'IRREVERSIBLE: se eliminaran todos los radicados (tblrecibida) y su historial.',
  'Se borraran seguimientos, respuestas y archivos asociados a los radicados.',
  'NO se borraran funcionarios, personas, cargos, dependencias, estados ni tipos de documento.',
  'Esta accion no se puede deshacer. Confirme enviando {confirm:true}.',
];

const TABLAS_OPERATIVAS = ['tblseguimientos_pqrs', 'tblrespuesta', 'tblarchivosentrada', 'tblarchivossalida', 'tblrecibida'];

export async function vaciarBdOperativa() {
  const conn = await (await import('./db.js')).default.getConnection();
  try {
    await conn.beginTransaction();
    const borrados = {};
    for (const tabla of TABLAS_OPERATIVAS) {
      const [r] = await conn.query(`DELETE FROM ${tabla}`);
      borrados[tabla] = r.affectedRows;
    }
    await conn.commit();
    return { ok: true, tablas: TABLAS_OPERATIVAS, borrados };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
