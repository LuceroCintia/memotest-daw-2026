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
            rachaAciertos: 0,
            rachaMaxima: 0,
            erroresConsecutivos: 0,
            bonusRacha: 0,
            penalizacionErrores: 0,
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

    function obtenerDesglose(partida, segundos) {
        var finalizada = partida.fin !== null;
        var parejasTotales = partida.cartas.length / 2;
        var segundosObjetivo = parejasTotales * 12;
        var intentosExtra = Math.max(0, partida.intentos - parejasTotales);
        var bonusFinal = finalizada ? 300 : 0;
        var bonusRapidez = finalizada ? Math.max(0, Math.min(300, (segundosObjetivo - segundos) * 2)) : 0;
        var bonusEficiencia = finalizada ? Math.max(0, Math.min(250, 250 - intentosExtra * 25)) : 0;
        var base = partida.parejas * 100;
        var penalizacionTiempo = Math.min(3600, Math.max(0, segundos));
        var total = base + partida.bonusRacha + bonusFinal + bonusRapidez + bonusEficiencia -
            partida.penalizacionErrores - penalizacionTiempo;

        return {
            base: base,
            bonusRacha: partida.bonusRacha,
            penalizacionErrores: partida.penalizacionErrores,
            penalizacionTiempo: penalizacionTiempo,
            bonusFinal: bonusFinal,
            bonusRapidez: bonusRapidez,
            bonusEficiencia: bonusEficiencia,
            total: Math.max(0, Math.min(99999, Math.round(total)))
        };
    }

    function calcularPuntaje(partida, segundos) {
        return obtenerDesglose(partida, segundos).total;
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
            partida.rachaAciertos += 1;
            partida.rachaMaxima = Math.max(partida.rachaMaxima, partida.rachaAciertos);
            partida.erroresConsecutivos = 0;
            partida.bonusRacha += Math.min(100, partida.rachaAciertos * 20);
            partida.seleccionadas = [];

            if (partida.parejas === partida.cartas.length / 2) {
                partida.fin = ahora;
                return { tipo: 'final', indices: seleccionadas };
            }

            return { tipo: 'acierto', indices: seleccionadas };
        }

        partida.errores += 1;
        partida.rachaAciertos = 0;
        partida.erroresConsecutivos += 1;
        partida.penalizacionErrores += partida.nivel.penalizacion * partida.erroresConsecutivos;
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
        obtenerDesglose: obtenerDesglose,
        calcularPuntaje: calcularPuntaje,
        seleccionar: seleccionar,
        ocultarError: ocultarError
    };
}());
