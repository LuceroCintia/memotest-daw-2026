'use strict';

(function () {
    // Configurar aquí el correo que recibirá las consultas del proyecto.
    var destinatarioContacto = 'cintia.lucero@alumnos.uai.edu.ar';
    var formulario = document.getElementById('formulario-contacto');
    var nombre = document.getElementById('nombre-contacto');
    var correo = document.getElementById('correo-contacto');
    var mensaje = document.getElementById('mensaje-contacto');
    var errorNombre = document.getElementById('error-nombre-contacto');
    var errorCorreo = document.getElementById('error-correo-contacto');
    var errorMensaje = document.getElementById('error-mensaje-contacto');
    var estado = document.getElementById('estado-contacto');
    var patronNombre = /^[a-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u00ff ]+$/i;
    var patronCorreo = /^[a-z0-9!#$%&'*+\/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_\x60{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

    function mostrarError(campo, salida, texto) {
        salida.textContent = texto;

        if (texto) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    function prepararBorrador(evento) {
        var nombreIngresado = nombre.value.trim();
        var correoIngresado = correo.value.trim();
        var mensajeIngresado = mensaje.value.trim();
        var nombreValido = patronNombre.test(nombreIngresado);
        var correoValido = patronCorreo.test(correoIngresado);
        var mensajeValido = mensajeIngresado.length > 5;
        var asunto;
        var contenido;
        var direccion;

        evento.preventDefault();
        estado.textContent = '';
        mostrarError(nombre, errorNombre, nombreValido ? '' : 'Ingresá un nombre con letras, números o espacios.');
        mostrarError(correo, errorCorreo, correoValido ? '' : 'Ingresá un correo electrónico válido.');
        mostrarError(mensaje, errorMensaje, mensajeValido ? '' : 'Escribí un mensaje de al menos 6 caracteres.');

        if (!nombreValido) {
            nombre.focus();
        } else if (!correoValido) {
            correo.focus();
        } else if (!mensajeValido) {
            mensaje.focus();
        } else if (!patronCorreo.test(destinatarioContacto)) {
            estado.textContent = 'Falta configurar el correo de contacto del proyecto.';
        } else {
            asunto = 'Contacto | Memotest de Banderas';
            contenido = 'Nombre: ' + nombreIngresado + '\r\nCorreo: ' + correoIngresado + '\r\n\r\n' +
                mensajeIngresado.replace(/\r\n|\r|\n/g, '\r\n');
            direccion = 'mailto:' + encodeURIComponent(destinatarioContacto).replace('%40', '@') +
                '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(contenido);
            estado.textContent = 'Borrador preparado. Revisalo y envialo desde tu aplicación de correo.';
            window.location.href = direccion;
        }
    }

    formulario.addEventListener('submit', prepararBorrador);
}());
