import bloqueoRepository from '../repositories/bloqueo_mantenimiento_repository.js';

const listarBloqueos = () => bloqueoRepository.listar();
const obtenerBloqueo = (id) => bloqueoRepository.buscarPorId(id);

const listarBloqueosDeEspacio = (id_espacio) =>
    bloqueoRepository.buscarPorEspacio(id_espacio);

const registrarBloqueo = async (datos) => {
    if (!datos.id_espacio || !datos.id_encargado ||
        !datos.fecha_inicio || !datos.fecha_fin || !datos.motivo) {
        throw new Error('Completa los datos del mantenimiento');
    }

    if (datos.fecha_inicio > datos.fecha_fin) {
        throw new Error('La fecha de inicio no puede ser posterior a la fecha final');
    }

    return bloqueoRepository.crear(datos);
};

const actualizarBloqueo = async (id, datos) => {
    const bloqueo = await bloqueoRepository.actualizar(id, datos);
    if (!bloqueo) throw new Error('Bloqueo no encontrado');
    return bloqueo;
};

const eliminarBloqueo = async (id) => {
    const eliminado = await bloqueoRepository.eliminar(id);
    if (!eliminado) throw new Error('Bloqueo no encontrado');
    return eliminado;
};

export default {
    listarBloqueos, obtenerBloqueo, listarBloqueosDeEspacio,
    registrarBloqueo, actualizarBloqueo, eliminarBloqueo
};