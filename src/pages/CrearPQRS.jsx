import { useState } from 'react';
import Notification from '../components/Notification';
import { validateUsuarioData } from '../utils/validation';

const emptyForm = {
  tipoSolicitud: '',
  clasificacion: '',
  secretaria: '',
  prioridad: '',
  asunto: '',
  descripcion: '',
  tipoUsuario: '',
  tipoDocumento: '',
  numeroDocumento: '',
  primerNombre: '',
  primerApellido: '',
  email: '',
  telefono: '',
  notificacion: '',
  direccion: '',
  genero: '',
  grupoEtnico: '',
  discapacidad: '',
  vulnerabilidad: '',
  aceptarDatos: false,
  aceptarTerminos: false,
  recibirActualizaciones: false,
};

function CrearPQRS() {
  const [form, setForm] = useState(emptyForm);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateUsuarioData(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setNotification({ message: 'Por favor completa todos los campos requeridos', type: 'error' });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/usuarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'No se pudo guardar en la API');
      }

      setNotification({ message: `PQRS enviado exitosamente. ID #${data.id}`, type: 'success' });
      setForm({ ...emptyForm });
    } catch (error) {
      setNotification({ message: error.message || 'No se pudo conectar con la API', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page form-page">
      <h1>Presentar PQRS</h1>
      <p>Comparte tu petición, queja, reclamo o solicitud de forma segura.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <form className="card" onSubmit={handleSubmit}>
        <h2>Información del PQRS</h2>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tipoSolicitud">Tipo de Solicitud *</label>
            <select id="tipoSolicitud" name="tipoSolicitud" value={form.tipoSolicitud} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="peticion">Petición</option>
              <option value="queja">Queja</option>
              <option value="reclamo">Reclamo</option>
              <option value="solicitud">Solicitud</option>
              <option value="sugerencia">Sugerencia</option>
            </select>
            {errors.tipoSolicitud && <small className="error-message">{errors.tipoSolicitud}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="clasificacion">Clasificación *</label>
            <select id="clasificacion" name="clasificacion" value={form.clasificacion} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="general">Interés General</option>
              <option value="particular">Particular</option>
              <option value="informacion">Consulta de Información</option>
              <option value="documentos">Solicitud de Documentos</option>
            </select>
            {errors.clasificacion && <small className="error-message">{errors.clasificacion}</small>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="secretaria">Secretaría *</label>
            <select id="secretaria" name="secretaria" value={form.secretaria} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="sg">Secretaría General</option>
              <option value="salud">Secretaría de Salud</option>
              <option value="educacion">Secretaría de Educación</option>
              <option value="gobierno">Secretaría de Gobierno</option>
              <option value="hacienda">Secretaría de Hacienda</option>
              <option value="infraestructura">Secretaría de Infraestructura</option>
              <option value="desarrollo">Secretaría de Desarrollo Social</option>
              <option value="turismo">Secretaría de Turismo</option>
            </select>
            {errors.secretaria && <small className="error-message">{errors.secretaria}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="prioridad">Nivel de Prioridad *</label>
            <select id="prioridad" name="prioridad" value={form.prioridad} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
              <option value="urgente">Urgente</option>
            </select>
            {errors.prioridad && <small className="error-message">{errors.prioridad}</small>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="asunto">Asunto *</label>
          <input id="asunto" name="asunto" type="text" value={form.asunto} onChange={handleChange} placeholder="Breve descripción del asunto" />
          {errors.asunto && <small className="error-message">{errors.asunto}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="descripcion">Descripción Detallada *</label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Proporciona todos los detalles relevantes..."
            maxLength={1000}
          />
          <small className="text-muted">{form.descripcion.length}/1000 caracteres</small>
          {errors.descripcion && <small className="error-message">{errors.descripcion}</small>}
        </div>

        <h2>Información del Solicitante</h2>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tipoUsuario">¿Eres usuario registrado? *</label>
            <select id="tipoUsuario" name="tipoUsuario" value={form.tipoUsuario} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="registrado">Sí, soy usuario registrado</option>
              <option value="anonimo">No, anónimo</option>
            </select>
            {errors.tipoUsuario && <small className="error-message">{errors.tipoUsuario}</small>}
          </div>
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
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="numeroDocumento">Número de Documento *</label>
            <input id="numeroDocumento" name="numeroDocumento" type="text" value={form.numeroDocumento} onChange={handleChange} placeholder="1234567890" />
            {errors.numeroDocumento && <small className="error-message">{errors.numeroDocumento}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="primerNombre">Primer Nombre *</label>
            <input id="primerNombre" name="primerNombre" type="text" value={form.primerNombre} onChange={handleChange} placeholder="Juan" />
            {errors.primerNombre && <small className="error-message">{errors.primerNombre}</small>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="primerApellido">Primer Apellido *</label>
            <input id="primerApellido" name="primerApellido" type="text" value={form.primerApellido} onChange={handleChange} placeholder="García" />
            {errors.primerApellido && <small className="error-message">{errors.primerApellido}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="email">Correo Electrónico *</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="tu.correo@ejemplo.com" />
            {errors.email && <small className="error-message">{errors.email}</small>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="telefono">Teléfono *</label>
            <input id="telefono" name="telefono" type="tel" value={form.telefono} onChange={handleChange} placeholder="3001234567" />
            {errors.telefono && <small className="error-message">{errors.telefono}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="notificacion">Método de Notificación *</label>
            <select id="notificacion" name="notificacion" value={form.notificacion} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="email">Por Correo Electrónico</option>
              <option value="telefono">Por Teléfono</option>
              <option value="presencial">Presencial</option>
            </select>
            {errors.notificacion && <small className="error-message">{errors.notificacion}</small>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="direccion">Dirección Completa *</label>
          <input id="direccion" name="direccion" type="text" value={form.direccion} onChange={handleChange} placeholder="Cra 123 # 12-34" />
          {errors.direccion && <small className="error-message">{errors.direccion}</small>}
        </div>

        <h2>Información Adicional</h2>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="genero">Género</label>
            <select id="genero" name="genero" value={form.genero} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="grupoEtnico">Grupo Étnico</label>
            <select id="grupoEtnico" name="grupoEtnico" value={form.grupoEtnico} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="ninguno">Ninguno</option>
              <option value="indigena">Indígena</option>
              <option value="afrocolombian">Afrocolombiano</option>
              <option value="raizal">Raizal</option>
              <option value="rom">Rom</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="discapacidad">Discapacidad</label>
            <select id="discapacidad" name="discapacidad" value={form.discapacidad} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="no">No</option>
              <option value="fisica">Física</option>
              <option value="visual">Visual</option>
              <option value="auditiva">Auditiva</option>
              <option value="cognitiva">Cognitiva</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="vulnerabilidad">Condición de Vulnerabilidad</label>
            <select id="vulnerabilidad" name="vulnerabilidad" value={form.vulnerabilidad} onChange={handleChange}>
              <option value="">-- Seleccionar --</option>
              <option value="ninguna">Ninguna</option>
              <option value="adulto-mayor">Adulto Mayor</option>
              <option value="madre-cabeza">Madre/Padre de Familia</option>
              <option value="desplazado">Desplazado</option>
              <option value="lgtbi">Comunidad LGTBI</option>
            </select>
          </div>
        </div>

        <div className="checkbox-group">
          <input id="aceptarDatos" name="aceptarDatos" type="checkbox" checked={form.aceptarDatos} onChange={handleChange} />
          <label htmlFor="aceptarDatos">Acepto el tratamiento de datos conforme a la Ley 1581 de 2012 *</label>
        </div>
        {errors.aceptarDatos && <small className="error-message">{errors.aceptarDatos}</small>}

        <div className="checkbox-group">
          <input id="aceptarTerminos" name="aceptarTerminos" type="checkbox" checked={form.aceptarTerminos} onChange={handleChange} />
          <label htmlFor="aceptarTerminos">Confirmo que la información proporcionada es veraz *</label>
        </div>
        {errors.aceptarTerminos && <small className="error-message">{errors.aceptarTerminos}</small>}

        <div className="checkbox-group">
          <input id="recibirActualizaciones" name="recibirActualizaciones" type="checkbox" checked={form.recibirActualizaciones} onChange={handleChange} />
          <label htmlFor="recibirActualizaciones">Deseo recibir actualizaciones sobre mi PQRS</label>
        </div>

        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando...' : 'Enviar PQRS'}
        </button>
      </form>
    </section>
  );
}

export default CrearPQRS;
