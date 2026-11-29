
import usuarioService from '../admin/services/usuario_service.js';
import rolService from '../admin/services/rol_service.js';

// ============================================
// VISTAS PÚBLICAS
// ============================================

export function home(req, res) {
    return res.render('website/home', {
        title: 'Crear cuenta :)',
        currentPage: 'home',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function about(req, res) {
    return res.render('visit/reglamento', {
        title: 'Acerca de',
        currentPage: 'about',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function contact(req, res) {
    return res.render('visit/ayuda', {
        title: 'Acerca de',
        currentPage: 'contact',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function spaces(req, res) {
    return res.render('visit/spaces', {
        title: 'Espacios',
        currentPage: 'spaces',
        css: '/assets/css/spaces.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function reglas(req, res) {
    return res.render('visit/reglas-uso', {
        title: 'Reglas',
        currentPage: 'reglas',
        css: '/assets/css/reglas-uso.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function ayuda(req, res) {
    return res.render('visit/ayuda', {
        title: 'Ayuda',
        currentPage: 'ayuda',
        css: '/assets/css/ayuda.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function signIn(req, res) {
    return res.render('visit/sign-in', {
        title: 'Iniciar Sesión',
        currentPage: 'sign-in',
        css: '/assets/css/sign-in.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function signUp(req, res) {
    return res.render('visit/sign-up', {
        title: 'Crear cuenta',
        currentPage: 'sign-up',
        css: '/assets/css/sign-up.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function cuenta_creada(req, res) {
    return res.render('visit/cuenta-creada', {
        title: 'Cuenta creada',
        currentPage: 'account-created',
        css: '/assets/css/cuenta-creada.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function landing(req, res) {
    return res.render('visit/landing', {
        title: 'Reservas ULima',
        currentPage: 'landing',
        css: '/assets/css/landing_publica.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}

export function recuperar_contraseña(req, res) {
    return res.render('visit/recuperar-contraseña', {
        title: 'Recuperar contraseña',
        currentPage: 'recover-password',
        css: '/assets/css/recuperar-contraseña.css',
        description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.'
    });
}


// ============================================
// INICIAR SESIÓN
// ============================================

export const ingresar = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).render('visit/sign-in', {
                title: 'Iniciar sesión',
                currentPage: 'sign-in',
                css: '/assets/css/sign-in.css',
                errorLogin: 'Completa todos los campos.'
            });
        }

        const usuario = await usuarioService.iniciarSesion(
            correo.trim().toLowerCase(),
            password
        );

        // Regenerar la sesión para evitar reutilizar una sesión anterior.
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).render('visit/sign-in', {
                    title: 'Iniciar sesión',
                    currentPage: 'sign-in',
                    css: '/assets/css/sign-in.css',
                    errorLogin: 'No se pudo iniciar sesión.'
                });
            }

            // Datos del usuario que se conservarán en la sesión.
            req.session.user = {
                id_usuario: usuario.id_usuario,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                correo: usuario.correo,
                codigo: usuario.codigo,
                carrera: usuario.carrera,
                ciclo: usuario.ciclo,
                role: usuario.Rol?.nombre?.toLowerCase(),
                sede_asignada: usuario.sede_asignada,
                inasistencias: usuario.inasistencias
            };

            req.session.save((error) => {
                if (error) {
                    return res.status(500).render('visit/sign-in', {
                        title: 'Iniciar sesión',
                        currentPage: 'sign-in',
                        css: '/assets/css/sign-in.css',
                        errorLogin: 'No se pudo guardar la sesión.'
                    });
                }

                const rol = req.session.user.role;

                if (rol === 'estudiante') {
                    return res.redirect('/estudiante');
                }

                if (rol === 'encargado') {
                    return res.redirect('/enterprise/');
                }

                if (rol === 'administrador') {
                    return res.redirect('/admin');
                }

                return res.redirect('/');
            });
        });

    } catch (error) {
        return res.status(401).render('visit/sign-in', {
            title: 'Iniciar sesión',
            currentPage: 'sign-in',
            css: '/assets/css/sign-in.css',
            errorLogin: error.message || 'Credenciales incorrectas.'
        });
    }
};


// ============================================
// REGISTRO DE ESTUDIANTES
// ============================================

export const signUp_student = async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            correo,
            password,
            confirmPassword,
            carrera,
            ciclo,
            acceptRules
        } = req.body;

        // Validar campos obligatorios.
        if (
            !nombres || !apellidos || !correo || !password ||
            !confirmPassword || !carrera || !ciclo
        ) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Completa todos los campos.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        // Validar correo institucional.
        if (!correoNormalizado.endsWith('@ulima.edu.pe')) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Debes utilizar tu correo institucional.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        // Validar contraseña.
        if (password.length < 8 || !/[A-Z]/.test(password)) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'La contraseña debe tener al menos 8 caracteres y una mayúscula.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Las contraseñas no coinciden.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        // Validar aceptación del reglamento.
        if (acceptRules !== 'yes') {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Debes aceptar el reglamento.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        // Obtener el rol estudiante.
        const roles = await rolService.listarRoles();

        const rolEstudiante = roles.find(
            rol => rol.nombre.toLowerCase() === 'estudiante'
        );

        if (!rolEstudiante) {
            throw new Error('No existe el rol estudiante.');
        }

        // Convertir el ciclo seleccionado a número.
        const ciclos = {
            'primer ciclo': 1,
            'segundo ciclo': 2,
            'tercer ciclo': 3,
            'cuarto ciclo': 4,
            'quinto ciclo': 5,
            'sexto ciclo': 6,
            'septimo ciclo': 7,
            'octavo ciclo': 8,
            'noveno ciclo': 9,
            'decimo ciclo': 10
        };

        const cicloNumero = ciclos[ciclo.toLowerCase()];

        if (!cicloNumero) {
            throw new Error('El ciclo seleccionado no es válido.');
        }

        // Generar automáticamente el código del estudiante.
        // Ejemplo: 20260001, 20260002, 20260003...
        const codigoGenerado =
            await usuarioService.generarCodigoEstudiante();

        // Registrar estudiante en PostgreSQL.
        await usuarioService.registrarUsuario({
            id_rol: rolEstudiante.id_rol,
            nombres: nombres.trim(),
            apellidos: apellidos.trim(),
            correo: correoNormalizado,
            password_hash: password,
            codigo: codigoGenerado,
            carrera: carrera,
            ciclo: cicloNumero,
            sede_asignada: null,
            estado: 'activo',
            inasistencias: 0
        });

        return res.render('visit/cuenta-creada', {
            title: 'Cuenta creada',
            currentPage: 'account-created',
            css: '/assets/css/cuenta-creada.css',
            description: 'Esta es una aplicación de ejemplo creada con Node.js, Express y EJS.',
            email: correoNormalizado
        });

    } catch (error) {
        console.error('Error al registrar estudiante:', error);

        return res.status(400).render('visit/sign-up', {
            title: 'Crear cuenta',
            errorRegistro: error.message || 'No se pudo crear la cuenta.',
            currentPage: 'sign-up',
            css: '/assets/css/sign-up.css'
        });
    }
};


// ============================================
// REGISTRO DE ENCARGADOS
// ============================================

export const signUp_staff = async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            correo,
            password,
            assigned_campus_id,
            acceptRules
        } = req.body;

        if (
            !nombres || !apellidos || !correo ||
            !password || !assigned_campus_id
        ) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Completa todos los campos.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        if (!correoNormalizado.endsWith('@ulima.edu.pe')) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Debes utilizar tu correo institucional.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        if (password.length < 8 || !/[A-Z]/.test(password)) {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'La contraseña debe tener al menos 8 caracteres y una mayúscula.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        if (acceptRules !== 'yes') {
            return res.status(400).render('visit/sign-up', {
                title: 'Crear cuenta',
                errorRegistro: 'Debes aceptar el reglamento.',
                currentPage: 'sign-up',
                css: '/assets/css/sign-up.css'
            });
        }

        // Validar sede.
        const sedes = {
            '1': 'Monterrico',
            '2': 'Mayorazgo'
        };

        const sedeAsignada = sedes[assigned_campus_id];

        if (!sedeAsignada) {
            throw new Error('La sede seleccionada no es válida.');
        }

        // Obtener el rol encargado.
        const roles = await rolService.listarRoles();

        const rolEncargado = roles.find(
            rol => rol.nombre.toLowerCase() === 'encargado'
        );

        if (!rolEncargado) {
            throw new Error('No existe el rol encargado.');
        }

        // Registrar encargado.
        await usuarioService.registrarUsuario({
            id_rol: rolEncargado.id_rol,
            nombres: nombres.trim(),
            apellidos: apellidos.trim(),
            correo: correoNormalizado,
            password_hash: password,
            codigo: null,
            carrera: null,
            ciclo: null,
            sede_asignada: sedeAsignada,
            estado: 'pendiente',
            inasistencias: 0
        });

        return res.render('visit/solicitud-enviada', {
            title: 'Solicitud enviada',
            currentPage: 'request-sent',
            css: '/assets/css/cuenta-creada.css',
            email: correoNormalizado
        });

    } catch (error) {
        console.error('Error al registrar encargado:', error);

        return res.status(400).render('visit/sign-up', {
            title: 'Crear cuenta',
            errorRegistro: error.message || 'No se pudo registrar la solicitud.',
            currentPage: 'sign-up',
            css: '/assets/css/sign-up.css'
        });
    }
};


// ============================================
// LOGIN ALTERNATIVO
// ============================================

export async function login2(req, res) {
    const { user, password } = req.body;

    const validUser = process.env.DEFAULT_USER || 'admin';
    const validPassword = process.env.DEFAULT_PASSWORD || '123';

    if (validUser == user && validPassword == password) {
        req.session.user = {
            id: 1,
            username: user
        };

        req.flash('success', '¡Bienvenido! Has iniciado sesión correctamente.');

        return req.session.save(() => {
            res.redirect('/admin');
        });
    }

    req.flash('error', 'Credenciales incorrectas');

    const success_messages = req.flash('success');
    const error_messages = req.flash('error');
    const warning_messages = req.flash('warning');
    const info_messages = req.flash('info');

    const hasFlashMessages =
        success_messages.length > 0 ||
        error_messages.length > 0 ||
        warning_messages.length > 0 ||
        info_messages.length > 0;

    return res.render('website/sign-in', {
        title: 'Iniciar Sesión',
        user: user,
        success_messages,
        error_messages,
        warning_messages,
        info_messages,
        hasFlashMessages
    });
}


// ============================================
// CERRAR SESIÓN
// ============================================

export const logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send('No se pudo cerrar la sesión.');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/sign-in');
    });
};
