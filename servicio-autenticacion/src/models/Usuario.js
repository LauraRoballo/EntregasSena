/**
 * Modelo Usuario del servicio de autenticación.
 * Guarda el nombre de usuario y la contraseña cifrada con bcrypt.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema(
    {
        usuario: {
            type: String,
            required: [true, 'El usuario es obligatorio'],
            unique: true,
            lowercase: true,
            trim: true
        },
        // La contraseña nunca se guarda en texto plano
        contrasena: { type: String, required: [true, 'La contraseña es obligatoria'] }
    },
    { timestamps: { createdAt: 'fechaRegistro', updatedAt: false }, versionKey: false }
);

/**
 * Antes de guardar, cifra la contraseña si es nueva o cambió.
 */
usuarioSchema.pre('save', async function (next) {
    if (!this.isModified('contrasena')) {
        return next();
    }
    this.contrasena = await bcrypt.hash(this.contrasena, 10);
    next();
});

/**
 * Compara la contraseña escrita por el usuario con el hash almacenado.
 * @param {string} contrasenaPlano
 * @returns {Promise<boolean>}
 */
usuarioSchema.methods.verificarContrasena = function (contrasenaPlano) {
    return bcrypt.compare(contrasenaPlano, this.contrasena);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
