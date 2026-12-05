/**
 * BARRA LATERAL de las páginas protegidas: logo, menú de módulos con su
 * icono, usuario que inició sesión y botón para cerrar sesión.
 */
class Menu {
    static #ENLACES = [
        { texto: 'Inicio', destino: 'inicio.html', icono: 'inicio' },
        { texto: 'Empleados', destino: 'empleados.html', icono: 'empleados' },
        { texto: 'Incapacidades', destino: 'incapacidades.html', icono: 'incapacidades' },
        { texto: 'Seguimiento', destino: 'seguimiento.html', icono: 'seguimiento' }
    ];

    #authApi = new AuthApi();
    #contenedor;

    constructor(idContenedor) {
        this.#contenedor = document.getElementById(idContenedor);
    }

    /** paginaActiva: destino del módulo que se resalta, por ejemplo 'empleados.html'. */
    pintar(paginaActiva) {
        Dom.vaciar(this.#contenedor);
        this.#contenedor.appendChild(this.#crearMarca());
        this.#contenedor.appendChild(this.#crearEnlaces(paginaActiva));
        this.#contenedor.appendChild(this.#crearUsuario());

        // Validación de sesión: si ms-auth responde 401, ClienteHttp manda al login
        this.#authApi.sesion().catch(() => {});
    }

    /** El logo, que también sirve para volver al inicio. */
    #crearMarca() {
        const logo = Dom.elemento('img', 'marca-logo');
        logo.src = 'img/logo.svg';
        logo.alt = 'Corporate Solutions: ir al inicio';

        const marca = Dom.enlace('', 'inicio.html', 'marca');
        marca.appendChild(logo);
        return marca;
    }

    #crearEnlaces(paginaActiva) {
        const nav = Dom.elemento('nav', 'menu');
        nav.setAttribute('aria-label', 'Módulos');
        for (const enlace of Menu.#ENLACES) {
            const a = Dom.enlace('', enlace.destino);
            a.appendChild(Dom.icono(enlace.icono));
            a.appendChild(document.createTextNode(enlace.texto));
            if (enlace.destino === paginaActiva) {
                a.className = 'activo';
                a.setAttribute('aria-current', 'page');
            }
            nav.appendChild(a);
        }
        return nav;
    }

    /** Abajo de la barra: quién inició sesión, su rol y el botón para salir. */
    #crearUsuario() {
        const usuario = Sesion.usuario || { nombre: '', rol: '' };

        const caja = Dom.elemento('div', 'usuario');
        caja.appendChild(Dom.elemento('span', 'usuario-nombre', usuario.nombre));
        caja.appendChild(Dom.elemento('span', 'usuario-rol', Formato.rol(usuario.rol)));

        const salir = Dom.boton('', 'salir', () => this.#cerrarSesion());
        salir.appendChild(Dom.icono('salir'));
        salir.appendChild(document.createTextNode('Cerrar sesión'));
        caja.appendChild(salir);
        return caja;
    }

    async #cerrarSesion() {
        try {
            await this.#authApi.logout();     // el backend invalida el token
        } catch (error) {
            // Si ms-auth no responde, igual se cierra la sesión en el navegador
        }
        Sesion.borrar();
        window.location.href = 'index.html?aviso=salida';
    }
}
