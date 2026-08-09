import { useState } from 'react';
import Notification from '../components/Notification';

function Suscripcion() {
  const [form, setForm] = useState({ nombre: '', email: '', tipoInteres: '', frecuencia: '', terminos: false, privacidad: false });
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [errors, setErrors] = useState({});

  const handleChange = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = {};
    const required = ['nombre', 'email', 'tipoInteres', 'frecuencia', 'terminos', 'privacidad'];
    required.forEach((field) => {
      if (!form[field]) {
        validationErrors[field] = 'Campo obligatorio';
      }
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setNotification({ message: 'Por favor completa todos los campos obligatorios', type: 'error' });
      return;
    }
    setErrors({});
    setNotification({ message: '¡Gracias! Te has suscrito correctamente.', type: 'success' });
    setForm({ nombre: '', email: '', tipoInteres: '', frecuencia: '', terminos: false, privacidad: false });
  };

  return (
    <section className="page form-page">
      <h1>Suscríbete a Nuestro Boletín</h1>
      <p>Recibe actualizaciones y noticias sobre el sistema PQRS directamente en tu correo.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nombre">Nombre Completo *</label>
          <input id="nombre" name="nombre" type="text" value={form.nombre} onChange={handleChange} placeholder="Tu nombre completo" />
          {errors.nombre && <small className="error-message">{errors.nombre}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="email">Correo Electrónico *</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="usuario@ejemplo.com" />
          {errors.email && <small className="error-message">{errors.email}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="tipoInteres">Tipo de Contenido de Interés *</label>
          <select id="tipoInteres" name="tipoInteres" value={form.tipoInteres} onChange={handleChange}>
            <option value="">-- Seleccionar --</option>
            <option value="all">Todos los temas</option>
            <option value="pqrs">Novedades sobre PQRS</option>
            <option value="legal">Cambios legales</option>
            <option value="tutoriales">Tutoriales y guías</option>
            <option value="promociones">Promociones y eventos</option>
          </select>
          {errors.tipoInteres && <small className="error-message">{errors.tipoInteres}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="frecuencia">Frecuencia de Correos *</label>
          <select id="frecuencia" name="frecuencia" value={form.frecuencia} onChange={handleChange}>
            <option value="">-- Seleccionar --</option>
            <option value="diaria">Diaria</option>
            <option value="semanal">Semanal</option>
            <option value="mensual">Mensual</option>
          </select>
          {errors.frecuencia && <small className="error-message">{errors.frecuencia}</small>}
        </div>
        <div className="checkbox-group">
          <input id="terminos" name="terminos" type="checkbox" checked={form.terminos} onChange={handleChange} />
          <label htmlFor="terminos">Acepto los términos y condiciones *</label>
        </div>
        {errors.terminos && <small className="error-message">{errors.terminos}</small>}
        <div className="checkbox-group">
          <input id="privacidad" name="privacidad" type="checkbox" checked={form.privacidad} onChange={handleChange} />
          <label htmlFor="privacidad">Acepto la política de privacidad y protección de datos *</label>
        </div>
        {errors.privacidad && <small className="error-message">{errors.privacidad}</small>}
        <button type="submit" className="btn-primary">Suscribirme</button>
      </form>
    </section>
  );
}

export default Suscripcion;
