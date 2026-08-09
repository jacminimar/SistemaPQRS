import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Notification from '../../components/Notification';
import {
  obtenerFuncionario,
  isOwner,
  isAdmin,
  listarFuncionarios,
  resetearPassword,
  cambiarPasswordFuncionario,
  desactivarFuncionario,
  activarFuncionario,
  eliminarFuncionarioPermanente,
  cambiarMiPassword,
  listarPqrsAdmin,
  reasignarPqrsAdmin,
  vaciarBd,
} from '../../utils/funcionarioAuth';

function fmtDate(v) {
  return v ? new Date(v).toLocaleString('es-CO') : 'N/D';
}

export default function AdminConsole() {
  const navigate = useNavigate();
  const [funcionario] = useState(() => obtenerFuncionario());
  const [tab, setTab] = useState('funcionarios');
  const [funcionarios, setFuncionarios] = useState([]);
  const [pqrs, setPqrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState({ message: '', type: 'info' });

  const [vaciarPhase, setVaciarPhase] = useState('idle'); // idle | warnings | done
  const [vaciarResult, setVaciarResult] = useState(null);
  const [showPwd, setShowPwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ actual: '', nueva: '' });

  useEffect(() => {
    if (!funcionario) {
      navigate('/funcionario/login');
      return;
    }
    if (!isAdmin(funcionario)) {
      navigate('/funcionario');
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [funcionario, navigate]);

  const cargar = async () => {
    setLoading(true);
    try {
      const [f, p] = await Promise.all([listarFuncionarios(), listarPqrsAdmin()]);
      setFuncionarios(Array.isArray(f) ? f : []);
      setPqrs(Array.isArray(p) ? p : []);
    } catch (e) {
      if (e.statusCode === 401) { cerrarSesion(); return; }
      setNotif({ message: 'No se pudieron cargar los datos', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('pqrsFuncionarioActual');
    navigate('/funcionario/login');
  };

  useEffect(() => {
    if (isAdmin(funcionario)) cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [funcionario]);

  const toggleActivo = async (f) => {
    try {
      if (f.ACTIVO) {
        const res = await desactivarFuncionario(f.IDUSUARIO, funcionario.IDUSUARIO);
        setNotif({ message: `Desactivado (reasignado a ${res.reasignadoA || funcionario.IDUSUARIO})`, type: 'success' });
      } else {
        await activarFuncionario(f.IDUSUARIO);
        setNotif({ message: 'Reactivado', type: 'success' });
      }
      cargar();
    } catch (e) {
      setNotif({ message: e.message || 'Error al cambiar estado', type: 'error' });
    }
  };

  const handleReset = async (id) => {
    if (!window.confirm('¿Restablecer contraseña? Se asignará una temporal.')) return;
    try {
      const res = await resetearPassword(id);
      setNotif({ message: `Contraseña restablecida. Temporal: ${res.tempPassword || 'Temp123!'}`, type: 'success' });
    } catch (e) {
      setNotif({ message: e.message || 'Error al restablecer', type: 'error' });
    }
  };

  const handleReasignar = async (r) => {
    const raw = prompt('ID del nuevo responsable:');
    if (!raw) return;
    try {
      await reasignarPqrsAdmin(r.idradicado, Number(raw), 'Reasignado desde consola admin');
      setNotif({ message: 'Radicado reasignado', type: 'success' });
      cargar();
    } catch (e) {
      setNotif({ message: e.message || 'Error al reasignar', type: 'error' });
    }
  };

  const handleEliminar = async (f) => {
    if (!window.confirm(`¿ELIMINAR DEFINITIVAMENTE a "${f.nombreUsuario}"? Su información operativa se reasignará al Propietario. Esta acción NO se puede deshacer.`)) return;
    try {
      const res = await eliminarFuncionarioPermanente(f.IDUSUARIO, funcionario.IDUSUARIO);
      setNotif({ message: `Eliminado ${res.idEliminado}. Operativa reasignada a ${res.reasignadoA}`, type: 'success' });
      cargar();
    } catch (e) {
      setNotif({ message: e.message || 'Error al eliminar', type: 'error' });
    }
  };

  const handleCambiarPwd = async (ev) => {
    ev.preventDefault();
    if (!pwdForm.actual || !pwdForm.nueva) {
      setNotif({ message: 'Ingrese contraseña actual y nueva', type: 'error' });
      return;
    }
    try {
      await cambiarMiPassword(pwdForm.actual, pwdForm.nueva);
      setPwdForm({ actual: '', nueva: '' });
      setShowPwd(false);
      setNotif({ message: 'Contraseña actualizada correctamente', type: 'success' });
    } catch (e) {
      setNotif({ message: e.message || 'No se pudo cambiar la contraseña', type: 'error' });
    }
  };

  const solicitarVaciar = async () => {
    try {
      const res = await vaciarBd({});
      setVaciarPhase(res.requiereConfirmacion ? 'warnings' : 'done');
      setVaciarResult(res);
      setNotif({ message: res.mensaje || 'Listo', type: res.requiereConfirmacion ? 'info' : 'success' });
    } catch (e) {
      setNotif({ message: e.message || 'Error', type: 'error' });
    }
  };

  const confirmarVaciar = async () => {
    try {
      const res = await vaciarBd({ confirm: true });
      setVaciarPhase('done');
      setVaciarResult(res);
      setNotif({ message: 'Base operativa vaciada (los datos de referencia se conservaron)', type: 'success' });
      cargar();
    } catch (e) {
      setNotif({ message: e.message || 'Error al vaciar', type: 'error' });
    }
  };

  const activos = funcionarios.filter((f) => f.ACTIVO);

  if (!funcionario || !isAdmin(funcionario)) return null;

  return (
    <section className="page funcionario-page">
      <div className="page-header" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Consola de administración</h1>
          <p>
            Funcionario: <strong>{funcionario.nombreUsuario}</strong> ·
            Rol: <strong>{isOwner(funcionario) ? 'Propietario (owner)' : 'Administrador'}</strong> ·
            IDUSUARIO: {funcionario.IDUSUARIO}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" className="btn-light" onClick={() => setShowPwd((v) => !v)}>Cambiar contraseña</button>
          <button type="button" className="btn-light" onClick={() => navigate('/funcionario')}>Bandeja funcionario</button>
          <button type="button" className="btn-light" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </div>

      <Notification message={notif.message} type={notif.type} onClose={() => setNotif({ message: '', type: 'info' })} />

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
        <button type="button" className={tab === 'funcionarios' ? 'btn-primary' : 'btn-light'} onClick={() => setTab('funcionarios')}>Funcionarios</button>
        <button type="button" className={tab === 'pqrs' ? 'btn-primary' : 'btn-light'} onClick={() => setTab('pqrs')}>PQRS (todos)</button>
        <button type="button" className={tab === 'bd' ? 'btn-primary' : 'btn-light'} onClick={() => setTab('bd')} style={{ marginLeft: 'auto', display: 'inline-block' }}>Base de datos</button>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : tab === 'funcionarios' ? (
        <div className="card">
          <h2>Gestión de funcionarios</h2>
          <p><small>Nunca se borran físicamente: se activan/desactivan. Reasignan su información operativa al owner.</small></p>
          <div className="table-wrapper">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>ID</th><th>Usuario</th><th>Cargo</th><th>Dependencia</th>
                  <th>Activo</th><th>Cambio pwd</th><th>Bloqueado</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {funcionarios.map((f) => (
                  <tr key={f.IDUSUARIO}>
                    <td>{f.IDUSUARIO}</td>
                    <td>{f.nombreUsuario}</td>
                    <td>{f.cargo || 'N/D'}</td>
                    <td>{f.dependencia || 'N/D'}</td>
                    <td>{f.ACTIVO ? 'Sí' : 'No'}</td>
                    <td>{f.requiere_cambio_password ? 'Sí' : 'No'}</td>
                    <td>{f.bloqueado_hasta ? `Hasta ${fmtDate(f.bloqueado_hasta)}` : 'No'}</td>
                    <td>
                      {f.IDUSUARIO === 14 || Number(f.CARGOEMPLEADO) === 1 ? (
                        <span className="role-badge">Propietario — solo lectura</span>
                      ) : (
                        <>
                          <button className="btn-light" onClick={() => toggleActivo(f)}>
                            {f.ACTIVO ? 'Desactivar' : 'Activar'}
                          </button>
                          <button className="btn-light" onClick={() => handleReset(f.IDUSUARIO)}>Reset pwd</button>
                          {isOwner(funcionario) && (
                            <button className="btn-light" onClick={() => handleEliminar(f)}>Eliminar</button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'pqrs' ? (
        <div className="card">
          <h2>Todos los radicados</h2>
          <p><small>El responsable se muestra en la columna correspondiente.</small></p>
          <div className="table-wrapper">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>Rad./Seg.</th><th>Asunto</th><th>Tipo</th><th>Estado</th><th>Responsable</th><th>Fecha</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pqrs.map((r) => (
                  <tr key={r.idradicado}>
                    <td>{r.numeroInternoEntrada} / {r.codigoseguimiento}</td>
                    <td>{r.asunto}</td>
                    <td>{r.tipo_peticion || 'N/D'}</td>
                    <td>{r.estado || 'N/D'}</td>
                    <td>{r.responsable || 'N/D'}</td>
                    <td>{fmtDate(r.fecharadicado)}</td>
                    <td>
                      <button className="btn-light" onClick={() => handleReasignar(r)}>Reasignar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2>Vaciar base de datos operativa</h2>
          {isOwner(funcionario) ? (
            vaciarPhase === 'done' ? (
              <pre>{JSON.stringify(vaciarResult, null, 2)}</pre>
            ) : (
              <>
                <button className="btn-primary" onClick={solicitarVaciar}>Vaciar BD operativa</button>
                {vaciarPhase === 'warnings' && vaciarResult?.warnings && (
                  <div style={{ marginTop: '1rem' }}>
                    <h3>Advertencias (irreversible):</h3>
                    <ul>
                      {vaciarResult.warnings.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                    <button className="btn-primary" onClick={confirmarVaciar} style={{ backgroundColor: '#b91c1c' }}>Confirmar y vaciar</button>
                  </div>
                )}
              </>
            )
          ) : (
            <p>Sólo el Propietario (owner) puede vaciar la base de datos.</p>
          )}
        </div>
      )}
    </section>
  );
}
