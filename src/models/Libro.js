/**
 * Modelo Libro.
 * Basado en la clase Libro del diagrama de clases (título, autor, categoría,
 * estado, descripción) y en la tabla Libro de la base de datos (ISBN, editorial,
 * año de publicación). La cantidad de ejemplares controla la disponibilidad.
 */
const mongoose = require('mongoose');

const libroSchema = new mongoose.Schema(
    {
        titulo: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: 200 },
        isbn: { type: String, trim: true, unique: true, sparse: true },
        autor: { type: String, required: [true, 'El autor es obligatorio'], trim: true },
        categoria: { type: String, required: [true, 'La categoría es obligatoria'], trim: true },
        editorial: { type: String, trim: true },
        anioPublicacion: { type: Number, min: 1000, max: 2100 },
        descripcion: { type: String, trim: true },
        // RN-03: un libro "Inactivo" no se puede prestar
        estado: { type: String, enum: ['Activo', 'Inactivo'], default: 'Activo' },
        ejemplaresTotales: { type: Number, required: true, min: 1 },
        ejemplaresDisponibles: { type: Number, required: true, min: 0 }
    },
    { timestamps: { createdAt: 'fechaRegistro', updatedAt: 'fechaActualizacion' }, versionKey: false }
);

/**
 * Indica si el libro se puede prestar en este momento (consult_dispo del diagrama).
 */
libroSchema.methods.estaDisponible = function () {
    return this.estado === 'Activo' && this.ejemplaresDisponibles > 0;
};

module.exports = mongoose.model('Libro', libroSchema);
