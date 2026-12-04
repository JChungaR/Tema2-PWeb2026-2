import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBoxesStacked,
  faBuilding,
  faCalendarCheck,
  faTriangleExclamation,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import '../pages/PlantillaCSS.css';
import '../partials/Navbar.css';
import './admin.css';
import DashboardPage from '../pages/DashboardPage';
import AdminResourcePage from '../pages/AdminResourcePage';
import FooterEstudianteEsp from '../partials/FooterEstudianteEsp';

const resources = {
  usuarios: {
    title: 'Usuarios',
    description: 'Cuentas registradas y estado de acceso al sistema.',
    endpoint: '/api/v1/usuarios',
    icon: faUsers,
    columns: [
      { key: 'id_usuario', label: 'ID' }, { key: 'nombres', label: 'Nombres' },
      { key: 'apellidos', label: 'Apellidos' }, { key: 'correo', label: 'Correo' },
      { key: 'Rol.nombre', label: 'Rol' }, { key: 'estado', label: 'Estado', badge: true }
    ]
  },
  espacios: {
    title: 'Espacios',
    description: 'Ambientes disponibles en las sedes de la universidad.',
    endpoint: '/api/v1/espacios',
    icon: faBuilding,
    columns: [
      { key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' },
      { key: 'tipo', label: 'Tipo' }, { key: 'sede', label: 'Sede' },
      { key: 'aforo', label: 'Aforo' }, { key: 'estado', label: 'Estado', badge: true }
    ]
  },
  reservas: {
    title: 'Reservas',
    description: 'Reservas creadas y su estado actual.',
    endpoint: '/api/v1/reservas',
    icon: faCalendarCheck,
    columns: [
      { key: 'codigo_reserva', label: 'Código' }, { key: 'Usuario.correo', label: 'Usuario' },
      { key: 'motivo', label: 'Motivo' }, { key: 'cantidad_asistentes', label: 'Asistentes' },
      { key: 'fecha_creacion', label: 'Creada' }, { key: 'estado', label: 'Estado', badge: true }
    ]
  },
  incidencias: {
    title: 'Incidencias',
    description: 'Reportes operativos registrados sobre los espacios.',
    endpoint: '/api/v1/incidencias',
    icon: faTriangleExclamation,
    columns: [
      { key: 'codigo', label: 'Código' }, { key: 'tipo', label: 'Tipo' },
      { key: 'Espacio.nombre', label: 'Espacio' }, { key: 'reportante.correo', label: 'Reportado por' },
      { key: 'fecha_detectada', label: 'Detectada' }, { key: 'estado', label: 'Estado', badge: true }
    ]
  },
  equipamientos: {
    title: 'Equipamiento',
    description: 'Catálogo de recursos asignables a los espacios.',
    endpoint: '/api/v1/equipamientos',
    icon: faBoxesStacked,
    columns: [{ key: 'id_equipamiento', label: 'ID' }, { key: 'nombre', label: 'Nombre' }]
  }
};

const navigation = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/usuarios', label: 'Usuarios' },
  { to: '/admin/espacios', label: 'Espacios' },
  { to: '/admin/reservas', label: 'Reservas' },
  { to: '/admin/incidencias', label: 'Incidencias' },
  { to: '/admin/equipamientos', label: 'Equipamiento' }
];

function AdminNavbar({ user }) {
  const fullName = `${user.nombres || ''} ${user.apellidos || ''}`.trim() || 'Administrador';
  const parts = fullName.split(/\s+/);
  const initials = `${parts[0]?.[0] || 'A'}${parts.length > 1 ? parts.at(-1)[0] : ''}`.toUpperCase();

  return (
    <nav className="navbar navbar-expand-xl navbar-custom py-3">
      <div className="container">
        <a className="navbar-brand fw-bold fs-4 me-4 d-flex align-items-center" href="/admin">
          <span className="brand-verde">Reserva</span><span className="brand-tinta">UL</span>
        </a>

        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse"
          data-bs-target="#adminNavbarContent" aria-controls="adminNavbarContent"
          aria-expanded="false" aria-label="Abrir menú">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="adminNavbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-xl-0 gap-1">
            {navigation.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink to={item.to} end={item.end}
                  className={({ isActive }) => `nav-link nav-link-custom${isActive ? ' active' : ''}`}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex align-items-center mt-3 mt-xl-0 ms-auto admin-profile">
            <span className="badge badge-rol rounded-2 me-3 px-3 py-2 font-monospace">
              {user.Rol?.nombre || 'Administrador'}
            </span>
            <div className="avatar-iniciales rounded-circle d-flex align-items-center justify-content-center me-2">
              {initials}
            </div>
            <div className="dropdown">
              <a className="nav-link dropdown-toggle brand-tinta fw-semibold p-0 d-flex align-items-center"
                href="#" id="adminUserMenu" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                {fullName}
              </a>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm dropdown-menu-custom mt-2"
                aria-labelledby="adminUserMenu">
                <li><span className="dropdown-item-text small text-muted">Panel administrativo</span></li>
                <li><hr className="dropdown-divider my-1" /></li>
                <li><a className="dropdown-item dropdown-item-danger" href="/logout">Cerrar sesión</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function AdminLayout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/session')
      .then((response) => {
        if (!response.ok) throw new Error('Sesión no disponible');
        return response.json();
      })
      .then((body) => setUser(body?.data?.user || null))
      .catch(() => { window.location.href = '/sign-in'; })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-loading">Cargando panel administrativo…</div>;
  if (!user) return null;

  return (
    <div className="admin-shell flex-grow-1 d-flex flex-column">
      <AdminNavbar user={user} />
      <main className="admin-main flex-grow-1"><Outlet /></main>
      <FooterEstudianteEsp />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          {Object.entries(resources).map(([path, resource]) => (
            <Route key={path} path={path} element={<AdminResourcePage {...resource} />} />
          ))}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

const container = document.getElementById('root');
if (container) ReactDOM.createRoot(container).render(<React.StrictMode><App /></React.StrictMode>);
