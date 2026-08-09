import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="site-header">
      <div className="brand">Sistema PQRS Web</div>
      <nav className="nav-links">
        <Link to="/">Inicio</Link>
        <Link to="/quienes-somos">Quiénes Somos</Link>
        <Link to="/registro">Registro</Link>
        <Link to="/login">Login</Link>
        <Link to="/crear-pqrs">Crear PQRS</Link>
        <Link to="/usuarios">Usuarios</Link>
        <Link to="/contacto">Contacto</Link>
        <Link to="/suscripcion">Suscripción</Link>
        <Link to="/funcionario/login">Acceso Funcionario</Link>
      </nav>
    </header>
  );
}

export default Header;
