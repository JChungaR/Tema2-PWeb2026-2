// /admin/apis/incidencia_estudiante.js  

import incidenciaService from '../services/incidencia_service.js';
import seguimientoService from '../services/seguimiento_incidencia_service.js';

// Genera el siguiente código correlativo tipo INC-0143
const generarCodigoIncidencia = async () => {
    const todas = await incidenciaService.listarIncidencias();
    let maxNumero = 0;

    for (const inc of todas) {
        if (inc.codigo && /^INC-\d+$/i.test(inc.codigo)) {
            const num = parseInt(inc.codigo.split('-')[1], 10);
            if (num > maxNumero) maxNumero = num;
        }
    }

    return `INC-${String(maxNumero + 1).padStart(4, '0')}`;
};

const obtenerIdUsuarioSesion = (req) => {
    console.log('DEBUG SESIÓN HU-6:', {
        user: req.user,
        usuario: req.usuario,
        auth: req.auth,
        session: req.session
    });

    return (
        req.user?.id_usuario ||
        req.user?.id ||
        req.usuario?.id_usuario ||
        req.usuario?.id ||
        req.auth?.id_usuario ||
        req.auth?.id ||
        req.session?.usuario?.id_usuario ||
        req.session?.usuario?.id ||
        req.session?.user?.id_usuario ||
        req.session?.user?.id ||
        req.session?.id_usuario ||
        req.session?.userId
    );
};

// =====================================================
// FLUJO ESTUDIANTE (HU-6)
// =====================================================

// GET /api/v1/mis-incidencias
export const listarMisIncidencias = async (req, res) => {
    try {
        const idUsuario = obtenerIdUsuarioSesion(req);
        if (!idUsuario) {
            return res.status(401).json({ error: 'No se pudo identificar al usuario en sesión.' });
        }

        const todas = await incidenciaService.listarIncidencias();

        const misIncidencias = todas
            .filter((inc) => Number(inc.id_usuario_reporta) === Number(idUsuario))
            .sort((a, b) => Number(b.id_incidencia) - Number(a.id_incidencia));

        res.json(misIncidencias);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/v1/estudiante/incidencias
export const crearIncidencia = async (req, res) => {
    try {
        const idUsuario = obtenerIdUsuarioSesion(req);
        if (!idUsuario) {
            return res.status(401).json({
                error: 'No se detectó el id_usuario en la sesión. Revisa DEBUG SESIÓN HU-6 en tu terminal.'
            });
        }

        const { id_espacio, id_bloque, tipo, descripcion, fecha_detectada, estado } = req.body;

        if (!id_espacio || !tipo || !descripcion) {
            return res.status(400).json({
                error: 'Los campos espacio, tipo y descripción son obligatorios.'
            });
        }

        const codigo = await generarCodigoIncidencia();

        const nueva = await incidenciaService.registrarIncidencia({
            id_espacio: Number(id_espacio),
            id_usuario_reporta: Number(idUsuario),
            codigo,
            tipo: tipo.trim(),
            descripcion: descripcion.trim(),
            fecha_detectada: fecha_detectada || new Date().toISOString().split('T')[0],
            id_bloque: id_bloque ? Number(id_bloque) : null,
            estado: estado || 'recibida'
        });

        res.status(201).json(nueva);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /api/v1/estudiante/incidencias/:id
export const obtenerDetalleIncidencia = async (req, res) => {
    try {
        const idUsuario = obtenerIdUsuarioSesion(req);
        const incidencia = await incidenciaService.obtenerIncidencia(req.params.id);

        if (!incidencia) {
            return res.status(404).json({ error: 'Incidencia no encontrada' });
        }

        const datosIncidencia = incidencia.toJSON ? incidencia.toJSON() : incidencia;

        if (Number(datosIncidencia.id_usuario_reporta) !== Number(idUsuario)) {
            return res.status(403).json({ error: 'No tienes permiso para ver esta incidencia' });
        }

        const seguimientos = await seguimientoService.listarSeguimientosDeIncidencia(req.params.id);

        res.json({
            ...datosIncidencia,
            seguimientos
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/v1/estudiante/incidencias/:id/seguimientos
export const agregarInformacion = async (req, res) => {
    try {
        const idUsuario = obtenerIdUsuarioSesion(req);
        const { comentario } = req.body;

        if (!comentario || !comentario.trim()) {
            return res.status(400).json({ error: 'El comentario es obligatorio' });
        }

        const incidencia = await incidenciaService.obtenerIncidencia(req.params.id);
        if (!incidencia) {
            return res.status(404).json({ error: 'Incidencia no encontrada' });
        }

        if (Number(incidencia.id_usuario_reporta) !== Number(idUsuario)) {
            return res.status(403).json({ error: 'Solo puedes comentar tus propias incidencias' });
        }

        const seguimiento = await seguimientoService.registrarSeguimiento({
            id_incidencia: Number(req.params.id),
            id_usuario: Number(idUsuario),
            comentario: comentario.trim()
        });

        res.status(201).json(seguimiento);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// =====================================================
// FLUJO ENCARGADO (BANDEJA Y SEGUIMIENTO HU-6)
// =====================================================

// GET /api/v1/enterprise/incidencias?espacio=...&tipo=...&estado=...&q=...
export const listarBandejaEncargado = async (req, res) => {
    try {
        const { espacio, tipo, estado, q } = req.query;
        let lista = await incidenciaService.listarIncidencias();

        if (espacio) {
            lista = lista.filter((inc) => String(inc.id_espacio) === String(espacio));
        }
        if (tipo) {
            lista = lista.filter((inc) => inc.tipo?.toLowerCase() === tipo.toLowerCase());
        }
        if (estado) {
            lista = lista.filter((inc) => inc.estado?.toLowerCase() === estado.toLowerCase());
        }
        if (q) {
            const texto = q.toLowerCase().trim();
            lista = lista.filter(
                (inc) =>
                    inc.codigo?.toLowerCase().includes(texto) ||
                    inc.descripcion?.toLowerCase().includes(texto) ||
                    inc.tipo?.toLowerCase().includes(texto)
            );
        }

        res.json(lista);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/v1/enterprise/incidencias/:id/estado
export const cambiarEstadoIncidencia = async (req, res) => {
    try {
        const idEncargado = obtenerIdUsuarioSesion(req);
        const { estado, comentario, descripcion_solucion } = req.body;

        if (!estado) {
            return res.status(400).json({ error: 'El nuevo estado es obligatorio' });
        }

        if (estado.toLowerCase() === 'resuelta') {
            if (!descripcion_solucion || !descripcion_solucion.trim()) {
                return res.status(400).json({
                    error: 'Debe ingresar la descripción de la solución para cerrar la incidencia'
                });
            }
            const resuelta = await incidenciaService.resolverIncidencia(
                req.params.id,
                idEncargado,
                descripcion_solucion.trim()
            );
            return res.json(resuelta);
        }

        const actualizada = await incidenciaService.actualizarIncidencia(req.params.id, { estado });

        if (comentario && comentario.trim()) {
            await seguimientoService.registrarSeguimiento({
                id_incidencia: req.params.id,
                id_usuario: idEncargado,
                comentario: comentario.trim()
            });
        }

        res.json(actualizada);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// POST /api/v1/enterprise/incidencias/:id/seguimientos
export const registrarSeguimientoEncargado = async (req, res) => {
    try {
        const idEncargado = obtenerIdUsuarioSesion(req);
        const { comentario } = req.body;

        if (!comentario || !comentario.trim()) {
            return res.status(400).json({ error: 'El comentario de seguimiento es obligatorio' });
        }

        const seguimiento = await seguimientoService.registrarSeguimiento({
            id_incidencia: req.params.id,
            id_usuario: idEncargado,
            comentario: comentario.trim()
        });

        res.status(201).json(seguimiento);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};