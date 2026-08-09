import http from 'node:http';
import { URL } from 'node:url';
import {
  validateUsuarioData,
  listUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
} from './server/usuariosApi.js';
import { comparePassword } from './simulacion/passwordUtils.js';
import { loginFuncionario } from './server/funcionarioAuth.js';
import { listPqrs, contarPorEstado, actualizarEstadoPqrs, listarEstados } from './server/pqrsApi.js';
import {
  listarFuncionarios,
  crearFuncionario,
  listarCargos,
  listarDependencias,
  listarPersonas,
  detalleFuncionario,
  actualizarFuncionario,
  resetearPassword,
  reasignarPqrs,
  desactivarFuncionario,
  activarFuncionario,
  cambiarPasswordPropia,
  eliminarFuncionarioPermanente,
  vaciarBdOperativa,
  ADVERTENCIAS_VACIAR_BD,
} from './server/adminApi.js';
import { generarToken, buildCookieOptions, aplicarCors, verificarToken, esAdmin, esOwner } from './server/authMiddleware.js';

const PORT = process.env.PORT || 3001;

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = requestUrl.pathname;
  const method = req.method.toUpperCase();

  // CORS (con credenciales cuando el origen está permitido)
  aplicarCors(req, res);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Rutas públicas (ciudadanos) ----

  if (path === '/api/usuarios' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify(listUsuarios()));
    return;
  }

  if (path === '/api/usuarios/login' && method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const usuario = listUsuarios().find(
          (item) => (item.usuario === payload.usuario || item.email === payload.usuario)
            && comparePassword(payload.password, item.password),
        );

        if (!usuario) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Credenciales inválidas' }));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(usuario));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: error.message || 'Datos inválidos' }));
      }
    });
    return;
  }

  if (path === '/api/usuarios' && method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const errors = validateUsuarioData(payload);

        if (Object.keys(errors).length > 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Datos inválidos', details: errors }));
          return;
        }

        const usuario = createUsuario(payload);
        res.writeHead(201);
        res.end(JSON.stringify(usuario));
      } catch (error) {
        const statusCode = error.statusCode || 400;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: error.message || 'Datos inválidos', details: error.details }));
      }
    });
    return;
  }

  const match = path.match(/^\/api\/usuarios\/(\d+)$/);
  if (match && method === 'GET') {
    const usuario = getUsuarioById(match[1]);
    if (!usuario) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Usuario no encontrado' }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify(usuario));
    return;
  }

  if (match && method === 'PUT') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const usuario = updateUsuario(match[1], payload);
        res.writeHead(200);
        res.end(JSON.stringify(usuario));
      } catch (error) {
        const statusCode = error.statusCode || 400;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: error.message || 'Datos inválidos', details: error.details }));
      }
    });
    return;
  }

  if (match && method === 'DELETE') {
    try {
      const deleted = deleteUsuario(match[1]);
      res.writeHead(200);
      res.end(JSON.stringify(deleted));
    } catch (error) {
      const statusCode = error.statusCode || 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: error.message || 'Datos inválidos' }));
    }
    return;
  }

  // Rutas de funcionarios (protegidas con JWT) ----

  if (path === '/api/funcionario/login' && method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        if (!payload.nombreUsuario && !payload.usuario) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'nombreUsuario es obligatorio' }));
          return;
        }
        const usuario = await loginFuncionario(payload.nombreUsuario || payload.usuario, payload.password);
        const token = generarToken(usuario);
        res.setHeader('Set-Cookie', `token=${token}; ${buildCookieOptions()}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(usuario));
      } catch (error) {
        const statusCode = error.statusCode || 500;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: error.message || 'Error en login de funcionario' }));
      }
    });
    return;
  }

  // Middleware: requerir JWT válido en el resto de rutas de funcionario
  const auth = await verificarToken(req, res);
  if (!auth) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'No autorizado. Inicia sesión en /funcionario/login' }));
    return;
  }

  const idUsuario = Number(auth.idUsuario);

  if (path === '/api/estados' && method === 'GET') {
    try {
      const estados = await listarEstados();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(estados));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: error.message || 'Error listando estados' }));
    }
    return;
  }

  if (path === '/api/pqrs/stats' && method === 'GET') {
    try {
      const estados = await listarEstados();
      const conteos = await contarPorEstado(idUsuario);
      const pqrs = await listPqrs({ responsableId: idUsuario });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ total: pqrs.length, estados, porEstado: conteos }));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: error.message || 'Error en estadísticas' }));
    }
    return;
  }

  if (path === '/api/pqrs' && method === 'GET') {
    try {
      const pqrs = await listPqrs({ responsableId: idUsuario });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(pqrs));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: error.message || 'Error listando PQRS' }));
    }
    return;
  }

  const matchPqrsEstado = path.match(/^\/api\/pqrs\/(\d+)\/estado$/);
  if (matchPqrsEstado && method === 'PUT') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const idradicado = Number(matchPqrsEstado[1]);
        const result = await actualizarEstadoPqrs(idradicado, {
          estadosolicitud: payload.estadosolicitud,
          usuarioResponsableId: idUsuario,
          motivo: payload.motivo,
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (error) {
        const statusCode = error.statusCode || 400;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: error.message || 'Error actualizando radicado' }));
      }
    });
    return;
  }

  // Cambio de contraseña propia (cualquier funcionario autenticado)
  if (path === '/api/funcionario/cambiar-password' && method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const result = await cambiarPasswordPropia(idUsuario, payload.passwordActual, payload.passwordNueva);
        res.writeHead(200); res.end(JSON.stringify(result));
      } catch (error) {
        const status = error.statusCode || 400;
        res.writeHead(status); res.end(JSON.stringify({ message: error.message }));
      }
    });
    return;
  }

  // --- Rutas de administración (funcionarios, personas, reasignación) ---

  const matchFunc = path.match(/^\/api\/funcionarios\/(\d+)$/);

  if (path === '/api/cargos' && method === 'GET') {
    try { res.writeHead(200); res.end(JSON.stringify(await listarCargos())); }
    catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  if (path === '/api/dependencias' && method === 'GET') {
    try { res.writeHead(200); res.end(JSON.stringify(await listarDependencias())); }
    catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  if (path === '/api/personas' && method === 'GET') {
    try { res.writeHead(200); res.end(JSON.stringify(await listarPersonas(requestUrl.searchParams.get('q') || ''))); }
    catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  // --- Gestión de funcionarios y reasignación (Propietario o Administrador) ---
  // NOTA: nunca se elimina físicamente; se activa/desactiva. Solo el Propietario
  // (owner) puede vaciar la base de datos, y requiere confirmación explícita.
  if (!esAdmin(auth)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Sólo administradores pueden gestionar funcionarios' }));
    return;
  }

  if (path === '/api/funcionarios' && method === 'GET') {
    try { res.writeHead(200); res.end(JSON.stringify(await listarFuncionarios())); }
    catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  // Listar TODOS los radicados (admin/owner). No está scoped al token: el owner
  // necesita ver todo el expediente para administrar.
  if (path === '/api/admin/pqrs' && method === 'GET') {
    try { res.writeHead(200); res.end(JSON.stringify(await listPqrs({}))); }
    catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  if (path === '/api/funcionarios' && method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const result = await crearFuncionario(payload);
        res.writeHead(201); res.end(JSON.stringify(result));
      } catch (e) {
        const status = e.statusCode || 400;
        res.writeHead(status); res.end(JSON.stringify({ message: e.message }));
      }
    });
    return;
  }

  if (matchFunc && method === 'GET') {
    try {
      const f = await detalleFuncionario(matchFunc[1]);
      if (!f) { res.writeHead(404); res.end(JSON.stringify({ message: 'Funcionario no encontrado' })); return; }
      res.writeHead(200); res.end(JSON.stringify(f));
    } catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  if (matchFunc && method === 'PUT') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const result = await actualizarFuncionario(matchFunc[1], payload);
        res.writeHead(200); res.end(JSON.stringify(result));
      } catch (e) {
        const status = e.statusCode || 400;
        res.writeHead(status); res.end(JSON.stringify({ message: e.message }));
      }
    });
    return;
  }

  const matchReset = path.match(/^\/api\/funcionarios\/(\d+)\/reset$/);
  if (matchReset && method === 'POST') {
    try {
      const result = await resetearPassword(matchReset[1]);
      res.writeHead(200); res.end(JSON.stringify(result));
    } catch (e) { res.writeHead(500); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  const matchDel = path.match(/^\/api\/funcionarios\/(\d+)$/);
  if (matchDel && method === 'DELETE') {
    try {
      const reasignarA = Number(requestUrl.searchParams.get('reasignarA') || 0);
      const result = await desactivarFuncionario(matchDel[1], reasignarA || idUsuario);
      res.writeHead(200); res.end(JSON.stringify(result));
    } catch (e) { res.writeHead(e.statusCode || 400); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  const matchActivar = path.match(/^\/api\/funcionarios\/(\d+)\/activar$/);
  if (matchActivar && method === 'POST') {
    try {
      const result = await activarFuncionario(matchActivar[1]);
      res.writeHead(200); res.end(JSON.stringify(result));
    } catch (e) { res.writeHead(e.statusCode || 400); res.end(JSON.stringify({ message: e.message })); }
    return;
  }

  // Eliminación física PERMANENTE: solo el Propietario (owner). admin2 no puede.
  const matchPermanente = path.match(/^\/api\/funcionarios\/(\d+)\/permanente$/);
  if (matchPermanente && method === 'DELETE') {
    if (!esOwner(auth)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Sólo el Propietario puede eliminar permanentemente' }));
      return;
    }
    try {
      const reasignarA = Number(requestUrl.searchParams.get('reasignarA') || 0);
      const result = await eliminarFuncionarioPermanente(matchPermanente[1], reasignarA || idUsuario);
      res.writeHead(200); res.end(JSON.stringify(result));
    } catch (e) {
      const status = e.statusCode || 400;
      res.writeHead(status); res.end(JSON.stringify({ message: e.message }));
    }
    return;
  }

  // --- Vaciar base de datos operativa (SOLO Propietario/owner, con advertencias) ---
  if (path === '/api/admin/vaciar-bd' && method === 'POST') {
    if (!esOwner(auth)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Sólo el Propietario puede vaciar la base de datos' }));
      return;
    }
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        if (payload.confirm !== true) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ requiereConfirmacion: true, warnings: ADVERTENCIAS_VACIAR_BD, mensaje: 'Envíe {confirm:true} para ejecutar.' }));
          return;
        }
        const result = await vaciarBdOperativa();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, warnings: ADVERTENCIAS_VACIAR_BD, ...result }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: e.message }));
      }
    });
    return;
  }

  const matchReasignar = path.match(/^\/api\/pqrs\/(\d+)\/reasignar$/);
  if (matchReasignar && method === 'PUT') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const result = await reasignarPqrs(Number(matchReasignar[1]), Number(payload.newResponsableId), payload.motivo || '');
        res.writeHead(200); res.end(JSON.stringify(result));
      } catch (e) { res.writeHead(400); res.end(JSON.stringify({ message: e.message })); }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ message: 'Ruta no encontrada' }));
});

server.listen(PORT, () => {
  console.log(`API de usuarios escuchando en http://localhost:${PORT}`);
});

export { server };
export default server;
