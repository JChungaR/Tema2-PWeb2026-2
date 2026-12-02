import { Op, fn, col, where } from 'sequelize';
import {
    sequelize, Reserva, Usuario, BloqueHorario, Espacio, HistorialReserva,
    BloqueoMantenimiento
} from '../models/index.js';

const datosUsuario = ['id_usuario', 'nombres', 'apellidos', 'correo', 'codigo', 'inasistencias'];
const datosEspacio = ['id_espacio', 'codigo', 'nombre', 'sede', 'pabellon'];

const listarReservas = (sede, { id, fecha, texto, espacio, estado } = {}, transaction) => {
    const busqueda = texto && '%' + texto.replace(/[\\%_]/g, '\\$&') + '%';
    return Reserva.findAll({
        attributes: {
            exclude: ['hora_llegada'],
            include: [[fn('to_char', col('Reserva.hora_llegada'), 'HH24:MI'), 'hora_llegada_local']]
        },
        where: {
            ...(id && { id_reserva: id }),
            ...(estado && { estado }),
            ...(busqueda && {
                [Op.or]: [
                    { codigo_reserva: { [Op.iLike]: busqueda } },
                    { '$Usuario.codigo$': { [Op.iLike]: busqueda } },
                    where(fn('concat_ws', ' ', col('Usuario.nombres'), col('Usuario.apellidos')), {
                        [Op.iLike]: busqueda
                    })
                ]
            })
        },
        include: [
            { model: Usuario, attributes: datosUsuario },
            { model: Usuario, as: 'invitados', attributes: ['nombres', 'apellidos'], through: { attributes: [] } },
            {
                model: BloqueHorario,
                required: true,
                where: fecha ? { fecha } : undefined,
                include: [{
                    model: Espacio, required: true, attributes: datosEspacio,
                    where: { sede, ...(espacio && { codigo: espacio }) }
                }]
            },
            {
                model: HistorialReserva, separate: true, limit: 1,
                where: { accion: { [Op.in]: ['cancelacion', 'cancelacion_encargado', 'cancelacion_mantenimiento'] } },
                order: [['id_historial', 'DESC']]
            }
        ],
        order: [[BloqueHorario, 'fecha', 'DESC'], [BloqueHorario, 'hora_inicio'], ['id_reserva']],
        transaction
    });
};

const listarEspacios = (sede) => Espacio.findAll({
    attributes: datosEspacio, where: { sede }, order: [['nombre']]
});

const buscarEspacio = (sede, codigo, transaction) => Espacio.findOne({
    where: { sede, codigo }, transaction
});

const listarBloques = (id_espacio, desde, hasta, transaction) => BloqueHorario.findAll({
    where: { id_espacio, fecha: { [Op.between]: [desde, hasta] } },
    include: [{ model: Reserva, include: [{ model: Usuario, attributes: datosUsuario }] }],
    order: [['fecha'], ['hora_inicio']],
    transaction
});

const bloquearTurnos = (ids, transaction) => BloqueHorario.findAll({
    where: { id_bloque: ids }, order: [['id_bloque']], lock: true, transaction
});

const buscarReservasDeTurnos = (ids, transaction) => Reserva.findAll({
    where: { id_bloque: ids }, order: [['id_reserva']], lock: true, transaction
});

const actualizarReserva = (id, datos, transaction) =>
    Reserva.update(datos, { where: { id_reserva: id }, transaction });

const incrementarInasistencias = (id, transaction) =>
    Usuario.increment('inasistencias', { where: { id_usuario: id }, transaction });

const crearHistorial = (datos, transaction) => HistorialReserva.create(datos, { transaction });
const crearBloqueo = (datos, transaction) => BloqueoMantenimiento.create(datos, { transaction });

export default {
    sequelize, listarReservas, listarEspacios, buscarEspacio, listarBloques, bloquearTurnos,
    buscarReservasDeTurnos, actualizarReserva, incrementarInasistencias, crearHistorial, crearBloqueo
};
