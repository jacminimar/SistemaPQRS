# AGENTS.md

React 18 + Vite SPA (PQRS system) with a hand-rolled Node `http` API (no Express, no real DB). All comments, docs, UI text, and error messages are in **Spanish** — keep them that way.

## Commands

- `npm run start:api` — starts the JSON-file API on `http://localhost:3001` (must run alongside the dev server; the frontend calls it directly).
- `npm run dev` — Vite dev server. No proxy is configured; the frontend hits `http://localhost:3001/api/usuarios` directly via CORS. Override with `VITE_API_URL`.
- `npm test` — Node's built-in test runner (`node --test`, no jest/vitest). Run one file: `node --test tests/usuariosApi.test.js`.
- **No lint / typecheck / format scripts or configs exist** — do not invent them.

Requires Node 18+ (native `node --test`, ESM, `"type": "module"`).

## Architecture

- Frontend: `src/main.jsx` → `src/App.jsx` → routes in `src/routes/AppRoutes.jsx`; pages in `src/pages/`, components in `src/components/`.
- Backend: `server.js` (raw `node:http` routing) → `server/usuariosApi.js` (CRUD + business rules) → `server/storage.js` (persistence).
- Validation is **shared**: `src/utils/validation.js` is imported by both the frontend and `server/usuariosApi.js`. Its `validateUsuarioData` switches schema based on payload shape (auth registration vs. persona registration vs. PQRS form) — a change there affects the API contract.
- `simulacion/` is legacy. `simulacion/passwordUtils.js` is still used by the server. `simulacion/usuariosDB.js`, `verificarUsuarios.js`, and `auditoriaAuth.js` are dead/compat code — pages now use `src/utils/authSimulation.js`, which talks HTTP to the API.

## Data & storage gotchas

- `data/usuarios.json` is the live "database". If empty/missing/corrupt, `server/storage.js` silently repopulates it with default users `admin/Admin123` and `cliente/Cliente123`.
- Passwords marked `sha256:` are **FNV-1a hashes** (see `simulacion/passwordUtils.js`), not real SHA-256 — don't re-hash them with crypto tools.
- Login accepts **username OR email** in the `usuario` field.
- Session is client-side only: localStorage key `pqrsUsuarioActual`.
- Tests mutate the real `data/usuarios.json` (`resetUsuarios()` wipes it), so never run tests while relying on current API data.
- `node --test` runs test files in parallel; both test files write the same `data/usuarios.json`, so a full `npm test` run can **flake** (a retry usually passes). Run a single file when you need a deterministic result. New tests de la sección de funcionarios dependen de la BD en vivo (`127.0.0.1:3306`) y deben ejecutarse con cuidado (rollback de datos).

## Git

The repo is not currently usable via git without a one-time config (Windows `dubious ownership`): `git config --global --add safe.directory 'E:/SENA/Angelica Maria Gaitan Nuñez/SistemaPQRSWeb'`.

## Portal de funcionarios y base de datos MySQL (nuevo)

Se añadió un portal de funcionarios separado del flujo público de ciudadanos.

- **Credenciales en `.env`** (gitignorado): `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_CONNECTION_LIMIT`, `PORT`, `JWT_SECRET`, `JWT_EXPIRES`, `ALLOWED_ORIGINS`.
- **`server/db.js`**: pool de conexiones MySQL vía `mysql2` + `dotenv`.
- **`server/funcionarioAuth.js`**: login contra `fundusuariosbd` con `bcryptjs` (bcrypt real, reemplaza el FNV-1a de la simulación). Controla bloqueo por intentos fallidos (`intentos_fallidos`, `bloqueado_hasta`) y `ACTIVO`. Nunca devuelve `password_hash`.
- **`server/authMiddleware.js`**: JWT (`jsonwebtoken`) en cookie `httpOnly` + `SameSite=Lax` vía `Set-Cookie`; `verificarToken` protege las rutas de funcionarios; `applicarCors` habilita credenciales para orígenes en `ALLOWED_ORIGINS`. Roles: `esOwner` = `CARGOEMPLEADO === 1` (Propietario/owner), `esAdmin` = owner o `CARGOEMPLEADO === 2`.
- **`server/adminApi.js`**: administración de funcionarios (crear/actualizar/resetear/desactivar/activar) + `eliminarFuncionarioPermanente` (solo owner) + `cambiarPasswordPropia`. **El propietario (ID 14, `jmnikas`) es intocable**: `protegerOwner` lanza 403 en cualquier modificación/desactivación/eliminación, incluso por él mismo.
- **Endpoints de funcionarios (protegidos con JWT):**
  - `POST /api/funcionario/login` → firma JWT y setea cookie; devuelve usuario sin password.
  - `POST /api/funcionario/cambiar-password` → **cualquier usuario autenticado** cambia su clave (valida la actual, longitud mínima 6, BCrypt).
  - `GET /api/estados` — lista de `tblestadopeticion`.
  - `GET /api/pqrs` — bandeja del funcionario, scoped por `idUsuario` **del token** (evita IDOR).
  - `GET /api/pqrs/stats` — total y conteos por estado.
  - `PUT /api/pqrs/:id/estado` — cambia estado + inserta en `tblseguimientos_pqrs` (transacción).
  - `GET /api/funcionarios` y `GET /api/funcionarios/:id` — listar/detalle (admin).
  - `POST /api/funcionarios` — crear funcionario (admin).
  - `PUT /api/funcionarios/:id` — actualizar campos/cargo/dependencia/password (admin).
  - `DELETE /api/funcionarios/:id` — **desactivar (soft)**, reasigna sus radicados a `?reasignarA= o al actor (admin).
  - `POST /api/funcionarios/:id/activar` — reactivar (admin).
  - `DELETE /api/funcionarios/:id/permanente` → **solo owner** (403 si admin); reasigna y borra físicamente.
  - `GET /api/admin/pqrs` — todos los radicados (owner/admin), sin scope por token.
- **`server/pqrsApi.js`**: queries de la bandeja + estadísticas; `listPqrs({})` lista todo para la consola.
- **Seed de pruebas**: `_seed.mjs` (idempotente) crea 5 funcionarios normales (`luisgarcia`, `mariatorres`, `carlosruiz`, `anaromero`, `pedrohernandez`, clave `Prueba*123`) + 12 radicados. Credenciales completas en `README.md`. Seed no toca los radicados existentes del usuario.
- **Frontend:** `src/pages/funcionario/LoginFuncionario.jsx`, `src/pages/funcionario/DashboardFuncionario.jsx` (con "Cambiar contraseña" para usuarios normales), `src/pages/funcionario/AdminConsole.jsx` (consola admin: funcionarios + PQRS, cuenta con permisos por rol), cliente en `src/utils/funcionarioAuth.js` (usa `credentials: 'include'`). Rutas: `/funcionario/login`, `/funcionario` y `/funcionario/admin`.`
- **Importante:** la base `bdpqrs` ya tiene el esquema del dominio (radicados, estados, tipos, etc.). El JSON de `data/usuarios.json` sigue usándose **solo** para el flujo público de ciudadanos; NO se comparte con la BD.
