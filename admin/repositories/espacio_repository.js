import { Espacio, Equipamiento } from '../models/index.js';

const listar = () => Espacio.findAll({
    include: [{ model: Equipamiento }]
});

const buscarPorId = (id) => Espacio.findByPk(id, {
    include: [{ model: Equipamiento }]
});

const buscarPorCodigo = (codigo) => Espacio.findOne({
    where: { codigo }
});

const crear = (datos) => Espacio.create(datos);

const actualizar = async (id, datos) => {
    const registro = await Espacio.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await Espacio.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorCodigo, crear, actualizar, eliminar
};