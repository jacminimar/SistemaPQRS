import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Notification from '../../components/Notification';
import {
  obtenerFuncionario,
  cerrarSesionFuncionario,
  listarPqrs,
  listarEstados,
  cambiarEstadoPqrs,
  cambiarMiPassword,
  isOwner,
  isAdmin,
} from '../../utils/funcionarioAuth';

function formatDate(value) {
  if (!value) return 'Sin fecha';
  return new Date(value).toLocaleString('es-CO');
}

function DashboardFuncionario() {
  const navigate = useNavigate();
  const [funcionario] = useState(() => obtenerFuncionario());
  const [radicados, setRadicados] = useState([]);
  const [estados, setEstados] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [showPwd, setShowPwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ actual: '', nueva: '' });

  useEffect(() => {
    if (!funcionario) {
      navigate('/funcionario/login');
    }
  }, [funcionario, navigate]);

  useEffect(() => {
    if (!funcionario) return;
    let activo = true;
    (async () => {
      try {
        const [pqrs, est] = await Promise.all([
          listarPqrs(),
          listarEstados(),
        ]);
        if (activo) {
          setRadicados(Array.isArray(pqrs) ? pqrs : []);
          setEstados(est);
        }
      } catch (error) {
        if (activo) {
          if (error.statusCode === 401) {
            cerrarSesionFuncionario();
            navigate('/funcionario/login');
          } else {
            setNotification({ message: 'No se pudieron cargar los radicados', type: 'error' });
          }
        }
      } finally {
        if (activo) setIsLoading(false);
      }
    })();
    return () => { activo = false; };
  }, [funcionario]);

  const contar = (id) => radicados.filter((r) => r.estadosolicitud === id).length;

  const handleCambioEstado = async (radicado, estadoId) => {
    if (!estadoId) return;
    try {
      await cambiarEstadoPqrs(radicado.idradicado, {
        estadosolicitud: Number(estadoId),
        motivo: '',
      });
      setRadicados((prev) => prev.map((r) =>
        (r.idradicado === radicado.idradicado ? { ...r, estadosolicitud: Number(estadoId) } : r)
      ));
      setNotification({ message: `Estado actualizado (radicado ${radicado.numeroInternoEntrada})`, type: 'success' });
    } catch (error) {
      if (error.statusCode === 401) {
        cerrarSesionFuncionario();
        navigate('/funcionario/login');
      } else {
        setNotification({ message: error.message || 'No se pudo actualizar el estado', type: 'error' });
      }
    }
  };

  const handleLogout = () => {
    cerrarSesionFuncionario();
    navigate('/funcionario/login');
  };

  const handleCambiarPwd = async (event) => {
    event.preventDefault();
    if (!pwdForm.actual || !pwdForm.nueva) {
      setNotification({ message: 'Ingrese contraseña actual y nueva', type: 'error' });
      return;
    }
    try {
      await cambiarMiPassword(pwdForm.actual, pwdForm.nueva);
      setPwdForm({ actual: '', nueva: '' });
      setShowPwd(false);
      setNotification({ message: 'Contraseña actualizada correctamente', type: 'success' });
    } catch (error) {
      setNotification({ message: error.message || 'No se pudo cambiar la contraseña', type: 'error' });
    }
  };

  if (!funcionario) return null;

  return (
    <section className="page funcionario-page">
      <div className="page-header" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Bandeja de PQRS</h1>
          <p>Funcionario: <strong>{funcionario.nombreUsuario}</strong> • Dependencia ID: {funcionario.DEPENDENCIA ?? 'N/D'} • Cargo ID: {funcionario.CARGOEMPLEADO ?? 'N/D'}</p>
          {isAdmin(funcionario) && (
            <p style={{ marginTop: '0.25rem' }}>
              <button type="button" className="btn-light" onClick={() => navigate('/funcionario/admin')}>Consola de administración</button>
              {isOwner(funcionario) && <span style={{ marginLeft: '0.5rem' }}>· Propietario (owner)</span>}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" className="btn-light" onClick={() => setShowPwd((v) => !v)}>Cambiar contraseña</button>
          <button type="button" className="btn-light" onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </div>

      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({ message: '', type: 'info' })} />

      {showPwd && (
        <form className="card" onSubmit={handleCambiarPwd} style={{ marginBottom: '1rem' }}>
          <h3 style={{ marginTop: 0 }}>Cambiar mi contraseña</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Contraseña actual *</label>
              <input type="password" value={pwdForm.actual} onChange={(e) => setPwdForm((p) => ({ ...p, actual: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Nueva contraseña *</label>
              <input type="password" value={pwdForm.nueva} onChange={(e) => setPwdForm((p) => ({ ...p, nueva: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn-primary">Guardar contraseña</button>
        </form>
      )}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h2 style={{ marginTop: 0 }}>Resumen</h2>
        <p>Total radicados asignados: <strong>{radicados.length}</strong></p>
        {estados.map((e) => (
          <span key={e.id} className="role-badge" style={{ marginRight: '0.5rem' }}>
            {e.estado}: {contar(e.id)}
          </span>
        ))}
      </div>

      <div className="card">
        <h2>Mis radicados</h2>
        {isLoading ? (
          <p>Cargando radicados...</p>
        ) : radicados.length === 0 ? (
          <p>No tienes radicados asignados.</p>
        ) : (
          <div className="table-wrapper">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>Rad./Seg.</th>
                  <th>Asunto</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Cambiar estado</th>
                </tr>
              </thead>
              <tbody>
                {radicados.map((r) => (
                  <tr key={r.idradicado}>
                    <td>{r.numeroInternoEntrada} / {r.codigoseguimiento}</td>
                    <td>{r.asunto}</td>
                    <td>{r.tipo_peticion || 'N/D'}</td>
                    <td>{r.estado || 'N/D'}</td>
                    <td>{formatDate(r.fecharadicado)}</td>
                    <td>
                      <select
                        defaultValue=""
                        onChange={(ev) => handleCambioEstado(r, ev.target.value)}
                      >
                        <option value="" disabled>Cambiar estado…</option>
                        {estados.map((e) => (
                          <option key={e.id} value={e.id}>{e.estado}</option>
                        ))}
                      </select>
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

export default DashboardFuncionario;
