import { IncidenciaEquipamiento } from '../models/index.js';

const listar = () => IncidenciaEquipamiento.findAll();

const buscarPorClaves = (id_incidencia, id_equipamiento) =>
    IncidenciaEquipamiento.findOne({
        where: { id_incidencia, id_equipamiento }
    });

const buscarPorIncidencia = (id_incidencia) =>
    IncidenciaEquipamiento.findAll({ where: { id_incidencia } });

const crear = (datos) => IncidenciaEquipamiento.create(datos);

const actualizar = async (id_incidencia, id_equipamiento, datos) => {
    const registro = await buscarPorClaves(id_incidencia, id_equipamiento);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id_incidencia, id_equipamiento) => {
    const registro = await buscarPorClaves(id_incidencia, id_equipamiento);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorClaves, buscarPorIncidencia,
    crear, actualizar, eliminar
};