// configs/middlewares.js

import { hasRole } from '../configs/helpers.js';

/**
 * Middleware para manejar errores 404
 * Si es una petición API (empieza con /api) devuelve JSON
 * Si es una petición web normal devuelve la vista 404
 */
export function notFoundHandler(req, res) {
  // Verificar si es una petición a la API
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: 'Recurso no encontrado',
      data: null,
      error: 'Error 404'
    });
  }
  
  // Para peticiones no-API (y solo GET) renderizar vista 404
  if (req.method === 'GET') {
    return res.status(404).render('404', {
      title: 'Página no encontrada',
      message: 'La página que buscas no existe.',
      currentPage: '404'
    });
  }
  
  // Para otros métodos HTTP en rutas no-API
  return res.status(404).json({
    success: false,
    message: 'Recurso no encontrado',
    data: null,
    error: 'Error 404'
  });
}

/**
 * Middleware para manejo de errores generales
 * (Opcional - puedes expandirlo según necesites)
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', err.stack || err);
  
  // Determinar si es una petición API
  const isApiRequest = req.path.startsWith('/api/');
  
  const statusCode = err.statusCode || 500;
  
  if (isApiRequest) {
    return res.status(statusCode).json({
      success: false,
      message: err.message || 'Error interno del servidor',
      data: null,
      error: `Error ${statusCode}`
    });
  }
  
  // Para peticiones web
  res.status(statusCode).render('error', {
    title: 'Error',
    message: err.message || 'Ha ocurrido un error inesperado.',
    statusCode: statusCode
  });
}

function rutaInicioPorRol(role) {
    if (role === 'estudiante') return '/estudiante';
    if (role === 'encargado') return '/enterprise/';
    if (role === 'administrador') return '/admin';
    return '/sign-in';
}

export function requireAuth(req, res, next) {
    const usuario = req.session?.user;

    if (usuario?.id_usuario) {
        return next();
    }

    if (req.path.startsWith('/api/')) {
        return res.status(401).json({
            success: false,
            message: 'Debes iniciar sesión.',
            data: null,
            error: 'Error 401'
        });
    }

    if (req.method !== 'GET') {
        return res.redirect('/sign-in');
    }

    return res.redirect('/sign-in');
}

export function redirectIfLogin(req, res, next) {
    const usuario = req.session?.user;

    if (usuario?.id_usuario) {
        return res.redirect(rutaInicioPorRol(usuario.role));
    }

    return next();
}

// Compatibilidad con las rutas que usan el nombre anterior.
export const redirectIfAuthenticated = redirectIfLogin;

export function soloRolEstudiante(req, res, next) {
    if (req.session?.user?.role !== 'estudiante') {
        return res.status(403).render('401', {
            title: 'Acceso no autorizado',
            message: 'Debes tener el rol de estudiante.',
            statusCode: 403,
            rutaInicio: rutaInicioPorRol(req.session?.user?.role)
        });
    }

    return next();
}

export function soloRolEncargado(req, res, next) {
    if (req.session?.user?.role !== 'encargado') {
        return res.status(403).render('401', {
            title: 'Acceso no autorizado',
            message: 'Debes tener el rol de encargado.',
            statusCode: 403,
            rutaInicio: rutaInicioPorRol(req.session?.user?.role)
        });
    }

    return next();
}

export function soloRolAdministrador(req, res, next) {
    if (req.session?.user?.role !== 'administrador') {
        return res.status(403).render('401', {
            title: 'Acceso no autorizado',
            message: 'Debes tener el rol de administrador.',
            statusCode: 403,
            rutaInicio: rutaInicioPorRol(req.session?.user?.role)
        });
    }

    return next();
}

export function viewSession(req, res, next) {
    res.locals.session = req.session;
    res.locals.user = req.session?.user || null;
    res.locals.isAuthenticated = !!req.session?.user?.id_usuario;

    return next();
}

export function viewFlash(req, res, next) {
  res.locals.successMessage = req.flash('success');
  res.locals.errorMessage = req.flash('error');
  next();
}


export function viewEnv(req, res, next) {
  res.locals.BASE_URL = process.env.BASE_URL || '/';
  res.locals.STATIC_URL = process.env.STATIC_URL || '/';
  res.locals.FILES_URL = process.env.URL_FILES_SERVICE || '/';
  res.locals.ACCESS_URL = process.env.URL_ACCESS_SERVICE || '/';
    
  next();
}

export function viewHelpers(req, res, next) {
  res.locals.hasRole = (roleName) => 
    hasRole(req.session, roleName);
  res.locals.roleHasPermission = (role, permission) =>
    roleHasPermission(req.session, role, permission);

  next();
}