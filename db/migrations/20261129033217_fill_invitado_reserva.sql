-- migrate:up
INSERT INTO invitado_reserva (id_reserva, id_usuario) VALUES
(1, 2), (1, 3), (2, 1);

-- migrate:down
DELETE FROM invitado_reserva;
