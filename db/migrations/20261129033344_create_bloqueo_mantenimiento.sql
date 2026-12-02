-- migrate:up
CREATE TABLE bloqueo_mantenimiento (
    id_bloqueo SERIAL PRIMARY KEY,
    id_espacio INT NOT NULL REFERENCES espacio(id_espacio),
    id_encargado INT NOT NULL REFERENCES usuario(id_usuario),
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    motivo VARCHAR(500) NOT NULL,

    CONSTRAINT chk_mantenimiento_fechas
        CHECK (fecha_fin >= fecha_inicio)
);

-- migrate:down
DROP TABLE IF EXISTS bloqueo_mantenimiento CASCADE;
