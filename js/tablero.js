'use strict';

var TableroBanderas = (function () {
    var tablero = document.getElementById('tablero');
    var datosPartida = document.getElementById('datos-partida');
    var intentos = document.getElementById('intentos');
    var errores = document.getElementById('errores');
    var parejas = document.getElementById('parejas');
    var estadoTurno = document.getElementById('estado-turno');
    var partida = null;
    var vistas = [];
    var espera = null;

    function actualizarContadores() {
        intentos.textContent = partida.intentos;
        errores.textContent = partida.errores;
        parejas.textContent = partida.parejas + ' / ' + (partida.cartas.length / 2);
    }

    function actualizarCartas(indices) {
        var posicion;
        var indice;
        var carta;
        var vista;
        var oculta;
        var emparejada;
        var etiqueta;

        for (posicion = 0; posicion < indices.length; posicion += 1) {
            indice = indices[posicion];
            carta = partida.cartas[indice];
            vista = vistas[indice];
            oculta = carta.estado === 'oculta';
            emparejada = carta.estado === 'emparejada';
            etiqueta = 'Carta ' + (indice + 1) + ', ' + (oculta ? 'boca abajo' : carta.pais);

            vista.cara.hidden = oculta;
            vista.reverso.hidden = !oculta;
            vista.boton.className = oculta ? 'carta' : 'carta carta-descubierta';
            vista.boton.setAttribute('aria-disabled', String(!oculta));
            vista.boton.tabIndex = emparejada ? -1 : 0;

            if (emparejada) {
                vista.boton.className += ' carta-emparejada';
                etiqueta += ', pareja encontrada';
            }

            vista.boton.setAttribute('aria-label', etiqueta);
        }
    }

    function ocultarCartasIncorrectas() {
        espera = null;
        actualizarCartas(PartidaBanderas.ocultarError(partida));
        estadoTurno.textContent = 'Elegí la primera carta.';
    }

    function seleccionarCarta(evento) {
        var resultado = PartidaBanderas.seleccionar(partida, Number(evento.currentTarget.getAttribute('data-indice')));

        if (!resultado) {
            return;
        }

        actualizarCartas(resultado.indices);
        actualizarContadores();

        if (resultado.tipo === 'primera') {
            estadoTurno.textContent = 'Elegí la segunda carta.';
        } else if (resultado.tipo === 'acierto') {
            estadoTurno.textContent = 'Pareja encontrada.';
        } else {
            estadoTurno.textContent = 'Las banderas no coinciden.';
            espera = window.setTimeout(ocultarCartasIncorrectas, 850);
        }
    }

    function crearCarta(carta, indice) {
        var casilla = document.createElement('li');
        var boton = document.createElement('button');
        var reverso = document.createElement('span');
        var cara = document.createElement('span');
        var bandera = document.createElement('span');
        var nombre = document.createElement('span');

        casilla.className = 'casilla';
        boton.className = 'carta';
        boton.type = 'button';
        boton.setAttribute('aria-label', 'Carta ' + (indice + 1) + ', boca abajo');
        boton.setAttribute('data-indice', indice);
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
        boton.addEventListener('click', seleccionarCarta);
        casilla.appendChild(boton);
        vistas.push({ boton: boton, cara: cara, reverso: reverso });

        return casilla;
    }

    function cerrar() {
        if (espera !== null) {
            window.clearTimeout(espera);
            espera = null;
        }

        partida = null;
        vistas = [];
        tablero.textContent = '';
    }

    function mostrar(jugador, nivel) {
        var cartas = MazoBanderas.crearMazo(nivel);
        var fragmento = document.createDocumentFragment();
        var indice;

        if (!cartas) {
            return false;
        }

        cerrar();
        partida = PartidaBanderas.crear(cartas);

        for (indice = 0; indice < cartas.length; indice += 1) {
            fragmento.appendChild(crearCarta(cartas[indice], indice));
        }

        tablero.className = 'tablero columnas-' + nivel.columnas;
        tablero.appendChild(fragmento);
        datosPartida.textContent = jugador + ' · ' + nivel.nombre + ' · ' + cartas.length + ' cartas';
        estadoTurno.textContent = 'Elegí la primera carta.';
        actualizarContadores();
        return true;
    }

    return { mostrar: mostrar, cerrar: cerrar };
}());
