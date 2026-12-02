import incidenciaRepository from '../repositories/incidencia_repository.js';
import seguimientoRepository from '../repositories/seguimiento_incidencia_repository.js';

const listarIncidencias = () => incidenciaRepository.listar();
const obtenerIncidencia = (id) => incidenciaRepository.buscarPorId(id);
const listarPorEstado = (estado) =>
    incidenciaRepository.buscarPorEstado(estado);

const registrarIncidencia = async (datos) => {
    if (!datos.id_espacio || !datos.id_usuario_reporta ||
        !datos.codigo || !datos.tipo || !datos.descripcion) {
        throw new Error('Completa los datos de la incidencia');
    }

    const existente = await incidenciaRepository.buscarPorCodigo(datos.codigo);
    if (existente) throw new Error('El código de incidencia ya existe');

    return incidenciaRepository.crear({
        ...datos,
        estado: datos.estado || 'pendiente',
        fecha_detectada: datos.fecha_detectada || new Date()
    });
};

const actualizarIncidencia = async (id, datos) => {
    const incidencia = await incidenciaRepository.actualizar(id, datos);
    if (!incidencia) throw new Error('Incidencia no encontrada');
    return incidencia;
};

const resolverIncidencia = async (
    id, id_usuario, descripcion_solucion
) => {
    const incidencia = await incidenciaRepository.buscarPorId(id);

    if (!incidencia) throw new Error('Incidencia no encontrada');

    const actualizada = await incidenciaRepository.actualizar(id, {
        estado: 'resuelta',
        fecha_solucion: new Date(),
        descripcion_solucion
    });

    await seguimientoRepository.crear({
        id_incidencia: id,
        id_usuario,
        comentario: `Incidencia resuelta: ${descripcion_solucion}`,
        fecha_hora: new Date()
    });

    return actualizada;
};

const eliminarIncidencia = async (id) => {
    const eliminado = await incidenciaRepository.eliminar(id);
    if (!eliminado) throw new Error('Incidencia no encontrada');
    return eliminado;
};

export default {
    listarIncidencias, obtenerIncidencia, listarPorEstado,
    registrarIncidencia, actualizarIncidencia,
    resolverIncidencia, eliminarIncidencia
};