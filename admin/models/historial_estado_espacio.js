import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const HistorialEstadoEspacio = sequelize.define('HistorialEstadoEspacio', {
    id_historial_estado: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_espacio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estado_anterior: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    estado_nuevo: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    motivo: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    fecha_cambio: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'historial_estado_espacio',
    timestamps: false
});

export default HistorialEstadoEspacio;
