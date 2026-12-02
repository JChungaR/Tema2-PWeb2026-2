import enterpriseEspacioService from '../services/enterprise_espacio_service.js';

function responderError(res, error, estado = 400) {
    const noEncontrado = error.message === 'Espacio no encontrado';
    return res.status(noEncontrado ? 404 : estado).json({ error: error.message });
}

export const listarEspacios = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.listarEspacios());
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const obtenerEspacio = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.obtenerEspacio(req.params.codigo));
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const crearEspacio = async (req, res) => {
    try {
        res.status(201).json(await enterpriseEspacioService.registrarEspacio(req.body));
    } catch (error) {
        responderError(res, error);
    }
};

export const listarEquipamientos = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.listarEquipamientos());
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const guardarEquipamiento = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.guardarEquipamiento(
            req.params.codigo,
            req.body.items
        ));
    } catch (error) {
        responderError(res, error);
    }
};

export const listarHorarios = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.listarHorarios(req.params.codigo));
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const guardarHorarios = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.guardarHorarios(
            req.params.codigo,
            req.body.horarios
        ));
    } catch (error) {
        responderError(res, error);
    }
};

export const cambiarEstado = async (req, res) => {
    try {
        res.json(await enterpriseEspacioService.cambiarEstado(
            req.params.codigo,
            req.body,
            req.session.user.id_usuario
        ));
    } catch (error) {
        responderError(res, error);
    }
};
