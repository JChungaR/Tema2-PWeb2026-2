-- migrate:up
CREATE TABLE seguimiento_incidencia (
    id_seguimiento SERIAL PRIMARY KEY,
    id_incidencia INT NOT NULL REFERENCES incidencia(id_incidencia)
        ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
    comentario VARCHAR(1000) NOT NULL,
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- migrate:down
DROP TABLE IF EXISTS seguimiento_incidencia CASCADE;
