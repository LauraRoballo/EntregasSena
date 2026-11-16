# Front-end – Módulo del Bibliotecario · Biblioteca Liceísta

**Evidencia:** GA7-220501096-AA4-EV03 · Componente front-end del proyecto formativo
**Proyecto:** Sistema de Gestión Bibliotecaria – Colegio Liceo Femenino Mercedes Nariño
**Tipo de proyecto:** Web · **Tecnologías:** HTML5, CSS3, JavaScript (ES6), Bootstrap 5.3 y Bootstrap Icons

## Cómo abrirlo
1. **Sin instalar nada:** abra `index.html` en el navegador (Chrome, Edge o Firefox).
   Si la API no está encendida, el sistema entra en **modo demostración** con datos de ejemplo
   guardados en el navegador, así toda la navegación funciona.
2. **Conectado a la API del proyecto (AA5-EV03):** en la carpeta `biblioteca-api` ejecute
   `npm install` y `npm run memoria`; luego abra `index.html`. La dirección de la API se configura en `js/config.js`.

Usuario de prueba: **bibliotecaria@liceofemenino.edu.co** · contraseña **Biblio12345**
(también funciona `admin@liceofemenino.edu.co` · `Admin12345`).

## Relación con los artefactos del ciclo de software
| Artefacto | Cómo se refleja en el front-end |
|---|---|
| Prototipos / diseño (Login y BibliotecarioLayout) | Se reutilizan los mismos estilos del proyecto (`variables.css`, `layout.css`, `components.css`, `pages.css`, `panel.css`): colores institucionales, navbar con escudo, pie de página, tarjeta de login, alerta "Credenciales incorrectas" y panel con barra lateral naranja del rol Bibliotecario. |
| Casos de uso (actor Bibliotecario) | Cada opción del menú implementa un caso de uso: consultar/gestionar libros, registrar préstamos, registrar devoluciones, gestionar reservas, consultar usuarios, notificaciones y perfil. |
| Requerimientos funcionales | RF-003 Inicio de sesión · RF-004 Gestión de libros · RF-005 Préstamos · RF-006 Devoluciones · RF-007 Reservas · RF-008 Consulta de usuarios · RF-009 Indicadores del dashboard · RF-010 Notificaciones · RF-011 Políticas por rol. |
| Diagrama de clases | Las vistas trabajan con las entidades Usuario, Libro, Préstamo, Reserva y Sanción. |
| Reglas de negocio | El formulario de préstamo muestra el límite de libros y días según el rol (RN-01, RN-02); solo se ofrecen libros disponibles (RN-03); las reservas se muestran por turno (RN-09); las sanciones por retraso se cobran desde Notificaciones (RN-05). |
| Requerimientos no funcionales | RN-003 interfaz clara con íconos y mensajes · RN-007 compatible con Chrome, Edge y Firefox y adaptable a tabletas (diseño responsive). |

## Navegación
```
index.html (Login)
   └── panel.html
         #dashboard       Indicadores y préstamos recientes
         #libros          Consultar, registrar, editar y eliminar libros
         #prestamos       Registrar préstamos y consultarlos por estado
         #devoluciones    Registrar devoluciones (calcula retraso y multa)
         #reservas        Cola de reservas: registrar y cancelar
         #usuarios        Consultar usuarios por rol o nombre
         #notificaciones  Préstamos vencidos, reservas listas y sanciones por cobrar
         #perfil          Datos del usuario
```
La navegación se hace con el *hash* de la URL, por lo que funcionan los botones Atrás/Adelante del navegador.

## Estructura
```
biblioteca-frontend/
├── index.html            Inicio de sesión
├── panel.html            Panel del bibliotecario (layout con menú lateral)
├── css/                  Estilos del proyecto + frontend.css (estados, mensajes, filtros)
├── img/                  Escudo e íconos institucionales
├── lib/                  Bootstrap e íconos (copia local, funciona sin internet)
└── js/
    ├── config.js         URL de la API
    ├── api.js            Cliente fetch: token JWT, manejo de errores y modo demostración
    ├── demo.js           Simulación de la API con localStorage
    ├── login.js          Validación y envío del formulario de login
    ├── utilidades.js     Formatos de fecha/moneda, estados, mensajes y escape de HTML
    ├── panel.js          Sesión, menú y enrutamiento de vistas
    └── vistas/           Una vista por opción del menú
```

## Estándares de codificación
- Comentarios de documentación en cada archivo y función.
- `lowerCamelCase` para variables y funciones; `UpperCamelCase` para los módulos de vistas (`VistaLibros`, `Api`…).
- Indentación de 4 espacios, punto y coma al final de cada instrucción y comillas simples.
- Funciones pequeñas con una sola tarea; errores capturados con `try/catch` y mostrados al usuario.
- Todo texto que viene de la API se escapa antes de insertarlo en el HTML.
- Formato verificado con Prettier (configuración en `.prettierrc`: 4 espacios, comillas simples, punto y coma, 120 columnas).
