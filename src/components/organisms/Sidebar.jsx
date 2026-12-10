import { NavLink, Link } from 'react-router-dom';

export const Sidebar = ({ links }) => {
  return (
    <nav
      aria-label="Navegación del panel"
      className="nav flex-column p-3 h-100 sidebar-wrapper sidebar-container bg-dark text-white"
    >
      <div className="mb-4 px-2 sidebar-brand">
        <img className="sidebar-logo-img" src="/logo.jpg" alt="Logo San Marcos" />
        <h5 className="fw-bold mb-0 text-white">Panel de Control</h5>
        <small className="text-white-50">Veterinaria</small>
      </div>

      <div className="flex-grow-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `nav-link mb-2 sidebar-link text-white ${isActive ? 'active' : ''}`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>

      <hr className="text-secondary opacity-25" />

      <div className="d-flex flex-column gap-2">
        <Link to="/" className="btn btn-sm text-start btn-public">
          🌐 Ir al sitio público
        </Link>
        <Link to="/logout" className="btn btn-sm text-start btn-logout">
          🚪 Cerrar Sesión
        </Link>
      </div>
    </nav>
  );
};