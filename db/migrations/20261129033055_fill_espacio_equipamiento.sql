-- migrate:up
INSERT INTO espacio_equipamiento (id_espacio, id_equipamiento, cantidad) VALUES
(1, 1, 30), (1, 2, 1), (1, 3, 1), (1, 8, 2),
(2, 1, 25), (2, 3, 1), (2, 8, 2),
(3, 3, 1), (3, 4, 1), (3, 10, 2),
(4, 3, 1), (4, 10, 1),
(5, 4, 1), (5, 10, 1);

-- migrate:down

DELETE FROM espacio_equipamiento;
