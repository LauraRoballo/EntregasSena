/**
 * Modelo Reserva.
 * Basado en la clase Reserva del diagrama de clases (fecha y estado de la reserva).
 * Las reservas se atienden en orden de solicitud (RN-09).
 */
const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema(
    {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro', required: true },
        fechaReserva: { type: Date, default: Date.now },
        // Pendiente: en cola | Notificada: el libro ya está disponible para el usuario
        // Atendida: se convirtió en préstamo | Cancelada: anulada por el usuario o el bibliotecario
        estado: { type: String, enum: ['Pendiente', 'Notificada', 'Atendida', 'Cancelada'], default: 'Pendiente' }
    },
    { versionKey: false }
);

module.exports = mongoose.model('Reserva', reservaSchema);
