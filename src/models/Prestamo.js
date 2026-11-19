/**
 * Modelo Prestamo.
 * Basado en la clase Prestamo del diagrama de clases (fecha de salida,
 * fecha de vencimiento y fecha de devolución). La devolución (RF-006) se
 * registra sobre el mismo préstamo.
 */
const mongoose = require('mongoose');

const prestamoSchema = new mongoose.Schema(
    {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro', required: true },
        bibliotecario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
        fechaPrestamo: { type: Date, default: Date.now },
        fechaLimite: { type: Date, required: true },
        fechaDevolucion: { type: Date },
        estado: { type: String, enum: ['Prestado', 'Retrasado', 'Devuelto'], default: 'Prestado' },
        diasRetraso: { type: Number, default: 0 },
        multa: { type: Number, default: 0 },
        observaciones: { type: String, trim: true }
    },
    { versionKey: false }
);

module.exports = mongoose.model('Prestamo', prestamoSchema);
