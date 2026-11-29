-- migrate:up
CREATE TABLE invitado_reserva (
    id_reserva INT NOT NULL REFERENCES reserva(id_reserva)
        ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuario(id_usuario),

    PRIMARY KEY (id_reserva, id_usuario)
);

-- migrate:down
DROP TABLE IF EXISTS invitado_reserva CASCADE;
