import { useEffect, useState } from 'react';
import Notification from '../components/Notification';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
  listarUsuarios,
} from '../utils/authSimulation';

const initialForm = {
  id: null,
  nombre: '',
  usuario: '',
  email: '',
  telefono: '',
  rol: 'usuario',
  password: '',
};

function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const isEditing = Boolean(form.id);

  const cargarDatos = async ({ keepNotification = false } = {}) => {
    setIsLoading(true);
    try {
      const data = await listarUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
      if (!keepNotification) {
        setNotification({ message: '', type: 'info' });
      }
    } catch (error) {
      setNotification({
        message: 'No fue posible cargar usuarios. Verifica que la API esté ejecutándose en http://localhost:3001.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = ({ target }) => {
    const { name, value } = target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFormulario = () => {
    setForm(initialForm);
  };

  const handleEdit = (usuario) => {
    setForm({
      id: usuario.id,
      nombre: usuario.nombre || `${usuario.primerNombre || ''} ${usuario.primerApellido || ''}`.trim(),
      usuario: usuario.usuario || '',
      email: usuario.email || '',
      telefono: usuario.telefono || '',
      rol: usuario.rol || 'usuario',
      password: '',
    });
    setNotification({ message: 'Editando usuario seleccionado. La contraseña solo cambia si escribes una nueva.', type: 'info' });
  };

  const buildPayload = () => {
    const payload = {
      nombre: form.nombre.trim(),
      usuario: form.usuario.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      rol: form.rol,
    };

    if (form.password.trim()) {
      payload.password = form.password;
    }

    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nombre.trim() || !form.usuario.trim() || !form.email.trim()) {
      setNotification({ message: 'Nombre, usuario y email son obligatorios.', type: 'error' });
      return;
    }

    if (!isEditing && !form.password.trim()) {
      setNotification({ message: 'La contraseña es obligatoria para crear usuarios.', type: 'error' });
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        await actualizarUsuario(form.id, buildPayload());
        setNotification({ message: 'Usuario actualizado correctamente.', type: 'success' });
      } else {
        await crearUsuario(buildPayload());
        setNotification({ message: 'Usuario creado correctamente.', type: 'success' });
      }

      limpiarFormulario();
      await cargarDatos({ keepNotification: true });
    } catch (error) {
      setNotification({ message: error.message || 'No fue posible guardar el usuario.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (usuario) => {
    const confirmed = window.confirm(`¿Eliminar el usuario "${usuario.usuario}"?`);
    if (!confirmed) {
      return;
    }

    try {
      await eliminarUsuario(usuario.id);
      setNotification({ message: 'Usuario eliminado correctamente.', type: 'success' });
      if (form.id === usuario.id) {
        limpiarFormulario();
      }
      await cargarDatos({ keepNotification: true });
    } catch (error) {
      setNotification({ message: error.message || 'No fue posible eliminar el usuario.', type: 'error' });
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  return (
    <section className="page usuarios-page">
      <div className="page-header">
        <div>
          <h1>Gestión de usuarios</h1>
          <p>Crea, consulta, actualiza y elimina usuarios de la simulación del sistema PQRS.</p>
        </div>
        <button type="button" onClick={cargarDatos}>Actualizar</button>
      </div>

      <Notification
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ message: '', type: 'info' })}
      />

      <form className="card usuario-form" onSubmit={handleSubmit}>
        <div className="form-title-row">
          <h2>{isEditing ? 'Editar usuario' : 'Crear usuario'}</h2>
          {isEditing && (
            <button type="button" className="btn-light" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="nombre">
            Nombre *
            <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre completo" />
          </label>

          <label htmlFor="usuario">
            Usuario *
            <input id="usuario" name="usuario" value={form.usuario} onChange={handleChange} placeholder="usuario" />
          </label>
        </div>

        <div className="form-row">
          <label htmlFor="email">
            Email *
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="correo@ejemplo.com" />
          </label>

          <label htmlFor="telefono">
            Teléfono
            <input id="telefono" name="telefono" type="tel" value={form.telefono} onChange={handleChange} placeholder="3001234567" />
          </label>
        </div>

        <div className="form-row">
          <label htmlFor="rol">
            Rol
            <select id="rol" name="rol" value={form.rol} onChange={handleChange}>
              <option value="usuario">Usuario</option>
              <option value="admin">Administrador</option>
            </select>
          </label>

          <label htmlFor="password">
            Contraseña {isEditing ? '(opcional)' : '*'}
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder={isEditing ? 'Nueva contraseña' : 'Contraseña'}
            />
          </label>
        </div>

        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear usuario'}
        </button>
      </form>

      <div className="card usuarios-card">
        {isLoading ? (
          <p>Cargando usuarios...</p>
        ) : usuarios.length === 0 ? (
          <p>No hay usuarios registrados todavía.</p>
        ) : (
          <div className="table-wrapper">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Teléfono</th>
                  <th>Creado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>{usuario.nombre || `${usuario.primerNombre || ''} ${usuario.primerApellido || ''}`.trim() || 'Sin nombre'}</td>
                    <td>{usuario.usuario}</td>
                    <td>{usuario.email}</td>
                    <td><span className="role-badge">{usuario.rol || 'usuario'}</span></td>
                    <td>{usuario.telefono || 'No registrado'}</td>
                    <td>{formatDate(usuario.createdAt)}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="btn-light" onClick={() => handleEdit(usuario)}>Editar</button>
                        <button type="button" className="btn-danger" onClick={() => handleDelete(usuario)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default Usuarios;
