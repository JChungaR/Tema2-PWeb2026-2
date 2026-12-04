
import { Router } from 'express';

import * as admins from '../controllers/admin_controllers.js';
import * as student from '../controllers/student_controllers.js';
import * as enterpriseEsp from '../controllers/enterpriseEsp_controllers.js';
import * as nationApis from '../apis/nations_apis.js';

import * as usuarioApi from '../apis/usuario_api.js';
import * as rolApi from '../apis/rol_api.js';
import * as espacioApi from '../apis/espacio_api.js';
import * as equipamientoApi from '../apis/equipamiento_api.js';
import * as espacioEquipamientoApi from '../apis/espacio_equipamiento_api.js';
import * as horarioApi from '../apis/horario_atencion_api.js';
import * as bloqueApi from '../apis/bloque_horario_api.js';
import * as reservaApi from '../apis/reserva_api.js';
import * as invitadoApi from '../apis/invitado_reserva_api.js';
import * as historialApi from '../apis/historial_reserva_api.js';
import * as incidenciaApi from '../apis/incidencia_api.js';
import * as incidenciaEquipamientoApi from '../apis/incidencia_equipamiento_api.js';
import * as seguimientoApi from '../apis/seguimiento_incidencia_api.js';
import * as bloqueoApi from '../apis/bloqueo_mantenimiento_api.js';
import * as enterpriseEspacioApi from '../apis/enterprise_espacio_api.js';
import * as enterpriseOperacionApi from '../apis/enterprise_operacion_api.js';
import * as incidenciaEstudianteApi from '../apis/incidencia_estudiante.js';
  
import {
    requireAuth,
    soloRolAdministrador,
    soloRolEncargado,
    soloRolEstudiante
} from '../../configs/middlewares.js';

const router = Router();

// =====================================================
// API ENTERPRISE - OPERACION DIARIA
// =====================================================

router.get('/api/v1/enterprise/operacion/espacios', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.listarEspacios);
router.get('/api/v1/enterprise/operacion/reservas', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.listarReservas);
router.get('/api/v1/enterprise/operacion/reservas/:id', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.obtenerReserva);
router.post('/api/v1/enterprise/operacion/reservas/:id/llegada', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.registrarLlegada);
router.post('/api/v1/enterprise/operacion/reservas/:id/inasistencia', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.registrarInasistencia);
router.post('/api/v1/enterprise/operacion/reservas/:id/cancelar', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.cancelarReserva);
router.get('/api/v1/enterprise/operacion/bloqueos', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.previsualizarBloqueo);
router.post('/api/v1/enterprise/operacion/bloqueos', requireAuth, soloRolEncargado,
    enterpriseOperacionApi.registrarBloqueo);

// =====================================================
// ADMIN - VISTAS
// =====================================================

router.get('/admin', requireAuth, soloRolAdministrador, admins.home);
router.get('/admin/players', requireAuth, soloRolAdministrador, admins.home);
router.get('/admin/teams', requireAuth, soloRolAdministrador, admins.home);
router.get('/admin/leagues', requireAuth, soloRolAdministrador, admins.home);
router.get('/admin/nations', requireAuth, soloRolAdministrador, admins.home);
router.get('/admin/catalogs', requireAuth, soloRolAdministrador, admins.home);

// =====================================================
// API NATIONS
// =====================================================

router.get('/api/v1/nations', nationApis.listNations);
router.get('/api/v1/nations/:id', nationApis.getNationById);
router.post('/api/v1/nations', nationApis.createNation);
router.put('/api/v1/nations/:id', nationApis.updateNation);
router.delete('/api/v1/nations/:id', nationApis.deleteNation);

// =====================================================
// API USUARIO
// =====================================================

router.get('/api/v1/usuarios', requireAuth, soloRolAdministrador,
    usuarioApi.listarUsuarios);

router.get('/api/v1/usuarios/:id', requireAuth, soloRolAdministrador,
    usuarioApi.obtenerUsuario);

router.get('/api/v1/usuarios/correo/:correo', requireAuth, soloRolAdministrador,
    usuarioApi.obtenerUsuarioPorCorreo);

router.post('/api/v1/usuarios', requireAuth, soloRolAdministrador,
    usuarioApi.crearUsuario);

router.put('/api/v1/usuarios/:id', requireAuth, soloRolAdministrador,
    usuarioApi.actualizarUsuario);

router.delete('/api/v1/usuarios/:id', requireAuth, soloRolAdministrador,
    usuarioApi.eliminarUsuario);

// =====================================================
// API ROL
// =====================================================

router.get('/api/v1/roles', requireAuth, soloRolAdministrador,
    rolApi.listarRoles);

router.get('/api/v1/roles/:id', requireAuth, soloRolAdministrador,
    rolApi.obtenerRol);

router.post('/api/v1/roles', requireAuth, soloRolAdministrador,
    rolApi.crearRol);

router.put('/api/v1/roles/:id', requireAuth, soloRolAdministrador,
    rolApi.actualizarRol);

router.delete('/api/v1/roles/:id', requireAuth, soloRolAdministrador,
    rolApi.eliminarRol);

// =====================================================
// API ESPACIO
// =====================================================

router.get('/api/v1/espacios', requireAuth,
    espacioApi.listarEspacios);

router.get('/api/v1/espacios/:id', requireAuth,
    espacioApi.obtenerEspacio);

router.post('/api/v1/espacios', requireAuth, soloRolAdministrador,
    espacioApi.crearEspacio);

router.put('/api/v1/espacios/:id', requireAuth, soloRolAdministrador,
    espacioApi.actualizarEspacio);

router.delete('/api/v1/espacios/:id', requireAuth, soloRolAdministrador,
    espacioApi.eliminarEspacio);

// =====================================================
// API EQUIPAMIENTO
// =====================================================

router.get('/api/v1/equipamientos', requireAuth, soloRolAdministrador,
    equipamientoApi.listarEquipamientos);

router.get('/api/v1/equipamientos/:id', requireAuth, soloRolAdministrador,
    equipamientoApi.obtenerEquipamiento);

router.post('/api/v1/equipamientos', requireAuth, soloRolAdministrador,
    equipamientoApi.crearEquipamiento);

router.put('/api/v1/equipamientos/:id', requireAuth, soloRolAdministrador,
    equipamientoApi.actualizarEquipamiento);

router.delete('/api/v1/equipamientos/:id', requireAuth, soloRolAdministrador,
    equipamientoApi.eliminarEquipamiento);

// =====================================================
// API ESPACIO-EQUIPAMIENTO
// =====================================================

router.get('/api/v1/espacio-equipamientos', requireAuth, soloRolAdministrador,
    espacioEquipamientoApi.listarAsignaciones);

router.get('/api/v1/espacio-equipamientos/:id_espacio/:id_equipamiento',
    requireAuth, soloRolAdministrador,
    espacioEquipamientoApi.obtenerAsignacion);

router.post('/api/v1/espacio-equipamientos', requireAuth, soloRolAdministrador,
    espacioEquipamientoApi.crearAsignacion);

router.put('/api/v1/espacio-equipamientos/:id_espacio/:id_equipamiento',
    requireAuth, soloRolAdministrador,
    espacioEquipamientoApi.actualizarAsignacion);

router.delete('/api/v1/espacio-equipamientos/:id_espacio/:id_equipamiento',
    requireAuth, soloRolAdministrador,
    espacioEquipamientoApi.eliminarAsignacion);

// =====================================================
// API HORARIO ATENCION
// =====================================================

router.get('/api/v1/horarios', requireAuth,
    horarioApi.listarHorarios);

router.get('/api/v1/horarios/:id', requireAuth,
    horarioApi.obtenerHorario);

router.get('/api/v1/espacios/:id_espacio/horarios', requireAuth,
    horarioApi.listarHorariosPorEspacio);

router.post('/api/v1/horarios', requireAuth, soloRolAdministrador,
    horarioApi.crearHorario);

router.put('/api/v1/horarios/:id', requireAuth, soloRolAdministrador,
    horarioApi.actualizarHorario);

router.delete('/api/v1/horarios/:id', requireAuth, soloRolAdministrador,
    horarioApi.eliminarHorario);

// =====================================================
// API BLOQUE HORARIO
// =====================================================

router.get('/api/v1/bloques', requireAuth,
    bloqueApi.listarBloques);

router.get('/api/v1/bloques/:id', requireAuth,
    bloqueApi.obtenerBloque);

router.get('/api/v1/bloques-disponibles', requireAuth,
    bloqueApi.listarBloquesPorEspacio);

router.post('/api/v1/bloques', requireAuth, soloRolAdministrador,
    bloqueApi.crearBloque);

router.put('/api/v1/bloques/:id', requireAuth, soloRolAdministrador,
    bloqueApi.actualizarBloque);

router.delete('/api/v1/bloques/:id', requireAuth, soloRolAdministrador,
    bloqueApi.eliminarBloque);

// =====================================================
// API RESERVA
// =====================================================

router.get('/api/v1/reservas', requireAuth, soloRolAdministrador,
    reservaApi.listarReservas);

router.get('/api/v1/reservas/:id', requireAuth,
    reservaApi.obtenerReserva);

router.get('/api/v1/usuarios/:id_usuario/reservas', requireAuth,
    reservaApi.listarReservasPorUsuario);

router.post('/api/v1/reservas', requireAuth,
    reservaApi.crearReserva);

router.put('/api/v1/reservas/:id', requireAuth,
    reservaApi.actualizarReserva);

router.post('/api/v1/reservas/:id/cancelar', requireAuth,
    reservaApi.cancelarReserva);

router.delete('/api/v1/reservas/:id', requireAuth, soloRolAdministrador,
    reservaApi.eliminarReserva);

// =====================================================
// API INVITADOS RESERVA
// =====================================================

router.get('/api/v1/invitados', requireAuth, soloRolAdministrador,
    invitadoApi.listarInvitados);

router.get('/api/v1/reservas/:id_reserva/invitados', requireAuth,
    invitadoApi.listarInvitadosPorReserva);

router.post('/api/v1/invitados', requireAuth,
    invitadoApi.crearInvitado);

router.delete('/api/v1/reservas/:id_reserva/invitados/:id_usuario',
    requireAuth, invitadoApi.eliminarInvitado);

// =====================================================
// API HISTORIAL RESERVA
// =====================================================

router.get('/api/v1/historiales', requireAuth, soloRolAdministrador,
    historialApi.listarHistoriales);

router.get('/api/v1/historiales/:id', requireAuth, soloRolAdministrador,
    historialApi.obtenerHistorial);

router.get('/api/v1/reservas/:id_reserva/historial', requireAuth,
    historialApi.listarHistorialPorReserva);

router.post('/api/v1/historiales', requireAuth, soloRolAdministrador,
    historialApi.crearHistorial);

router.delete('/api/v1/historiales/:id', requireAuth, soloRolAdministrador,
    historialApi.eliminarHistorial);

// =====================================================
// API INCIDENCIA
// =====================================================

router.get('/api/v1/incidencias', requireAuth,
    incidenciaApi.listarIncidencias);

router.get('/api/v1/incidencias/:id', requireAuth,
    incidenciaApi.obtenerIncidencia);

router.get('/api/v1/incidencias/estado/:estado', requireAuth,
    incidenciaApi.listarIncidenciasPorEstado);

router.post('/api/v1/incidencias', requireAuth,
    incidenciaApi.crearIncidencia);

router.put('/api/v1/incidencias/:id', requireAuth, soloRolEncargado,
    incidenciaApi.actualizarIncidencia);

router.post('/api/v1/incidencias/:id/resolver', requireAuth, soloRolEncargado,
    incidenciaApi.resolverIncidencia);

router.delete('/api/v1/incidencias/:id', requireAuth, soloRolAdministrador,
    incidenciaApi.eliminarIncidencia);

// =====================================================
// API INCIDENCIA-EQUIPAMIENTO
// =====================================================

router.get('/api/v1/incidencia-equipamientos', requireAuth,
    soloRolAdministrador, incidenciaEquipamientoApi.listarRegistros);

router.get('/api/v1/incidencias/:id_incidencia/equipamientos',
    requireAuth, incidenciaEquipamientoApi.listarEquipamientosAfectados);

router.post('/api/v1/incidencia-equipamientos', requireAuth,
    soloRolEncargado, incidenciaEquipamientoApi.crearRegistro);

router.put('/api/v1/incidencia-equipamientos/:id_incidencia/:id_equipamiento',
    requireAuth, soloRolEncargado, incidenciaEquipamientoApi.actualizarRegistro);

router.delete('/api/v1/incidencia-equipamientos/:id_incidencia/:id_equipamiento',
    requireAuth, soloRolEncargado, incidenciaEquipamientoApi.eliminarRegistro);

// =====================================================
// API SEGUIMIENTO INCIDENCIA
// =====================================================

router.get('/api/v1/seguimientos', requireAuth, soloRolAdministrador,
    seguimientoApi.listarSeguimientos);

router.get('/api/v1/seguimientos/:id', requireAuth, soloRolAdministrador,
    seguimientoApi.obtenerSeguimiento);

router.get('/api/v1/incidencias/:id_incidencia/seguimientos',
    requireAuth, seguimientoApi.listarSeguimientosPorIncidencia);

router.post('/api/v1/seguimientos', requireAuth, soloRolEncargado,
    seguimientoApi.crearSeguimiento);

router.delete('/api/v1/seguimientos/:id', requireAuth, soloRolAdministrador,
    seguimientoApi.eliminarSeguimiento);

// =====================================================
// API BLOQUEO MANTENIMIENTO
// =====================================================

router.get('/api/v1/bloqueos', requireAuth, soloRolEncargado,
    bloqueoApi.listarBloqueos);

router.get('/api/v1/bloqueos/:id', requireAuth, soloRolEncargado,
    bloqueoApi.obtenerBloqueo);

router.get('/api/v1/espacios/:id_espacio/bloqueos', requireAuth,
    bloqueoApi.listarBloqueosPorEspacio);

router.post('/api/v1/bloqueos', requireAuth, soloRolEncargado,
    bloqueoApi.crearBloqueo);

router.put('/api/v1/bloqueos/:id', requireAuth, soloRolEncargado,
    bloqueoApi.actualizarBloqueo);

router.delete('/api/v1/bloqueos/:id', requireAuth, soloRolEncargado,
    bloqueoApi.eliminarBloqueo);

// =====================================================
// API CATÁLOGO DE ESPACIOS - ENCARGADO
// =====================================================

router.get('/api/v1/enterprise/espacios', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.listarEspacios);
router.get('/api/v1/enterprise/espacios/equipamientos', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.listarEquipamientos);
router.get('/api/v1/enterprise/espacios/:codigo', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.obtenerEspacio);
router.post('/api/v1/enterprise/espacios', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.crearEspacio);
router.put('/api/v1/enterprise/espacios/:codigo/equipamiento', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.guardarEquipamiento);
router.get('/api/v1/enterprise/espacios/:codigo/horarios', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.listarHorarios);
router.put('/api/v1/enterprise/espacios/:codigo/horarios', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.guardarHorarios);
router.put('/api/v1/enterprise/espacios/:codigo/estado', requireAuth, soloRolEncargado,
    enterpriseEspacioApi.cambiarEstado);

// =====================================================
// API INCIDENCIAS (HU-6)
// =====================================================

router.get('/api/v1/mis-incidencias', requireAuth, soloRolEstudiante,
    incidenciaEstudianteApi.listarMisIncidencias);
router.post('/api/v1/estudiante/incidencias', requireAuth, soloRolEstudiante,
    incidenciaEstudianteApi.crearIncidencia);
router.get('/api/v1/estudiante/incidencias/:id', requireAuth, soloRolEstudiante,
    incidenciaEstudianteApi.obtenerDetalleIncidencia);
router.post('/api/v1/estudiante/incidencias/:id/seguimientos', requireAuth, soloRolEstudiante,
    incidenciaEstudianteApi.agregarInformacion);
router.get('/api/v1/enterprise/incidencias', requireAuth, soloRolEncargado,
    incidenciaEstudianteApi.listarBandejaEncargado);
router.put('/api/v1/enterprise/incidencias/:id/estado', requireAuth, soloRolEncargado,
    incidenciaEstudianteApi.cambiarEstadoIncidencia);
router.post('/api/v1/enterprise/incidencias/:id/seguimientos', requireAuth, soloRolEncargado,
    incidenciaEstudianteApi.registrarSeguimientoEncargado);

// =====================================================
// VISTAS ESTUDIANTE
// =====================================================

router.get('/estudiante', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/mi-cuenta', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/confirmacion-reserva', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/mis-reservas', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/confirmacion', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/detalle', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/detalle/:id', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/disponibilidad', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/mis-incidencias', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/reportar-incidencia', requireAuth, soloRolEstudiante, student.home);
router.get('/estudiante/incidencias/:id', requireAuth, soloRolEstudiante, student.home);

// =====================================================
// VISTAS ENCARGADO
// =====================================================

router.get('/enterprise/espacios', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/bandeja', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/bloqueos', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/incidencias', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/incidencias/detalle/:codigo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/espacios/nuevo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/espacios/detalle/:codigo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/espacios/equipamiento/:codigo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/espacios/horario/:codigo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/espacios/estado/:codigo', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/bandeja/sin-reservas', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/bandeja/registro', requireAuth, soloRolEncargado, enterpriseEsp.espacios);
router.get('/enterprise/reservas/buscar', requireAuth, soloRolEncargado, enterpriseEsp.espacios);

export default router;
