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

const buscarPorUsuario = (id_usuario) =>
    Reserva.findAll({ where: { id_usuario } });

const buscarPorCodigo = (codigo_reserva) =>
    Reserva.findOne({ where: { codigo_reserva } });

const crear = (datos) => Reserva.create(datos);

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
    listar, buscarPorId, buscarPorUsuario, buscarPorCodigo,
    crear, actualizar, eliminar
};