import { InvitadoReserva } from '../models/index.js';

const listar = () => InvitadoReserva.findAll();

const buscarPorClaves = (id_reserva, id_usuario) =>
    InvitadoReserva.findOne({
        where: { id_reserva, id_usuario }
    });

const buscarPorReserva = (id_reserva) =>
    InvitadoReserva.findAll({ where: { id_reserva } });

const crear = (datos, opciones = {}) =>
    InvitadoReserva.create(datos, opciones);

const eliminar = async (id_reserva, id_usuario) => {
    const registro = await buscarPorClaves(id_reserva, id_usuario);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorClaves, buscarPorReserva, crear, eliminar
};