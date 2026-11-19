/**
 * Modelo Sancion.
 * Basado en la clase Sancion del diagrama de clases (monto y días de retraso).
 * Se genera automáticamente al devolver un libro después de la fecha límite (RN-05).
 */
const mongoose = require('mongoose');

const sancionSchema = new mongoose.Schema(
    {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        prestamo: { type: mongoose.Schema.Types.ObjectId, ref: 'Prestamo', required: true },
        valor: { type: Number, required: true, min: 0 },
        diasRetraso: { type: Number, required: true, min: 1 },
        motivo: { type: String, required: true },
        estado: { type: String, enum: ['Activa', 'Pagada'], default: 'Activa' },
        fechaSancion: { type: Date, default: Date.now },
        fechaPago: { type: Date }
    },
    { versionKey: false }
);

module.exports = mongoose.model('Sancion', sancionSchema);
