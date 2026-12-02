
// src/entries/enterpriseEsp


import ReactDOM from 'react-dom/client'
import React, { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'


import Cabecera from '../partials/NavbarEnterprise'

import Sidebar from '../partials/Sidebar'
import Footer from '../partials/FooterEnterpriseEsp'


import './enterpriseEsp.css'



// ========================================
// PÁGINAS
// ========================================
import EspaciosPage from '../pages/EnterpriseEspacios/EspaciosPage'
import BandejaDelDiaPage from '../pages/EnterpriseEspacios/BandejaDelDiaPage'
import RegistroLlegadaPage from '../pages/EnterpriseEspacios/RegistroLlegadaPage';
import BloqueosPage from '../pages/EnterpriseEspacios/BloqueosPage'
import BusquedaReservasPage from '../pages/EnterpriseEspacios/BusquedaReservasPage';
import IncidenciasPage from '../pages/EnterpriseEspacios/IncidenciasPage'
import NuevoEspacioPage from '../pages/EnterpriseEspacios/NuevoEspacioPage'
import DetalleEspacioPage from '../pages/EnterpriseEspacios/DetalleEspacioPage'
import EquipamientoPage from '../pages/EnterpriseEspacios/EquipamientoPage'
import HorarioPage from '../pages/EnterpriseEspacios/HorarioPage'
import EstadoPage from '../pages/EnterpriseEspacios/EstadoPage' 

import DetalleIncidenciaPage from '../pages/EnterpriseEspacios/DetalleIncidenciaPage';
// ========================================
// LAYOUT DE ENTERPRISE
// ========================================

function EnterpriseLayout() {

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

        <>

            <Cabecera
                variant="enterprise"
                user={usuario}
            />

            <div className="enterprise-layout">

                <Sidebar />

                <main className="enterprise-content">

                    <Routes>

                        <Route
                            path="/"
                            element={<EspaciosPage />}
                        />

                        <Route
                            path="espacios"
                            element={<EspaciosPage />}
                        />

                        <Route
                            path="reservas/buscar"
                            element={<BusquedaReservasPage />}
                        />

                        <Route
                            path="espacios/nuevo"
                            element={<NuevoEspacioPage />}
                        />

                        <Route
                            path="espacios/detalle/:codigo"
                            element={<DetalleEspacioPage />}
                        />

                        <Route
                            path="espacios/estado/:codigo"
                            element={<EstadoPage />}
                        />

                        <Route
                            path="espacios/horario/:codigo"
                            element={<HorarioPage />}
                        />

                        <Route
                            path="espacios/equipamiento/:codigo"
                            element={<EquipamientoPage />}
                        />

                        <Route
                            path="bandeja"
                            element={<BandejaDelDiaPage />}
                        />

                        <Route
                            path="bandeja/sin-reservas"
                            element={<BandejaDelDiaPage empty={true} />}
                        />

                        <Route
                            path="bandeja/registro"
                            element={<RegistroLlegadaPage />}
                        />

                        <Route
                            path="bloqueos"
                            element={<BloqueosPage />}
                        />

                        <Route
                            path="incidencias"
                            element={<IncidenciasPage />}
                        />

                        <Route
                            path="incidencias/detalle/:codigo"
                            element={<DetalleIncidenciaPage />}
                        />

                    </Routes>

                </main>

            </div>

            <Footer />

        </>

    );

}


// ========================================
// MONTAJE
// ========================================

const container = document.getElementById('root')

if (container) {

  ReactDOM.createRoot(container).render(

    <React.StrictMode>

      <BrowserRouter>

        <Routes>

          <Route
            path="/enterprise/*"
            element={<EnterpriseLayout />}
          />

        </Routes>

      </BrowserRouter>

    </React.StrictMode>
  )
}
