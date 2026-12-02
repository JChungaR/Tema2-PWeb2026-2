import {
    Incidencia, Espacio, Usuario, BloqueHorario
} from '../models/index.js';

const listar = () => Incidencia.findAll({
    include: [
        { model: Espacio },
        { model: Usuario, as: 'reportante' },
        { model: BloqueHorario }
    ]
});

const buscarPorId = (id) => Incidencia.findByPk(id, {
    include: [
        { model: Espacio },
        { model: Usuario, as: 'reportante' },
        { model: BloqueHorario }
    ]
});

const buscarPorCodigo = (codigo) =>
    Incidencia.findOne({ where: { codigo } });

const buscarPorEstado = (estado) =>
    Incidencia.findAll({ where: { estado } });

const crear = (datos) => Incidencia.create(datos);

const actualizar = async (id, datos) => {
    const registro = await Incidencia.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await Incidencia.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorCodigo, buscarPorEstado,
    crear, actualizar, eliminar
};