import incidenciaEquipamientoRepository from '../repositories/incidencia_equipamiento_repository.js';

const listarRegistros = () => incidenciaEquipamientoRepository.listar();

const listarEquipamientosAfectados = (id_incidencia) =>
    incidenciaEquipamientoRepository.buscarPorIncidencia(id_incidencia);

const registrarEquipamientoAfectado = async (datos) => {
    if (!datos.id_incidencia || !datos.id_equipamiento ||
        !datos.cantidad_afectada || datos.cantidad_afectada < 1) {
        throw new Error('Los datos del equipamiento afectado no son válidos');
    }

    const existente = await incidenciaEquipamientoRepository.buscarPorClaves(
        datos.id_incidencia, datos.id_equipamiento
    );

    if (existente) {
        throw new Error('El equipamiento ya está registrado en esta incidencia');
    }

    return incidenciaEquipamientoRepository.crear(datos);
};

const actualizarEquipamientoAfectado = async (
    id_incidencia, id_equipamiento, datos
) => {
    const registro = await incidenciaEquipamientoRepository.actualizar(
        id_incidencia, id_equipamiento, datos
    );

    if (!registro) throw new Error('Registro no encontrado');
    return registro;
};

const eliminarEquipamientoAfectado = async (
    id_incidencia, id_equipamiento
) => {
    const eliminado = await incidenciaEquipamientoRepository.eliminar(
        id_incidencia, id_equipamiento
    );

    if (!eliminado) throw new Error('Registro no encontrado');
    return eliminado;
};

export default {
    listarRegistros, listarEquipamientosAfectados,
    registrarEquipamientoAfectado, actualizarEquipamientoAfectado,
    eliminarEquipamientoAfectado
};