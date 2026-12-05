/**
 * ESTADOS VISUALES. Cada estado tiene su color en css/style.css; aquí solo se
 * crea el elemento y se le pone la clase del estado (registrada, en_revision,
 * aprobada, rechazada, finalizada, activo, inactivo).
 */
class Estado {
    static #MAXIMO_CUADROS = 31;

    /** Pastilla de color para tablas y listas. */
    static etiqueta(estado) {
        return Dom.elemento('span', 'estado ' + estado, Formato.estado(estado));
    }

    /** Sello: el estado en grande, como queda marcado en la ficha de una incapacidad. */
    static sello(estado, grande = false) {
        const clases = 'sello ' + estado + (grande ? ' grande' : '');
        return Dom.elemento('span', clases, Formato.estado(estado));
    }

    /** Tira de días: un cuadrito por cada día de incapacidad. */
    static tiraDias(dias, estado = '') {
        const tira = Dom.elemento('span', ('tira-dias ' + estado).trim());
        tira.title = Formato.dias(dias);

        const cuadros = Math.min(dias, Estado.#MAXIMO_CUADROS);
        for (let i = 0; i < cuadros; i++) {
            tira.appendChild(Dom.elemento('i', 'dia'));
        }
        if (dias > cuadros) {
            tira.appendChild(Dom.elemento('span', 'dias-resto', '+' + (dias - cuadros)));
        }
        return tira;
    }
}
