import {
    Reserva, Usuario, BloqueHorario, Espacio, HistorialReserva
} from '../models/index.js';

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

const buscarPorId = (id, transaction) => Reserva.findByPk(id, {
    include: [
        { model: Usuario },
        {
            model: BloqueHorario,
            include: [{ model: Espacio }]
        },
        { model: HistorialReserva }
    ],
    transaction
});

const buscarPorUsuario = (id_usuario) =>
    Reserva.findAll({ where: { id_usuario } });

const buscarPorCodigo = (codigo_reserva, transaction) =>
    Reserva.findOne({ where: { codigo_reserva }, transaction });

const buscarPorIdParaActualizar = (id, transaction) =>
    Reserva.findByPk(id, { transaction, lock: true });

const crear = (datos, transaction) => Reserva.create(datos, { transaction });

const actualizar = async (id, datos) => {
    const registro = await Reserva.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await Reserva.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorUsuario, buscarPorCodigo, buscarPorIdParaActualizar,
    crear, actualizar, eliminar
};
