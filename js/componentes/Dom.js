/**
 * Ayudas para crear elementos HTML desde JavaScript.
 * Siempre se usa textContent (nunca innerHTML): así el texto que viene de la
 * API se muestra como texto y no se puede colar código HTML.
 */
class Dom {
    static elemento(etiqueta, clase = '', texto = '') {
        const nodo = document.createElement(etiqueta);
        if (clase !== '') {
            nodo.className = clase;
        }
        if (texto !== '') {
            nodo.textContent = String(texto);
        }
        return nodo;
    }

    static vaciar(nodo) {
        while (nodo.firstChild) {
            nodo.removeChild(nodo.firstChild);
        }
    }

    static enlace(texto, destino, clase = '') {
        const a = Dom.elemento('a', clase, texto);
        a.href = destino;
        return a;
    }

    static boton(texto, clase, alHacerClic) {
        const boton = Dom.elemento('button', clase, texto);
        boton.type = 'button';
        boton.addEventListener('click', alHacerClic);
        return boton;
    }

    /**
     * Icono: una imagen SVG de la carpeta img/iconos. El tamaño y el color
     * se dan en css/style.css con la clase "icono".
     */
    static icono(nombre) {
        const imagen = Dom.elemento('img', 'icono');
        imagen.src = 'img/iconos/' + nombre + '.svg';
        imagen.alt = '';       // es decorativo: el texto de al lado ya dice qué es
        return imagen;
    }

    static opcion(valor, texto) {
        const opcion = Dom.elemento('option', '', texto);
        opcion.value = valor;
        return opcion;
    }

    /**
     * Dos líneas dentro de una celda: el dato principal y uno secundario debajo.
     * Con fijo = true el secundario nunca se parte en dos renglones (un documento, una fecha).
     */
    static dosLineas(principal, secundario, fijo = false) {
        const claseSecundario = fijo ? 'dato-secundario fijo' : 'dato-secundario';

        const fragmento = document.createDocumentFragment();
        fragmento.appendChild(Dom.elemento('span', 'dato-principal', principal));
        fragmento.appendChild(Dom.elemento('span', claseSecundario, secundario));
        return fragmento;
    }

    /**
     * Arma una tabla. Cada celda puede ser un texto o un elemento ya creado
     * (una etiqueta de estado, un grupo de botones, etc.).
     */
    static tabla(encabezados, filas) {
        const tabla = Dom.elemento('table');

        const cabecera = Dom.elemento('tr');
        for (const encabezado of encabezados) {
            const th = Dom.elemento('th', '', encabezado);
            th.scope = 'col';
            cabecera.appendChild(th);
        }
        const thead = Dom.elemento('thead');
        thead.appendChild(cabecera);
        tabla.appendChild(thead);

        const tbody = Dom.elemento('tbody');
        for (const datos of filas) {
            const fila = Dom.elemento('tr');
            for (const dato of datos) {
                const celda = Dom.elemento('td');
                if (dato instanceof Node) {
                    celda.appendChild(dato);
                } else {
                    celda.textContent = String(dato);
                }
                fila.appendChild(celda);
            }
            tbody.appendChild(fila);
        }
        tabla.appendChild(tbody);

        return tabla;
    }
}
