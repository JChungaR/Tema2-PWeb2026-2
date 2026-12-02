import enterpriseOperacionService from '../services/enterprise_operacion_service.js';

function responder(operacion, estado = 200) {
    return async (req, res) => {
        try {
            res.status(estado).json(await operacion(req.session.user, req));
        } catch (error) {
            if (!error.status) console.error(error);
            res.status(error.status || 500).json({
                error: error.status ? error.message : 'No se pudo completar la operación.'
            });
        }
    };
}

export const listarEspacios = responder((usuario) => enterpriseOperacionService.listarEspacios(usuario));
export const listarReservas = responder((usuario, req) => enterpriseOperacionService.listarReservas(usuario, req.query));
export const obtenerReserva = responder((usuario, req) => enterpriseOperacionService.obtenerReserva(usuario, req.params.id));
export const registrarLlegada = responder((usuario, req) =>
    enterpriseOperacionService.registrarOperacion(usuario, req.params.id, 'llegada', req.body ?? {}));
export const registrarInasistencia = responder((usuario, req) =>
    enterpriseOperacionService.registrarOperacion(usuario, req.params.id, 'inasistencia', req.body ?? {}));
export const cancelarReserva = responder((usuario, req) =>
    enterpriseOperacionService.registrarOperacion(usuario, req.params.id, 'cancelacion_encargado', req.body ?? {}));
export const previsualizarBloqueo = responder((usuario, req) =>
    enterpriseOperacionService.previsualizarBloqueo(usuario, req.query));
export const registrarBloqueo = responder((usuario, req) =>
    enterpriseOperacionService.registrarBloqueo(usuario, req.body ?? {}), 201);
