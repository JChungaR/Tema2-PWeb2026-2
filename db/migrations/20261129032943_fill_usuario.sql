-- migrate:up
INSERT INTO usuario (
    id_usuario, id_rol, nombres, apellidos, correo,
    password_hash, codigo, carrera, ciclo, sede_asignada, estado, inasistencias
) VALUES
(1, 1, 'Juan', 'Perez', 'estudiante@ulima.edu.pe',
 'Estudiante123', '20260001', 'Ingenieria de Sistemas', 6, NULL, 'activo', 0),
(2, 1, 'Ana', 'Torres', 'ana.torres@ulima.edu.pe',
 'Ana12345', '20260002', 'Ingenieria Industrial', 5, NULL, 'activo', 0),
(3, 1, 'Luis', 'Ramirez', 'luis.ramirez@ulima.edu.pe',
 'Luis12345', '20260003', 'Ingenieria de Sistemas', 7, NULL, 'activo', 1),
(4, 2, 'Maria', 'Lopez', 'encargado@ulima.edu.pe',
 'Encargado123', NULL, NULL, NULL, 'Monterrico', 'activo', 0),
(5, 2, 'Pedro', 'Sanchez', 'pedro.sanchez@ulima.edu.pe',
 'Pedro12345', NULL, NULL, NULL, 'Mayorazgo', 'activo', 0),
(6, 3, 'Carlos', 'Garcia', 'admin@ulima.edu.pe',
 'Admin12345', NULL, NULL, NULL, NULL, 'activo', 0);

SELECT setval(pg_get_serial_sequence('usuario', 'id_usuario'), (SELECT MAX(id_usuario) FROM usuario));


-- migrate:down
DELETE FROM usuario;
