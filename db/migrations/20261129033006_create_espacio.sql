-- migrate:up
CREATE TABLE espacio (
    id_espacio SERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    sede VARCHAR(100) NOT NULL,
    pabellon VARCHAR(50),
    piso INT,
    aforo INT NOT NULL,
    descripcion VARCHAR(500),
    estado VARCHAR(30) NOT NULL DEFAULT 'disponible',

    CONSTRAINT chk_espacio_aforo CHECK (aforo > 0)
);


-- migrate:down

DROP TABLE IF EXISTS espacio CASCADE;