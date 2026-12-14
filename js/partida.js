'use strict';

var PartidaBanderas = (function () {
    function crear(cartas, jugador, nivel) {
        var indice;

        for (indice = 0; indice < cartas.length; indice += 1) {
            cartas[indice].estado = 'oculta';
        }

        return {
            cartas: cartas,
            jugador: jugador,
            nivel: nivel,
            seleccionadas: [],
            intentos: 0,
            errores: 0,
            parejas: 0,
            inicio: null,
            fin: null
        };
    }

    function obtenerSegundos(partida, ahora) {
        var hasta = partida.fin === null ? ahora : partida.fin;

        if (partida.inicio === null) {
            return 0;
        }

        return Math.max(0, Math.floor((hasta - partida.inicio) / 1000));
    }

    function calcularPuntaje(partida, segundos) {
        var bonus = partida.fin === null ? 0 : 300;
        var penalizacion = partida.errores * partida.nivel.penalizacion;

        return Math.max(0, partida.parejas * 100 - penalizacion - segundos + bonus);
    }

    function seleccionar(partida, indice, ahora) {
        var carta = partida.cartas[indice];
        var seleccionadas = partida.seleccionadas;
        var primera;

        if (partida.fin !== null || !carta || carta.estado !== 'oculta' || seleccionadas.length === 2) {
            return null;
        }

        if (partida.inicio === null) {
            partida.inicio = ahora;
        }

        carta.estado = 'seleccionada';
        seleccionadas.push(indice);

        if (seleccionadas.length === 1) {
            return { tipo: 'primera', indices: [indice] };
        }

        partida.intentos += 1;
        primera = partida.cartas[seleccionadas[0]];

        if (primera.pareja === carta.pareja) {
            primera.estado = 'emparejada';
            carta.estado = 'emparejada';
            partida.parejas += 1;
            partida.seleccionadas = [];

            if (partida.parejas === partida.cartas.length / 2) {
                partida.fin = ahora;
                return { tipo: 'final', indices: seleccionadas };
            }

            return { tipo: 'acierto', indices: seleccionadas };
        }

        partida.errores += 1;
        return { tipo: 'error', indices: seleccionadas };
    }

    function ocultarError(partida) {
        var seleccionadas = partida.seleccionadas;

        partida.cartas[seleccionadas[0]].estado = 'oculta';
        partida.cartas[seleccionadas[1]].estado = 'oculta';
        partida.seleccionadas = [];
        return seleccionadas;
    }

    return {
        crear: crear,
        obtenerSegundos: obtenerSegundos,
        calcularPuntaje: calcularPuntaje,
        seleccionar: seleccionar,
        ocultarError: ocultarError
    };
}());
