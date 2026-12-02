import { Equipamiento } from '../models/index.js';

const listar = () => Equipamiento.findAll();
const buscarPorId = (id) => Equipamiento.findByPk(id);
const crear = (datos) => Equipamiento.create(datos);

const actualizar = async (id, datos) => {
    const registro = await Equipamiento.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await Equipamiento.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default { listar, buscarPorId, crear, actualizar, eliminar };