import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const SeguimientoIncidencia = sequelize.define('SeguimientoIncidencia', {
    id_seguimiento: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_incidencia: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    comentario: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    fecha_hora: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'seguimiento_incidencia',
    timestamps: false
});

export default SeguimientoIncidencia;