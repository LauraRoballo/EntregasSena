# Contraste entre los prototipos y el componente front-end

**Aprendiz:** Laura Daniela Roballo Herrera · **Ficha:** 228118
**Evidencia:** GA7-220501096-AA4-EV03 · Componente front-end del proyecto formativo y proyectos de clase
**Proyecto:** Sistema de Gestión Bibliotecaria – Biblioteca Liceísta (Colegio Liceo Femenino Mercedes Nariño)
**Prototipos:** [Figma – archivo "Biblioteca"](https://www.figma.com/design/jXpan9unvULO46cQeZIFF7/Biblioteca?node-id=0-1)
**Repositorio:** https://github.com/LauraRoballo/EntregasSena.git

---

## 1. Respuesta a las observaciones del instructor

| Observación de la evaluación | Corrección realizada | Dónde se verifica |
|---|---|---|
| "No se incluyen ni contrastan prototipos previos del ciclo de desarrollo del software." | Se exportaron las 6 pantallas Web del prototipo en Figma, se implementó cada una (antes solo existía el Login) y se compara cada pantalla lado a lado con su implementación. También se implementaron los estados de error de los marcos Móviles. | Este documento (secciones 3 a 5) · `docs/prototipos/` · `capturas/` |
| "No se evidencia articulación explícita con artefactos anteriores." | Matriz de trazabilidad que une cada prototipo y caso de uso con su ruta, componente Vue, requerimiento (RF/RN) y captura. | Sección 6 |
| "No se evidencia el uso de un framework front-end." | El front-end se reescribió con **Vue 3** (framework), **Vue Router** (navegación entre pantallas), **Vite** (herramienta de construcción) y **Bootstrap 5**. Se organiza en componentes `.vue` reutilizables, layouts y vistas. | Carpeta `biblioteca-frontend/` · Sección 2 |

La versión anterior en HTML/JavaScript sin framework se conserva solo como referencia en `biblioteca-frontend-html-anterior/`.

---

## 2. Framework front-end utilizado

| Tecnología | Versión | Uso en el proyecto |
|---|---|---|
| Vue.js | 3.5 | Framework de componentes reactivos (Composition API con `<script setup>`). |
| Vue Router | 4.6 | Navegación entre pantallas, rutas hijas del panel y guardas de acceso por sesión y rol. |
| Vite | 6.4 | Servidor de desarrollo y construcción de la versión de producción. |
| Bootstrap / Bootstrap Icons | 5.3 / 1.13 | Grilla adaptable, formularios, tablas e íconos. |
| Prettier | 3 | Formato uniforme del código (`npm run formato`). |

Estructura de la aplicación:

```
biblioteca-frontend/src/
├── main.js, App.vue           Arranque de Vue y componente raíz
├── router/index.js            Rutas (una por pantalla del prototipo y por caso de uso) y guardas
├── layouts/
│   ├── AuthLayout.vue         Encabezado + contenido + pie del prototipo (pantallas de cuenta)
│   └── PanelLayout.vue        Mismo encabezado y pie + menú lateral del Bibliotecario
├── components/                Piezas reutilizables tomadas del prototipo
│   ├── EncabezadoBiblioteca.vue, PieBiblioteca.vue
│   ├── AlertaBiblioteca.vue   Alerta roja de error y alerta verde de éxito
│   ├── CampoContrasena.vue    Campo con botón de ojo
│   ├── ReglasContrasena.vue   Requisitos de la contraseña
│   └── EstadoBadge, TarjetaEstadistica, TituloVista, CargandoSpinner, AvisosToast
├── views/auth/                6 pantallas del prototipo en Figma
├── views/panel/               8 vistas del panel (casos de uso del Bibliotecario)
├── services/                  Cliente de la API, sesión, modo demostración, avisos
└── utils/formato.js           Formatos de fecha y moneda, reglas de contraseña
```

---

## 3. Prototipos revisados en Figma

El archivo de Figma tiene dos páginas:

- **Web (1728 × 1143 px):** Login, Registro, Olvido su contraseña, Validar código, Cambiar contraseña y Contraseña correcta.
- **Móvil (393 × 852 px):** Inicio de sesión, Credenciales incorrectas, Registro, Olvido su contraseña, Validar código, Código incorrecto, Cambiar contraseña, Contraseña inválida, Contraseña diferente y Contraseña correcta.

Elementos comunes del prototipo que se implementaron en componentes:

| Elemento del prototipo | Componente / estilo | Valor aplicado |
|---|---|---|
| Barra superior azul con escudo a la izquierda y "BIBLIOTECA LICEISTA" centrado | `EncabezadoBiblioteca.vue` | Azul institucional `#0A2E63`, título en letra delgada y mayúsculas |
| Fondo gris claro del contenido | `prototipo.css` | `#F2F2F2` |
| Botones dorados redondeados | clase `botonPrincipal` | `#C7A04A`, bordes de 25 px |
| Campos con borde azul grisáceo y texto de ejemplo | `prototipo.css` | Borde `#5B6F99`, esquinas de 8 px |
| Pie: Catálogo de libros, Préstamos, Reservas, Devoluciones · redes sociales · escudo y nombre del colegio | `PieBiblioteca.vue` | Los enlaces llevan a las vistas del panel |
| Alerta roja con ícono X (estados de error) | `AlertaBiblioteca.vue` (`tipo="error"`) | `#F12D2D` |
| Alerta verde "Contraseña restablecida" | `AlertaBiblioteca.vue` (`tipo="exito"`) | `#4CD94C` |
| Ícono de ojo en los campos de contraseña | `CampoContrasena.vue` | Muestra u oculta la contraseña |

---

## 4. Contraste pantalla por pantalla

En cada imagen, a la izquierda está el prototipo de Figma y a la derecha la pantalla del front-end en Vue.

### 4.1 Login (Inicio de sesión) – ruta `#/login` – `LoginView.vue`

![Login](prototipos/comparacion_01_login.png)

| Prototipo | Implementación |
|---|---|
| Título "INICIO DE SESIÓN" | Igual |
| Campos Correo institucional y Contraseña | Iguales, con validación de formato y campos obligatorios |
| Botón "Inicio de sesión" | Igual; consume `POST /api/auth/login` |
| Enlaces "Registrarse" y "¿Olvido su contraseña?" | Llevan a `#/registro` y `#/recuperar-contrasena` (se corrigió la tilde: "Olvidó") |
| Marco móvil "Credenciales incorrectas" | Alerta roja con el mismo título (captura `02_login_credenciales_incorrectas.png`) |

### 4.2 Registro (Crear cuenta) – ruta `#/registro` – `RegistroView.vue`

![Registro](prototipos/comparacion_02_registro.png)

| Prototipo | Implementación |
|---|---|
| Avatar amarillo y título "CREAR CUENTA" | Igual |
| Seis campos en tres columnas: nombre, apellido, fecha de nacimiento (con calendario), tipo de usuario (lista), correo institucional y contraseña | Igual distribución; en celular las columnas se apilan |
| Botón "Registrarse" | Consume `POST /api/auth/registro` y vuelve al login con la alerta verde "Cuenta creada" |
| — | Se agregó el enlace "¿Ya tiene cuenta? Inicie sesión" para no quedar sin salida |

### 4.3 Recuperar contraseña – ruta `#/recuperar-contrasena` – `RecuperarContrasenaView.vue`

![Recuperar contraseña](prototipos/comparacion_03_recuperar_contrasena.png)

| Prototipo | Implementación |
|---|---|
| Título "RECUPERAR CONTRASEÑA" | Igual |
| Candado y texto "Ingrese su correo institucional para recibir un código de verificación" a la izquierda | Igual |
| Campo de correo y botón "Confirmar" a la derecha | Igual; consume `POST /api/auth/recuperar`, que genera un código de 6 dígitos válido por 15 minutos |

### 4.4 Validar código – ruta `#/validar-codigo` – `ValidarCodigoView.vue`

![Validar código](prototipos/comparacion_04_validar_codigo.png)

| Prototipo | Implementación |
|---|---|
| Seis casillas grises para el código | Igual; el cursor pasa solo a la siguiente casilla y se puede pegar el código completo |
| "¿No recibiste el código? Reenviar código" | Igual; vuelve a llamar a `POST /api/auth/recuperar` |
| Botón "Verificar" | Consume `POST /api/auth/validar-codigo` |
| Marco móvil "Código incorrecto" | Alerta roja "Código incorrecto" (captura `08_codigo_incorrecto.png`) |
| — | Se muestra el correo al que se envió el código |

### 4.5 Cambiar contraseña – ruta `#/cambiar-contrasena` – `CambiarContrasenaView.vue`

![Cambiar contraseña](prototipos/comparacion_05_cambiar_contrasena.png)

| Prototipo | Implementación |
|---|---|
| Lista "La contraseña debe contener": mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial (!@#$%&) | Igual; cada requisito se marca en verde mientras se escribe (`ReglasContrasena.vue`) |
| Campos Contraseña y Confirme la contraseña con ícono de ojo | Igual (`CampoContrasena.vue`) |
| Botón "Confirmar" | Consume `POST /api/auth/restablecer` |
| Marcos móviles "Contraseña inválida" y "Contraseña diferente" | Alertas rojas con esos mensajes (capturas `09_cambiar_contrasena_invalida.png` y `10_contrasenas_diferentes.png`) |

### 4.6 Contraseña restablecida – ruta `#/contrasena-restablecida` – `ContrasenaRestablecidaView.vue`

![Contraseña restablecida](prototipos/comparacion_06_contrasena_restablecida.png)

| Prototipo | Implementación |
|---|---|
| Título "CONTRASEÑA RESTABLECIDA" | Igual |
| Alerta verde "Contraseña restablecida · Se ha cambiado la contraseña. Ingrese nuevamente." con botón de cerrar | Igual |
| Botón "Iniciar sesión" | Lleva al login |

### 4.7 Diferencias justificadas

| Diferencia | Justificación |
|---|---|
| Las ilustraciones de candados del prototipo se reemplazaron por íconos de Bootstrap Icons con los mismos colores (amarillo y contorno negro). | Los íconos vectoriales se ven nítidos en cualquier tamaño, no aumentan el peso de la página y conservan la misma idea visual de cada paso (candado abierto, llave, candado con clave y verificación). |
| Se corrigieron tildes: "Olvidó", "Catálogo", "Préstamos". | Ortografía del texto mostrado al usuario. |
| El campo de contraseña del Login también tiene el botón de ojo. | Se reutiliza el mismo componente del prototipo "Cambiar contraseña" para que la experiencia sea igual en todas las pantallas. |
| En el Registro el tipo de usuario solo ofrece Alumno o Docente. | Regla de seguridad: los roles Bibliotecario y Administrador los asigna el administrador, no la persona que se registra. |
| El login muestra un usuario de prueba. | Facilita la revisión de la evidencia; se puede quitar en producción. |

---

## 5. Pantallas del panel del Bibliotecario

El archivo de Figma contiene las pantallas de la cuenta (ingreso, registro y recuperación). El panel del Bibliotecario se construyó con el mismo sistema visual del prototipo (encabezado, pie, colores, botones dorados y alertas) y su contenido sale de los casos de uso del actor Bibliotecario y de los requerimientos funcionales (sección 6). Capturas: `13_dashboard.png` a `24_perfil.png`.

---

## 6. Matriz de trazabilidad con los artefactos anteriores

| Prototipo / caso de uso | Ruta (Vue Router) | Componente Vue | Requerimiento / regla | Endpoint de la API | Captura |
|---|---|---|---|---|---|
| Login · Inicio de sesión | `#/login` | `LoginView.vue` | RF-003 | `POST /auth/login` | 01, 02 |
| Registro | `#/registro` | `RegistroView.vue` | Registro de usuarios (Alumno/Docente) | `POST /auth/registro` | 03, 04, 05 |
| Olvido su contraseña | `#/recuperar-contrasena` | `RecuperarContrasenaView.vue` | Recuperación de contraseña | `POST /auth/recuperar` | 06 |
| Validar código · Código incorrecto | `#/validar-codigo` | `ValidarCodigoView.vue` | Recuperación de contraseña | `POST /auth/validar-codigo` | 07, 08 |
| Cambiar contraseña · Contraseña inválida · Contraseña diferente | `#/cambiar-contrasena` | `CambiarContrasenaView.vue` | Política de contraseñas | `POST /auth/restablecer` | 09, 10, 11 |
| Contraseña correcta | `#/contrasena-restablecida` | `ContrasenaRestablecidaView.vue` | Recuperación de contraseña | — | 12 |
| Consultar indicadores | `#/panel/dashboard` | `DashboardView.vue` | RF-009 | `GET /estadisticas` | 13 |
| Gestionar libros | `#/panel/libros` | `LibrosView.vue` | RF-004 | `GET/POST/PUT/DELETE /libros` | 14, 15, 16 |
| Registrar préstamo | `#/panel/prestamos` | `PrestamosView.vue` | RF-005, RF-011, RN-01, RN-02, RN-03 | `GET/POST /prestamos` | 17, 18 |
| Registrar devolución | `#/panel/devoluciones` | `DevolucionesView.vue` | RF-006, RN-05, RN-08 | `PUT /prestamos/:id/devolucion` | 19, 20 |
| Gestionar reservas | `#/panel/reservas` | `ReservasView.vue` | RF-007, RN-09 | `GET/POST /reservas`, `PUT /reservas/:id/cancelar` | 21 |
| Consultar usuarios | `#/panel/usuarios` | `UsuariosView.vue` | RF-008, RN-06 | `GET /usuarios` | 22 |
| Notificaciones y sanciones | `#/panel/notificaciones` | `NotificacionesView.vue` | RF-010, RN-05 | `GET /sanciones`, `PUT /sanciones/:id/pagar` | 23 |
| Perfil | `#/panel/perfil` | `PerfilView.vue` | RF-003 | `GET /auth/perfil` | 24 |
| Diseño adaptable | todas | `prototipo.css` | RN-007 (Chrome, Edge, Firefox, tabletas y celulares) | — | 25, 26, 27 |

Entidades del diagrama de clases que usan las vistas: Usuario, Libro, Préstamo, Reserva y Sanción.

---

## 7. Navegación y pruebas

```
#/login ──► #/registro ──► #/login (cuenta creada)
   │
   └──► #/recuperar-contrasena ──► #/validar-codigo ──► #/cambiar-contrasena ──► #/contrasena-restablecida ──► #/login
   │
   └──► #/panel/dashboard │ libros │ prestamos │ devoluciones/:id │ reservas │ usuarios │ notificaciones │ perfil
```

- Las guardas de Vue Router impiden entrar al panel sin sesión de Bibliotecario o Administrador y saltarse pasos de la recuperación de contraseña.
- Se hizo un recorrido automatizado completo (login con error, registro, recuperación con código incorrecto y correcto, cambio de contraseña, ingreso con la nueva contraseña, registro de libro, préstamo, devolución y reserva, y consulta de usuarios, notificaciones y perfil) en escritorio, celular y tableta, sin errores en la consola. Las 27 capturas de la carpeta `capturas/` salen de ese recorrido.
