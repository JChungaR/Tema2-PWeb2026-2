import sequelize from '../../configs/database.js';

import Rol from './rol.js';
import Usuario from './usuario.js';
import Espacio from './espacio.js';
import Equipamiento from './equipamiento.js';
import EspacioEquipamiento from './espacio_equipamiento.js';
import HorarioAtencion from './horario_atencion.js';
import BloqueHorario from './bloque_horario.js';
import Reserva from './reserva.js';
import InvitadoReserva from './invitado_reserva.js';
import HistorialReserva from './historial_reserva.js';
import Incidencia from './incidencia.js';
import IncidenciaEquipamiento from './incidencia_equipamiento.js';
import SeguimientoIncidencia from './seguimiento_incidencia.js';
import BloqueoMantenimiento from './bloqueo_mantenimiento.js';
import HistorialEstadoEspacio from './historial_estado_espacio.js';

// Usuario y Rol
Rol.hasMany(Usuario, { foreignKey: 'id_rol' });
Usuario.belongsTo(Rol, { foreignKey: 'id_rol' });

// Espacio y equipamiento
Espacio.belongsToMany(Equipamiento, {
    through: EspacioEquipamiento,
    foreignKey: 'id_espacio',
    otherKey: 'id_equipamiento'
});
Equipamiento.belongsToMany(Espacio, {
    through: EspacioEquipamiento,
    foreignKey: 'id_equipamiento',
    otherKey: 'id_espacio'
});

Espacio.hasMany(EspacioEquipamiento, { foreignKey: 'id_espacio' });
EspacioEquipamiento.belongsTo(Espacio, { foreignKey: 'id_espacio' });
Equipamiento.hasMany(EspacioEquipamiento, { foreignKey: 'id_equipamiento' });
EspacioEquipamiento.belongsTo(Equipamiento, { foreignKey: 'id_equipamiento' });

// Horarios y bloques
Espacio.hasMany(HorarioAtencion, { foreignKey: 'id_espacio' });
HorarioAtencion.belongsTo(Espacio, { foreignKey: 'id_espacio' });

Espacio.hasMany(BloqueHorario, { foreignKey: 'id_espacio' });
BloqueHorario.belongsTo(Espacio, { foreignKey: 'id_espacio' });

// Reservas
Usuario.hasMany(Reserva, { foreignKey: 'id_usuario' });
Reserva.belongsTo(Usuario, { foreignKey: 'id_usuario' });

BloqueHorario.hasOne(Reserva, { foreignKey: 'id_bloque' });
Reserva.belongsTo(BloqueHorario, { foreignKey: 'id_bloque' });

Reserva.belongsToMany(Usuario, {
    through: InvitadoReserva,
    foreignKey: 'id_reserva',
    otherKey: 'id_usuario',
    as: 'invitados'
});
Usuario.belongsToMany(Reserva, {
    through: InvitadoReserva,
    foreignKey: 'id_usuario',
    otherKey: 'id_reserva',
    as: 'reservasComoInvitado'
});

Reserva.hasMany(HistorialReserva, { foreignKey: 'id_reserva' });
HistorialReserva.belongsTo(Reserva, { foreignKey: 'id_reserva' });

Usuario.hasMany(HistorialReserva, { foreignKey: 'id_usuario' });
HistorialReserva.belongsTo(Usuario, { foreignKey: 'id_usuario' });

// Incidencias
Espacio.hasMany(Incidencia, { foreignKey: 'id_espacio' });
Incidencia.belongsTo(Espacio, { foreignKey: 'id_espacio' });

Usuario.hasMany(Incidencia, {
    foreignKey: 'id_usuario_reporta',
    as: 'incidenciasReportadas'
});
Incidencia.belongsTo(Usuario, {
    foreignKey: 'id_usuario_reporta',
    as: 'reportante'
});

BloqueHorario.hasMany(Incidencia, { foreignKey: 'id_bloque' });
Incidencia.belongsTo(BloqueHorario, { foreignKey: 'id_bloque' });

Incidencia.belongsToMany(Equipamiento, {
    through: IncidenciaEquipamiento,
    foreignKey: 'id_incidencia',
    otherKey: 'id_equipamiento'
});
Equipamiento.belongsToMany(Incidencia, {
    through: IncidenciaEquipamiento,
    foreignKey: 'id_equipamiento',
    otherKey: 'id_incidencia'
});

Incidencia.hasMany(SeguimientoIncidencia, { foreignKey: 'id_incidencia' });
SeguimientoIncidencia.belongsTo(Incidencia, { foreignKey: 'id_incidencia' });

Usuario.hasMany(SeguimientoIncidencia, { foreignKey: 'id_usuario' });
SeguimientoIncidencia.belongsTo(Usuario, { foreignKey: 'id_usuario' });

// Bloqueos de mantenimiento
Espacio.hasMany(BloqueoMantenimiento, { foreignKey: 'id_espacio' });
BloqueoMantenimiento.belongsTo(Espacio, { foreignKey: 'id_espacio' });

Usuario.hasMany(BloqueoMantenimiento, {
    foreignKey: 'id_encargado',
    as: 'bloqueosRegistrados'
});
BloqueoMantenimiento.belongsTo(Usuario, {
    foreignKey: 'id_encargado',
    as: 'encargado'
});

// Historial de cambios de estado del espacio
Espacio.hasMany(HistorialEstadoEspacio, { foreignKey: 'id_espacio' });
HistorialEstadoEspacio.belongsTo(Espacio, { foreignKey: 'id_espacio' });
Usuario.hasMany(HistorialEstadoEspacio, { foreignKey: 'id_usuario' });
HistorialEstadoEspacio.belongsTo(Usuario, { foreignKey: 'id_usuario' });

export {
    sequelize,
    Rol,
    Usuario,
    Espacio,
    Equipamiento,
    EspacioEquipamiento,
    HorarioAtencion,
    BloqueHorario,
    Reserva,
    InvitadoReserva,
    HistorialReserva,
    Incidencia,
    IncidenciaEquipamiento,
    SeguimientoIncidencia,
    BloqueoMantenimiento,
    HistorialEstadoEspacio
};

export default {
    sequelize,
    Rol,
    Usuario,
    Espacio,
    Equipamiento,
    EspacioEquipamiento,
    HorarioAtencion,
    BloqueHorario,
    Reserva,
    InvitadoReserva,
    HistorialReserva,
    Incidencia,
    IncidenciaEquipamiento,
    SeguimientoIncidencia,
    BloqueoMantenimiento,
    HistorialEstadoEspacio
};
