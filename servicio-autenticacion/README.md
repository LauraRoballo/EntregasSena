# Servicio web de registro e inicio de sesión

**Evidencia:** GA7-220501096-AA5-EV01 · Diseño y desarrollo de servicios web – caso
**Tecnologías:** Node.js · Express · MongoDB (mongoose) · bcryptjs · express-validator

El servicio recibe un **usuario** y una **contraseña**:
- `POST /api/registro` registra el usuario (la contraseña se guarda cifrada con bcrypt).
- `POST /api/login` responde **"Autenticación satisfactoria"** si las credenciales son correctas
  o **"Error en la autenticación"** en caso contrario.

## Diseño del servicio

```
Cliente (Postman / front-end)
        │  JSON { usuario, contrasena }
        ▼
  Express ─► routes/authRoutes.js ─► validaciones (express-validator) ─► controllers/authController.js
                                                                              │
                                                                              ▼
                                                                  models/Usuario.js (mongoose + bcrypt)
                                                                              │
                                                                              ▼
                                                                          MongoDB
```

## Instalación y ejecución
```bash
npm install
npm run memoria   # MongoDB temporal en memoria (no requiere instalar MongoDB)
# o, con MongoDB instalado/Atlas configurado en .env:
npm start
```
Servidor: `http://localhost:4000/api`

## Servicios

### POST /api/registro
| Campo | Validación |
|---|---|
| usuario | Obligatorio, 4 a 30 caracteres, solo letras, números, punto y guion bajo. Único. |
| contrasena | Obligatoria, mínimo 8 caracteres, con al menos una letra y un número. |

Petición:
```json
{ "usuario": "laura.roballo", "contrasena": "Biblio2026" }
```
| Código | Respuesta |
|---|---|
| 201 | `{ "ok": true, "mensaje": "Usuario registrado correctamente", "datos": { "id": "...", "usuario": "laura.roballo", "fechaRegistro": "..." } }` |
| 400 | `{ "ok": false, "mensaje": "Datos inválidos", "errores": [ { "campo": "contrasena", "mensaje": "La contraseña debe tener mínimo 8 caracteres" } ] }` |
| 409 | `{ "ok": false, "mensaje": "El usuario ya está registrado" }` |

### POST /api/login
| Campo | Validación |
|---|---|
| usuario | Obligatorio |
| contrasena | Obligatoria |

| Código | Respuesta |
|---|---|
| 200 | `{ "ok": true, "mensaje": "Autenticación satisfactoria", "datos": { "id": "...", "usuario": "laura.roballo" } }` |
| 401 | `{ "ok": false, "mensaje": "Error en la autenticación" }` |
| 400 | `{ "ok": false, "mensaje": "Datos inválidos", "errores": [ ... ] }` |

## Estructura
```
servicio-autenticacion/
├── src/
│   ├── server.js                  Inicio del servidor y conexión a MongoDB
│   ├── app.js                     Express, rutas y manejo de errores
│   ├── config/db.js               Conexión a MongoDB (normal o en memoria)
│   ├── models/Usuario.js          Esquema del usuario y cifrado de la contraseña
│   ├── routes/authRoutes.js       Rutas y reglas de validación
│   ├── controllers/authController.js  Lógica de registro e inicio de sesión
│   └── middlewares/validarCampos.js   Respuesta 400 cuando hay campos inválidos
├── .env.example
└── package.json
```

## Estándares de codificación
- Comentarios en cada archivo y función; `lowerCamelCase` para variables y funciones.
- Indentación de 4 espacios, punto y coma, comillas simples y líneas de máximo 120 caracteres.
- Formato verificado con Prettier (configuración en `.prettierrc`).
- Errores capturados con `try/catch` y respondidos con mensajes claros.
