/**
 * Error que devuelve un microservicio.
 *   codigo  -> código HTTP (401, 404, 409, 422...). 0 = no hubo respuesta.
 *   errores -> errores por campo: { correo: 'Ya existe un empleado con este correo.' }
 */
class ErrorApi extends Error {
    constructor(mensaje, codigo = 0, errores = {}) {
        super(mensaje);
        this.codigo = codigo;
        this.errores = errores;
    }
}

/**
 * CLIENTE HTTP: el ÚNICO archivo del frontend que usa fetch().
 * Aquí se arma cada petición (método, cabeceras, token y cuerpo JSON) y se
 * lee la respuesta JSON del microservicio.
 */
class ClienteHttp {
    #urlBase;

    constructor(urlBase) {
        this.#urlBase = urlBase;
    }

    /** GET: consultar. Los filtros viajan en la URL: ?estado=activo&area=Tecnologia */
    get(ruta = '', filtros = {}) {
        const consulta = new URLSearchParams();
        for (const [nombre, valor] of Object.entries(filtros)) {
            if (valor !== '' && valor !== null && valor !== undefined) {
                consulta.append(nombre, valor);
            }
        }
        const texto = consulta.toString();
        return this.#enviar('GET', texto === '' ? ruta : ruta + '?' + texto);
    }

    /** POST: crear. */
    post(ruta = '', datos) {
        return this.#enviar('POST', ruta, datos);
    }

    /** PUT: modificar un registro completo. */
    put(ruta = '', datos) {
        return this.#enviar('PUT', ruta, datos);
    }

    /** PATCH: modificar solo una parte (por ejemplo, el estado). */
    patch(ruta = '', datos) {
        return this.#enviar('PATCH', ruta, datos);
    }

    async #enviar(metodo, ruta, cuerpo) {
        const opciones = { method: metodo, headers: { 'Accept': 'application/json' } };

        // Token de sesión: lo exige el AuthMiddleware de cada microservicio
        if (Sesion.activa) {
            opciones.headers['Authorization'] = 'Bearer ' + Sesion.token;
        }

        // Los datos se envían como texto JSON en el cuerpo de la petición
        if (cuerpo !== undefined) {
            opciones.headers['Content-Type'] = 'application/json';
            opciones.body = JSON.stringify(cuerpo);
        }

        let respuesta;
        try {
            respuesta = await fetch(this.#urlBase + ruta, opciones);
        } catch (error) {
            throw new ErrorApi(
                'No se pudo conectar con ' + this.#urlBase + '. Revisa que ese microservicio esté encendido.'
            );
        }

        let contenido;
        try {
            contenido = await respuesta.json();
        } catch (error) {
            throw new ErrorApi('El microservicio devolvió una respuesta que no se pudo leer.', respuesta.status);
        }

        // 401 con sesión guardada = el token venció o se cerró la sesión en otro lado
        if (respuesta.status === 401 && Sesion.activa) {
            Sesion.expirar();
        }

        if (!respuesta.ok || !contenido.ok) {
            throw new ErrorApi(
                contenido.mensaje || 'El microservicio respondió con un error.',
                respuesta.status,
                contenido.errores || {}
            );
        }

        return contenido.datos;
    }
}
