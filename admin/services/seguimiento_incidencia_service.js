import seguimientoRepository from '../repositories/seguimiento_incidencia_repository.js';

const listarSeguimientos = () => seguimientoRepository.listar();
const obtenerSeguimiento = (id) => seguimientoRepository.buscarPorId(id);

const listarSeguimientosDeIncidencia = (id_incidencia) =>
    seguimientoRepository.buscarPorIncidencia(id_incidencia);

const registrarSeguimiento = async (datos) => {
    if (!datos.id_incidencia || !datos.id_usuario || !datos.comentario) {
        throw new Error('Completa los datos del seguimiento');
    }

    return seguimientoRepository.crear({
        ...datos,
        fecha_hora: datos.fecha_hora || new Date()
    });
};

const eliminarSeguimiento = async (id) => {
    const eliminado = await seguimientoRepository.eliminar(id);
    if (!eliminado) throw new Error('Seguimiento no encontrado');
    return eliminado;
};

export default {
    listarSeguimientos, obtenerSeguimiento,
    listarSeguimientosDeIncidencia, registrarSeguimiento,
    eliminarSeguimiento
};