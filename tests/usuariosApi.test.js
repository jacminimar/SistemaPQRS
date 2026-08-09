import test from 'node:test';
import assert from 'node:assert/strict';

import {
  resetUsuarios,
  validateUsuarioData,
  createUsuario,
  listUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
} from '../server/usuariosApi.js';

test('validateUsuarioData reports missing and invalid fields', () => {
  resetUsuarios();

  const errors = validateUsuarioData({
    tipoSolicitud: '',
    asunto: '   ',
    email: 'correo-invalido',
    telefono: 'abc',
    descripcion: 'x'.repeat(1001),
    aceptarDatos: false,
    aceptarTerminos: false,
  });

  assert.equal(errors.tipoSolicitud, 'Campo obligatorio');
  assert.equal(errors.asunto, 'Campo obligatorio');
  assert.equal(errors.email, 'Correo electrónico inválido');
  assert.equal(errors.telefono, 'Teléfono inválido');
  assert.equal(errors.descripcion, 'Máximo 1000 caracteres');
  assert.equal(errors.aceptarDatos, 'Debe aceptar el tratamiento de datos');
  assert.equal(errors.aceptarTerminos, 'Debe aceptar los términos');
});

test('CRUD operations work for usuarios', () => {
  resetUsuarios();

  const created = createUsuario({
    tipoSolicitud: 'peticion',
    clasificacion: 'general',
    secretaria: 'sg',
    prioridad: 'media',
    asunto: 'Solicitud de información',
    descripcion: 'Necesito información',
    tipoUsuario: 'registrado',
    tipoDocumento: 'cc',
    numeroDocumento: '1234567890',
    primerNombre: 'Ana',
    primerApellido: 'Pérez',
    email: 'test@example.com',
    telefono: '3001234567',
    notificacion: 'email',
    direccion: 'Cra 1 # 23-45',
    aceptarDatos: true,
    aceptarTerminos: true,
  });

  assert.ok(created.id > 0);
  assert.equal(listUsuarios().some((usuario) => usuario.id === created.id), true);

  const fetched = getUsuarioById(created.id);
  assert.equal(fetched.asunto, 'Solicitud de información');

  const updated = updateUsuario(created.id, { asunto: 'Actualizado' });
  assert.equal(updated.asunto, 'Actualizado');

  const deleted = deleteUsuario(created.id);
  assert.equal(deleted.id, created.id);
  assert.equal(listUsuarios().some((usuario) => usuario.id === created.id), false);
});

test('accepts auth registration payloads', () => {
  resetUsuarios();

  const created = createUsuario({
    usuario: 'nuevaPersona',
    email: 'auth@example.com',
    password: 'ClaveSegura123!',
    nombre: 'Nueva Persona',
  });

  assert.equal(created.usuario, 'nuevaPersona');
  assert.equal(created.rol, 'usuario');
  assert.match(created.password, /^sha256:/);
});

test('accepts persona payloads from external clients', () => {
  resetUsuarios();

  const created = createUsuario({
    tpd: 1,
    identificacion: '10000201',
    primerApellido: 'Restrepo',
    segundoApellido: 'Velez',
    primerNombre: 'Jose',
    segundoNombre: 'Alberto',
    fechaNacimiento: '1990-05-13',
    sexo: 'M',
    activo: 'S',
  });

  assert.equal(created.identificacion, '10000201');
  assert.equal(created.nombre, 'Jose Alberto Restrepo Velez');
  assert.equal(created.rol, 'usuario');
});
