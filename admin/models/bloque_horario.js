import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const BloqueHorario = sequelize.define('BloqueHorario', {
    id_bloque: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_espacio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    hora_inicio: {
        type: DataTypes.TIME,
        allowNull: false
    },
    hora_fin: {
        type: DataTypes.TIME,
        allowNull: false
    },
    estado: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'disponible'
    }
}, {
    tableName: 'bloque_horario',
    timestamps: false
});

export default BloqueHorario;