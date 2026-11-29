-- migrate:up
INSERT INTO bloqueo_mantenimiento (
    id_bloqueo, id_espacio, id_encargado, fecha_inicio, fecha_fin, motivo
) VALUES
(1, 2, 4, '2026-12-03', '2026-12-04',
 'Mantenimiento preventivo de los equipos del laboratorio');

SELECT setval(pg_get_serial_sequence('bloqueo_mantenimiento', 'id_bloqueo'), (SELECT MAX(id_bloqueo) FROM bloqueo_mantenimiento));

-- migrate:down
DELETE FROM bloqueo_mantenimiento;

