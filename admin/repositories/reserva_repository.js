import { Op } from 'sequelize';
import {
    Reserva, Usuario, BloqueHorario, Espacio, HistorialReserva
} from '../models/index.js';

const ESTADOS_ACTIVOS = ['pendiente', 'confirmada'];

const atributosUsuario = ['id_usuario', 'nombres', 'apellidos', 'correo'];

const incluirDetalle = [
    { model: Usuario, attributes: atributosUsuario },
    {
        model: BloqueHorario,
        include: [{ model: Espacio }]
    },
    {
        model: HistorialReserva,
        include: [{ model: Usuario, attributes: atributosUsuario }]
    },
    {
        model: Usuario,
        as: 'invitados',
        attributes: atributosUsuario,
        through: { attributes: [] }
    }
];

const listar = () => Reserva.findAll({
    include: [
        { model: Usuario },
        {
            model: BloqueHorario,
            include: [{ model: Espacio }]
        },
        { model: HistorialReserva }
    ]
});

const buscarPorId = (id) => Reserva.findByPk(id, {
    include: [
        { model: Usuario },
        {
            model: BloqueHorario,
            include: [{ model: Espacio }]
        },
        { model: HistorialReserva }
    ]
});

// Detalle completo: espacio, invitados e historial con autor.
const buscarDetallePorId = (id) => Reserva.findByPk(id, {
    include: incluirDetalle
});

const buscarPorUsuario = (id_usuario) =>
    Reserva.findAll({ where: { id_usuario } });

const buscarPorCodigo = (codigo_reserva) =>
    Reserva.findOne({ where: { codigo_reserva } });

const buscarPorBloque = (id_bloque) =>
    Reserva.findOne({ where: { id_bloque } });

const buscarUltimoCodigo = (anio) => Reserva.findOne({
    attributes: ['codigo_reserva'],
    where: {
        codigo_reserva: { [Op.like]: `RES-${anio}-%` }
    },
    order: [['codigo_reserva', 'DESC']]
});

/**
 * Reservas de un usuario aplicando filtros de fecha / búsqueda.
 * Los estados visuales se resuelven en el service.
 */
const listarPorUsuarioConFiltros = async ({
    id_usuario,
    desde,
    hasta,
    q
}) => {
    const where = { id_usuario };
    const filtroBloque = {};
    let tieneFiltroFecha = false;

    if (desde) {
        filtroBloque[Op.gte] = desde;
        tieneFiltroFecha = true;
    }

    if (hasta) {
        filtroBloque[Op.lte] = hasta;
        tieneFiltroFecha = true;
    }

    if (q) {
        where[Op.or] = [
            { codigo_reserva: { [Op.iLike]: `%${q}%` } },
            { '$BloqueHorario.Espacio.nombre$': { [Op.iLike]: `%${q}%` } },
            { '$BloqueHorario.Espacio.codigo$': { [Op.iLike]: `%${q}%` } }
        ];
    }

    return Reserva.findAll({
        where,
        include: [
            {
                model: BloqueHorario,
                required: true,
                where: tieneFiltroFecha
                    ? { fecha: filtroBloque }
                    : undefined,
                include: [{ model: Espacio }]
            },
            {
                model: Usuario,
                as: 'invitados',
                attributes: atributosUsuario,
                through: { attributes: [] }
            },
            {
                model: HistorialReserva,
                include: [{ model: Usuario, attributes: atributosUsuario }]
            }
        ],
        order: [
            [BloqueHorario, 'fecha', 'ASC'],
            [BloqueHorario, 'hora_inicio', 'ASC']
        ],
        subQuery: false
    });
};

/**
 * Reservas activas (no canceladas) de un espacio en una fecha.
 * Se usa para detectar solapamientos reales por rango horario.
 */
const listarActivasPorEspacioYFecha = (id_espacio, fecha) =>
    Reserva.findAll({
        where: { estado: { [Op.in]: ESTADOS_ACTIVOS } },
        include: [{
            model: BloqueHorario,
            required: true,
            where: { id_espacio, fecha },
            include: [{ model: Espacio }]
        }]
    });

/**
 * Reservas activas de un usuario en una fecha (cualquier espacio).
 */
const listarActivasPorUsuarioYFecha = (id_usuario, fecha) =>
    Reserva.findAll({
        where: {
            id_usuario,
            estado: { [Op.in]: ESTADOS_ACTIVOS }
        },
        include: [{
            model: BloqueHorario,
            required: true,
            where: { fecha },
            include: [{ model: Espacio }]
        }]
    });

/**
 * Reservas activas del usuario dentro de un rango de fechas
 * (se usa para el tope semanal de horas).
 */
const listarActivasPorUsuarioEnRango = (id_usuario, desde, hasta) =>
    Reserva.findAll({
        where: {
            id_usuario,
            estado: { [Op.in]: ESTADOS_ACTIVOS }
        },
        include: [{
            model: BloqueHorario,
            required: true,
            where: { fecha: { [Op.between]: [desde, hasta] } }
        }]
    });

const crear = (datos, opciones = {}) =>
    Reserva.create(datos, opciones);

const actualizar = async (id, datos, opciones = {}) => {
    const registro = await Reserva.findByPk(id, opciones);
    if (!registro) return null;
    return registro.update(datos, opciones);
};

const eliminar = async (id) => {
    const registro = await Reserva.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    ESTADOS_ACTIVOS,
    listar, buscarPorId, buscarDetallePorId, buscarPorUsuario,
    buscarPorCodigo, buscarPorBloque, buscarUltimoCodigo,
    listarPorUsuarioConFiltros,
    listarActivasPorEspacioYFecha,
    listarActivasPorUsuarioYFecha,
    listarActivasPorUsuarioEnRango,
    crear, actualizar, eliminar
};
