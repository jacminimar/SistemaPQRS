import mysql from 'mysql2/promise';
const conn = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: 'JacMar1953', database: 'bdpqrs' });
const [sample] = await conn.query('SELECT USUCONSECUTIVO, TPD, IDENTIFICACION, PRIMERAPELLIDO, PRIMERNOMBRE, SEGUNDONOMBRE, SEXO, CODIGOUSUARIO FROM fundusuario');
console.log('personas:', JSON.stringify(sample, null, 2));
await conn.end();
