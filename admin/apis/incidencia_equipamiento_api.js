
import incidenciaEquipamientoService from '../services/incidencia_equipamiento_service.js';

export const listarRegistros = async (req, res) => {
    try {
        res.json(await incidenciaEquipamientoService.listarRegistros());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarEquipamientosAfectados = async (req, res) => {
    try {
        res.json(
            await incidenciaEquipamientoService.listarEquipamientosAfectados(
                req.params.id_incidencia
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });                     
    }
};

export const crearRegistro = async (req, res) => {
    try {
        res.status(201).json(
            await incidenciaEquipamientoService.registrarEquipamientoAfectado(
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarRegistro = async (req, res) => {
    try {
        res.json(
            await incidenciaEquipamientoService.actualizarEquipamientoAfectado(
                req.params.id_incidencia,
                req.params.id_equipamiento,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarRegistro = async (req, res) => {
    try {
        await incidenciaEquipamientoService.eliminarEquipamientoAfectado(
            req.params.id_incidencia,
            req.params.id_equipamiento
        );

        res.json({ mensaje: 'Registro eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
