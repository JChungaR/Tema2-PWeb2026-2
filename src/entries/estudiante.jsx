
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import {
    BrowserRouter,
    Routes,
    Route,
    Outlet,
    Navigate
} from 'react-router-dom';

// Estilos globales
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Componentes parciales
import Navbar from '../partials/Navbar.jsx';
import FooterEstudianteEsp from '../partials/FooterEstudianteEsp.jsx';

// Páginas del estudiante
import MiCuentaPage from '../pages/Estudiante/MiCuentaPage.jsx';
import DisponibilidadPage from '../pages/Estudiante/DisponibilidadPage.jsx';
import ConfirmacionReserva from '../pages/reservas/ConfirmacionReserva.jsx';
import { MisReservas } from '../pages/reservas/MisReservas.jsx';
import { DetalleReserva } from '../pages/reservas/DetalleReserva.jsx';

import MisIncidenciasPage from '../pages/Estudiante/MisIncidenciasPage.jsx';
import ReportarIncidenciaPage from '../pages/Estudiante/ReportarIncidenciaPage.jsx';
import MisIncidenciasPage from '../pages/Estudiante/MisIncidenciasPage.jsx';
import ReportarIncidenciaPage from '../pages/Estudiante/ReportarIncidenciaPage.jsx';
import DetalleIncidenciaPage from '../pages/Estudiante/DetalleIncidenciaPage.jsx';


// ========================================
// LAYOUT PRINCIPAL
// ========================================

function EstudianteLayout() {

    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {

        fetch('/api/session')
            .then(response => {
                if (!response.ok) {
                    throw new Error('No se pudo obtener la sesión');
                }

                return response.json();
            })
            .then(resultado => {
                if (resultado.success) {
                    setUsuario(resultado.data.user);
                }
            })
            .catch(error => {
                console.error('Error al obtener usuario:', error);
            })
            .finally(() => {
                setCargando(false);
            });

    }, []);

    if (cargando) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100">
                <p>Cargando información del usuario...</p>
            </div>
        );
    }

    if (!usuario) {
        window.location.href = '/sign-in';
        return null;
    }

    return (
        <div className="flex-grow-1 d-flex flex-column bg-light">

            <Navbar user={usuario} />

            <main className="p-4 flex-grow-1">

                <Outlet context={{ usuario, setUsuario }} />

            </main>

            <FooterEstudianteEsp />

        </div>
    );
}


// ========================================
// CONFIGURACIÓN DE RUTAS
// ========================================

function App() {

    return (
        <BrowserRouter>

            <Routes>

                <Route path="/estudiante" element={<EstudianteLayout />}>

                    <Route index element={<MisReservas />} />

                    <Route path="mis-reservas" element={<MisReservas />} />

                    <Route path="detalle" element={<DetalleReserva />} />

                    <Route path="detalle/:id" element={<DetalleReserva />} />

                    <Route path="confirmacion" element={<ConfirmacionReserva />} />

                    <Route path="confirmacion-reserva" element={<ConfirmacionReserva />} />

                    <Route path="mi-cuenta" element={<MiCuentaPage />} />

                    <Route path="mis-incidencias" element={<MisIncidenciasPage />} />

                    <Route path="reportar-incidencia" element={<ReportarIncidenciaPage />} /> 

                    <Route path="disponibilidad" element={<DisponibilidadPage />} />

                    <Route path="incidencias/:id" element={<DetalleIncidenciaPage />} /> 

                </Route>

                <Route path="/" element={<Navigate to="/estudiante" replace />} />

                <Route path="*" element={<Navigate to="/estudiante" replace />} />

            </Routes>

        </BrowserRouter>
    );
}


// ========================================
// MONTAJE EN EL DOM
// ========================================

const container = document.getElementById('root');

if (container) {

    ReactDOM.createRoot(container).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );

}
