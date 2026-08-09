# Sistema PQRS Web

SPA React + Vite para un sistema de PQRS con un backend de usuarios persistente.

## Ejecutar

```bash
npm install
npm run start:api
npm run dev
```

## Flujo de usuarios unificado

El proyecto ahora usa una única fuente de verdad para los usuarios:

- El backend lee y escribe en [data/usuarios.json](data/usuarios.json)
- El frontend consume la API en http://localhost:3001/api/usuarios
- Postman y el navegador comparten la misma base de datos

### Usuarios iniciales

Al crear el archivo de usuarios por primera vez se generan dos cuentas de prueba:

- admin / Admin123
- cliente / Cliente123

### Endpoints disponibles

- GET /api/usuarios
- POST /api/usuarios
- GET /api/usuarios/:id
- PUT /api/usuarios/:id
- DELETE /api/usuarios/:id
- POST /api/usuarios/login

## Producción

```bash
npm run build
npm run preview
```

## Portal de funcionarios

Existe un portal interno para empleados de la entidad, separado del flujo público de ciudadanos:

- Ingreso: `http://localhost:5173/funcionario/login`
- Dashboard: `http://localhost:5173/funcionario` — bandeja de radicados asignados, resumen por estado y cambio de estado.
- Los usuarios **normales** (no admin) tienen el botón **"Cambiar contraseña"** en la bandeja; los admin/owner lo tienen en la **Consola de administración** (`/funcionario/admin`).
- Requiere la API corriendo (`npm run start:api`) y la base `bdpqrs` en `127.0.0.1` (config en `.env`). La sesión usa **JWT en cookie `httpOnly`**; las rutas de funcionarios están protegidas y el `IDUSUARIO` se toma del token.

### Consola de administración

- Acceso: menú "Consola de administración" desde el dashboard, o `http://localhost:5173/funcionario/admin`.
- **Pestañas**: Gestión de funcionarios (crear, editar, desactivar/activar, reasignar, resetear contraseña) y PQRS (todos los radicados).
- **Permisos por rol**:
  - **Propietario (owner)**: todo, incluida la eliminación **permanente** de funcionarios.
  - **Administrador (admin2)**: puede crear/editar/desactivar/reactivar y reasignar, pero **no** elimina permanentemente.
  - **El propietario (jmnikas) es intocable**: ni él mismo ni otro usuario puede modificarlo, desactivarlo o eliminarlo (403).

### Cambio de contraseña propia

Cualquier funcionario autenticado puede cambiarla (se valida la contraseña actual; BCrypt con longitud mínima 6):

- `POST /api/funcionario/cambiar-password` (body: `{ "passwordActual": "...", "passwordNueva": "..." }`)

### Usuarios de prueba (semillas)

Script para crear datos de prueba (idempotente): `node _seed.mjs` — crea los funcionarios normales y 12 radicados si no existen.

| Usuario             | Rol                 | Cargo                | Contraseña    |
| ------------------- | ------------------- | -------------------- | ------------- |
| `jmnikas`           | Propietario (owner) | 1 - Propietario      | `Carlos*2025` |
| `admin2`            | Administrador       | 2 - Administrador    | `Admin*2025!` |
| `luisgarcia`        | Funcionario normal  | 3 - Director         | `Prueba*123`  |
| `mariatorres`       | Funcionario normal  | 4 - Prof. Adminis.   | `Prueba*123`  |
| `carlosruiz`        | Funcionario normal  | 5 - Prof. Operativo  | `Prueba*123`  |
| `anaromero`         | Funcionario normal  | 6 - Tecnico          | `Prueba*123`  |
| `pedrohernandez`    | Funcionario normal  | 7 - Tecnico Sistemas | `Prueba*123`  |

**Nota**: `admin2` no puede eliminar permanentemente; solo `jmnikas` (propietario) puede hacerlo, y el propietario mismo no puede ser modificado ni eliminado.

## Estructura mínima

- public/index.html
- src/main.jsx
- src/App.jsx
- src/routes/AppRoutes.jsx
- src/pages/
- src/components/
- src/styles/
