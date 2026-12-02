-- migrate:up
CREATE TABLE historial_estado_espacio (
    id_historial_estado SERIAL PRIMARY KEY,
    id_espacio INTEGER NOT NULL REFERENCES espacio(id_espacio),
    id_usuario INTEGER NOT NULL REFERENCES usuario(id_usuario),
    estado_anterior VARCHAR(20) NOT NULL,
    estado_nuevo VARCHAR(20) NOT NULL,
    motivo TEXT NOT NULL,
    fecha_cambio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_historial_estado_espacio
    ON historial_estado_espacio (id_espacio, fecha_cambio DESC);

-- migrate:down
DROP TABLE historial_estado_espacio;
