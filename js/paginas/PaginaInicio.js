/**
 * Página inicio.html: panel con el resumen del sistema.
 * Junta datos de TRES microservicios (empleados, incapacidades y seguimiento).
 */
class PaginaInicio {
    static #CUANTOS = 5;   // filas que se muestran en cada lista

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

            this.#pintarResumen(incapacidades);
            this.#pintarCifras(empleados, incapacidades);
            this.#pintarIncapacidades(incapacidades, empleadosPorId);
            this.#pintarSeguimientos(seguimientos, incapacidadesPorId, empleadosPorId);
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    #saludar() {
        const usuario = Sesion.usuario;
        document.getElementById('saludo').textContent = 'Hola, ' + (usuario ? usuario.nombre : '');
        document.getElementById('fecha-hoy').textContent =
            'Así van las incapacidades de Corporate Solutions hoy, ' + Formato.fecha(Formato.hoy()) + '.';
    }

    /** Un sello por cada estado con la cantidad de incapacidades que hay en él. */
    #pintarResumen(incapacidades) {
        const contenedor = document.getElementById('resumen-estados');
        Dom.vaciar(contenedor);

        for (const estado of Formato.estadosIncapacidad) {
            const cantidad = incapacidades.filter((incapacidad) => incapacidad.estado === estado).length;

            const enlace = Dom.enlace('', 'incapacidades.html?estado=' + estado, 'resumen-estado ' + estado);
            enlace.appendChild(Estado.sello(estado));

            const texto = Dom.elemento('span', 'resumen-cantidad');
            texto.appendChild(Dom.elemento('strong', '', cantidad));
            texto.appendChild(document.createTextNode(cantidad === 1 ? ' incapacidad' : ' incapacidades'));
            enlace.appendChild(texto);

            contenedor.appendChild(enlace);
        }
    }

    #pintarCifras(empleados, incapacidades) {
        const hoy = Formato.hoy();
        const activos = empleados.filter((empleado) => empleado.estado === 'activo').length;
        const vigentes = incapacidades.filter((incapacidad) =>
            incapacidad.fecha_inicio <= hoy && incapacidad.fecha_fin >= hoy && incapacidad.estado !== 'rechazada'
        ).length;

        const contenedor = document.getElementById('cifras');
        Dom.vaciar(contenedor);
        contenedor.appendChild(this.#cifra('Empleados activos: ', activos));
        contenedor.appendChild(this.#cifra('Empleados inactivos: ', empleados.length - activos));
        contenedor.appendChild(this.#cifra('Incapacidades vigentes hoy: ', vigentes));
    }

    #cifra(etiqueta, numero) {
        const span = Dom.elemento('span', '', etiqueta);
        span.appendChild(Dom.elemento('strong', '', numero));
        return span;
    }

    /** El nombre del empleado no está en ms-incapacidades: se toma de ms-empleados. */
    #pintarIncapacidades(incapacidades, empleadosPorId) {
        const lista = document.getElementById('ultimas-incapacidades');
        Dom.vaciar(lista);

        if (incapacidades.length === 0) {
            lista.appendChild(Dom.elemento('li', 'vacio', 'Todavía no hay incapacidades registradas.'));
            return;
        }

        for (const incapacidad of incapacidades.slice(0, PaginaInicio.#CUANTOS)) {
            const empleado = empleadosPorId.get(incapacidad.empleado_id);

            const fila = Dom.elemento('li');
            const datos = Dom.enlace('', 'seguimiento.html?incapacidad=' + incapacidad.id);
            datos.appendChild(Dom.dosLineas(
                Formato.nombreCompleto(empleado),
                Formato.tipo(incapacidad.tipo) + ', ' + Formato.rango(incapacidad.fecha_inicio, incapacidad.fecha_fin)
            ));
            fila.appendChild(datos);
            fila.appendChild(Estado.etiqueta(incapacidad.estado));
            lista.appendChild(fila);
        }
    }

    #pintarSeguimientos(seguimientos, incapacidadesPorId, empleadosPorId) {
        const lista = document.getElementById('ultimos-seguimientos');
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

            const fila = Dom.elemento('li');
            const datos = Dom.elemento('div');
            datos.appendChild(Dom.dosLineas(
                seguimiento.comentario,
                Formato.fecha(seguimiento.fecha) + ', ' + Formato.nombreCompleto(empleado)
                    + ', por ' + seguimiento.usuario_responsable
            ));
            fila.appendChild(datos);
            fila.appendChild(Estado.etiqueta(seguimiento.estado));
            lista.appendChild(fila);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaInicio().iniciar());
