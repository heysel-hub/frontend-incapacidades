/**
 * BARRA SUPERIOR de las páginas protegidas: marca, menú de módulos, usuario
 * que inició sesión y botón para cerrar sesión.
 */
class Menu {
    static #ENLACES = [
        { texto: 'Inicio', destino: 'inicio.html' },
        { texto: 'Empleados', destino: 'empleados.html' },
        { texto: 'Incapacidades', destino: 'incapacidades.html' },
        { texto: 'Seguimiento', destino: 'seguimiento.html' }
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

    #crearMarca() {
        const marca = Dom.enlace('', 'inicio.html', 'marca');
        marca.appendChild(Dom.elemento('span', 'marca-icono'));
        marca.appendChild(document.createTextNode('Incapacidades'));
        return marca;
    }

    #crearEnlaces(paginaActiva) {
        const nav = Dom.elemento('nav', 'menu');
        nav.setAttribute('aria-label', 'Módulos');
        for (const enlace of Menu.#ENLACES) {
            const a = Dom.enlace(enlace.texto, enlace.destino);
            if (enlace.destino === paginaActiva) {
                a.className = 'activo';
                a.setAttribute('aria-current', 'page');
            }
            nav.appendChild(a);
        }
        return nav;
    }

    #crearUsuario() {
        const usuario = Sesion.usuario || { nombre: '', rol: '' };

        const datos = Dom.elemento('div', 'usuario-datos');
        datos.appendChild(Dom.elemento('span', 'usuario-nombre', usuario.nombre));
        datos.appendChild(Dom.elemento('span', 'usuario-rol', Formato.rol(usuario.rol)));

        const caja = Dom.elemento('div', 'usuario');
        caja.appendChild(datos);
        caja.appendChild(Dom.boton('Cerrar sesión', 'boton secundario pequeno', () => this.#cerrarSesion()));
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
