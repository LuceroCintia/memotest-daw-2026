'use strict';

var DialogosBanderas = (function prepararDialogos() {
    var activo = null;

    function registrar(capa, dialogo, botonAbrir, botonCerrar, opciones) {
        function obtenerControles() {
            var candidatos = dialogo.querySelectorAll('button, select, [tabindex]');
            var controles = dialogo.tabIndex >= 0 ? [dialogo] : [];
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
            var controles = obtenerControles();
            var posicion = controles.indexOf(document.activeElement);
            var destino;

            if (posicion === -1 || (evento.shiftKey ? posicion === 0 : posicion === controles.length - 1)) {
                evento.preventDefault();
                destino = evento.shiftKey ? controles[controles.length - 1] : controles[0];
                (destino || botonCerrar).focus();
            }
        }

        function manejarTeclado(evento) {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                cerrar();
            } else if (evento.key === 'Tab') {
                if (opciones.antesDeTab) {
                    opciones.antesDeTab();
                }
                mantenerFoco(evento);
            }
        }

        function cerrar() {
            if (activo !== capa) {
                return;
            }
            capa.hidden = true;
            activo = null;
            document.body.classList.remove('modal-abierto');
            document.removeEventListener('keydown', manejarTeclado);
            if (opciones.alCerrar) {
                opciones.alCerrar();
            }
            botonAbrir.focus();
        }

        function abrir() {
            if (activo) {
                return;
            }
            activo = capa;
            capa.hidden = false;
            document.body.classList.add('modal-abierto');
            document.addEventListener('keydown', manejarTeclado);
            if (opciones.alAbrir) {
                opciones.alAbrir();
            }
            (opciones.focoInicial || botonCerrar).focus();
        }

        botonAbrir.addEventListener('click', abrir);
        botonCerrar.addEventListener('click', cerrar);
    }

    return { registrar: registrar };
}());
