import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isValidEmail, isStrongPassword } from '../utils/validation';
import Notification from '../components/Notification';
import { guardarUsuarioActual, registrarUsuario } from '../utils/authSimulation';

function Registro() {
  const [form, setForm] = useState({
    tipoDocumento: '',
    numeroDocumento: '',
    primerNombre: '',
    segundoNombre: '',
    primerApellido: '',
    segundoApellido: '',
    email: '',
    telefono: '',
    direccion: '',
    usuario: '',
    password: '',
    confirmPassword: '',
    aceptarPolitica: false,
    aceptarTerminos: false,
    recibirNotificaciones: false,
  });
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validate = () => {
    const newErrors = {};
    const required = [
      'tipoDocumento',
      'numeroDocumento',
      'primerNombre',
      'primerApellido',
      'email',
      'telefono',
      'direccion',
      'usuario',
      'password',
      'confirmPassword',
      'aceptarPolitica',
      'aceptarTerminos',
    ];

    required.forEach((field) => {
      if (!form[field]) {
        newErrors[field] = 'Campo obligatorio';
      }
    });

    if (form.email && !isValidEmail(form.email)) {
      newErrors.email = 'Correo inválido';
    }

    if (form.password && !isStrongPassword(form.password)) {
      newErrors.password = 'La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula y número';
    }

    if (form.password && form.confirmPassword && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    return newErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setNotification({ message: 'Por favor corrige los campos marcados', type: 'error' });
      return;
    }

    try {
      const data = await registrarUsuario({
        usuario: form.usuario,
        email: form.email,
        password: form.password,
        nombre: `${form.primerNombre} ${form.primerApellido}`.trim(),
        tipoDocumento: form.tipoDocumento,
        numeroDocumento: form.numeroDocumento,
        primerNombre: form.primerNombre,
        segundoNombre: form.segundoNombre,
        primerApellido: form.primerApellido,
        segundoApellido: form.segundoApellido,
        telefono: form.telefono,
        direccion: form.direccion,
        recibirNotificaciones: form.recibirNotificaciones,
        aceptarDatos: form.aceptarPolitica,
        aceptarTerminos: form.aceptarTerminos,
      });

      guardarUsuarioActual(data);
      setErrors({});
      setNotification({ message: 'Registro exitoso. Bienvenido al sistema.', type: 'success' });
      setForm({
        tipoDocumento: '',
        numeroDocumento: '',
        primerNombre: '',
        segundoNombre: '',
        primerApellido: '',
        segundoApellido: '',
        email: '',
        telefono: '',
        direccion: '',
        usuario: '',
        password: '',
        confirmPassword: '',
        aceptarPolitica: false,
        aceptarTerminos: false,
        recibirNotificaciones: false,
      });

      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (error) {
      setErrors({ usuario: 'Error de conexión', email: 'Error de conexión' });
      setNotification({ message: 'No fue posible contactar al servidor', type: 'error' });
    }
  };

  return (
    <section className="page form-page">
      <h1>Crear Cuenta de Usuario</h1>
      <p>Regístrate para acceder al seguimiento personalizado de tus PQRS.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <form className="card" onSubmit={handleSubmit}>
        <h2>Información Personal</h2>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tipoDocumento">Tipo de Documento *</label>
            <select id="tipoDocumento" name="tipoDocumento" value={form.tipoDocumento} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="cc">Cédula de Ciudadanía</option>
              <option value="ce">Cédula de Extranjería</option>
              <option value="nit">NIT</option>
              <option value="pasaporte">Pasaporte</option>
            </select>
            {errors.tipoDocumento && <small className="error-message">{errors.tipoDocumento}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="numeroDocumento">Número de Documento *</label>
            <input id="numeroDocumento" name="numeroDocumento" type="text" value={form.numeroDocumento} onChange={handleChange} placeholder="1234567890" />
            {errors.numeroDocumento && <small className="error-message">{errors.numeroDocumento}</small>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="primerNombre">Primer Nombre *</label>
            <input id="primerNombre" name="primerNombre" type="text" value={form.primerNombre} onChange={handleChange} placeholder="Juan" />
            {errors.primerNombre && <small className="error-message">{errors.primerNombre}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="segundoNombre">Segundo Nombre</label>
            <input id="segundoNombre" name="segundoNombre" type="text" value={form.segundoNombre} onChange={handleChange} placeholder="Carlos" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="primerApellido">Primer Apellido *</label>
            <input id="primerApellido" name="primerApellido" type="text" value={form.primerApellido} onChange={handleChange} placeholder="García" />
            {errors.primerApellido && <small className="error-message">{errors.primerApellido}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="segundoApellido">Segundo Apellido</label>
            <input id="segundoApellido" name="segundoApellido" type="text" value={form.segundoApellido} onChange={handleChange} placeholder="López" />
          </div>
        </div>

        <h2>Información de Contacto</h2>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Correo Electrónico *</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="usuario@ejemplo.com" />
            {errors.email && <small className="error-message">{errors.email}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="telefono">Teléfono *</label>
            <input id="telefono" name="telefono" type="tel" value={form.telefono} onChange={handleChange} placeholder="3001234567" />
            {errors.telefono && <small className="error-message">{errors.telefono}</small>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="direccion">Dirección *</label>
          <input id="direccion" name="direccion" type="text" value={form.direccion} onChange={handleChange} placeholder="Cra 123 # 12-34" />
          {errors.direccion && <small className="error-message">{errors.direccion}</small>}
        </div>

        <h2>Información de Acceso</h2>

        <div className="form-group">
          <label htmlFor="usuario">Usuario *</label>
          <input id="usuario" name="usuario" type="text" value={form.usuario} onChange={handleChange} placeholder="usuario" />
          {errors.usuario && <small className="error-message">{errors.usuario}</small>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Contraseña *</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Contraseña" />
            {errors.password && <small className="error-message">{errors.password}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmar Contraseña *</label>
            <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repite la contraseña" />
            {errors.confirmPassword && <small className="error-message">{errors.confirmPassword}</small>}
          </div>
        </div>

        <div className="checkbox-group">
          <input id="aceptarPolitica" name="aceptarPolitica" type="checkbox" checked={form.aceptarPolitica} onChange={handleChange} />
          <label htmlFor="aceptarPolitica">Acepto la política de tratamiento de datos personales *</label>
        </div>
        {errors.aceptarPolitica && <small className="error-message">{errors.aceptarPolitica}</small>}

        <div className="checkbox-group">
          <input id="aceptarTerminos" name="aceptarTerminos" type="checkbox" checked={form.aceptarTerminos} onChange={handleChange} />
          <label htmlFor="aceptarTerminos">Acepto los términos y condiciones *</label>
        </div>
        {errors.aceptarTerminos && <small className="error-message">{errors.aceptarTerminos}</small>}

        <div className="checkbox-group">
          <input id="recibirNotificaciones" name="recibirNotificaciones" type="checkbox" checked={form.recibirNotificaciones} onChange={handleChange} />
          <label htmlFor="recibirNotificaciones">Deseo recibir notificaciones por correo</label>
        </div>

        <button type="submit" className="btn-primary">Crear Cuenta</button>
      </form>
    </section>
  );
}

export default Registro;
