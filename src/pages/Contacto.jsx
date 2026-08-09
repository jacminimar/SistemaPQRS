import { useState } from 'react';
import Notification from '../components/Notification';

function Contacto() {
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '', privacidad: false });
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [errors, setErrors] = useState({});

  const handleChange = ({ target }) => {
    const { name, value, type, checked } = target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = {};
    const requiredFields = ['nombre', 'email', 'asunto', 'mensaje', 'privacidad'];
    requiredFields.forEach((field) => {
      if (!form[field]) {
        validationErrors[field] = 'Campo obligatorio';
      }
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setNotification({ message: 'Por favor completa los campos obligatorios', type: 'error' });
      return;
    }
    setErrors({});
    setNotification({ message: 'Tu mensaje ha sido enviado. Te responderemos pronto.', type: 'success' });
    setForm({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '', privacidad: false });
  };

  return (
    <section className="page contact-page">
      <h1>Contáctenos</h1>
      <p>Estamos aquí para ayudarte. Comunícate con nosotros de la forma que prefieras.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <div className="cards-grid">
        <div className="card">
          <h3>Teléfono</h3>
          <p>+57 (1) 000-0000</p>
          <p>Lunes a Viernes 8:00 AM - 6:00 PM</p>
        </div>
        <div className="card">
          <h3>Correo Electrónico</h3>
          <p><a href="mailto:info@pqrsweb.com">info@pqrsweb.com</a></p>
          <p>Respuesta en 24-48 horas</p>
        </div>
        <div className="card">
          <h3>Ubicación</h3>
          <p>Calle Principal 123, Piso 5</p>
          <p>Ciudad, País</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="nombre">Nombre Completo *</label>
            <input id="nombre" name="nombre" type="text" value={form.nombre} onChange={handleChange} placeholder="Nombre completo" />
            {errors.nombre && <small className="error-message">{errors.nombre}</small>}
          </div>
          <div className="form-group">
            <label htmlFor="email">Correo Electrónico *</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="usuario@ejemplo.com" />
            {errors.email && <small className="error-message">{errors.email}</small>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="telefono">Teléfono</label>
          <input id="telefono" name="telefono" type="tel" value={form.telefono} onChange={handleChange} placeholder="3001234567" />
        </div>
        <div className="form-group">
          <label htmlFor="asunto">Asunto *</label>
          <input id="asunto" name="asunto" type="text" value={form.asunto} onChange={handleChange} placeholder="¿Cuál es tu consulta?" />
          {errors.asunto && <small className="error-message">{errors.asunto}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="mensaje">Mensaje *</label>
          <textarea id="mensaje" name="mensaje" value={form.mensaje} onChange={handleChange} placeholder="Escribe tu mensaje" />
          {errors.mensaje && <small className="error-message">{errors.mensaje}</small>}
        </div>
        <div className="checkbox-group">
          <input id="privacidad" name="privacidad" type="checkbox" checked={form.privacidad} onChange={handleChange} />
          <label htmlFor="privacidad">Acepto la política de privacidad *</label>
        </div>
        {errors.privacidad && <small className="error-message">{errors.privacidad}</small>}
        <button type="submit" className="btn-primary">Enviar mensaje</button>
      </form>
    </section>
  );
}

export default Contacto;
