import reservaRepository from '../repositories/reserva_repository.js';
import bloqueRepository from '../repositories/bloque_horario_repository.js';
import historialRepository from '../repositories/historial_reserva_repository.js';

const listarReservas = () => reservaRepository.listar();
const obtenerReserva = (id) => reservaRepository.buscarPorId(id);
const listarReservasDeUsuario = (id) =>
    reservaRepository.buscarPorUsuario(id);

const registrarReserva = async (datos) => {
    if (!datos.id_usuario || !datos.id_bloque ||
        !datos.codigo_reserva || !datos.motivo ||
        !datos.cantidad_asistentes) {
        throw new Error('Completa los datos de la reserva');
    }

    const bloque = await bloqueRepository.buscarPorId(datos.id_bloque);

    if (!bloque) throw new Error('El bloque no existe');
    if (bloque.estado !== 'disponible') {
        throw new Error('El bloque no está disponible');
    }

    const reservaExistente = await reservaRepository.buscarPorCodigo(
        datos.codigo_reserva
    );

    if (reservaExistente) {
        throw new Error('El código de reserva ya existe');
    }

    const reserva = await reservaRepository.crear({
        ...datos,
        estado: 'confirmada'
    });

    await bloqueRepository.actualizar(datos.id_bloque, {
        estado: 'reservado'
    });

    await historialRepository.crear({
        id_reserva: reserva.id_reserva,
        id_usuario: datos.id_usuario,
        accion: 'creacion',
        fecha_hora: new Date(),
        descripcion: 'Se creó la reserva.'
    });

    return reserva;
};

const actualizarReserva = async (id, datos) => {
    const reservaAnterior = await reservaRepository.buscarPorId(id);
    if (!reservaAnterior) throw new Error('Reserva no encontrada');

    const reserva = await reservaRepository.actualizar(id, datos);
    return reserva;
};

const cancelarReserva = async (id, id_usuario) => {
    const reserva = await reservaRepository.buscarPorId(id);

    if (!reserva) throw new Error('Reserva no encontrada');

    if (reserva.estado === 'cancelada') {
        throw new Error('La reserva ya está cancelada');
    }

    await reservaRepository.actualizar(id, { estado: 'cancelada' });

    await bloqueRepository.actualizar(reserva.id_bloque, {
        estado: 'disponible'
    });

    await historialRepository.crear({
        id_reserva: id,
        id_usuario,
        accion: 'cancelacion',
        fecha_hora: new Date(),
        descripcion: 'Se canceló la reserva.'
    });

    return true;
};

const eliminarReserva = async (id) => {
    const eliminado = await reservaRepository.eliminar(id);
    if (!eliminado) throw new Error('Reserva no encontrada');
    return eliminado;
};

export default {
    listarReservas, obtenerReserva, listarReservasDeUsuario,
    registrarReserva, actualizarReserva, cancelarReserva, eliminarReserva
};