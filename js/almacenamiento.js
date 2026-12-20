'use strict';

var AlmacenamientoBanderas = (function prepararAlmacenamiento() {
    var CLAVE_HISTORIAL = 'memotestBanderas.historial';
    var CLAVE_TEMA = 'memotestBanderas.tema';
    var CLAVE_SONIDOS = 'memotestBanderas.sonidos';
    var memoria = {};

    function leer(clave) {
        var copia = memoria[clave];
        var valor;

        if (copia && copia.pendiente) {
            return copia.valor;
        }
        try {
            valor = window.localStorage.getItem(clave);
            memoria[clave] = { valor: valor, pendiente: false };
            return valor;
        } catch (error) {
            return copia ? copia.valor : null;
        }
    }

    function escribir(clave, valor) {
        try {
            window.localStorage.setItem(clave, valor);
            memoria[clave] = { valor: valor, pendiente: false };
            return true;
        } catch (error) {
            memoria[clave] = { valor: valor, pendiente: true };
            return false;
        }
    }

    function quitar(clave) {
        try {
            window.localStorage.removeItem(clave);
            delete memoria[clave];
            return true;
        } catch (error) {
            return false;
        }
    }

    function numeroValido(valor, maximo) {
        return typeof valor === 'number' && isFinite(valor) && valor >= 0 && valor <= maximo;
    }

    function normalizarRegistro(registro) {
        var fecha;
        var niveles = ['Fácil', 'Medio', 'Difícil', 'Progresivo'];

        if (!registro || typeof registro !== 'object' ||
                typeof registro.nombre !== 'string' || !registro.nombre.trim() ||
                niveles.indexOf(registro.nivel) === -1 ||
                !numeroValido(registro.puntaje, 99999) ||
                !numeroValido(registro.intentos, 9999) ||
                !numeroValido(registro.errores, registro.intentos) ||
                !numeroValido(registro.duracion, 86400) ||
                typeof registro.fecha !== 'string') {
            return null;
        }

        fecha = new Date(registro.fecha);
        if (isNaN(fecha.getTime())) {
            return null;
        }

        return {
            nombre: registro.nombre.trim().slice(0, 60),
            puntaje: Math.round(registro.puntaje),
            nivel: registro.nivel,
            intentos: Math.round(registro.intentos),
            errores: Math.round(registro.errores),
            fecha: fecha.toISOString(),
            duracion: Math.round(registro.duracion)
        };
    }

    function obtenerHistorial() {
        var contenido = leer(CLAVE_HISTORIAL);
        var datos;
        var validos = [];
        var indice;
        var registro;

        if (!contenido) {
            return validos;
        }

        try {
            datos = JSON.parse(contenido);
        } catch (error) {
            quitar(CLAVE_HISTORIAL);
            return validos;
        }

        if (!Array.isArray(datos)) {
            quitar(CLAVE_HISTORIAL);
            return validos;
        }

        for (indice = 0; indice < datos.length; indice += 1) {
            registro = normalizarRegistro(datos[indice]);
            if (registro) {
                validos.push(registro);
            }
        }

        if (validos.length !== datos.length) {
            escribir(CLAVE_HISTORIAL, JSON.stringify(validos));
        }

        return validos;
    }

    function guardarPartida(registro) {
        var normalizado = normalizarRegistro(registro);
        var historial;

        if (!normalizado) {
            return 'invalido';
        }

        historial = obtenerHistorial();
        historial.push(normalizado);
        if (historial.length > 100) {
            historial = historial.slice(historial.length - 100);
        }
        return escribir(CLAVE_HISTORIAL, JSON.stringify(historial)) ? 'persistente' : 'sesion';
    }

    function borrarHistorial() {
        return quitar(CLAVE_HISTORIAL);
    }

    function obtenerTema() {
        return leer(CLAVE_TEMA) === 'oscuro' ? 'oscuro' : 'claro';
    }

    function guardarTema(tema) {
        escribir(CLAVE_TEMA, tema === 'oscuro' ? 'oscuro' : 'claro');
    }

    function obtenerSonidos() {
        return leer(CLAVE_SONIDOS) !== 'desactivados';
    }

    function guardarSonidos(activos) {
        escribir(CLAVE_SONIDOS, activos ? 'activados' : 'desactivados');
    }

    return {
        obtenerHistorial: obtenerHistorial,
        guardarPartida: guardarPartida,
        borrarHistorial: borrarHistorial,
        obtenerTema: obtenerTema,
        guardarTema: guardarTema,
        obtenerSonidos: obtenerSonidos,
        guardarSonidos: guardarSonidos
    };
}());
