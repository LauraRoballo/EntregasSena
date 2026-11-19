/**
 * Carga datos de prueba (usuarios, libros y préstamos) para probar la API.
 * - Se ejecuta solo al usar "npm run memoria".
 * - También se puede ejecutar con "npm run seed" sobre la base de datos del .env.
 *   ¡Ojo! borra los datos existentes de las colecciones de la API.
 */
require('dotenv').config();
const Usuario = require('./models/Usuario');
const Libro = require('./models/Libro');
const Prestamo = require('./models/Prestamo');
const Reserva = require('./models/Reserva');
const Sancion = require('./models/Sancion');
const Notificacion = require('./models/Notificacion');

const MILISEGUNDOS_DIA = 24 * 60 * 60 * 1000;

// Usuarios de prueba: uno por cada rol del sistema
const usuariosPrueba = [
    {
        nombre: 'Marta',
        apellido: 'Rodríguez',
        correo: 'admin@liceofemenino.edu.co',
        contrasena: 'Admin12345',
        rol: 'Administrador'
    },
    {
        nombre: 'Rosa',
        apellido: 'Martínez',
        correo: 'bibliotecaria@liceofemenino.edu.co',
        contrasena: 'Biblio12345',
        rol: 'Bibliotecario'
    },
    {
        nombre: 'Ana',
        apellido: 'Ramírez',
        correo: 'ana.ramirez@liceofemenino.edu.co',
        contrasena: 'Alumna12345',
        rol: 'Alumno'
    },
    {
        nombre: 'Laura',
        apellido: 'Gómez',
        correo: 'laura.gomez@liceofemenino.edu.co',
        contrasena: 'Alumna12345',
        rol: 'Alumno'
    },
    {
        nombre: 'Juan',
        apellido: 'Pérez',
        correo: 'juan.perez@liceofemenino.edu.co',
        contrasena: 'Docente12345',
        rol: 'Docente'
    }
];

// Libros de prueba del catálogo
const librosPrueba = [
    {
        titulo: 'Cien años de soledad',
        autor: 'Gabriel García Márquez',
        categoria: 'Novela',
        editorial: 'Sudamericana',
        isbn: '9780307474728',
        anioPublicacion: 1967,
        ejemplaresTotales: 3
    },
    {
        titulo: 'El principito',
        autor: 'Antoine de Saint-Exupéry',
        categoria: 'Literatura infantil',
        editorial: 'Salamandra',
        isbn: '9788498381498',
        anioPublicacion: 1943,
        ejemplaresTotales: 2
    },
    {
        titulo: 'Historia de Colombia',
        autor: 'Jorge Orlando Melo',
        categoria: 'Historia',
        editorial: 'Crítica',
        isbn: '9789584257413',
        anioPublicacion: 2017,
        ejemplaresTotales: 1
    },
    {
        titulo: 'Cálculo diferencial',
        autor: 'Jorge Saenz',
        categoria: 'Matemáticas',
        editorial: 'Hipotenusa',
        isbn: '9789801290292',
        anioPublicacion: 2005,
        ejemplaresTotales: 2
    },
    {
        titulo: 'María',
        autor: 'Jorge Isaacs',
        categoria: 'Novela',
        editorial: 'Panamericana',
        isbn: '9789583003462',
        anioPublicacion: 1867,
        ejemplaresTotales: 1
    },
    {
        titulo: 'La vorágine',
        autor: 'José Eustasio Rivera',
        categoria: 'Novela',
        editorial: 'Panamericana',
        isbn: '9789583000430',
        anioPublicacion: 1924,
        ejemplaresTotales: 1,
        estado: 'Inactivo'
    }
];

/**
 * Borra las colecciones y crea los datos de prueba.
 */
async function cargarDatosPrueba() {
    await Promise.all(
        [Usuario, Libro, Prestamo, Reserva, Sancion, Notificacion].map((Modelo) => Modelo.deleteMany({}))
    );

    // Se usa create uno a uno para que el hook pre('save') cifre cada contraseña
    const usuarios = [];
    for (const datos of usuariosPrueba) {
        usuarios.push(await Usuario.create(datos));
    }
    const libros = await Libro.insertMany(
        librosPrueba.map((libro) => ({ ...libro, ejemplaresDisponibles: libro.ejemplaresTotales }))
    );

    const [, bibliotecaria, , lauraGomez, juanPerez] = usuarios;
    const historia = libros[2];
    const maria = libros[4];
    const ahora = Date.now();

    // Préstamo vencido (para probar la sanción automática al devolver)
    await Prestamo.create({
        usuario: lauraGomez._id,
        libro: historia._id,
        bibliotecario: bibliotecaria._id,
        fechaPrestamo: new Date(ahora - 20 * MILISEGUNDOS_DIA),
        fechaLimite: new Date(ahora - 12 * MILISEGUNDOS_DIA)
    });
    // Préstamo vigente: deja el libro "María" sin ejemplares (para probar reservas)
    await Prestamo.create({
        usuario: juanPerez._id,
        libro: maria._id,
        bibliotecario: bibliotecaria._id,
        fechaLimite: new Date(ahora + 10 * MILISEGUNDOS_DIA)
    });
    await Libro.updateMany({ _id: { $in: [historia._id, maria._id] } }, { ejemplaresDisponibles: 0 });

    console.log('Datos de prueba cargados: 5 usuarios, 6 libros y 2 préstamos');
}

// Permite ejecutar este archivo directamente con "npm run seed"
if (require.main === module) {
    const { conectarBaseDatos, desconectarBaseDatos } = require('./config/db');
    conectarBaseDatos(false)
        .then(cargarDatosPrueba)
        .catch((error) => console.error('Error cargando datos:', error.message))
        .finally(desconectarBaseDatos);
}

module.exports = { cargarDatosPrueba, usuariosPrueba };
