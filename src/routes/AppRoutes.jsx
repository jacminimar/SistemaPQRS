import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ScrollToTop from '../components/ScrollToTop';
import Home from '../pages/Home';
import Registro from '../pages/Registro';
import Login from '../pages/Login';
import CrearPQRS from '../pages/CrearPQRS';
import Contacto from '../pages/Contacto';
import Suscripcion from '../pages/Suscripcion';
import QuienesSomos from '../pages/QuienesSomos';
import Usuarios from '../pages/Usuarios';
import LoginFuncionario from '../pages/funcionario/LoginFuncionario';
import DashboardFuncionario from '../pages/funcionario/DashboardFuncionario';
import AdminConsole from '../pages/funcionario/AdminConsole';

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Header />
      <main className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/login" element={<Login />} />
          <Route path="/crear-pqrs" element={<CrearPQRS />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/quienes-somos" element={<QuienesSomos />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/suscripcion" element={<Suscripcion />} />
          <Route path="/funcionario/login" element={<LoginFuncionario />} />
          <Route path="/funcionario" element={<DashboardFuncionario />} />
          <Route path="/funcionario/admin" element={<AdminConsole />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

export default AppRoutes;
