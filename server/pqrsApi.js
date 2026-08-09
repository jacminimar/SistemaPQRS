import { query } from './db.js';

export async function listPqrs({ responsableId, estadoId, tipoRadicacionId } = {}) {
  const condiciones = [];
  const params = [];

  if (responsableId) {
    condiciones.push('r.usuarioresponsable = ?');
    params.push(responsableId);
  }
  if (estadoId) {
    condiciones.push('r.estadosolicitud = ?');
    params.push(estadoId);
  }
  if (tipoRadicacionId) {
    condiciones.push('r.tipo_radicacion = ?');
    params.push(tipoRadicacionId);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const sql = `
    SELECT
      r.idradicado,
      r.numeroInternoEntrada,
      r.codigoseguimiento,
      r.fecharadicado,
      r.asunto,
      r.descripcion,
      r.fecharespuesta,
      r.fechacierre,
      r.fechalimite,
      r.estadosolicitud,
      r.contestado,
      r.dependencia,
      p.tipopeticion     AS tipo_peticion,
      e.DescripcionEstado  AS estado,
      t.nombreradicacion AS tipo_radicacion,
      u.nombreUsuario     AS responsable,
      c.nombreUsuario     AS radicador
    FROM tblrecibida r
    LEFT JOIN tbltipopeticion p ON p.idtipopeticion = r.idpeticion
    LEFT JOIN tblestadopeticion e ON e.idEstadoPeticion = r.estadosolicitud
    LEFT JOIN tbltiporadicacion t ON t.idtiporadicacion = r.tipo_radicacion
    LEFT JOIN fundusuariosbd u ON u.IDUSUARIO = r.usuarioresponsable
    LEFT JOIN fundusuario cu ON cu.USUCONSECUTIVO = r.conusuariorad
    LEFT JOIN fundusuariosbd c ON c.IDUSUARIO = cu.CODIGOUSUARIO
    ${where}
    ORDER BY r.fecharadicado DESC
    LIMIT 500
  `;

  const [rows] = await query(sql, params);
  return rows;
}

export async function contarPorEstado(responsableId) {
  const sql = `
    SELECT r.estadosolicitud AS idEstado, e.DescripcionEstado AS estado, COUNT(*) AS total
    FROM tblrecibida r
    LEFT JOIN tblestadopeticion e ON e.idEstadoPeticion = r.estadosolicitud
    WHERE r.usuarioresponsable = ?
    GROUP BY r.estadosolicitud, e.DescripcionEstado
    ORDER BY r.estadosolicitud
  `;
  const [rows] = await query(sql, [responsableId]);
  return rows;
}

export async function actualizarEstadoPqrs(idradicado, { estadosolicitud, usuarioResponsableId, motivo }) {
  const conn = await (await import('./db.js')).default.getConnection();
  try {
    await conn.beginTransaction();

    const [actualizado] = await conn.query(
      'UPDATE tblrecibida SET estadosolicitud = ? WHERE idradicado = ? AND usuarioresponsable = ?',
      [estadosolicitud, idradicado, usuarioResponsableId],
    );

    if (actualizado.affectedRows === 0) {
      throw Object.assign(new Error('Radicado no encontrado o no asignado al funcionario'), { statusCode: 404 });
    }

    if (motivo) {
      await conn.query(
        'INSERT INTO tblseguimientos_pqrs (pqrs_id, usuario_id, descripcion, estado_nuevo) VALUES (?, ?, ?, ?)',
        [idradicado, usuarioResponsableId, motivo, estadosolicitud],
      );
    }

    await conn.commit();
    return { ok: true, idradicado, estadosolicitud };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function listarEstados() {
  const [rows] = await query('SELECT idEstadoPeticion AS id, DescripcionEstado AS estado FROM tblestadopeticion ORDER BY idEstadoPeticion');
  return rows;
}
