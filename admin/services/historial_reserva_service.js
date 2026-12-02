import historialRepository from '../repositories/historial_reserva_repository.js';

const listarHistoriales = () => historialRepository.listar();
const obtenerHistorial = (id) => historialRepository.buscarPorId(id);

const listarHistorialDeReserva = (id_reserva) =>
    historialRepository.buscarPorReserva(id_reserva);

const registrarMovimiento = async (datos) => {
    if (!datos.id_reserva || !datos.id_usuario || !datos.accion) {
        throw new Error('Faltan datos para registrar el historial');
    }

    return historialRepository.crear({
        ...datos,
        fecha_hora: datos.fecha_hora || new Date()
    });
};

const eliminarHistorial = async (id) => {
    const eliminado = await historialRepository.eliminar(id);
    if (!eliminado) throw new Error('Registro de historial no encontrado');
    return eliminado;
};

export default {
    listarHistoriales, obtenerHistorial, listarHistorialDeReserva,
    registrarMovimiento, eliminarHistorial
};