import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Notification from '../components/Notification';
import { guardarUsuarioActual, verificarUsuario } from '../utils/authSimulation';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ usuario: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: 'info' });

  const handleChange = ({ target }) => {
    const { name, value } = target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.usuario || !form.password) {
      setNotification({ message: 'Por favor ingresa usuario y contraseña', type: 'error' });
      return;
    }

    try {
      const data = await verificarUsuario({ usuario: form.usuario, password: form.password });

      guardarUsuarioActual(data);
      setNotification({ message: `Bienvenido ${data.nombre || data.usuario}`, type: 'success' });
      setForm({ usuario: '', password: '' });

      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (error) {
      setNotification({ message: 'No fue posible contactar al servidor', type: 'error' });
    }
  };

  return (
    <section className="page form-page">
      <h1>Iniciar Sesión</h1>
      <p>Accede a tu cuenta para realizar seguimiento de tus PQRS.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="usuario">Usuario o Email *</label>
          <input id="usuario" name="usuario" type="text" value={form.usuario} onChange={handleChange} placeholder="usuario@ejemplo.com" />
        </div>
        <div className="form-group">
          <label htmlFor="password">Contraseña *</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              placeholder="Contraseña"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-primary">Entrar</button>
      </form>
    </section>
  );
}

export default Login;
