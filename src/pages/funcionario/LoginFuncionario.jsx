import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Notification from '../../components/Notification';
import {
  loginFuncionario,
  guardarFuncionario,
  isAdmin,
} from '../../utils/funcionarioAuth';

function LoginFuncionario() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ usuario: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    setIsSubmitting(true);
    try {
      const data = await loginFuncionario({ nombreUsuario: form.usuario, password: form.password });
      guardarFuncionario(data);
      setNotification({ message: `Bienvenido funcionario ${data.nombreUsuario}`, type: 'success' });

      setTimeout(() => {
        navigate(isAdmin(data) ? '/funcionario/admin' : '/funcionario');
      }, 1200);
    } catch (error) {
      const msg = error.statusCode === 403
        ? 'Usuario bloqueado o inactivo'
        : 'Credenciales inválidas';
      setNotification({ message: msg, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page form-page">
      <h1>Acceso Funcionario</h1>
      <p>Ingresa con tus credenciales de la entidad para gestionar los PQRS.</p>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="usuario">Usuario *</label>
          <input id="usuario" name="usuario" type="text" value={form.usuario} onChange={handleChange} placeholder="nombreUsuario" />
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
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </section>
  );
}

export default LoginFuncionario;
