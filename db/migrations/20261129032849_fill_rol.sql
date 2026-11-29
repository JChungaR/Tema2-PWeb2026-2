-- migrate:up
INSERT INTO rol (id_rol, nombre) VALUES
(1, 'estudiante'),
(2, 'encargado'),
(3, 'administrador');

SELECT setval(pg_get_serial_sequence('rol', 'id_rol'), (SELECT MAX(id_rol) FROM rol));


-- migrate:down
DELETE FROM rol;
