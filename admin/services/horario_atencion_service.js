import horarioRepository from '../repositories/horario_atencion_repository.js';

const listarHorarios = () => horarioRepository.listar();
const obtenerHorario = (id) => horarioRepository.buscarPorId(id);
const listarHorariosDeEspacio = (id) =>
    horarioRepository.buscarPorEspacio(id);

const registrarHorario = async (datos) => {
    if (datos.dia_semana < 1 || datos.dia_semana > 7) {
        throw new Error('El día debe estar entre 1 y 7');
    }

    if (!datos.hora_apertura || !datos.hora_cierre ||
        !datos.duracion_bloque || datos.duracion_bloque < 1) {
        throw new Error('El horario no es válido');
    }

    if (datos.hora_apertura >= datos.hora_cierre) {
        throw new Error('La hora de apertura debe ser anterior al cierre');
    }

    return horarioRepository.crear(datos);
};

const actualizarHorario = async (id, datos) => {
    const horario = await horarioRepository.actualizar(id, datos);
    if (!horario) throw new Error('Horario no encontrado');
    return horario;
};

const eliminarHorario = async (id) => {
    const eliminado = await horarioRepository.eliminar(id);
    if (!eliminado) throw new Error('Horario no encontrado');
    return eliminado;
};

export default {
    listarHorarios, obtenerHorario, listarHorariosDeEspacio,
    registrarHorario, actualizarHorario, eliminarHorario
};