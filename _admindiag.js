import mysql from 'mysql2/promise';
const conn = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: 'JacMar1953', database: 'bdpqrs' });

const look = async (t) => {
  try {
    const [cols] = await conn.query(`SHOW COLUMNS FROM \`${t}\``);
    console.log(`\n===== ${t} =====`);
    for (const c of cols) {
      console.log(`${c.Field}\t${c.Type}\t${c.Null === 'YES' ? 'NULL' : 'NOT NULL'}${c.Default !== null && c.Default !== undefined ? ' default=' + JSON.stringify(c.Default) : ''}${c.Key ? ' [' + c.Key + ']' : ''}`);
    }
    const [cnt] = await conn.query(`SELECT COUNT(*) AS n FROM \`${t}\``);
    console.log(`rows: ${cnt[0].n}`);
  } catch (e) { console.log(`-- no existe ${t}: ${e.code}`); }
};

for (const t of ['tblcargos', 'fundtipoacceso', 'fundtipodocumentos', 'fundsexo', 'tbldependencias']) {
  await look(t);
}

// datos de referencia: cargos, tipos de acceso, sexo
for (const t of ['tblcargos', 'fundtipoacceso', 'fundsexo']) {
  try { const [r] = await conn.query(`SELECT * FROM \`${t}\``); console.log(`\nDATA ${t}:`, JSON.stringify(r)); }
  catch (e) { console.log('-- no data', t, e.code); }
}

// permisos de jmnikaso
const [perm] = await conn.query('SELECT * FROM fundpermisosusuarios WHERE IDUSUARIO = (SELECT IDUSUARIO FROM fundusuariosbd WHERE nombreUsuario = "jmnikaso")');
console.log('\nPERMISOS jmnikaso:', JSON.stringify(perm));
const [acceso] = await conn.query('SELECT IDACCESO, IDUSUARIO, nombreUsuario, ACTIVO, DEPENDENCIA, CARGOEMPLEADO FROM fundusuariosbd');
console.log('\nUSUARIOSBD (acceso/dependencia):', JSON.stringify(acceso));

await conn.end();
