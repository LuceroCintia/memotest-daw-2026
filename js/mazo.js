'use strict';

var MazoBanderas = (function prepararMazos() {
    var niveles = {
        facil: { nombre: 'Fácil', filas: 4, columnas: 4, penalizacion: 10 },
        medio: { nombre: 'Medio', filas: 4, columnas: 5, penalizacion: 20 },
        dificil: { nombre: 'Difícil', filas: 6, columnas: 6, penalizacion: 30 }
    };
    var paises = [
        { codigo: 'japon', nombre: 'Japón' },
        { codigo: 'francia', nombre: 'Francia' },
        { codigo: 'alemania', nombre: 'Alemania' },
        { codigo: 'italia', nombre: 'Italia' },
        { codigo: 'irlanda', nombre: 'Irlanda' },
        { codigo: 'belgica', nombre: 'Bélgica' },
        { codigo: 'paises-bajos', nombre: 'Países Bajos' },
        { codigo: 'austria', nombre: 'Austria' },
        { codigo: 'polonia', nombre: 'Polonia' },
        { codigo: 'ucrania', nombre: 'Ucrania' },
        { codigo: 'suecia', nombre: 'Suecia' },
        { codigo: 'dinamarca', nombre: 'Dinamarca' },
        { codigo: 'noruega', nombre: 'Noruega' },
        { codigo: 'finlandia', nombre: 'Finlandia' },
        { codigo: 'rumania', nombre: 'Rumania' },
        { codigo: 'hungria', nombre: 'Hungría' },
        { codigo: 'bulgaria', nombre: 'Bulgaria' },
        { codigo: 'estonia', nombre: 'Estonia' }
    ];

    function obtenerNivel(clave) {
        return Object.prototype.hasOwnProperty.call(niveles, clave) ? niveles[clave] : null;
    }

    function mezclar(cartas) {
        var actual;
        var aleatoria;
        var temporal;

        for (actual = cartas.length - 1; actual > 0; actual -= 1) {
            aleatoria = Math.floor(Math.random() * (actual + 1));
            temporal = cartas[actual];
            cartas[actual] = cartas[aleatoria];
            cartas[aleatoria] = temporal;
        }
    }

    function crearMazo(nivel) {
        var cantidad = nivel.filas * nivel.columnas;
        var parejas = cantidad / 2;
        var cartas = [];
        var indice;
        var pais;

        if (cantidad <= 0 || cantidad % 2 !== 0 || parejas > paises.length) {
            return null;
        }

        for (indice = 0; indice < parejas; indice += 1) {
            pais = paises[indice];
            cartas.push({ pareja: pais.codigo, pais: pais.nombre });
            cartas.push({ pareja: pais.codigo, pais: pais.nombre });
        }

        mezclar(cartas);
        return cartas;
    }

    return {
        obtenerNivel: obtenerNivel,
        crearMazo: crearMazo
    };
}());
