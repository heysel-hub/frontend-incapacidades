/**
 * MENSAJES de éxito, error y aviso que ve el usuario encima del contenido.
 */
class Mensaje {
    static #CLAVE_PENDIENTE = 'incapacidades_mensaje';

    #contenedor;

    constructor(idContenedor) {
        this.#contenedor = document.getElementById(idContenedor);
    }

    ok(texto) {
        this.#mostrar('ok', texto);
    }

    error(texto) {
        this.#mostrar('error', texto);
    }

    aviso(texto) {
        this.#mostrar('aviso', texto);
    }

    limpiar() {
        Dom.vaciar(this.#contenedor);
    }

    /**
     * Guarda un mensaje para mostrarlo en la página siguiente. Se usa cuando,
     * después de guardar, se vuelve al listado (sessionStorage dura mientras
     * la pestaña esté abierta).
     */
    static dejarParaLaSiguientePagina(tipo, texto) {
        sessionStorage.setItem(Mensaje.#CLAVE_PENDIENTE, JSON.stringify({ tipo: tipo, texto: texto }));
    }

    /** Muestra (una sola vez) el mensaje que dejó la página anterior. */
    mostrarPendiente() {
        const guardado = sessionStorage.getItem(Mensaje.#CLAVE_PENDIENTE);
        if (guardado === null) {
            return;
        }
        sessionStorage.removeItem(Mensaje.#CLAVE_PENDIENTE);
        const pendiente = JSON.parse(guardado);
        this.#mostrar(pendiente.tipo, pendiente.texto);
    }

    #mostrar(tipo, texto) {
        this.limpiar();
        const caja = Dom.elemento('div', 'mensaje ' + tipo, texto);
        caja.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
        this.#contenedor.appendChild(caja);
        caja.scrollIntoView({ block: 'nearest' });
    }
}
