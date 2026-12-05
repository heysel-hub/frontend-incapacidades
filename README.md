# frontend-incapacidades

Frontend del **Sistema Web de Gestión de Incapacidades Médicas** (Corporate Solutions).

Está hecho solo con **HTML5, CSS3 y JavaScript Vanilla** (sin Angular, React, Vue ni jQuery). Consume con `fetch` las APIs REST de los cuatro microservicios del repositorio `backend-incapacidades`.

## Cómo abrirlo

1. Encender los cuatro microservicios del backend (puertos 8001 a 8004).
2. Con esta carpeta dentro de `C:\xampp\htdocs` y Apache encendido en XAMPP, abrir:

```
http://localhost/frontend-incapacidades/
```

Si Apache no enciende, también funciona con el servidor de PHP. Dentro de esta carpeta:

```
php -S localhost:8000
```

y abrir `http://localhost:8000/`.

Usuarios de prueba: `admin` / `admin123` y `gestionhumana` / `gh123`.

## Estructura

```
frontend-incapacidades/
├── index.html                    inicio de sesión
├── inicio.html                   panel con el resumen
├── empleados.html                listado y búsqueda de empleados
├── formulario_empleado.html      crear y editar empleado
├── incapacidades.html            listado y búsqueda de incapacidades
├── formulario_incapacidad.html   registrar y editar incapacidad
├── seguimiento.html              historial y registro de seguimientos
├── css/
│   └── style.css                 ÚNICO archivo de estilos
├── fonts/
│   └── lexend.woff2              la letra del sitio (se carga desde style.css)
├── img/
│   ├── logo.svg, favicon.png     marca e icono de la pestaña
│   ├── estrella.svg              ilustración del inicio de sesión
│   ├── ilustracion-*.svg         calendario del panel y carpeta de seguimiento
│   ├── mancha-*.svg              manchas moradas de las esquinas
│   ├── destello*.svg, garabato.svg   adornos pequeños
│   └── iconos/                   iconos del menú, los botones y los campos
└── js/
    ├── Configuracion.js          direcciones (URL) de los microservicios
    ├── Sesion.js                 token y usuario en localStorage
    ├── ClienteHttp.js            único archivo que usa fetch
    ├── Trazabilidad.js           acciones que necesitan dos microservicios
    ├── api/                      una clase por microservicio (métodos HTTP)
    │   ├── AuthApi.js
    │   ├── EmpleadosApi.js
    │   ├── IncapacidadesApi.js
    │   └── SeguimientosApi.js
    ├── componentes/              piezas que se usan en varias páginas
    │   ├── Dom.js                crear elementos HTML
    │   ├── Estado.js             etiqueta, sello y tira de días
    │   ├── Formato.js            textos de estados, tipos y fechas
    │   ├── Formulario.js         leer campos y mostrar errores
    │   ├── Mensaje.js            mensajes de éxito, error y aviso
    │   └── Menu.js               barra lateral y cierre de sesión
    └── paginas/                  una clase por cada página HTML
        ├── PaginaLogin.js
        ├── PaginaInicio.js
        ├── PaginaEmpleados.js
        ├── PaginaFormularioEmpleado.js
        ├── PaginaIncapacidades.js
        ├── PaginaFormularioIncapacidad.js
        └── PaginaSeguimiento.js
```

## Direcciones de los microservicios

Están en un solo archivo, `js/Configuracion.js`:

| Microservicio | Dirección |
|---|---|
| ms-auth | `http://localhost:8001/auth` |
| ms-empleados | `http://localhost:8002/empleados` |
| ms-incapacidades | `http://localhost:8003/incapacidades` |
| ms-seguimiento | `http://localhost:8004/seguimientos` |

Si un microservicio se enciende en otro puerto, solo se cambia ahí.

## Cómo cumple los requerimientos del frontend

| Requerimiento | Dónde está |
|---|---|
| Consumir APIs REST con `fetch` | `js/ClienteHttp.js` (único `fetch`) y las clases de `js/api/` |
| Formularios dinámicos | `PaginaFormularioEmpleado.js`, `PaginaFormularioIncapacidad.js`, `PaginaSeguimiento.js` |
| Mensajes de éxito y error | `js/componentes/Mensaje.js` y `js/componentes/Formulario.js` |
| Manejar autenticación | `PaginaLogin.js`, `Sesion.js` y `Menu.js` (cerrar sesión) |
| Almacenar el token de sesión | `Sesion.js` (`localStorage`) |
| Renderizar información de las APIs | las clases de `js/paginas/` con `Dom.js` |
| Navegación entre módulos | `js/componentes/Menu.js` |
| Validar información básica en cliente | método `#validar()` de cada página con formulario |
| Estados visuales de incapacidades | `js/componentes/Estado.js` y la sección 9 de `css/style.css` |

## Reglas del proyecto

- Todo el CSS está en `css/style.css`. Ningún HTML tiene etiquetas `<style>` ni atributos `style`, y el JavaScript nunca escribe estilos: solo agrega o quita clases.
- El JavaScript está en archivos `.js` aparte; los HTML no tienen código incrustado.
- Los datos que llegan de la API se muestran con `textContent`, nunca con `innerHTML`.
- El sitio no descarga nada de internet: la letra, los iconos y las ilustraciones están en las carpetas `fonts` e `img`.

## Diseño

- **Imágenes.** Los iconos y las ilustraciones son archivos SVG que se ponen con `<img>` o como fondo desde `style.css`. Los iconos son oscuros; cuando van sobre un fondo oscuro o morado, `style.css` los vuelve blancos con `filter`.
- **Colores y medidas.** Están declarados una sola vez como variables al inicio de `style.css` (sección 1).
- **Pantallas pequeñas.** Por debajo de 1280 px de ancho la barra lateral pasa arriba y por debajo de 900 px todo va en una sola columna (sección 14 de `style.css`).

## Créditos

- Letra **Lexend**, de The Lexend Project Authors, con licencia SIL Open Font License 1.1 (`fonts/LICENCIA.txt`).
- Iconos de **Phosphor Icons**, con licencia MIT (`img/iconos/LICENCIA.txt`).
- Las ilustraciones (estrella, calendario, carpeta, manchas, destellos y logo) se dibujaron para este proyecto.
