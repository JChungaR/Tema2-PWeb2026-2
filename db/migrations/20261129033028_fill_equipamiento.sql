-- migrate:up
INSERT INTO equipamiento (id_equipamiento, nombre) VALUES
(1, 'Computadora'),
(2, 'Proyector'),
(3, 'Pizarra'),
(4, 'Monitor'),
(5, 'Micrófono'),
(6, 'Cámara'),
(7, 'Parlantes'),
(8, 'Cable HDMI'),
(9, 'Adaptador'),
(10, 'Mesa');

SELECT setval(pg_get_serial_sequence('equipamiento', 'id_equipamiento'), (SELECT MAX(id_equipamiento) FROM equipamiento));


-- migrate:down
DELETE FROM equipamiento;

