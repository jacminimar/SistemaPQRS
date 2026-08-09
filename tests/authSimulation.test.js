import test from 'node:test';
import assert from 'node:assert/strict';

import { resetUsuariosData, saveUsuariosData, loadUsuariosData } from '../server/storage.js';
import { createUsuario, listUsuarios } from '../server/usuariosApi.js';
import { hashPassword } from '../simulacion/passwordUtils.js';

test('backend storage keeps a hashed password for new users', () => {
  resetUsuariosData();

  const creado = createUsuario({
    usuario: 'nuevo',
    email: 'nuevo@example.com',
    password: 'OtraClave123!',
    nombre: 'Nuevo',
  });

  const usuarios = loadUsuariosData();
  const encontrado = usuarios.find((usuario) => usuario.usuario === 'nuevo');

  assert.ok(creado);
  assert.ok(encontrado);
  assert.notEqual(encontrado.password, 'OtraClave123!');
  assert.match(encontrado.password, /^sha256:/);
});

test('backend storage can persist a seeded user list', () => {
  resetUsuariosData();
  saveUsuariosData([
    {
      id: 1,
      usuario: 'demo',
      email: 'demo@example.com',
      password: hashPassword('Clave123!'),
      nombre: 'Demo',
      rol: 'usuario',
    },
  ]);

  const usuarios = listUsuarios();
  const encontrado = usuarios.find((usuario) => usuario.usuario === 'demo');

  assert.equal(usuarios.length, 1);
  assert.ok(encontrado);
  assert.equal(encontrado.usuario, 'demo');
});

test('empty storage is repopulated with default users', () => {
  resetUsuariosData();

  const usuarios = listUsuarios();
  const admin = usuarios.find((usuario) => usuario.usuario === 'admin');

  assert.ok(admin);
  assert.equal(admin.email, 'admin@pqrs.com');
});
