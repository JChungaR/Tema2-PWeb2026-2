-- migrate:up
CREATE TABLE historial_reserva (
    id_historial SERIAL PRIMARY KEY,
    id_reserva INT NOT NULL REFERENCES reserva(id_reserva)
        ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
    accion VARCHAR(100) NOT NULL,
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    descripcion VARCHAR(500)
);

-- migrate:down
DROP TABLE IF EXISTS historial_reserva CASCADE;

