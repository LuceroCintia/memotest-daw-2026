'use strict';

(function prepararAyuda() {
    var capa = document.getElementById('modal-ayuda');
    var dialogo = document.getElementById('dialogo-ayuda');
    var abrir = document.getElementById('abrir-ayuda');
    var cerrar = document.getElementById('cerrar-ayuda');

    DialogosBanderas.registrar(capa, dialogo, abrir, cerrar, { focoInicial: dialogo });
}());
