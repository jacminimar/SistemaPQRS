import fs from 'node:fs';
import db from './server/db.js';
const log = (...a) => fs.writeSync(1, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
(async () => {
  try {
    for (const t of ['tblrecibida', 'tblestadopeticion', 'tbltipopeticion', 'tbltiporadicacion', 'tbldependencias', 'tblcargos', 'fundtipodocumentos', 'fundusuario']) {
      try {
        const [cols] = await db.query(`SHOW COLUMNS FROM ${t}`);
        log(`=== ${t} ===`);
        for (const c of cols) log(' ', c.Field, c.Type, c.Null === 'YES' ? 'NULL' : 'NOT NULL', c.Key || '', c.Default === null ? '' : `default=${c.Default}`);
      } catch (e) { log(`=== ${t} === ERR ${e.message}`); }
    }
    log('=== tblcargos data ===');
    const [c] = await db.query('SELECT * FROM tblcargos');
    for (const x of c) log(' ', JSON.stringify(x));
    log('=== tbldependencias data ===');
    const [d] = await db.query('SELECT * FROM tbldependencias LIMIT 20');
    for (const x of d) log(' ', JSON.stringify(x));
    log('=== tblestadopeticion data ===');
    const [e] = await db.query('SELECT * FROM tblestadopeticion');
    for (const x of e) log(' ', JSON.stringify(x));
    log('=== tbltiporadicacion data ===');
    const [t] = await db.query('SELECT * FROM tbltiporadicacion');
    for (const x of t) log(' ', JSON.stringify(x));
    log('=== tbltipopeticion data ===');
    const [p] = await db.query('SELECT * FROM tbltipopeticion');
    for (const x of p) log(' ', JSON.stringify(x));
  } catch (e) { log('ERR', e.message); }
  finally { await db.end(); process.exit(0); }
})();
