import fs from 'node:fs';
import crypto from 'node:crypto';
import db from './server/db.js';
import { crearFuncionario } from './server/adminApi.js';

const log = (...a) => fs.writeSync(1, a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n');

const USUARIOS = [
  { nombreUsuario: 'luisgarcia', cargoEmpleado: 3, persona: { tpd: 1, identificacion: '1000000001', primerApellido: 'Garcia', segundoApellido: 'Lopez', primerNombre: 'Luis', segundoNombre: 'Alberto', sexo: 'M' } },
  { nombreUsuario: 'mariatorres', cargoEmpleado: 4, persona: { tpd: 1, identificacion: '1000000002', primerApellido: 'Torres', segundoApellido: 'Perez', primerNombre: 'Maria', segundoNombre: 'Camila', sexo: 'F' } },
  { nombreUsuario: 'carlosruiz', cargoEmpleado: 5, persona: { tpd: 1, identificacion: '1000000003', primerApellido: 'Ruiz', segundoApellido: 'Diaz', primerNombre: 'Carlos', segundoNombre: 'Andres', sexo: 'M' } },
  { nombreUsuario: 'anaromero', cargoEmpleado: 6, persona: { tpd: 1, identificacion: '1000000004', primerApellido: 'Romero', segundoApellido: 'Vega', primerNombre: 'Ana', segundoNombre: 'Sofia', sexo: 'F' } },
  { nombreUsuario: 'pedrohernandez', cargoEmpleado: 7, persona: { tpd: 1, identificacion: '1000000005', primerApellido: 'Hernandez', segundoApellido: 'Rojas', primerNombre: 'Pedro', segundoNombre: 'Jose', sexo: 'M' } },
];
const PASSWORD = 'Prueba*123';

const ASUNTOS = [
  'Solicitud de certificado laboral',
  'Queja por demora en atencion',
  'Reclamo por facturacion del servicio',
  'Peticion de informacion sobre tramites',
  'Solicitud de copias del expediente',
  'Queja por estado de la via',
  'Reclamo por iluminacion del parque',
  'Solicitud de traslado de funcionario',
  'Peticion sobre proceso de contratacion',
  'Queja por ruido en zona residencial',
  'Solicitud de audiencia publica',
  'Reclamo por servicio de aseo',
];

(async () => {
  try {
    const conn = await db.getConnection();
    const ids = {};

    for (const u of USUARIOS) {
      const [ex] = await conn.query('SELECT IDUSUARIO FROM fundusuariosbd WHERE nombreUsuario = ?', [u.nombreUsuario]);
      if (ex.length) {
        ids[u.nombreUsuario] = ex[0].IDUSUARIO;
        log('YA EXISTE', u.nombreUsuario, '-> ID', ex[0].IDUSUARIO);
        continue;
      }
      const creado = await crearFuncionario({ nombreUsuario: u.nombreUsuario, password: PASSWORD, idAcceso: 1, cargoEmpleado: u.cargoEmpleado, dependencia: null, persona: u.persona });
      ids[u.nombreUsuario] = creado.IDUSUARIO;
      log('CREADO', u.nombreUsuario, '-> ID', creado.IDUSUARIO, 'cargo', u.cargoEmpleado);
    }

    const [maxR] = await conn.query('SELECT IFNULL(MAX(idradicado), 0) AS m FROM tblrecibida');
    let nextId = Number(maxR[0].m) + 1;
    const responsables = [ids.luisgarcia, ids.mariatorres, ids.carlosruiz, ids.anaromero, ids.pedrohernandez, 18];
    const estados = [1, 2, 3, 4, 5];

    const sql = `INSERT INTO tblrecibida
      (idradicado, numeroInternoEntrada, codigoseguimiento, fecharadicado, tipo_radicacion, idpeticion,
       asunto, descripcion, usuarioresponsable, estadosolicitud, contestado, fechalimite, dependencia)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    let insertados = 0;
    let omitidos = 0;
    for (let i = 0; i < 12; i += 1) {
      const num = `PQRS-SEED-${String(i + 1).padStart(6, '0')}`;
      const [[dup]] = await conn.query('SELECT COUNT(*) AS n FROM tblrecibida WHERE numeroInternoEntrada = ? OR descripcion LIKE ?', [num, 'Descripcion de prueba para el radicado%']);
      if (dup.n > 0) { omitidos += 1; continue; }
      const seg = crypto.randomBytes(4).toString('hex').toUpperCase();
      const estado = estados[i % estados.length];
      const responsable = responsables[i % responsables.length];
      const diasAtras = (i % 30) + 1;
      const tipoRad = (i % 5) + 1;
      const idpeticion = (i % 23) + 1;
      await conn.query(sql, [
        nextId, num, seg,
        { toSqlString: () => `DATE_SUB(NOW(), INTERVAL ${diasAtras} DAY)` },
        tipoRad, idpeticion,
        ASUNTOS[i % ASUNTOS.length].slice(0, 50),
        `Descripcion de prueba para el radicado ${num}: detalle de la peticion del ciudadano.`,
        responsable, estado, estado >= 4 ? 1 : 0,
        { toSqlString: () => `DATE_ADD(NOW(), INTERVAL 15 DAY)` },
        null,
      ]);
      nextId += 1;
      insertados += 1;
    }
    log('RADICADOS insertados:', insertados, '| omitidos (ya existian):', omitidos);

    const [resumen] = await conn.query(`
      SELECT r.usuarioresponsable AS id, u.nombreUsuario, COUNT(*) AS n
      FROM tblrecibida r LEFT JOIN fundusuariosbd u ON u.IDUSUARIO = r.usuarioresponsable
      GROUP BY r.usuarioresponsable, u.nombreUsuario ORDER BY r.usuarioresponsable`);
    log('--- radicados por responsable ---');
    for (const x of resumen) log(' ', x.nombreUsuario || x.id, '->', x.n);
    conn.release();
  } catch (e) {
    log('ERR', e.message);
  } finally {
    await db.end();
    process.exit(0);
  }
})();
