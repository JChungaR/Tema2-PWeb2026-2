-- migrate:up
CREATE TABLE rol (
    id_rol SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

-- migrate:down

DROP TABLE IF EXISTS rol CASCADE;
