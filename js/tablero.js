'use strict';

var TableroBanderas = (function () {
    var tablero = document.getElementById('tablero');
    var datosPartida = document.getElementById('datos-partida');

    function crearCarta(carta, numero) {
        var casilla = document.createElement('li');
        var boton = document.createElement('button');
        var reverso = document.createElement('span');
        var cara = document.createElement('span');
        var bandera = document.createElement('span');
        var nombre = document.createElement('span');
        var etiqueta = 'Carta ' + numero;

        function alternarCarta() {
            cara.hidden = !cara.hidden;
            reverso.hidden = !cara.hidden;
            boton.className = cara.hidden ? 'carta' : 'carta carta-descubierta';
            boton.setAttribute('aria-label', etiqueta + (cara.hidden ? ', boca abajo' : ', ' + carta.pais));
        }

        casilla.className = 'casilla';
        boton.className = 'carta';
        boton.type = 'button';
        boton.setAttribute('aria-label', etiqueta + ', boca abajo');
        reverso.textContent = '?';
        cara.className = 'cara-carta';
        cara.hidden = true;
        bandera.className = 'bandera bandera-' + carta.pareja;
        bandera.setAttribute('aria-hidden', 'true');
        nombre.textContent = carta.pais;

        cara.appendChild(bandera);
        cara.appendChild(nombre);
        boton.appendChild(reverso);
        boton.appendChild(cara);
        boton.addEventListener('click', alternarCarta);
        casilla.appendChild(boton);

        return casilla;
    }

    function mostrar(jugador, nivel) {
        var cartas = MazoBanderas.crearMazo(nivel);
        var fragmento = document.createDocumentFragment();
        var indice;

        if (!cartas) {
            return false;
        }

        for (indice = 0; indice < cartas.length; indice += 1) {
            fragmento.appendChild(crearCarta(cartas[indice], indice + 1));
        }

        tablero.className = 'tablero columnas-' + nivel.columnas;
        tablero.textContent = '';
        tablero.appendChild(fragmento);
        datosPartida.textContent = jugador + ' · ' + nivel.nombre + ' · ' + cartas.length + ' cartas';
        return true;
    }

    return { mostrar: mostrar };
}());
