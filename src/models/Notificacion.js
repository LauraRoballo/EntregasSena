/**
 * Modelo Notificacion (RF-010).
 * Mensajes que el sistema genera para el usuario, por ejemplo cuando un
 * libro que reservó vuelve a estar disponible (RN-08).
 */
const mongoose = require('mongoose');

const notificacionSchema = new mongoose.Schema(
    {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
        mensaje: { type: String, required: true },
        leida: { type: Boolean, default: false },
        fecha: { type: Date, default: Date.now }
    },
    { versionKey: false }
);

module.exports = mongoose.model('Notificacion', notificacionSchema);
