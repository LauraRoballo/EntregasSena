# Documentación de servicios – API Biblioteca Liceísta

**Evidencia:** GA7-220501096-AA5-EV03 · Diseño y desarrollo de servicios web – proyecto
**Proyecto formativo:** Sistema de Gestión Bibliotecaria – Colegio Liceo Femenino Mercedes Nariño
**Tecnologías:** Node.js · Express · MongoDB (mongoose) · JWT · bcryptjs · express-validator

URL base local: `http://localhost:3000`

---

## 1. Convenciones generales

### Formato de respuesta
Todas las respuestas son JSON con la misma estructura:

```json
{ "ok": true,  "mensaje": "Texto para el usuario", "datos": { } }
{ "ok": false, "mensaje": "Datos inválidos", "errores": [ { "campo": "correo", "mensaje": "El correo no es válido" } ] }
```

### Autenticación
Excepto `GET /api` y los servicios públicos de `/api/auth` (login, registro, recuperar, validar-codigo y restablecer), todos los servicios exigen el encabezado:

```
Authorization: Bearer <token recibido en el login>
```

### Códigos HTTP usados

| Código | Significado en la API |
|---|---|
| 200 | Consulta, actualización o eliminación correcta |
| 201 | Registro creado |
| 400 | Datos inválidos (validaciones de campos, id con formato incorrecto, JSON mal formado) |
| 401 | Sin token, token inválido/vencido o credenciales incorrectas |
| 403 | El rol del usuario no tiene permiso para el servicio |
| 404 | Registro o ruta no encontrada |
| 409 | Conflicto con una regla de negocio (sin ejemplares, sanción activa, duplicado, etc.) |
| 500 | Error interno no controlado |

### Roles
`Administrador`, `Bibliotecario`, `Alumno`, `Docente` (tabla TipoUsuario del proyecto).

### Reglas de negocio aplicadas

| Regla | Dónde se aplica |
|---|---|
| RN-01 Máximo de libros prestados por rol (Alumno 3, Docente 5) | `POST /api/prestamos` |
| RN-02 Días máximos de préstamo por rol (Alumno 8, Docente 15) | `POST /api/prestamos` |
| RN-03 No se presta un libro inactivo o sin ejemplares | `POST /api/prestamos` |
| RN-04 Usuario con sanción activa no puede reservar (ni recibir préstamos) | `POST /api/reservas`, `POST /api/prestamos` |
| RN-05 Sanción automática al devolver después de la fecha límite ($1.000 por día) | `PUT /api/prestamos/:id/devolucion` |
| RN-06 Solo el administrador crea, modifica o elimina usuarios | `/api/usuarios` |
| RN-07 Máximo 5 reservas activas por libro | `POST /api/reservas` |
| RN-08 Al devolver, se notifica al primero de la cola de reservas | `PUT /api/prestamos/:id/devolucion` |
| RN-09 Las reservas se atienden en orden de solicitud | Cola de reservas / `POST /api/prestamos` |

Los valores de las políticas están en `src/config/politicas.js`.

---

## 2. Autenticación – `/api/auth`

### 2.1 Iniciar sesión
`POST /api/auth/login` · Público (RF-003)

| Campo | Tipo | Validación |
|---|---|---|
| correo | string | Obligatorio, formato de correo |
| contrasena | string | Obligatoria |

```json
{ "correo": "bibliotecaria@liceofemenino.edu.co", "contrasena": "Biblio12345" }
```

Respuesta 200:
```json
{
  "ok": true,
  "mensaje": "Autenticación satisfactoria",
  "datos": { "token": "eyJhbGciOi...", "usuario": { "_id": "...", "nombre": "Rosa", "rol": "Bibliotecario" } }
}
```
Errores: 400 (campos vacíos), 401 `Error en la autenticación: correo o contraseña incorrectos`, 403 (cuenta inactiva).

### 2.2 Perfil del usuario autenticado
`GET /api/auth/perfil` · Cualquier rol. Devuelve los datos del dueño del token (sin contraseña). Error: 401.

---

### 2.3 Crear cuenta
`POST /api/auth/registro` · Público (prototipo "Registro"). Cuerpo: `nombre`, `apellido`, `fechaNacimiento` (AAAA-MM-DD),
`rol` (`Alumno` o `Docente`), `correo`, `contrasena` (mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial `!@#$%&`).
Respuesta 201 con el usuario sin contraseña. Errores: 400 datos inválidos, 409 correo ya registrado.

### 2.4 Recuperar contraseña
1. `POST /api/auth/recuperar` · cuerpo `{ correo }`. Genera un código de 6 dígitos, válido 15 minutos, guardado cifrado.
   Mientras no haya servicio de correo, fuera de producción la respuesta incluye `datos.codigoPrueba`. Error 404 si el correo no existe.
2. `POST /api/auth/validar-codigo` · cuerpo `{ correo, codigo }`. Devuelve `datos.tokenRestablecer` (válido 15 minutos). Error 400 "Código incorrecto" o código vencido.
3. `POST /api/auth/restablecer` · cuerpo `{ tokenRestablecer, contrasena }`. Cambia la contraseña. Error 400 si el token no es válido o la contraseña no cumple la política.

## 3. Usuarios – `/api/usuarios` (RF-001, RF-008)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/usuarios?rol=&buscar=` | Administrador, Bibliotecario | Lista usuarios; filtra por rol o texto (nombre, apellido, correo) |
| GET | `/api/usuarios/:id` | Administrador, Bibliotecario | Consulta un usuario |
| POST | `/api/usuarios` | Administrador | Registra un usuario (el registro no es público) |
| PUT | `/api/usuarios/:id` | Administrador | Modifica datos, rol, estado o contraseña |
| DELETE | `/api/usuarios/:id` | Administrador | Elimina un usuario sin préstamos pendientes |

Cuerpo para registrar:

| Campo | Tipo | Validación |
|---|---|---|
| nombre | string | Obligatorio |
| apellido | string | Obligatorio |
| correo | string | Obligatorio, formato de correo, único (409 si se repite) |
| contrasena | string | Mínimo 8 caracteres, con al menos una letra y un número. Se guarda cifrada con bcrypt |
| rol | string | Administrador, Bibliotecario, Alumno o Docente |
| telefono | string | Opcional, solo números |

```json
{ "nombre": "Sofía", "apellido": "Castro", "correo": "sofia.castro@liceofemenino.edu.co",
  "telefono": "3001234567", "contrasena": "Sofia12345", "rol": "Alumno" }
```

En `PUT` todos los campos son opcionales; además acepta `activo` (true/false).
Errores: 400, 403, 404, 409 (correo repetido o usuario con préstamos sin devolver).

---

## 4. Libros – `/api/libros` (RF-004)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/libros?buscar=&categoria=&disponibles=true` | Todos | Catálogo con búsqueda por título, autor o ISBN |
| GET | `/api/libros/:id` | Todos | Consulta un libro |
| GET | `/api/libros/:id/disponibilidad` | Todos | Disponible sí/no, ejemplares y reservas en espera |
| POST | `/api/libros` | Administrador, Bibliotecario | Registra un libro |
| PUT | `/api/libros/:id` | Administrador, Bibliotecario | Modifica un libro |
| DELETE | `/api/libros/:id` | Administrador, Bibliotecario | Elimina un libro sin préstamos activos |

| Campo | Tipo | Validación |
|---|---|---|
| titulo | string | Obligatorio, máximo 200 caracteres |
| autor | string | Obligatorio |
| categoria | string | Obligatoria |
| editorial | string | Opcional |
| isbn | string | Opcional, 10 a 13 dígitos (puede tener guiones), único |
| anioPublicacion | número | Opcional, entre 1000 y el año actual |
| descripcion | string | Opcional |
| estado | string | Activo (por defecto) o Inactivo |
| ejemplaresTotales | número | Obligatorio al crear, entero mayor a 0 |

```json
{ "titulo": "Delirio", "autor": "Laura Restrepo", "categoria": "Novela", "editorial": "Alfaguara",
  "isbn": "9789587047356", "anioPublicacion": 2004, "ejemplaresTotales": 2 }
```

Al crear, `ejemplaresDisponibles` = `ejemplaresTotales`. Al editar el total, los disponibles se ajustan
respetando los ejemplares prestados (409 si el nuevo total es menor que los prestados).

Respuesta de disponibilidad:
```json
{ "ok": true, "mensaje": "Disponibilidad del libro",
  "datos": { "libro": "María", "disponible": false, "ejemplaresDisponibles": 0, "ejemplaresTotales": 1, "reservasEnEspera": 1 } }
```

---

## 5. Préstamos y devoluciones – `/api/prestamos` (RF-005, RF-006, RF-011)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/prestamos?estado=&usuarioId=` | Todos (alumno/docente solo ve los suyos) | Lista préstamos. Estados: Prestado, Retrasado, Devuelto |
| GET | `/api/prestamos/:id` | Todos (solo el propio para alumno/docente) | Consulta un préstamo |
| POST | `/api/prestamos` | Administrador, Bibliotecario | Registra un préstamo |
| PUT | `/api/prestamos/:id/devolucion` | Administrador, Bibliotecario | Registra la devolución |

### 5.1 Registrar préstamo
| Campo | Tipo | Validación |
|---|---|---|
| usuarioId | id | Obligatorio; debe ser Alumno o Docente activo |
| libroId | id | Obligatorio |
| fechaLimite | fecha `AAAA-MM-DD` | Opcional. Si no se envía se usan los días del rol (RN-02) |

Validaciones de negocio (409/400): sanción activa, máximo de libros del rol (RN-01), libro inactivo o
sin ejemplares (RN-03), ejemplar apartado para otro usuario con reserva notificada (RN-09),
fecha límite pasada o mayor a la permitida (RN-02).
Si el usuario tenía una reserva del libro, la reserva pasa a `Atendida`.

### 5.2 Registrar devolución
Cuerpo opcional: `{ "observaciones": "Libro en buen estado" }`

- Cambia el préstamo a `Devuelto` y devuelve el ejemplar al inventario.
- Si hay retraso calcula `diasRetraso` y `multa` y crea una **sanción** (RN-05).
- Notifica al primero de la cola de reservas del libro (RN-08).

```json
{ "ok": true,
  "mensaje": "Devolución registrada con 12 día(s) de retraso; se generó una sanción de $12000",
  "datos": { "prestamo": { "estado": "Devuelto", "diasRetraso": 12, "multa": 12000 },
             "sancion": { "valor": 12000, "estado": "Activa" },
             "reservaNotificada": null } }
```
Los préstamos vigentes con fecha límite vencida se marcan automáticamente como `Retrasado` al consultarlos.

---

## 6. Reservas – `/api/reservas` (RF-007)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/reservas?estado=&libroId=` | Todos (alumno/docente solo ve las suyas) | Lista en orden de solicitud |
| POST | `/api/reservas` | Todos | Reserva un libro prestado |
| PUT | `/api/reservas/:id/cancelar` | Dueño de la reserva, Administrador, Bibliotecario | Cancela la reserva |

Cuerpo: `{ "libroId": "..." }`. El bibliotecario puede reservar a nombre de alguien enviando también `usuarioId`.

Estados: `Pendiente` (en cola) → `Notificada` (el libro quedó disponible) → `Atendida` (se prestó) o `Cancelada`.

Validaciones (409): el libro tiene ejemplares disponibles (se pide préstamo directo), libro inactivo,
sanción activa (RN-04), reserva repetida, el usuario ya tiene el libro, máximo de reservas del libro (RN-07).
Al cancelar una reserva `Notificada` se notifica al siguiente de la cola.

---

## 7. Sanciones – `/api/sanciones` (RN-04, RN-05)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/sanciones?estado=Activa\|Pagada` | Todos (alumno/docente solo ve las suyas) | Lista sanciones |
| PUT | `/api/sanciones/:id/pagar` | Administrador, Bibliotecario | Registra el pago (409 si ya estaba pagada) |

## 8. Notificaciones – `/api/notificaciones` (RF-010)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/notificaciones` | Todos | Notificaciones del usuario autenticado |
| PUT | `/api/notificaciones/:id/leida` | Dueño | Marca como leída |

## 9. Estadísticas – `/api/estadisticas` (RF-009)

`GET /api/estadisticas` · Administrador, Bibliotecario

```json
{ "ok": true, "mensaje": "Estadísticas de la biblioteca",
  "datos": { "totales": { "totalLibros": 6, "totalUsuarios": 5, "prestamosActivos": 1, "prestamosRetrasados": 0,
                          "reservasPendientes": 0, "sancionesActivas": 0 },
             "librosMasPrestados": [ { "titulo": "María", "totalPrestamos": 2 } ],
             "usuariosConMasPrestamos": [ { "nombre": "Ana", "apellido": "Ramírez", "totalPrestamos": 2 } ] } }
```

---

## 10. Modelo de datos (colecciones MongoDB)

| Colección | Campos principales | Origen en el diseño |
|---|---|---|
| usuarios | nombre, apellido, correo, telefono, contrasena (hash), rol, activo, fechaRegistro | Clase Usuario + TipoUsuario |
| libros | titulo, isbn, autor, categoria, editorial, anioPublicacion, descripcion, estado, ejemplaresTotales, ejemplaresDisponibles | Clase Libro |
| prestamos | usuario, libro, bibliotecario, fechaPrestamo, fechaLimite, fechaDevolucion, estado, diasRetraso, multa, observaciones | Clase Prestamo |
| reservas | usuario, libro, fechaReserva, estado | Clase Reserva |
| sanciones | usuario, prestamo, valor, diasRetraso, motivo, estado, fechaSancion, fechaPago | Clase Sancion |
| notificaciones | usuario, mensaje, leida, fecha | RF-010 |
