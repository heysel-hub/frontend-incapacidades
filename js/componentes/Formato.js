/**
 * FORMATO: convierte los valores que guarda la base de datos en textos para
 * mostrar (estados, tipos, fechas) y hace las cuentas con fechas.
 */
class Formato {
    static #ESTADOS = new Map([
        ['registrada', 'Registrada'],
        ['en_revision', 'En revisión'],
        ['aprobada', 'Aprobada'],
        ['rechazada', 'Rechazada'],
        ['finalizada', 'Finalizada'],
        ['activo', 'Activo'],
        ['inactivo', 'Inactivo']
    ]);

    static #TIPOS = new Map([
        ['enfermedad_general', 'Enfermedad general'],
        ['accidente_laboral', 'Accidente laboral'],
        ['licencia_medica', 'Licencia médica'],
        ['incapacidad_temporal', 'Incapacidad temporal']
    ]);

    static #ROLES = new Map([
        ['administrador', 'Administrador'],
        ['gestion_humana', 'Gestión humana'],
        ['empleado', 'Empleado']
    ]);

    static #MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

    /** Estados de una incapacidad, en el orden del proceso. */
    static get estadosIncapacidad() {
        return ['registrada', 'en_revision', 'aprobada', 'rechazada', 'finalizada'];
    }

    static get tiposIncapacidad() {
        return Array.from(Formato.#TIPOS.keys());
    }

    static estado(valor) {
        return Formato.#ESTADOS.get(valor) || valor;
    }

    static tipo(valor) {
        return Formato.#TIPOS.get(valor) || valor;
    }

    static rol(valor) {
        return Formato.#ROLES.get(valor) || valor;
    }

    static nombreCompleto(empleado) {
        return empleado ? empleado.nombres + ' ' + empleado.apellidos : 'Empleado no encontrado';
    }

    /** 'Carlos Ramirez (1000123456)': así aparece un empleado en las listas desplegables */
    static empleadoConDocumento(empleado) {
        return Formato.nombreCompleto(empleado) + ' (' + empleado.documento + ')';
    }

    /** contar(1, 'empleado', 'empleados') -> '1 empleado';  contar(3, ...) -> '3 empleados' */
    static contar(cantidad, singular, plural) {
        return cantidad + ' ' + (cantidad === 1 ? singular : plural);
    }

    /** '2026-06-01' -> '1 jun 2026' */
    static fecha(texto) {
        const partes = String(texto).split('-');
        if (partes.length !== 3) {
            return texto;
        }
        return Number(partes[2]) + ' ' + Formato.#MESES[Number(partes[1]) - 1] + ' ' + partes[0];
    }

    /** '1 jun 2026 a 5 jun 2026' */
    static rango(inicio, fin) {
        return Formato.fecha(inicio) + ' a ' + Formato.fecha(fin);
    }

    /** Fecha de hoy del computador en formato AAAA-MM-DD (hora local, no UTC). */
    static hoy() {
        const ahora = new Date();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');
        return ahora.getFullYear() + '-' + mes + '-' + dia;
    }

    /**
     * Días entre dos fechas contando los dos extremos (del 1 al 5 son 5 días).
     * Es la misma cuenta que hace ms-incapacidades; aquí solo sirve para
     * mostrar el resultado mientras se llena el formulario.
     * Devuelve 0 si falta alguna fecha o si la fecha fin es menor.
     */
    static diasEntre(inicio, fin) {
        if (!inicio || !fin || fin < inicio) {
            return 0;
        }
        const [a1, m1, d1] = inicio.split('-').map(Number);
        const [a2, m2, d2] = fin.split('-').map(Number);
        const milisegundos = Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1);
        return Math.round(milisegundos / 86400000) + 1;
    }

    static dias(cantidad) {
        return Formato.contar(cantidad, 'día', 'días');
    }
}
