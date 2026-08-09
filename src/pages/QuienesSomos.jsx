import { Link } from 'react-router-dom';

function QuienesSomos() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>Quiénes Somos</h1>
          <p>Conoce nuestra misión, visión y compromiso con los ciudadanos.</p>
          <div className="home-actions">
            <Link className="button" to="/crear-pqrs">Crear PQRS</Link>
            <Link className="button secondary" to="/contacto">Contáctenos</Link>
          </div>
        </div>
      </section>

      <section className="page">
        <div className="cards-grid">
          <div className="card">
            <div className="card-icon">🎯</div>
            <h3>Nuestra Misión</h3>
            <p>Proporcionar un canal efectivo y accesible para que los ciudadanos presenten sus peticiones, quejas, reclamos y solicitudes de manera segura y confidencial.</p>
          </div>
          <div className="card">
            <div className="card-icon">👁️</div>
            <h3>Nuestra Visión</h3>
            <p>Ser la plataforma más confiable para la gestión de PQRS, garantizando transparencia, eficiencia y respeto por los derechos de los ciudadanos.</p>
          </div>
          <div className="card">
            <div className="card-icon">🛡️</div>
            <h3>Seguridad</h3>
            <p>Protegemos tu información personal con los más altos estándares de seguridad digital, cumpliendo con la legislación colombiana de protección de datos.</p>
          </div>
          <div className="card">
            <div className="card-icon">✨</div>
            <h3>Nuestro Compromiso</h3>
            <p>Nos comprometemos a procesar cada PQRS con diligencia y profesionalismo, garantizando respuestas oportunas y seguimiento continuo.</p>
          </div>
        </div>

        <div className="policy-highlight">
          <h2>Nuestros Valores</h2>
          <div className="cards-grid">
            <div className="card">
              <div className="card-icon">⚖️</div>
              <h4>Transparencia</h4>
              <p>Operamos con total claridad en todos nuestros procesos.</p>
            </div>
            <div className="card">
              <div className="card-icon">⚡</div>
              <h4>Eficiencia</h4>
              <p>Respondemos rápidamente y resolvemos con agilidad.</p>
            </div>
            <div className="card">
              <div className="card-icon">🤝</div>
              <h4>Respeto</h4>
              <p>Tratamos a todos con dignidad y consideración.</p>
            </div>
            <div className="card">
              <div className="card-icon">🔐</div>
              <h4>Confidencialidad</h4>
              <p>Protegemos la privacidad de nuestros usuarios en todo momento.</p>
            </div>
          </div>
        </div>

        <div className="legal-info">
          <h3>Fundamento Legal</h3>
          <p>Este sistema funciona de conformidad con la legislación colombiana que garantiza el derecho de petición y protege los datos personales de los ciudadanos.</p>
          <ul>
            <li><strong>Constitución Política de Colombia:</strong> Artículo 23 - Derecho de Petición</li>
            <li><strong>Ley 1437 de 2011:</strong> Código de Procedimiento Administrativo y de lo Contencioso Administrativo</li>
            <li><strong>Ley 1581 de 2012:</strong> Protección de datos personales</li>
            <li><strong>Decreto 1377 de 2013:</strong> Regulación de la protección de datos</li>
          </ul>
        </div>
      </section>
    </>
  );
}

export default QuienesSomos;
