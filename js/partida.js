'use strict';

var PartidaBanderas = (function () {
    function crear(cartas) {
        var indice;

        for (indice = 0; indice < cartas.length; indice += 1) {
            cartas[indice].estado = 'oculta';
        }

        return {
            cartas: cartas,
            seleccionadas: [],
            intentos: 0,
            errores: 0,
            parejas: 0
        };
    }

    function seleccionar(partida, indice) {
        var carta = partida.cartas[indice];
        var seleccionadas = partida.seleccionadas;
        var primera;

        if (!carta || carta.estado !== 'oculta' || seleccionadas.length === 2) {
            return null;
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
        seleccionar: seleccionar,
        ocultarError: ocultarError
    };
}());
