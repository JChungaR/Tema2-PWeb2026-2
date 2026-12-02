-- migrate:up
INSERT INTO espacio (
    id_espacio, codigo, nombre, tipo, sede,
    pabellon, piso, aforo, descripcion, estado
) VALUES
(1, 'LAB-101', 'Laboratorio de Cómputo 101', 'laboratorio',
 'Monterrico', 'A', 1, 30, 'Laboratorio equipado con computadoras.', 'activo'),
(2, 'LAB-102', 'Laboratorio de Cómputo 102', 'laboratorio',
 'Monterrico', 'A', 1, 25, 'Laboratorio de cómputo para actividades académicas.', 'activo'),
(3, 'SALA-201', 'Sala de Estudio 201', 'sala_estudio',
 'Monterrico', 'B', 2, 8, 'Sala para estudio y trabajo grupal.', 'activo'),
(4, 'SALA-202', 'Sala de Estudio 202', 'sala_estudio',
 'Monterrico', 'B', 2, 6, 'Sala para reuniones de estudiantes.', 'activo'),
(5, 'CAB-301', 'Cabina de Estudio 301', 'cabina',
 'Monterrico', 'C', 3, 2, 'Cabina para actividades individuales o en pareja.', 'activo');

SELECT setval(pg_get_serial_sequence('espacio', 'id_espacio'), (SELECT MAX(id_espacio) FROM espacio));


-- migrate:down
DELETE FROM espacio;
