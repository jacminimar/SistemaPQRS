import { Link } from 'react-router-dom';

function Home() {
  return (
    <section className="page home-page">
      <div className="hero-content">
        <h1>Bienvenido al Sistema PQRS</h1>
        <p>Tu voz importa. Presenta tu petición, queja, reclamo o solicitud de forma fácil y segura.</p>
        <div className="home-actions">
          <Link className="button" to="/crear-pqrs">Crear PQRS</Link>
          <Link className="button secondary" to="/contacto">Contáctenos</Link>
        </div>
      </div>

      <section className="cards-grid">
        <div className="card">
          <h3>¿Qué es PQRS?</h3>
          <p>Participación ciudadana para peticiones, quejas, reclamos y solicitudes a las autoridades.</p>
        </div>
        <div className="card">
          <h3>Usuario Registrado</h3>
          <p>Accede a tu historial, seguimiento y notificaciones personalizadas.</p>
        </div>
        <div className="card">
          <h3>Usuario Anónimo</h3>
          <p>Presenta casos sensibles sin necesidad de registro y protege tu identidad.</p>
        </div>
      </section>
    </section>
  );
}

export default Home;
