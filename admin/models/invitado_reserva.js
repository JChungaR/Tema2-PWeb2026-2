import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const InvitadoReserva = sequelize.define('InvitadoReserva', {
    id_reserva: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    id_usuario: {
        type: DataTypes.INTEGER,
        primaryKey: true
    }
}, {
    tableName: 'invitado_reserva',
    timestamps: false
});

export default InvitadoReserva;