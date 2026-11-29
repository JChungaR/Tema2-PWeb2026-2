import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Incidencia = sequelize.define('Incidencia', {
    id_incidencia: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_espacio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_usuario_reporta: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    codigo: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
    },
    tipo: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    fecha_detectada: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    id_bloque: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    estado: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'pendiente'
    },
    fecha_solucion: {
        type: DataTypes.DATE,
        allowNull: true
    },
    descripcion_solucion: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'incidencia',
    timestamps: false
});

export default Incidencia;