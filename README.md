# Memotest de Banderas

Proyecto final de Desarrollo y Arquitecturas Web. El juego propone encontrar pares de banderas de países.

## Enlaces del proyecto

- [Repositorio en GitHub](https://github.com/LuceroCintia/memotest-daw-2026)
- [Dirección prevista para GitHub Pages](https://lucerocintia.github.io/memotest-daw-2026/)

La publicación en GitHub Pages todavía debe habilitarse desde la configuración del repositorio.

## Funcionalidades implementadas

- Elección del nombre del jugador y de la dificultad antes de comenzar.
- Tableros dinámicos de 16, 20 o 36 cartas, según el nivel elegido.
- Pares de banderas dibujadas con CSS y mezcla aleatoria al iniciar o reiniciar.
- Control de turnos para impedir seleccionar más de dos cartas, repetir una carta o elegir una pareja ya encontrada.
- Contadores de intentos, errores y parejas encontradas.
- Puntaje con penalizaciones diferentes por nivel, descuento por tiempo y bonificación al completar el tablero.
- Temporizador que comienza con la primera carta y se detiene al terminar la partida.
- Resultado final con nombre, nivel, intentos, errores, tiempo y puntaje.
- Reinicio sin recargar la página y posibilidad de conservar o cambiar los datos de la partida.
- Formulario de contacto con validación y preparación de un borrador mediante `mailto:`.
- Navegación responsive entre el juego, contacto, el repositorio y la dirección prevista de publicación.

## Inicio y tablero

Abrí `index.html` en un navegador. Ingresá un nombre de al menos tres caracteres, elegí una dificultad y presioná **Comenzar partida**. Si hay un dato inválido, el formulario muestra un mensaje junto al campo correspondiente. Con datos válidos se abre el tablero.

| Dificultad | Filas × columnas | Cartas | Parejas |
| --- | --- | ---: | ---: |
| Fácil | 4 × 4 | 16 | 8 |
| Medio | 4 × 5 | 20 | 10 |
| Difícil | 6 × 6 | 36 | 18 |

Cada partida crea dos cartas por país y las ordena con la mezcla Fisher–Yates. Las cartas arrancan boca abajo. Elegí dos cartas para completar un intento. Si las banderas coinciden, quedan descubiertas y se suma una pareja. Si son distintas, se suma un error y las dos cartas se ocultan en 850 ms. Durante esa pausa, el tablero espera antes de aceptar otra selección. Una carta seleccionada o emparejada queda fuera de las selecciones válidas.

Los contadores muestran intentos, errores y parejas encontradas.

## Reiniciar o cambiar los datos

Usá **Reiniciar partida** durante el juego o **Jugar otra vez** desde el resultado final para conservar el nombre y el nivel. Las cartas se vuelven a mezclar y aparecen boca abajo. Los contadores, el puntaje y el reloj vuelven a cero. El reloj empieza de nuevo al destapar la primera carta.

Usá **Volver al inicio** para editar el nombre, la dificultad o ambos. Las dos opciones funcionan en la misma página y cancelan cualquier espera que haya quedado pendiente.

## Tiempo y puntaje

El tiempo empieza al destapar la primera carta y se detiene al encontrar la última pareja. Se cuenta un punto de penalización por cada segundo completo. El puntaje, visible durante toda la partida, se calcula así.

`puntaje = máximo(0, 100 × parejas − penalización por error × errores − segundos + bonificación)`

La penalización por error es de 10 puntos en Fácil, 20 en Medio y 30 en Difícil. La bonificación es de 300 puntos al completar todas las parejas y de 0 durante el juego. Por ejemplo, completar Fácil con 2 errores en 45 segundos da `800 − 20 − 45 + 300 = 1035` puntos.

Al terminar se bloquean las selecciones y se muestra el resultado con el nombre del jugador, el nivel, los intentos, los errores, el tiempo total y el puntaje final.

## Contacto

Abrí **Contacto** desde la navegación. El formulario verifica que el nombre sea alfanumérico (admite espacios y tildes), que el correo tenga un formato válido y que el mensaje supere los cinco caracteres después de recortar los espacios exteriores. Los errores aparecen junto a cada campo.

Para habilitar el borrador, completá la variable `destinatarioContacto` en `js/contacto.js` con el correo del proyecto. Con datos válidos y un destinatario configurado, **Abrir borrador de correo** usa `mailto:` para preparar el destinatario, el asunto y el contenido en el cliente de correo del usuario. El usuario revisa y envía el mensaje desde ese cliente.

## Tecnologías

HTML5 semántico, CSS3 con Flexbox y JavaScript ES5 en modo estricto.
