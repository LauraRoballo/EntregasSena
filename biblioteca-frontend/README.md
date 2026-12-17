# Front-end · Biblioteca Liceísta (Vue 3)

**Evidencia:** GA7-220501096-AA4-EV03 · Componente front-end del proyecto formativo
**Proyecto:** Sistema de Gestión Bibliotecaria – Colegio Liceo Femenino Mercedes Nariño
**Framework:** Vue 3 + Vue Router 4 + Vite 6 · **Estilos:** Bootstrap 5.3, Bootstrap Icons y estilos del prototipo
**Prototipos:** [Figma – Biblioteca](https://www.figma.com/design/jXpan9unvULO46cQeZIFF7/Biblioteca?node-id=0-1) ·
contraste pantalla por pantalla en [`docs/CONTRASTE_PROTOTIPOS_FRONTEND.md`](../docs/CONTRASTE_PROTOTIPOS_FRONTEND.md)

## Cómo ejecutarlo

Requisitos: Node.js 18 o superior.

```bash
cd biblioteca-frontend
npm install
npm run dev          # abre http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` en http://localhost:4173 |
| `npm run build:portable` | Genera `dist-portable/index.html`, un solo archivo que se abre con doble clic |
| `npm run formato` | Da formato al código con Prettier |

**Sin la API encendida** el front-end entra en *modo demostración*: usa datos de ejemplo guardados en el navegador, así toda la navegación funciona.
**Con la API** (carpeta raíz del repositorio: `npm install` y `npm start`), el front-end la usa en `http://localhost:3000/api`. Se puede cambiar con la variable `VITE_URL_API` en un archivo `.env`.

Usuarios de prueba: **bibliotecaria@liceofemenino.edu.co** · `Biblio12345` y **admin@liceofemenino.edu.co** · `Admin12345`.
En la recuperación de contraseña, como no hay servidor de correo, el código de verificación se muestra en un aviso en pantalla (modo demostración y desarrollo).

## Pantallas y rutas

| Ruta | Vista | Origen |
|---|---|---|
| `#/login` | Inicio de sesión | Prototipo Figma "Login" / "Credenciales incorrectas" |
| `#/registro` | Crear cuenta | Prototipo Figma "Registro" |
| `#/recuperar-contrasena` | Recuperar contraseña | Prototipo Figma "Olvido su contraseña" |
| `#/validar-codigo` | Validar código | Prototipo Figma "Validar código" / "Código incorrecto" |
| `#/cambiar-contrasena` | Cambiar contraseña | Prototipo Figma "Cambiar contraseña" / "Contraseña inválida" / "Contraseña diferente" |
| `#/contrasena-restablecida` | Contraseña restablecida | Prototipo Figma "Contraseña correcta" |
| `#/panel/dashboard` | Indicadores | RF-009 |
| `#/panel/libros` | Consultar, registrar, editar y eliminar libros | RF-004 |
| `#/panel/prestamos` | Registrar y consultar préstamos | RF-005, RF-011 |
| `#/panel/devoluciones` | Registrar devoluciones (retraso y multa) | RF-006 |
| `#/panel/reservas` | Cola de reservas | RF-007 |
| `#/panel/usuarios` | Consultar usuarios | RF-008 |
| `#/panel/notificaciones` | Vencidos, reservas listas y sanciones | RF-010 |
| `#/panel/perfil` | Datos del usuario | RF-003 |

## Estructura

```
biblioteca-frontend/
├── index.html              Punto de entrada (Vue monta la app en #app)
├── vite.config.js          Configuración de Vite
├── package.json            Dependencias y comandos
├── public/                 Ícono de la pestaña
└── src/
    ├── main.js             Crea la app Vue y registra el router y los estilos
    ├── App.vue             Componente raíz
    ├── router/             Rutas y guardas de acceso
    ├── layouts/            AuthLayout (pantallas de cuenta) y PanelLayout (menú del Bibliotecario)
    ├── components/         Componentes reutilizables (encabezado, pie, alertas, campo de contraseña…)
    ├── views/auth/         6 pantallas del prototipo
    ├── views/panel/        8 vistas del panel
    ├── services/           api.js (fetch + JWT), sesion.js, demo.js, avisos.js, carga.js, recuperacion.js
    ├── utils/formato.js    Fechas, moneda y reglas de contraseña
    └── assets/             Estilos del proyecto (css/) e imágenes (img/)
```

## Estándares de codificación

- Componentes de un solo archivo (`.vue`) con `<script setup>` (Composition API).
- Nombres de componentes en `UpperCamelCase` (`LoginView.vue`, `CampoContrasena.vue`); variables y funciones en `lowerCamelCase`.
- Comentario de documentación al inicio de cada archivo y en las funciones.
- Indentación de 4 espacios, comillas simples y punto y coma (Prettier, `.prettierrc`).
- Vue escapa automáticamente el texto que viene de la API, lo que evita inyección de HTML.
- Errores de la API capturados con `try/catch` y mostrados al usuario con alertas o avisos.
