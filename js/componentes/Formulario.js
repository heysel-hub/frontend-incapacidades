/**
 * Ayudas para los FORMULARIOS: leer campos, llenar listas desplegables y
 * mostrar los errores de validación debajo de cada campo.
 */
class Formulario {
    /** Lee los campos indicados y devuelve { nombre: valor } sin espacios sobrantes. */
    static leer(formulario, nombres) {
        const datos = {};
        for (const nombre of nombres) {
            datos[nombre] = formulario.elements[nombre].value.trim();
        }
        return datos;
    }

    /** Escribe en cada campo el valor que trae el objeto (para editar). */
    static llenar(formulario, datos, nombres) {
        for (const nombre of nombres) {
            const valor = datos[nombre];
            formulario.elements[nombre].value = (valor === null || valor === undefined) ? '' : valor;
        }
    }

    /**
     * Llena una lista desplegable. opciones = [[valor, texto], ...].
     * Si se pasa textoVacio, queda de primera una opción sin valor.
     */
    static opciones(lista, opciones, textoVacio = '') {
        Dom.vaciar(lista);
        if (textoVacio !== '') {
            lista.appendChild(Dom.opcion('', textoVacio));
        }
        for (const [valor, texto] of opciones) {
            lista.appendChild(Dom.opcion(valor, texto));
        }
    }

    /**
     * Marca cada campo con error y escribe el motivo debajo.
     * errores = { nombreDelCampo: 'motivo' } (el mismo formato que devuelve la API).
     */
    static mostrarErrores(formulario, errores) {
        Formulario.limpiarErrores(formulario);

        let primero = null;
        for (const [nombre, texto] of Object.entries(errores || {})) {
            const campo = formulario.elements[nombre];
            if (!campo) {
                continue;
            }
            campo.classList.add('invalido');
            campo.setAttribute('aria-invalid', 'true');
            campo.insertAdjacentElement('afterend', Dom.elemento('small', 'error-campo', texto));
            if (primero === null) {
                primero = campo;
            }
        }
        if (primero !== null) {
            primero.focus();
        }
    }

    static limpiarErrores(formulario) {
        for (const aviso of formulario.querySelectorAll('.error-campo')) {
            aviso.remove();
        }
        for (const campo of formulario.querySelectorAll('.invalido')) {
            campo.classList.remove('invalido');
            campo.removeAttribute('aria-invalid');
        }
    }

    static hayErrores(errores) {
        return Object.keys(errores).length > 0;
    }

    /**
     * Quita el error de un campo apenas el usuario lo corrige.
     * Se llama una sola vez por formulario, al iniciar la página.
     */
    static limpiarAlCorregir(formulario) {
        const quitarError = (evento) => {
            const campo = evento.target;
            if (!campo.classList.contains('invalido')) {
                return;
            }
            campo.classList.remove('invalido');
            campo.removeAttribute('aria-invalid');

            const aviso = campo.nextElementSibling;
            if (aviso !== null && aviso.classList.contains('error-campo')) {
                aviso.remove();
            }
        };

        formulario.addEventListener('input', quitarError);
        formulario.addEventListener('change', quitarError);
    }
}
