import reservaRepository from '../repositories/reserva_repository.js';
import bloqueRepository from '../repositories/bloque_horario_repository.js';
import historialRepository from '../repositories/historial_reserva_repository.js';
import sequelize from '../../configs/database.js';

const listarReservas = () => reservaRepository.listar();
const obtenerReserva = (id) => reservaRepository.buscarPorId(id);
const listarReservasDeUsuario = (id) =>
    reservaRepository.buscarPorUsuario(id);

const registrarReserva = (datos) => sequelize.transaction(async (transaction) => {
    if (!datos.id_usuario || !datos.id_bloque ||
        !datos.codigo_reserva || !datos.motivo ||
        !datos.cantidad_asistentes) {
        throw new Error('Completa los datos de la reserva');
    }

    const bloque = await bloqueRepository.buscarPorIdParaActualizar(datos.id_bloque, transaction);

    if (!bloque) throw new Error('El bloque no existe');
    if (bloque.estado !== 'disponible') {
        throw new Error('El bloque no está disponible');
    }

    const reservaExistente = await reservaRepository.buscarPorCodigo(
        datos.codigo_reserva, transaction
    );

    if (reservaExistente) {
        throw new Error('El código de reserva ya existe');
    }

    const reserva = await reservaRepository.crear({
        ...datos,
        estado: 'confirmada'
    }, transaction);

    await bloque.update({
        estado: 'reservado'
    }, { transaction });

    await historialRepository.crear({
        id_reserva: reserva.id_reserva,
        id_usuario: datos.id_usuario,
        accion: 'creacion',
        fecha_hora: new Date(),
        descripcion: 'Se creó la reserva.'
    }, transaction);

    return reserva;
});

const actualizarReserva = async (id, datos) => {
    const reservaAnterior = await reservaRepository.buscarPorId(id);
    if (!reservaAnterior) throw new Error('Reserva no encontrada');

    const reserva = await reservaRepository.actualizar(id, datos);
    return reserva;
};

const cancelarReserva = (id, id_usuario) => sequelize.transaction(async (transaction) => {
    const referencia = await reservaRepository.buscarPorId(id, transaction);
    if (!referencia) throw new Error('Reserva no encontrada');

    const bloque = await bloqueRepository.buscarPorIdParaActualizar(referencia.id_bloque, transaction);
    const reserva = await reservaRepository.buscarPorIdParaActualizar(id, transaction);
    if (!reserva || reserva.id_bloque !== referencia.id_bloque) {
        throw new Error('Reserva no encontrada');
    }

    if (reserva.estado === 'cancelada') {
        throw new Error('La reserva ya está cancelada');
    }

    await reserva.update({ estado: 'cancelada' }, { transaction });

    if (bloque && bloque.estado !== 'bloqueado') {
        await bloque.update({ estado: 'disponible' }, { transaction });
    }

    await historialRepository.crear({
        id_reserva: id,
        id_usuario,
        accion: 'cancelacion',
        fecha_hora: new Date(),
        descripcion: 'Se canceló la reserva.'
    }, transaction);

    return true;
});

const eliminarReserva = async (id) => {
    const eliminado = await reservaRepository.eliminar(id);
    if (!eliminado) throw new Error('Reserva no encontrada');
    return eliminado;
};

export default {
    listarReservas, obtenerReserva, listarReservasDeUsuario,
    registrarReserva, actualizarReserva, cancelarReserva, eliminarReserva
};
