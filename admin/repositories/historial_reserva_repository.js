import { HistorialReserva, Usuario } from '../models/index.js';

const listar = () => HistorialReserva.findAll({
    include: [{ model: Usuario }]
});

const buscarPorId = (id) => HistorialReserva.findByPk(id, {
    include: [{ model: Usuario }]
});

const buscarPorReserva = (id_reserva) =>
    HistorialReserva.findAll({
        where: { id_reserva },
        order: [['fecha_hora', 'DESC']]
    });

const crear = (datos, transaction) => HistorialReserva.create(datos, { transaction });

const eliminar = async (id) => {
    const registro = await HistorialReserva.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorReserva, crear, eliminar
};
