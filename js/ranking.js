'use strict';

var RankingBanderas = (function crearRanking() {
    var botonAbrir = document.getElementById('abrir-ranking');
    var modal = document.getElementById('modal-ranking');
    var dialogo = document.getElementById('dialogo-ranking');
    var botonCerrar = document.getElementById('cerrar-ranking');
    var filtro = document.getElementById('filtro-ranking');
    var ordenar = document.getElementById('orden-ranking');
    var contenedorTabla = document.getElementById('tabla-ranking');
    var cuerpo = document.getElementById('cuerpo-ranking');
    var vacio = document.getElementById('ranking-vacio');
    var botonBorrar = document.getElementById('borrar-historial');
    var confirmacion = document.getElementById('confirmar-borrado');
    var botonConfirmar = document.getElementById('confirmar-borrar');
    var botonCancelar = document.getElementById('cancelar-borrar');
    var estado = document.getElementById('estado-ranking');
    var focoAnterior = null;
    var historial = [];

    function formatearDuracion(segundos) {
        var minutos = Math.floor(segundos / 60);
        var resto = segundos % 60;

        return (minutos < 10 ? '0' : '') + minutos + ':' + (resto < 10 ? '0' : '') + resto;
    }

    function formatearFecha(fechaIso) {
        return new Date(fechaIso).toLocaleString('es-AR', {
            dateStyle: 'short',
            timeStyle: 'short'
        });
    }

    function compararNivel(a, b) {
        var orden = { 'Progresivo': 4, 'Difícil': 3, 'Medio': 2, 'Fácil': 1 };

        return orden[b.nivel] - orden[a.nivel] || b.puntaje - a.puntaje;
    }

    function ordenarRegistros(registros) {
        var criterio = ordenar.value;

        registros.sort(function compararRegistros(a, b) {
            if (criterio === 'fecha') {
                return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
            }
            if (criterio === 'duracion') {
                return a.duracion - b.duracion || b.puntaje - a.puntaje;
            }
            if (criterio === 'nivel') {
                return compararNivel(a, b);
            }
            return b.puntaje - a.puntaje || a.duracion - b.duracion;
        });
        return registros;
    }

    function crearCelda(fila, texto) {
        var celda = document.createElement('td');

        celda.textContent = texto;
        fila.appendChild(celda);
    }

    function actualizarFocoTabla() {
        contenedorTabla.tabIndex = !contenedorTabla.hidden &&
            contenedorTabla.scrollWidth > contenedorTabla.clientWidth ? 0 : -1;
    }

    function renderizar() {
        var seleccion = filtro.value;
        var registros = ordenarRegistros(historial.filter(function coincideFiltro(registro) {
            return seleccion === '' || registro.nivel === seleccion;
        }));
        var fragmento = document.createDocumentFragment();
        var indice;
        var fila;
        var registro;

        cuerpo.textContent = '';
        vacio.hidden = registros.length > 0;
        vacio.textContent = historial.length ? 'No hay partidas para el nivel o modo seleccionado.' :
            'Todavía no hay partidas guardadas.';
        botonBorrar.disabled = historial.length === 0;

        for (indice = 0; indice < registros.length; indice += 1) {
            registro = registros[indice];
            fila = document.createElement('tr');
            crearCelda(fila, String(indice + 1));
            crearCelda(fila, registro.nombre);
            crearCelda(fila, String(registro.puntaje));
            crearCelda(fila, registro.nivel);
            crearCelda(fila, String(registro.intentos));
            crearCelda(fila, String(registro.errores));
            crearCelda(fila, formatearDuracion(registro.duracion));
            crearCelda(fila, formatearFecha(registro.fecha));
            fragmento.appendChild(fila);
        }
        cuerpo.appendChild(fragmento);
        contenedorTabla.hidden = registros.length === 0;
        actualizarFocoTabla();
    }

    function recargarHistorial() {
        historial = AlmacenamientoBanderas.obtenerHistorial();
        renderizar();
    }

    function obtenerControles() {
        var candidatos = dialogo.querySelectorAll('button, select, #tabla-ranking');
        var controles = [];
        var indice;
        var control;

        for (indice = 0; indice < candidatos.length; indice += 1) {
            control = candidatos[indice];
            if (!control.disabled && control.tabIndex >= 0 && control.getClientRects().length &&
                    window.getComputedStyle(control).visibility === 'visible') {
                controles.push(control);
            }
        }
        return controles;
    }

    function mantenerFoco(evento) {
        var controles;
        var posicion;
        var destino;

        if (evento.key !== 'Tab') {
            return;
        }

        actualizarFocoTabla();
        controles = obtenerControles();
        posicion = controles.indexOf(document.activeElement);
        if (!controles.length || posicion === -1 ||
                (evento.shiftKey ? posicion === 0 : posicion === controles.length - 1)) {
            evento.preventDefault();
            destino = evento.shiftKey ? controles[controles.length - 1] : controles[0];
            if (destino) {
                destino.focus();
            }
        }
    }

    function cerrar() {
        modal.hidden = true;
        document.body.classList.remove('modal-abierto');
        confirmacion.hidden = true;
        estado.textContent = '';
        document.removeEventListener('keydown', manejarTeclado);
        window.removeEventListener('resize', actualizarFocoTabla);
        if (focoAnterior) {
            focoAnterior.focus();
        }
    }

    function manejarTeclado(evento) {
        if (evento.key === 'Escape') {
            evento.preventDefault();
            cerrar();
        } else if (document.activeElement === contenedorTabla &&
                contenedorTabla.scrollWidth > contenedorTabla.clientWidth &&
                (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight')) {
            evento.preventDefault();
            contenedorTabla.scrollLeft += evento.key === 'ArrowLeft' ? -48 : 48;
        } else {
            mantenerFoco(evento);
        }
    }

    function abrir() {
        focoAnterior = document.activeElement;
        confirmacion.hidden = true;
        estado.textContent = '';
        modal.hidden = false;
        recargarHistorial();
        document.body.classList.add('modal-abierto');
        document.addEventListener('keydown', manejarTeclado);
        window.addEventListener('resize', actualizarFocoTabla);
        botonCerrar.focus();
    }

    function pedirConfirmacion() {
        confirmacion.hidden = false;
        botonCancelar.focus();
    }

    function cancelarBorrado() {
        confirmacion.hidden = true;
        botonBorrar.focus();
    }

    function borrar() {
        var eliminado = AlmacenamientoBanderas.borrarHistorial();

        confirmacion.hidden = true;
        estado.textContent = eliminado ? 'El historial fue eliminado.' :
            'No se pudo borrar el historial del navegador. Las partidas siguen en el ranking.';
        recargarHistorial();
        botonCerrar.focus();
    }

    function registrar(registro) {
        var guardado = AlmacenamientoBanderas.guardarPartida(registro);
        var aviso = '';

        if (guardado === 'sesion') {
            aviso = 'El navegador no pudo guardar el resultado. Queda en el ranking hasta cerrar o recargar esta página.';
        } else if (guardado === 'invalido') {
            aviso = 'El resultado no se agregó al ranking porque sus datos no son válidos.';
        }

        if (!modal.hidden) {
            recargarHistorial();
            estado.textContent = aviso;
        }
        return aviso;
    }

    botonAbrir.addEventListener('click', abrir);
    botonCerrar.addEventListener('click', cerrar);
    filtro.addEventListener('change', renderizar);
    ordenar.addEventListener('change', renderizar);
    botonBorrar.addEventListener('click', pedirConfirmacion);
    botonCancelar.addEventListener('click', cancelarBorrado);
    botonConfirmar.addEventListener('click', borrar);

    return {
        registrar: registrar
    };
}());
