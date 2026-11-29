import espacioRepository from '../repositories/espacio_repository.js';

const listarEspacios = () => espacioRepository.listar();
const obtenerEspacio = (id) => espacioRepository.buscarPorId(id);

const registrarEspacio = async (datos) => {
    if (!datos.codigo || !datos.nombre || !datos.tipo ||
        !datos.sede || !datos.aforo) {
        throw new Error('Completa los campos obligatorios del espacio');
    }

    const existente = await espacioRepository.buscarPorCodigo(datos.codigo);
    if (existente) throw new Error('El código del espacio ya existe');

    return espacioRepository.crear(datos);
};

const actualizarEspacio = async (id, datos) => {
    const espacio = await espacioRepository.actualizar(id, datos);
    if (!espacio) throw new Error('Espacio no encontrado');
    return espacio;
};

const eliminarEspacio = async (id) => {
    const eliminado = await espacioRepository.eliminar(id);
    if (!eliminado) throw new Error('Espacio no encontrado');
    return eliminado;
};

export default {
    listarEspacios, obtenerEspacio, registrarEspacio,
    actualizarEspacio, eliminarEspacio
};