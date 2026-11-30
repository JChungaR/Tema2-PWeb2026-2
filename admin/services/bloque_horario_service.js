import bloqueRepository from '../repositories/bloque_horario_repository.js';

const listarBloques = () => bloqueRepository.listar();
const obtenerBloque = (id) => bloqueRepository.buscarPorId(id);

/**
 * Bloques libres. Los filtros son opcionales:
 * { fecha, id_espacio, desde }
 */
const listarBloquesDisponibles = (filtros = {}) => {
    const { fecha, id_espacio } = filtros;

    if (fecha && id_espacio) {
        return bloqueRepository.buscarDisponibles({ fecha, id_espacio });
    }

    return bloqueRepository.buscarDisponibles(filtros);
};

const registrarBloque = async (datos) => {
    if (!datos.id_espacio || !datos.fecha ||
        !datos.hora_inicio || !datos.hora_fin) {
        throw new Error('Completa los datos del bloque');
    }

    if (datos.hora_inicio >= datos.hora_fin) {
        throw new Error('La hora de inicio debe ser anterior a la hora de fin');
    }

    return bloqueRepository.crear(datos);
};

const actualizarBloque = async (id, datos) => {
    const bloque = await bloqueRepository.actualizar(id, datos);
    if (!bloque) throw new Error('Bloque no encontrado');
    return bloque;
};

const eliminarBloque = async (id) => {
    const eliminado = await bloqueRepository.eliminar(id);
    if (!eliminado) throw new Error('Bloque no encontrado');
    return eliminado;
};

export default {
    listarBloques, obtenerBloque, listarBloquesDisponibles,
    registrarBloque, actualizarBloque, eliminarBloque
};