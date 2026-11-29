import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Reserva = sequelize.define('Reserva', {
    id_reserva: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_bloque: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true
    },
    codigo_reserva: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
    },
    motivo: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    cantidad_asistentes: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estado: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'pendiente'
    },
    fecha_creacion: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    hora_llegada: {
        type: DataTypes.TIME,
        allowNull: true
    }
}, {
    tableName: 'reserva',
    timestamps: false
});

export default Reserva;