
// src/pages/Estudiante/MiCuentaPage.jsx

import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import './MiCuentaPage.css';

const CARRERAS = [
    'Ingeniería de Sistemas',
    'Ingeniería Industrial',
    'Ingeniería Civil',
    'Administración',
    'Comunicación',
    'Derecho',
    'Psicología'
];

const CICLOS = [
    'Primero',
    'Segundo',
    'Tercero',
    'Cuarto',
    'Quinto',
    'Sexto',
    'Séptimo',
    'Octavo',
    'Noveno',
    'Décimo'
];

const PASSWORD_INICIAL = {
    actual: '',
    nueva: '',
    confirmar: ''
};

export default function MiCuentaPage({
    semana = '14/09 – 19/09',
    horasUsadas = 5,
    horasMaximas = 8,
    inasistencias = 1
}) {
    const { usuario, setUsuario } = useOutletContext();

    // ========================================
    // ESTADOS
    // ========================================

    const [datos, setDatos] = useState({
        nombres: '',
        apellidos: '',
        carrera: '',
        ciclo: ''
    });

    const [datosGuardados, setDatosGuardados] = useState({
        nombres: '',
        apellidos: '',
        carrera: '',
        ciclo: ''
    });

    const [erroresDatos, setErroresDatos] = useState({});
    const [mensajeDatos, setMensajeDatos] = useState(null);
    const [guardandoDatos, setGuardandoDatos] = useState(false);

    const [password, setPassword] = useState(PASSWORD_INICIAL);
    const [erroresPassword, setErroresPassword] = useState({});
    const [mensajePassword, setMensajePassword] = useState(null);
    const [actualizandoPassword, setActualizandoPassword] = useState(false);

    // ========================================
    // CARGAR DATOS DEL USUARIO
    // ========================================

    useEffect(() => {
        if (!usuario) return;

        const cicloTexto = usuario.ciclo
            ? CICLOS[usuario.ciclo - 1] || ''
            : '';

        const datosUsuario = {
            nombres: usuario.nombres || '',
            apellidos: usuario.apellidos || '',
            carrera: usuario.carrera || '',
            ciclo: cicloTexto
        };

        setDatos(datosUsuario);
        setDatosGuardados(datosUsuario);
    }, [usuario]);

    const correo = usuario?.correo || '';
    const codigo = usuario?.codigo || '';

    const porcentajeUso = horasMaximas > 0
        ? Math.min(100, Math.round((horasUsadas / horasMaximas) * 100))
        : 0;

    // ========================================
    // DATOS PERSONALES
    // ========================================

    function actualizarDato(e) {
        const { name, value } = e.target;

        setDatos(actual => ({
            ...actual,
            [name]: value
        }));

        setErroresDatos(actuales => ({
            ...actuales,
            [name]: ''
        }));

        setMensajeDatos(null);
    }

    function descartarCambios() {
        setDatos(datosGuardados);
        setErroresDatos({});
        setMensajeDatos(null);
    }

    async function guardarDatos(e) {
        e.preventDefault();

        const errores = {};

        if (!datos.nombres.trim()) {
            errores.nombres = 'Ingresa tus nombres.';
        }

        if (!datos.apellidos.trim()) {
            errores.apellidos = 'Ingresa tus apellidos.';
        }

        if (!datos.carrera) {
            errores.carrera = 'Selecciona tu carrera.';
        }

        if (!datos.ciclo) {
            errores.ciclo = 'Selecciona tu ciclo.';
        }

        setErroresDatos(errores);

        if (Object.keys(errores).length > 0) {
            setMensajeDatos({
                tipo: 'error',
                texto: 'Revisa los campos señalados antes de guardar.'
            });
            return;
        }

        const cicloNumero = CICLOS.indexOf(datos.ciclo) + 1;

        const datosEnviar = {
            nombres: datos.nombres.trim(),
            apellidos: datos.apellidos.trim(),
            carrera: datos.carrera,
            ciclo: cicloNumero
        };

        try {
            setGuardandoDatos(true);

            const respuesta = await fetch('/api/session', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datosEnviar)
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.message || 'No se pudieron guardar los cambios.'
                );
            }

            const usuarioActualizado = resultado.data.user;

            // Actualizar el usuario compartido con el Navbar.
            setUsuario(usuarioActualizado);

            const datosActualizados = {
                nombres: usuarioActualizado.nombres || '',
                apellidos: usuarioActualizado.apellidos || '',
                carrera: usuarioActualizado.carrera || '',
                ciclo: usuarioActualizado.ciclo
                    ? CICLOS[usuarioActualizado.ciclo - 1] || ''
                    : ''
            };

            setDatos(datosActualizados);
            setDatosGuardados(datosActualizados);

            setMensajeDatos({
                tipo: 'exito',
                texto: 'Cambios guardados correctamente.'
            });

        } catch (error) {
            console.error('Error al guardar los datos:', error);

            setMensajeDatos({
                tipo: 'error',
                texto: error.message
            });

        } finally {
            setGuardandoDatos(false);
        }
    }

    // ========================================
    // CAMBIAR CONTRASEÑA
    // ========================================

    function actualizarPassword(e) {
        const { name, value } = e.target;

        setPassword(actual => ({
            ...actual,
            [name]: value
        }));

        setErroresPassword(actuales => ({
            ...actuales,
            [name]: ''
        }));

        setMensajePassword(null);
    }

    async function actualizarContrasena(e) {
        e.preventDefault();

        const errores = {};

        if (!password.actual) {
            errores.actual = 'Ingresa tu contraseña actual.';
        }

        if (
            password.nueva.length < 8 ||
            !/[A-Z]/.test(password.nueva) ||
            !/[0-9]/.test(password.nueva)
        ) {
            errores.nueva =
                'Usa mínimo 8 caracteres, una mayúscula y un número.';
        } else if (password.nueva === password.actual) {
            errores.nueva =
                'La nueva contraseña debe ser distinta de la actual.';
        }

        if (!password.confirmar) {
            errores.confirmar = 'Confirma tu nueva contraseña.';
        } else if (password.confirmar !== password.nueva) {
            errores.confirmar = 'Las contraseñas no coinciden.';
        }

        setErroresPassword(errores);

        if (Object.keys(errores).length > 0) {
            setMensajePassword({
                tipo: 'error',
                texto: 'Revisa los campos señalados antes de actualizar.'
            });
            return;
        }

        try {
            setActualizandoPassword(true);

            const respuesta = await fetch('/api/session/password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(password)
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.message || 'No se pudo actualizar la contraseña.'
                );
            }

            setPassword({ ...PASSWORD_INICIAL });
            setErroresPassword({});

            setMensajePassword({
                tipo: 'exito',
                texto: 'Contraseña actualizada correctamente.'
            });

        } catch (error) {
            console.error('Error al actualizar contraseña:', error);

            setMensajePassword({
                tipo: 'error',
                texto: error.message
            });

        } finally {
            setActualizandoPassword(false);
        }
    }

    // ========================================
    // INTERFAZ
    // ========================================

    return (
        <div className="cuenta-page">

            <div className="cuenta-header">
                <div>
                    <h1>Mi cuenta</h1>
                    <p>Administra tu información personal y tus preferencias.</p>
                </div>
            </div>

            {/* DATOS PERSONALES */}

            <section className="cuenta-card">
                <div className="cuenta-card-header">
                    <div>
                        <h2>Datos personales</h2>
                        <p>Consulta y actualiza tu información personal.</p>
                    </div>
                </div>

                <form onSubmit={guardarDatos}>
                    <div className="cuenta-grid">

                        <div className="cuenta-campo">
                            <label htmlFor="nombres">Nombres</label>
                            <input
                                id="nombres"
                                name="nombres"
                                type="text"
                                value={datos.nombres}
                                onChange={actualizarDato}
                            />
                            {erroresDatos.nombres && (
                                <span className="cuenta-error">
                                    {erroresDatos.nombres}
                                </span>
                            )}
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="apellidos">Apellidos</label>
                            <input
                                id="apellidos"
                                name="apellidos"
                                type="text"
                                value={datos.apellidos}
                                onChange={actualizarDato}
                            />
                            {erroresDatos.apellidos && (
                                <span className="cuenta-error">
                                    {erroresDatos.apellidos}
                                </span>
                            )}
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="correo">Correo institucional</label>
                            <input
                                id="correo"
                                type="email"
                                value={correo}
                                readOnly
                            />
                            <small>No puedes modificar tu correo institucional.</small>
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="codigo">Código de estudiante</label>
                            <input
                                id="codigo"
                                type="text"
                                value={codigo}
                                readOnly
                            />
                            <small>Tu código es asignado automáticamente.</small>
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="carrera">Carrera</label>
                            <select
                                id="carrera"
                                name="carrera"
                                value={datos.carrera}
                                onChange={actualizarDato}
                            >
                                <option value="">Selecciona tu carrera</option>
                                {CARRERAS.map(carrera => (
                                    <option key={carrera} value={carrera}>
                                        {carrera}
                                    </option>
                                ))}
                            </select>
                            {erroresDatos.carrera && (
                                <span className="cuenta-error">
                                    {erroresDatos.carrera}
                                </span>
                            )}
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="ciclo">Ciclo académico</label>
                            <select
                                id="ciclo"
                                name="ciclo"
                                value={datos.ciclo}
                                onChange={actualizarDato}
                            >
                                <option value="">Selecciona tu ciclo</option>
                                {CICLOS.map(ciclo => (
                                    <option key={ciclo} value={ciclo}>
                                        {ciclo}
                                    </option>
                                ))}
                            </select>
                            {erroresDatos.ciclo && (
                                <span className="cuenta-error">
                                    {erroresDatos.ciclo}
                                </span>
                            )}
                        </div>

                    </div>

                    {mensajeDatos && (
                        <div className={`cuenta-mensaje cuenta-mensaje-${mensajeDatos.tipo}`}>
                            {mensajeDatos.texto}
                        </div>
                    )}

                    <div className="cuenta-acciones">
                        <button
                            type="button"
                            className="cuenta-btn cuenta-btn-secundario"
                            onClick={descartarCambios}
                            disabled={guardandoDatos}
                        >
                            Descartar cambios
                        </button>

                        <button
                            type="submit"
                            className="cuenta-btn cuenta-btn-principal"
                            disabled={guardandoDatos}
                        >
                            {guardandoDatos ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </div>
                </form>
            </section>

            {/* CAMBIAR CONTRASEÑA */}

            <section className="cuenta-card">
                <div className="cuenta-card-header">
                    <div>
                        <h2>Cambiar contraseña</h2>
                        <p>
                            Actualiza tu contraseña periódicamente para
                            mantener segura tu cuenta.
                        </p>
                    </div>
                </div>

                <form onSubmit={actualizarContrasena}>
                    <div className="cuenta-grid cuenta-grid-password">

                        <div className="cuenta-campo cuenta-campo-completo">
                            <label htmlFor="password-actual">
                                Contraseña actual
                            </label>
                            <input
                                id="password-actual"
                                name="actual"
                                type="password"
                                value={password.actual}
                                onChange={actualizarPassword}
                                autoComplete="current-password"
                            />
                            {erroresPassword.actual && (
                                <span className="cuenta-error">
                                    {erroresPassword.actual}
                                </span>
                            )}
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="password-nueva">
                                Nueva contraseña
                            </label>
                            <input
                                id="password-nueva"
                                name="nueva"
                                type="password"
                                value={password.nueva}
                                onChange={actualizarPassword}
                                autoComplete="new-password"
                            />
                            {erroresPassword.nueva && (
                                <span className="cuenta-error">
                                    {erroresPassword.nueva}
                                </span>
                            )}
                        </div>

                        <div className="cuenta-campo">
                            <label htmlFor="password-confirmar">
                                Confirmar nueva contraseña
                            </label>
                            <input
                                id="password-confirmar"
                                name="confirmar"
                                type="password"
                                value={password.confirmar}
                                onChange={actualizarPassword}
                                autoComplete="new-password"
                            />
                            {erroresPassword.confirmar && (
                                <span className="cuenta-error">
                                    {erroresPassword.confirmar}
                                </span>
                            )}
                        </div>

                    </div>

                    <p className="cuenta-ayuda-password">
                        La contraseña debe tener al menos 8 caracteres,
                        una letra mayúscula y un número.
                    </p>

                    {mensajePassword && (
                        <div className={`cuenta-mensaje cuenta-mensaje-${mensajePassword.tipo}`}>
                            {mensajePassword.texto}
                        </div>
                    )}

                    <div className="cuenta-acciones">
                        <button
                            type="submit"
                            className="cuenta-btn cuenta-btn-principal"
                            disabled={actualizandoPassword}
                        >
                            {actualizandoPassword
                                ? 'Actualizando...'
                                : 'Actualizar contraseña'}
                        </button>
                    </div>
                </form>
            </section>

            {/* USO DE LA SEMANA */}

            <section className="cuenta-card">
                <div className="cuenta-card-header">
                    <div>
                        <h2>Uso de la semana</h2>
                        <p>Resumen de tu actividad durante la semana actual.</p>
                    </div>

                    <span className="cuenta-semana">
                        {semana}
                    </span>
                </div>

                <div className="cuenta-estadisticas">

                    <div className="cuenta-estadistica">
                        <span className="cuenta-estadistica-label">
                            Horas utilizadas
                        </span>
                        <strong>
                            {horasUsadas}
                            <small> / {horasMaximas} horas</small>
                        </strong>
                    </div>

                    <div className="cuenta-estadistica">
                        <span className="cuenta-estadistica-label">
                            Inasistencias
                        </span>
                        <strong>{inasistencias}</strong>
                    </div>

                </div>

                <div className="cuenta-progreso">
                    <div className="cuenta-progreso-info">
                        <span>Uso de horas semanales</span>
                        <strong>{porcentajeUso}%</strong>
                    </div>

                    <div className="cuenta-barra">
                        <div
                            className="cuenta-barra-uso"
                            style={{ width: `${porcentajeUso}%` }}
                        />
                    </div>
                </div>
            </section>

        </div>
    );
}
