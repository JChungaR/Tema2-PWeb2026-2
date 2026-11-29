import invitadoRepository from '../repositories/invitado_reserva_repository.js';

const listarInvitados = () => invitadoRepository.listar();

const listarInvitadosDeReserva = (id_reserva) =>
    invitadoRepository.buscarPorReserva(id_reserva);

const agregarInvitado = async (datos) => {
    if (!datos.id_reserva || !datos.id_usuario) {
        throw new Error('Debes indicar la reserva y el usuario');
    }

    const existente = await invitadoRepository.buscarPorClaves(
        datos.id_reserva, datos.id_usuario
    );

    if (existente) throw new Error('El usuario ya está invitado');

    return invitadoRepository.crear(datos);
};

const quitarInvitado = async (id_reserva, id_usuario) => {
    const eliminado = await invitadoRepository.eliminar(
        id_reserva, id_usuario
    );

    if (!eliminado) throw new Error('Invitado no encontrado');
    return eliminado;
};

export default {
    listarInvitados, listarInvitadosDeReserva,
    agregarInvitado, quitarInvitado
};