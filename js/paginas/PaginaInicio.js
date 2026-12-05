/**
 * Página inicio.html: panel con el resumen del sistema.
 * Junta datos de TRES microservicios (empleados, incapacidades y seguimiento).
 */
class PaginaInicio {
    static #CUANTOS = 5;   // filas que se muestran en la actividad reciente

    #empleadosApi = new EmpleadosApi();
    #incapacidadesApi = new IncapacidadesApi();
    #seguimientosApi = new SeguimientosApi();
    #mensaje = new Mensaje('mensaje');

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('inicio.html');
        this.#saludar();

        try {
            // Las tres peticiones salen al mismo tiempo y se espera a que lleguen todas
            const [empleados, incapacidades, seguimientos] = await Promise.all([
                this.#empleadosApi.listar(),
                this.#incapacidadesApi.listar(),
                this.#seguimientosApi.listar()
            ]);

            // Mapas para encontrar rápido un empleado o una incapacidad por su id
            const empleadosPorId = new Map(empleados.map((empleado) => [empleado.id, empleado]));
            const incapacidadesPorId = new Map(incapacidades.map((incapacidad) => [incapacidad.id, incapacidad]));

            this.#pintarCifras(empleados, incapacidades, seguimientos);
            this.#pintarActividad(seguimientos, incapacidadesPorId, empleadosPorId);
            this.#pintarResumen(incapacidades);
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    /** Saludo con el nombre, fecha de hoy y círculo con la inicial del usuario. */
    #saludar() {
        const nombre = Sesion.usuario ? Sesion.usuario.nombre : '';
        document.getElementById('saludo').textContent = 'Hola, ' + nombre + ' 👋';
        document.getElementById('fecha-hoy').textContent = Formato.fecha(Formato.hoy());
        document.getElementById('avatar').textContent = nombre.charAt(0).toUpperCase();
    }

    /** Las cuatro tarjetas de arriba. */
    #pintarCifras(empleados, incapacidades, seguimientos) {
        // Activas: las que siguen en proceso (ni finalizadas ni rechazadas)
        const activas = incapacidades.filter((incapacidad) =>
            incapacidad.estado !== 'finalizada' && incapacidad.estado !== 'rechazada'
        ).length;
        const finalizadas = incapacidades.filter((incapacidad) => incapacidad.estado === 'finalizada').length;

        // Con seguimiento: porcentaje de incapacidades que ya tienen al menos un registro en su historial
        const conHistorial = new Set(seguimientos.map((seguimiento) => seguimiento.incapacidad_id));
        const seguidas = incapacidades.filter((incapacidad) => conHistorial.has(incapacidad.id)).length;
        const porcentaje = incapacidades.length === 0 ? 0 : Math.round(seguidas * 100 / incapacidades.length);

        document.getElementById('cifra-empleados').textContent = empleados.length;
        document.getElementById('cifra-activas').textContent = activas;
        document.getElementById('cifra-finalizadas').textContent = finalizadas;
        document.getElementById('cifra-seguimiento').textContent = porcentaje + '%';
    }

    /**
     * Actividad reciente: los últimos seguimientos. Cada fila cruza los tres
     * microservicios: el seguimiento, su incapacidad y el empleado de esa incapacidad.
     */
    #pintarActividad(seguimientos, incapacidadesPorId, empleadosPorId) {
        const lista = document.getElementById('actividad');
        Dom.vaciar(lista);

        if (seguimientos.length === 0) {
            lista.appendChild(Dom.elemento('li', 'vacio', 'Todavía no hay seguimientos registrados.'));
            return;
        }

        // La API los entrega del más antiguo al más reciente: aquí se muestran al revés
        const recientes = seguimientos.slice().reverse().slice(0, PaginaInicio.#CUANTOS);

        for (const seguimiento of recientes) {
            const incapacidad = incapacidadesPorId.get(seguimiento.incapacidad_id);
            const empleado = incapacidad ? empleadosPorId.get(incapacidad.empleado_id) : null;

            const texto = Dom.elemento('span', 'actividad-texto', seguimiento.comentario + ' · ');
            texto.appendChild(Dom.elemento('strong', '', Formato.nombreCompleto(empleado)));

            const fecha = Formato.estado(seguimiento.estado) + ' · ' + Formato.fecha(seguimiento.fecha);

            const enlace = Dom.enlace('', 'seguimiento.html?incapacidad=' + seguimiento.incapacidad_id);
            enlace.appendChild(Dom.elemento('span', 'punto ' + seguimiento.estado));
            enlace.appendChild(texto);
            enlace.appendChild(Dom.elemento('span', 'actividad-fecha', fecha));

            const fila = Dom.elemento('li');
            fila.appendChild(enlace);
            lista.appendChild(fila);
        }
    }

    /** Una casilla por cada estado con la cantidad de incapacidades que hay en él. */
    #pintarResumen(incapacidades) {
        const contenedor = document.getElementById('resumen-estados');
        Dom.vaciar(contenedor);

        for (const estado of Formato.estadosIncapacidad) {
            const cantidad = incapacidades.filter((incapacidad) => incapacidad.estado === estado).length;

            const enlace = Dom.enlace('', 'incapacidades.html?estado=' + estado, 'resumen-estado ' + estado);
            enlace.appendChild(Estado.etiqueta(estado));

            const texto = Dom.elemento('span', 'resumen-cantidad');
            texto.appendChild(Dom.elemento('strong', '', cantidad));
            texto.appendChild(document.createTextNode(cantidad === 1 ? ' incapacidad' : ' incapacidades'));
            enlace.appendChild(texto);

            contenedor.appendChild(enlace);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaInicio().iniciar());
