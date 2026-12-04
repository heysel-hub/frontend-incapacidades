/**
 * TRAZABILIDAD: une lo que hacen dos microservicios distintos.
 *
 *   ms-incapacidades guarda el ESTADO ACTUAL de cada incapacidad.
 *   ms-seguimiento   guarda el HISTORIAL de todo lo que le ha pasado.
 *
 * Los microservicios no se comunican entre sí (así lo pide el enunciado), por
 * eso es el frontend el que hace las dos peticiones cuando una acción
 * necesita a los dos. Primero va la acción principal y después su complemento.
 *
 * Todos los métodos devuelven { incapacidad, aviso }. "aviso" es null si todo
 * salió bien, o un texto si la segunda petición falló.
 */
class Trazabilidad {
    #incapacidadesApi = new IncapacidadesApi();
    #seguimientosApi = new SeguimientosApi();

    /** Registrar una incapacidad y dejar su primer paso en el historial. */
    async registrarIncapacidad(datos) {
        // 1. POST en ms-incapacidades
        const incapacidad = await this.#incapacidadesApi.crear(datos);

        // 2. POST en ms-seguimiento
        const aviso = await this.#dejarEnHistorial(incapacidad, 'Incapacidad registrada en el sistema.');

        return { incapacidad: incapacidad, aviso: aviso };
    }

    /** Editar fechas, observaciones o estado y dejar escrito qué cambió. */
    async modificarIncapacidad(anterior, cambios) {
        // 1. PUT en ms-incapacidades
        const incapacidad = await this.#incapacidadesApi.modificar(anterior.id, cambios);

        // 2. POST en ms-seguimiento, solo si algo cambió
        const comentario = this.#describirCambios(anterior, incapacidad);
        const aviso = comentario === '' ? null : await this.#dejarEnHistorial(incapacidad, comentario);

        return { incapacidad: incapacidad, aviso: aviso };
    }

    /** Finalizar una incapacidad y dejarlo en el historial. */
    async finalizarIncapacidad(id) {
        // 1. PATCH en ms-incapacidades
        const incapacidad = await this.#incapacidadesApi.finalizar(id);

        // 2. POST en ms-seguimiento
        const aviso = await this.#dejarEnHistorial(incapacidad, 'Incapacidad finalizada.');

        return { incapacidad: incapacidad, aviso: aviso };
    }

    /**
     * Seguimiento escrito por el usuario. Si trae un estado distinto al que
     * tiene la incapacidad, ese estado también se aplica en ms-incapacidades.
     * seguimiento = { fecha, comentario, estado }
     */
    async registrarSeguimiento(incapacidad, seguimiento) {
        // 1. POST en ms-seguimiento: queda el paso en el historial
        await this.#seguimientosApi.crear({
            incapacidad_id: incapacidad.id,
            fecha: seguimiento.fecha,
            comentario: seguimiento.comentario,
            estado: seguimiento.estado,
            usuario_responsable: this.#usuarioResponsable()
        });

        // Si el estado es el mismo, solo fue un comentario: no hay nada más que hacer
        if (seguimiento.estado === incapacidad.estado) {
            return { incapacidad: incapacidad, aviso: null };
        }

        // 2. PATCH en ms-incapacidades: se aplica el estado nuevo
        try {
            const actualizada = await this.#incapacidadesApi.cambiarEstado(incapacidad.id, seguimiento.estado);
            return { incapacidad: actualizada, aviso: null };
        } catch (error) {
            const aviso = 'El seguimiento quedó guardado, pero no se pudo cambiar el estado de la incapacidad: ';
            return { incapacidad: incapacidad, aviso: aviso + error.message };
        }
    }

    /** Guarda en ms-seguimiento un paso con el estado que tiene la incapacidad en este momento. */
    async #dejarEnHistorial(incapacidad, comentario) {
        try {
            await this.#seguimientosApi.crear({
                incapacidad_id: incapacidad.id,
                fecha: Formato.hoy(),
                comentario: comentario,
                estado: incapacidad.estado,
                usuario_responsable: this.#usuarioResponsable()
            });
            return null;
        } catch (error) {
            return 'El cambio se guardó, pero no quedó en el historial: ' + error.message;
        }
    }

    /** El responsable es el usuario que inició sesión. */
    #usuarioResponsable() {
        return Sesion.usuario ? Sesion.usuario.usuario : '';
    }

    #describirCambios(anterior, actual) {
        const cambios = [];

        if (anterior.fecha_inicio !== actual.fecha_inicio || anterior.fecha_fin !== actual.fecha_fin) {
            const fechas = Formato.rango(actual.fecha_inicio, actual.fecha_fin);
            cambios.push('Fechas modificadas: ' + fechas + ' (' + Formato.dias(actual.dias_incapacidad) + ').');
        }
        if ((anterior.observaciones || '') !== (actual.observaciones || '')) {
            cambios.push('Observaciones actualizadas.');
        }
        if (anterior.estado !== actual.estado) {
            const antes = Formato.estado(anterior.estado);
            const ahora = Formato.estado(actual.estado);
            cambios.push('Estado cambiado de ' + antes + ' a ' + ahora + '.');
        }

        return cambios.join(' ');
    }
}
