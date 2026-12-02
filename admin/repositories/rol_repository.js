import { Rol } from '../models/index.js';

const listar = () => Rol.findAll();
const buscarPorId = (id) => Rol.findByPk(id);
const crear = (datos) => Rol.create(datos);
const actualizar = async (id, datos) => {
    const registro = await Rol.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};
const eliminar = async (id) => {
    const registro = await Rol.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default { listar, buscarPorId, crear, actualizar, eliminar };