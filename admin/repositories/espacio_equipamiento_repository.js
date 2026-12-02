import { EspacioEquipamiento } from '../models/index.js';

const listar = () => EspacioEquipamiento.findAll();

const buscarPorClaves = (id_espacio, id_equipamiento) =>
    EspacioEquipamiento.findOne({
        where: { id_espacio, id_equipamiento }
    });

const crear = (datos) => EspacioEquipamiento.create(datos);

const actualizar = async (id_espacio, id_equipamiento, datos) => {
    const registro = await buscarPorClaves(id_espacio, id_equipamiento);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id_espacio, id_equipamiento) => {
    const registro = await buscarPorClaves(id_espacio, id_equipamiento);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorClaves, crear, actualizar, eliminar
};