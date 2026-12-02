import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const HorarioAtencion = sequelize.define('HorarioAtencion', {
    id_horario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_espacio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    dia_semana: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    hora_apertura: {
        type: DataTypes.TIME,
        allowNull: false
    },
    hora_cierre: {
        type: DataTypes.TIME,
        allowNull: false
    },
    duracion_bloque: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'horario_atencion',
    timestamps: false
});

export default HorarioAtencion;