/**
 * Modelo Usuario.
 * Basado en la clase Usuario del diagrama de clases (nombre, apellido,
 * correo institucional, contraseña) y en la tabla TipoUsuario (rol).
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../config/politicas');

const usuarioSchema = new mongoose.Schema(
    {
        nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true, maxlength: 60 },
        apellido: { type: String, required: [true, 'El apellido es obligatorio'], trim: true, maxlength: 60 },
        correo: {
            type: String,
            required: [true, 'El correo institucional es obligatorio'],
            unique: true,
            lowercase: true,
            trim: true
        },
        telefono: { type: String, trim: true },
        // Campo del prototipo "Registro"
        fechaNacimiento: { type: Date },
        // Recuperación de contraseña (prototipos "Olvidó su contraseña" y "Validar código")
        codigoRecuperacion: { type: String, select: false },
        codigoExpira: { type: Date, select: false },
        // select: false evita que la contraseña se devuelva en las consultas
        contrasena: { type: String, required: true, select: false },
        rol: {
            type: String,
            enum: Object.values(ROLES),
            required: [true, 'El rol es obligatorio']
        },
        activo: { type: Boolean, default: true }
    },
    { timestamps: { createdAt: 'fechaRegistro', updatedAt: 'fechaActualizacion' }, versionKey: false }
);

/**
 * Antes de guardar, cifra la contraseña si fue creada o modificada.
 */
usuarioSchema.pre('save', async function (next) {
    if (!this.isModified('contrasena')) {
        return next();
    }
    this.contrasena = await bcrypt.hash(this.contrasena, 10);
    next();
});

/**
 * Compara una contraseña en texto plano con el hash guardado.
 * @param {string} contrasenaPlano contraseña que escribió el usuario.
 * @returns {Promise<boolean>}
 */
usuarioSchema.methods.verificarContrasena = function (contrasenaPlano) {
    return bcrypt.compare(contrasenaPlano, this.contrasena);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
