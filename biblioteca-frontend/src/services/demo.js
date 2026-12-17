/**
 * Modo demostración.
 * Simula las respuestas de la API REST con datos guardados en el navegador
 * (localStorage) cuando el servidor de la API no está encendido. Así se puede
 * revisar la navegación del front-end sin instalar nada.
 * Aplica una versión simplificada de las mismas reglas de negocio de la API.
 */
const CLAVE_DATOS = 'bibliotecaDatosDemo';
const DIA = 24 * 60 * 60 * 1000;
const politicas = { maxLibros: { Alumno: 3, Docente: 5 }, dias: { Alumno: 8, Docente: 15 }, multaPorDia: 1000 };

/**
 * Datos iniciales (los mismos usuarios y libros de prueba de la API).
 */
function datosIniciales() {
    const ahora = Date.now();
    const usuario = (id, nombre, apellido, correo, contrasena, rol) => ({
        _id: id,
        nombre,
        apellido,
        correo,
        contrasena,
        rol,
        telefono: '',
        activo: true,
        fechaRegistro: new Date(ahora).toISOString()
    });
    const libro = (id, titulo, autor, categoria, isbn, total, disponibles, estado) => ({
        _id: id,
        titulo,
        autor,
        categoria,
        isbn,
        editorial: '',
        ejemplaresTotales: total,
        ejemplaresDisponibles: disponibles,
        estado: estado || 'Activo'
    });
    return {
        secuencia: 100,
        usuarios: [
            usuario('u1', 'Marta', 'Rodríguez', 'admin@liceofemenino.edu.co', 'Admin12345', 'Administrador'),
            usuario('u2', 'Rosa', 'Martínez', 'bibliotecaria@liceofemenino.edu.co', 'Biblio12345', 'Bibliotecario'),
            usuario('u3', 'Ana', 'Ramírez', 'ana.ramirez@liceofemenino.edu.co', 'Alumna12345', 'Alumno'),
            usuario('u4', 'Laura', 'Gómez', 'laura.gomez@liceofemenino.edu.co', 'Alumna12345', 'Alumno'),
            usuario('u5', 'Juan', 'Pérez', 'juan.perez@liceofemenino.edu.co', 'Docente12345', 'Docente')
        ],
        libros: [
            libro('l1', 'Cien años de soledad', 'Gabriel García Márquez', 'Novela', '9780307474728', 3, 3),
            libro('l2', 'El principito', 'Antoine de Saint-Exupéry', 'Literatura infantil', '9788498381498', 2, 2),
            libro('l3', 'Historia de Colombia', 'Jorge Orlando Melo', 'Historia', '9789584257413', 1, 0),
            libro('l4', 'Cálculo diferencial', 'Jorge Saenz', 'Matemáticas', '9789801290292', 2, 2),
            libro('l5', 'María', 'Jorge Isaacs', 'Novela', '9789583003462', 1, 0),
            libro('l6', 'La vorágine', 'José Eustasio Rivera', 'Novela', '9789583000430', 1, 1, 'Inactivo')
        ],
        prestamos: [
            {
                _id: 'p1',
                usuario: 'u4',
                libro: 'l3',
                fechaPrestamo: new Date(ahora - 20 * DIA).toISOString(),
                fechaLimite: new Date(ahora - 12 * DIA).toISOString(),
                estado: 'Prestado',
                multa: 0,
                diasRetraso: 0
            },
            {
                _id: 'p2',
                usuario: 'u5',
                libro: 'l5',
                fechaPrestamo: new Date(ahora).toISOString(),
                fechaLimite: new Date(ahora + 10 * DIA).toISOString(),
                estado: 'Prestado',
                multa: 0,
                diasRetraso: 0
            }
        ],
        reservas: [],
        sanciones: [],
        notificaciones: []
    };
}

function leer() {
    const texto = localStorage.getItem(CLAVE_DATOS);
    return texto ? JSON.parse(texto) : datosIniciales();
}

function guardar(datos) {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
}

const exito = (codigo, mensaje, datos) => ({ codigo, json: { ok: true, mensaje, datos } });
const fallo = (codigo, mensaje) => ({ codigo, json: { ok: false, mensaje } });
const nuevoId = (datos, prefijo) => prefijo + ++datos.secuencia;

/**
 * Copia un usuario sin la contraseña.
 */
function sinContrasena(usuario) {
    const copia = Object.assign({}, usuario);
    delete copia.contrasena;
    delete copia.codigoRecuperacion;
    delete copia.codigoExpira;
    delete copia.tokenRestablecer;
    return copia;
}

/**
 * Reemplaza los ids de usuario y libro por sus objetos (como populate de mongoose).
 */
function poblar(datos, registro) {
    const copia = Object.assign({}, registro);
    copia.usuario = sinContrasena(datos.usuarios.find((u) => u._id === registro.usuario) || {});
    copia.libro = datos.libros.find((l) => l._id === registro.libro) || null;
    return copia;
}

function actualizarRetrasos(datos) {
    datos.prestamos.forEach((p) => {
        if (p.estado === 'Prestado' && new Date(p.fechaLimite) < new Date()) {
            p.estado = 'Retrasado';
        }
    });
}

// ---------- Manejadores de cada ruta ----------

function login(datos, cuerpo) {
    const usuario = datos.usuarios.find((u) => u.correo === String(cuerpo.correo).toLowerCase());
    if (!usuario || usuario.contrasena !== cuerpo.contrasena) {
        return fallo(401, 'Error en la autenticación: correo o contraseña incorrectos');
    }
    return exito(200, 'Autenticación satisfactoria', {
        token: 'demo-' + usuario._id,
        usuario: sinContrasena(usuario)
    });
}

function listarLibros(datos, consulta) {
    const texto = (consulta.get('buscar') || '').toLowerCase();
    let libros = datos.libros.filter(
        (l) => !texto || (l.titulo + l.autor + (l.isbn || '')).toLowerCase().includes(texto)
    );
    if (consulta.get('disponibles') === 'true') {
        libros = libros.filter((l) => l.estado === 'Activo' && l.ejemplaresDisponibles > 0);
    }
    libros.sort((a, b) => a.titulo.localeCompare(b.titulo));
    return exito(200, 'Se encontraron ' + libros.length + ' libro(s)', libros);
}

function guardarLibro(datos, cuerpo, id) {
    if (!id) {
        const libro = Object.assign({ estado: 'Activo' }, cuerpo, {
            _id: nuevoId(datos, 'l'),
            ejemplaresDisponibles: cuerpo.ejemplaresTotales
        });
        datos.libros.push(libro);
        return exito(201, 'Libro registrado correctamente', libro);
    }
    const libro = datos.libros.find((l) => l._id === id);
    if (!libro) {
        return fallo(404, 'Libro no encontrado');
    }
    const prestados = libro.ejemplaresTotales - libro.ejemplaresDisponibles;
    if (cuerpo.ejemplaresTotales !== undefined && cuerpo.ejemplaresTotales < prestados) {
        return fallo(409, 'Hay ' + prestados + ' ejemplar(es) prestados; el total no puede ser menor');
    }
    Object.assign(libro, cuerpo);
    libro.ejemplaresDisponibles = libro.ejemplaresTotales - prestados;
    return exito(200, 'Libro actualizado correctamente', libro);
}

function eliminarLibro(datos, id) {
    if (datos.prestamos.some((p) => p.libro === id && p.estado !== 'Devuelto')) {
        return fallo(409, 'El libro tiene préstamos activos, no se puede eliminar');
    }
    datos.libros = datos.libros.filter((l) => l._id !== id);
    return exito(200, 'Libro eliminado correctamente');
}

function listarUsuarios(datos, consulta) {
    const rol = consulta.get('rol');
    const texto = (consulta.get('buscar') || '').toLowerCase();
    const usuarios = datos.usuarios
        .filter(
            (u) =>
                (!rol || u.rol === rol) &&
                (!texto || (u.nombre + ' ' + u.apellido + u.correo).toLowerCase().includes(texto))
        )
        .map(sinContrasena);
    return exito(200, 'Se encontraron ' + usuarios.length + ' usuario(s)', usuarios);
}

function listarPrestamos(datos, consulta) {
    actualizarRetrasos(datos);
    const estado = consulta.get('estado');
    const lista = datos.prestamos
        .filter((p) => !estado || p.estado === estado)
        .sort((a, b) => new Date(b.fechaPrestamo) - new Date(a.fechaPrestamo))
        .map((p) => poblar(datos, p));
    return exito(200, 'Se encontraron ' + lista.length + ' préstamo(s)', lista);
}

function registrarPrestamo(datos, cuerpo, usuarioSesion) {
    const usuario = datos.usuarios.find((u) => u._id === cuerpo.usuarioId);
    const libro = datos.libros.find((l) => l._id === cuerpo.libroId);
    if (!usuario || !libro) {
        return fallo(404, 'Usuario o libro no encontrado');
    }
    if (datos.sanciones.some((s) => s.usuario === usuario._id && s.estado === 'Activa')) {
        return fallo(409, 'El usuario tiene sanciones activas; debe pagarlas antes de un nuevo préstamo');
    }
    const activos = datos.prestamos.filter((p) => p.usuario === usuario._id && p.estado !== 'Devuelto').length;
    if (activos >= politicas.maxLibros[usuario.rol]) {
        return fallo(409, 'El usuario alcanzó el máximo de ' + politicas.maxLibros[usuario.rol] + ' libro(s) (RN-01)');
    }
    if (libro.estado !== 'Activo' || libro.ejemplaresDisponibles < 1) {
        return fallo(409, 'El libro no está disponible para préstamo (RN-03)');
    }
    const maximo = Date.now() + politicas.dias[usuario.rol] * DIA;
    const fechaLimite = cuerpo.fechaLimite ? new Date(cuerpo.fechaLimite).getTime() : maximo;
    if (fechaLimite > maximo || fechaLimite <= Date.now()) {
        return fallo(
            400,
            'Para un ' +
                usuario.rol.toLowerCase() +
                ' el préstamo máximo es de ' +
                politicas.dias[usuario.rol] +
                ' días (RN-02)'
        );
    }
    libro.ejemplaresDisponibles -= 1;
    const prestamo = {
        _id: nuevoId(datos, 'p'),
        usuario: usuario._id,
        libro: libro._id,
        bibliotecario: usuarioSesion._id,
        fechaPrestamo: new Date().toISOString(),
        fechaLimite: new Date(fechaLimite).toISOString(),
        estado: 'Prestado',
        multa: 0,
        diasRetraso: 0
    };
    datos.prestamos.push(prestamo);
    datos.reservas.forEach((r) => {
        if (r.usuario === usuario._id && r.libro === libro._id && ['Pendiente', 'Notificada'].includes(r.estado)) {
            r.estado = 'Atendida';
        }
    });
    return exito(201, 'Préstamo registrado correctamente', poblar(datos, prestamo));
}

function registrarDevolucion(datos, id, cuerpo) {
    const prestamo = datos.prestamos.find((p) => p._id === id);
    if (!prestamo) {
        return fallo(404, 'Préstamo no encontrado');
    }
    if (prestamo.estado === 'Devuelto') {
        return fallo(409, 'Este préstamo ya fue devuelto');
    }
    const hoy = new Date().setHours(0, 0, 0, 0);
    const limite = new Date(prestamo.fechaLimite).setHours(0, 0, 0, 0);
    const diasRetraso = Math.max(0, Math.round((hoy - limite) / DIA));
    Object.assign(prestamo, {
        estado: 'Devuelto',
        fechaDevolucion: new Date().toISOString(),
        diasRetraso,
        multa: diasRetraso * politicas.multaPorDia,
        observaciones: cuerpo.observaciones
    });
    const libro = datos.libros.find((l) => l._id === prestamo.libro);
    if (libro) {
        libro.ejemplaresDisponibles += 1;
    }
    let sancion = null;
    if (diasRetraso > 0) {
        sancion = {
            _id: nuevoId(datos, 's'),
            usuario: prestamo.usuario,
            prestamo: prestamo._id,
            valor: prestamo.multa,
            diasRetraso,
            motivo: 'Devolución con ' + diasRetraso + ' día(s) de retraso',
            estado: 'Activa',
            fechaSancion: new Date().toISOString()
        };
        datos.sanciones.push(sancion);
    }
    const siguiente =
        datos.reservas
            .filter((r) => r.libro === prestamo.libro && r.estado === 'Pendiente')
            .sort((a, b) => new Date(a.fechaReserva) - new Date(b.fechaReserva))[0] || null;
    if (siguiente) {
        siguiente.estado = 'Notificada';
    }
    const mensaje = sancion
        ? 'Devolución registrada con ' + diasRetraso + ' día(s) de retraso; se generó una sanción de $' + prestamo.multa
        : 'Devolución registrada a tiempo';
    return exito(200, mensaje, { prestamo, sancion, reservaNotificada: siguiente });
}

function listarReservas(datos, consulta) {
    const estado = consulta.get('estado');
    const lista = datos.reservas
        .filter((r) => !estado || r.estado === estado)
        .sort((a, b) => new Date(a.fechaReserva) - new Date(b.fechaReserva))
        .map((r) => poblar(datos, r));
    return exito(200, 'Se encontraron ' + lista.length + ' reserva(s)', lista);
}

function crearReserva(datos, cuerpo) {
    const libro = datos.libros.find((l) => l._id === cuerpo.libroId);
    if (!libro) {
        return fallo(404, 'Libro no encontrado');
    }
    if (libro.ejemplaresDisponibles > 0) {
        return fallo(409, 'El libro tiene ejemplares disponibles; solicite el préstamo directamente');
    }
    if (datos.sanciones.some((s) => s.usuario === cuerpo.usuarioId && s.estado === 'Activa')) {
        return fallo(409, 'Tiene sanciones activas, no puede realizar reservas (RN-04)');
    }
    const activas = datos.reservas.filter(
        (r) => r.libro === libro._id && ['Pendiente', 'Notificada'].includes(r.estado)
    );
    if (activas.some((r) => r.usuario === cuerpo.usuarioId)) {
        return fallo(409, 'Ya tiene una reserva activa de este libro');
    }
    const reserva = {
        _id: nuevoId(datos, 'r'),
        usuario: cuerpo.usuarioId,
        libro: libro._id,
        fechaReserva: new Date().toISOString(),
        estado: 'Pendiente'
    };
    datos.reservas.push(reserva);
    return exito(201, 'Reserva registrada. Posición en la cola: ' + (activas.length + 1), poblar(datos, reserva));
}

function cancelarReserva(datos, id) {
    const reserva = datos.reservas.find((r) => r._id === id);
    if (!reserva || !['Pendiente', 'Notificada'].includes(reserva.estado)) {
        return fallo(409, 'La reserva no se puede cancelar');
    }
    reserva.estado = 'Cancelada';
    return exito(200, 'Reserva cancelada correctamente', reserva);
}

function listarSanciones(datos, consulta) {
    const estado = consulta.get('estado');
    const lista = datos.sanciones.filter((s) => !estado || s.estado === estado).map((s) => poblar(datos, s));
    return exito(200, 'Se encontraron ' + lista.length + ' sanción(es)', lista);
}

function pagarSancion(datos, id) {
    const sancion = datos.sanciones.find((s) => s._id === id);
    if (!sancion || sancion.estado === 'Pagada') {
        return fallo(409, 'La sanción ya fue pagada o no existe');
    }
    sancion.estado = 'Pagada';
    return exito(200, 'Pago de la sanción registrado', sancion);
}

function estadisticas(datos) {
    actualizarRetrasos(datos);
    const activos = datos.prestamos.filter((p) => p.estado !== 'Devuelto');
    const conteo = {};
    datos.prestamos.forEach((p) => {
        conteo[p.libro] = (conteo[p.libro] || 0) + 1;
    });
    const librosMasPrestados = Object.keys(conteo)
        .sort((a, b) => conteo[b] - conteo[a])
        .slice(0, 5)
        .map((id) => ({
            titulo: (datos.libros.find((l) => l._id === id) || {}).titulo || '—',
            totalPrestamos: conteo[id]
        }));
    return exito(200, 'Estadísticas de la biblioteca', {
        totales: {
            totalLibros: datos.libros.length,
            totalUsuarios: datos.usuarios.length,
            prestamosActivos: activos.length,
            prestamosRetrasados: activos.filter((p) => p.estado === 'Retrasado').length,
            reservasPendientes: datos.reservas.filter((r) => ['Pendiente', 'Notificada'].includes(r.estado)).length,
            sancionesActivas: datos.sanciones.filter((s) => s.estado === 'Activa').length
        },
        librosMasPrestados,
        usuariosConMasPrestamos: []
    });
}

/**
 * Enruta la petición simulada al manejador correspondiente.
 */
function resolver(datos, metodo, ruta, cuerpo, usuarioSesion) {
    const [camino, textoConsulta] = ruta.split('?');
    const consulta = new URLSearchParams(textoConsulta || '');
    const partes = camino.split('/').filter(Boolean);
    const clave = metodo + ' /' + partes[0] + (partes.length > 1 ? '/:id' : '') + (partes[2] ? '/' + partes[2] : '');
    const id = partes[1];

    const rutas = {
        'GET /auth/:id': () => exito(200, 'Perfil del usuario', sinContrasena(usuarioSesion)),
        'GET /libros': () => listarLibros(datos, consulta),
        'POST /libros': () => guardarLibro(datos, cuerpo),
        'PUT /libros/:id': () => guardarLibro(datos, cuerpo, id),
        'DELETE /libros/:id': () => eliminarLibro(datos, id),
        'GET /usuarios': () => listarUsuarios(datos, consulta),
        'GET /prestamos': () => listarPrestamos(datos, consulta),
        'POST /prestamos': () => registrarPrestamo(datos, cuerpo, usuarioSesion),
        'PUT /prestamos/:id/devolucion': () => registrarDevolucion(datos, id, cuerpo),
        'GET /reservas': () => listarReservas(datos, consulta),
        'POST /reservas': () => crearReserva(datos, cuerpo),
        'PUT /reservas/:id/cancelar': () => cancelarReserva(datos, id),
        'GET /sanciones': () => listarSanciones(datos, consulta),
        'PUT /sanciones/:id/pagar': () => pagarSancion(datos, id),
        'GET /estadisticas': () => estadisticas(datos)
    };
    const manejador = rutas[clave];
    return manejador ? manejador() : fallo(404, 'Ruta no disponible en modo demostración');
}

/*==========================================================
    FLUJO DE CUENTA (prototipos Registro y Recuperar contraseña)
==========================================================*/
const PATRON_CONTRASENA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&]).{8,}$/;
const MENSAJE_CONTRASENA =
    'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial (!@#$%&)';

function registrarUsuario(datos, cuerpo) {
    const correo = String(cuerpo.correo || '')
        .trim()
        .toLowerCase();
    if (!cuerpo.nombre || !cuerpo.apellido || !correo || !cuerpo.fechaNacimiento) {
        return fallo(400, 'Complete todos los campos del registro');
    }
    if (!['Alumno', 'Docente'].includes(cuerpo.rol)) {
        return fallo(400, 'Seleccione un tipo de usuario válido (Alumno o Docente)');
    }
    if (!PATRON_CONTRASENA.test(cuerpo.contrasena || '')) {
        return fallo(400, MENSAJE_CONTRASENA);
    }
    if (datos.usuarios.some((u) => u.correo === correo)) {
        return fallo(409, 'Ya existe una cuenta con ese correo institucional');
    }
    const usuario = {
        _id: nuevoId(datos, 'u'),
        nombre: cuerpo.nombre.trim(),
        apellido: cuerpo.apellido.trim(),
        correo,
        contrasena: cuerpo.contrasena,
        rol: cuerpo.rol,
        fechaNacimiento: cuerpo.fechaNacimiento,
        telefono: '',
        activo: true,
        fechaRegistro: new Date().toISOString()
    };
    datos.usuarios.push(usuario);
    return exito(201, 'Cuenta creada correctamente', sinContrasena(usuario));
}

/**
 * Genera un código de 6 dígitos. Como en modo demostración no hay correo,
 * el código se devuelve en la respuesta (codigoPrueba) para poder probar el flujo.
 */
function solicitarRecuperacion(datos, cuerpo) {
    const correo = String(cuerpo.correo || '')
        .trim()
        .toLowerCase();
    const usuario = datos.usuarios.find((u) => u.correo === correo);
    if (!usuario) {
        return fallo(404, 'No existe una cuenta con ese correo institucional');
    }
    usuario.codigoRecuperacion = String(Math.floor(100000 + Math.random() * 900000));
    usuario.codigoExpira = Date.now() + 15 * 60 * 1000;
    return exito(200, 'Se envió un código de verificación al correo institucional', {
        codigoPrueba: usuario.codigoRecuperacion
    });
}

function validarCodigo(datos, cuerpo) {
    const correo = String(cuerpo.correo || '')
        .trim()
        .toLowerCase();
    const usuario = datos.usuarios.find((u) => u.correo === correo);
    if (!usuario || !usuario.codigoRecuperacion || usuario.codigoExpira < Date.now()) {
        return fallo(400, 'El código expiró, solicite uno nuevo');
    }
    if (usuario.codigoRecuperacion !== String(cuerpo.codigo)) {
        return fallo(400, 'Código incorrecto');
    }
    usuario.tokenRestablecer = 'restablecer-' + usuario._id + '-' + Date.now();
    return exito(200, 'Código verificado', { tokenRestablecer: usuario.tokenRestablecer });
}

function restablecerContrasena(datos, cuerpo) {
    const usuario = datos.usuarios.find((u) => u.tokenRestablecer && u.tokenRestablecer === cuerpo.tokenRestablecer);
    if (!usuario) {
        return fallo(400, 'La solicitud de cambio de contraseña no es válida o expiró');
    }
    if (!PATRON_CONTRASENA.test(cuerpo.contrasena || '')) {
        return fallo(400, 'Contraseña inválida. ' + MENSAJE_CONTRASENA);
    }
    usuario.contrasena = cuerpo.contrasena;
    delete usuario.codigoRecuperacion;
    delete usuario.codigoExpira;
    delete usuario.tokenRestablecer;
    return exito(200, 'Se ha cambiado la contraseña. Ingrese nuevamente.', null);
}

const RUTAS_PUBLICAS = {
    '/auth/registro': registrarUsuario,
    '/auth/recuperar': solicitarRecuperacion,
    '/auth/validar-codigo': validarCodigo,
    '/auth/restablecer': restablecerContrasena
};

/**
 * Punto de entrada usado por services/api.js.
 * @returns {{codigo:number, json:object}}
 */
export function peticionDemo(metodo, ruta, cuerpo, token) {
    const datos = leer();
    if (ruta === '/auth/login') {
        return login(datos, cuerpo || {});
    }
    if (RUTAS_PUBLICAS[ruta]) {
        const resultadoPublico = RUTAS_PUBLICAS[ruta](datos, cuerpo || {});
        guardar(datos);
        return resultadoPublico;
    }
    const usuarioSesion = datos.usuarios.find((u) => 'demo-' + u._id === token);
    if (!usuarioSesion) {
        return fallo(401, 'Debe iniciar sesión');
    }
    const resultado = resolver(datos, metodo, ruta, cuerpo || {}, usuarioSesion);
    guardar(datos);
    return resultado;
}
