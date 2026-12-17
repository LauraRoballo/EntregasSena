# API REST – Biblioteca Liceísta

API del Sistema de Gestión Bibliotecaria del Colegio Liceo Femenino Mercedes Nariño, construida con
**Node.js, Express y MongoDB** según el componente formativo *Construcción API* (SENA).

Gestiona: autenticación, usuarios, libros, préstamos, devoluciones, reservas, sanciones,
notificaciones y estadísticas. La documentación de cada servicio está en [`docs/API.md`](docs/API.md).

## Front-end (evidencia GA7-220501096-AA4-EV03)
El componente front-end está en [`biblioteca-frontend/`](biblioteca-frontend/README.md) y se construyó con el framework
**Vue 3** (Vue Router + Vite + Bootstrap) a partir de los prototipos de Figma. El contraste pantalla por pantalla entre
prototipos e implementación está en [`docs/CONTRASTE_PROTOTIPOS_FRONTEND.md`](docs/CONTRASTE_PROTOTIPOS_FRONTEND.md)
(también en PDF) y las capturas del funcionamiento en [`capturas/`](capturas/).

## Requisitos
- Node.js 18 o superior (`node -v`, `npm -v`)
- MongoDB local o una base de datos en MongoDB Atlas *(opcional: ver "modo memoria")*
- Visual Studio Code y Postman

## Instalación
```bash
npm install
```
Copie `.env.example` como `.env` y ajuste los valores (puerto, cadena de MongoDB y clave JWT).

## Ejecución
| Comando | Uso |
|---|---|
| `npm run memoria` | Inicia con un MongoDB temporal en memoria y carga datos de prueba. No requiere instalar MongoDB (la primera vez descarga el motor, tarda unos minutos). |
| `npm run seed` | Carga los datos de prueba en la base del `.env` (borra los datos existentes de la API). |
| `npm run dev` | Inicia con nodemon (se reinicia al guardar cambios) usando la base del `.env`. |
| `npm start` | Inicia en modo normal usando la base del `.env`. |

El servidor queda en `http://localhost:3000/api`.

## Usuarios de prueba
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@liceofemenino.edu.co | Admin12345 |
| Bibliotecario | bibliotecaria@liceofemenino.edu.co | Biblio12345 |
| Alumno | ana.ramirez@liceofemenino.edu.co | Alumna12345 |
| Alumno (con préstamo vencido) | laura.gomez@liceofemenino.edu.co | Alumna12345 |
| Docente | juan.perez@liceofemenino.edu.co | Docente12345 |

## Estructura del proyecto
```
biblioteca-api/
├── docs/API.md                 Documentación de los servicios
├── src/
│   ├── server.js               Punto de entrada: conexión a BD e inicio del servidor
│   ├── app.js                  Configuración de Express y registro de rutas
│   ├── seed.js                 Datos de prueba
│   ├── config/                 Conexión a MongoDB y políticas de préstamo (reglas de negocio)
│   ├── models/                 Esquemas mongoose (Usuario, Libro, Prestamo, Reserva, Sancion, Notificacion)
│   ├── routes/                 Rutas y validaciones de cada recurso
│   ├── controllers/            Lógica de cada servicio
│   ├── services/               Cola de reservas (RN-08, RN-09)
│   ├── middlewares/            Autenticación JWT, roles, validación y manejo de errores
│   └── utils/                  Formato de respuestas y utilidades
├── .env.example
└── package.json
```

## Estándares de codificación aplicados
- Punto y coma al final de cada instrucción y comillas simples (excepto JSON).
- `lowerCamelCase` para variables y funciones; `UpperCamelCase` para modelos y clases.
- Indentación de 4 espacios y líneas de máximo 120 caracteres.
- Funciones cortas con una sola responsabilidad; las validaciones largas se dividieron en funciones auxiliares.
- Manejo de errores centralizado (`try/catch` + middleware) para que el servidor no termine de forma abrupta.
- Comentarios de documentación en cada archivo y función.
- Formato verificado con Prettier (configuración en `.prettierrc`: 4 espacios, comillas simples, punto y coma, 120 columnas).
