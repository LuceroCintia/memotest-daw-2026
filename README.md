# Memotest de Banderas

Proyecto final de Desarrollo y Arquitecturas Web. El juego propone encontrar pares de banderas de países en tres niveles de dificultad y ofrece un modo progresivo que recorre la experiencia completa.

## Enlaces del proyecto

- [Repositorio en GitHub](https://github.com/LuceroCintia/memotest-daw-2026)
- [Publicación en GitHub Pages](https://lucerocintia.github.io/memotest-daw-2026/)

## Funcionalidades implementadas

- Elección del nombre, el modo de juego y la dificultad antes de comenzar.
- Tableros dinámicos de 16, 20 o 36 cartas, según el nivel elegido.
- Modo clásico para jugar un nivel y modo progresivo para avanzar de Fácil a Medio y Difícil sin recargar la página.
- Acumulación de puntaje y resumen por nivel al finalizar el modo progresivo.
- Pares de banderas dibujadas con CSS y mezcla aleatoria Fisher–Yates.
- Control de turnos para impedir seleccionar más de dos cartas, repetir una carta o elegir una pareja ya encontrada.
- Contadores de intentos, errores, parejas, tiempo, puntaje y racha actual.
- Puntaje avanzado con rachas, penalizaciones progresivas, bonus de rapidez y eficiencia.
- Puntaje visible durante la partida y desglose de sus componentes en el resultado final.
- Ranking persistente en LocalStorage con nombre, puntaje, nivel, intentos, errores, fecha, hora y duración.
- Ordenamiento del ranking por puntaje, fecha, duración o nivel, y borrado mediante confirmación dentro de la interfaz.
- Filtro del ranking por nivel clásico o modo progresivo, combinable con cualquiera de los cuatro órdenes.
- Ayuda **Cómo jugar** dentro del juego, con las reglas y la fórmula de puntaje.
- Recuperación segura ante un historial vacío o datos inválidos en LocalStorage.
- Tema claro u oscuro y preferencia de sonidos guardados en LocalStorage.
- Sonidos para selección, acierto, error y victoria, con control visible para desactivarlos.
- Estados de cartas comunicados mediante color, iconos, texto de estado y nombres accesibles.
- Reinicio sin recargar la página y posibilidad de conservar o cambiar los datos de la partida.
- Formulario de contacto validado con destinatario configurado y preparación de un borrador mediante `mailto:`.
- Navegación responsive entre juego, contacto, ranking, repositorio y publicación.

## Inicio y tablero

Abrí `index.html` en un navegador. Ingresá un nombre de al menos tres caracteres y elegí un modo. En el modo clásico también se selecciona una dificultad. En el modo progresivo el juego comienza en Fácil y conserva el puntaje al pasar a Medio y Difícil.

| Dificultad | Filas × columnas | Cartas | Parejas |
| --- | --- | ---: | ---: |
| Fácil | 4 × 4 | 16 | 8 |
| Medio | 4 × 5 | 20 | 10 |
| Difícil | 6 × 6 | 36 | 18 |

Las cartas arrancan boca abajo. Cada dos selecciones se completa un intento. Si las banderas coinciden, quedan descubiertas y aumenta la racha; si son distintas, se suma un error y se ocultan en 850 ms. Durante esa pausa el tablero no acepta otra selección.

## Modo progresivo

El modo progresivo recorre Fácil, Medio y Difícil. Después de cada uno se muestra el resultado del nivel y un botón para continuar sin recargar la página. El puntaje obtenido se acumula. Al finalizar Difícil se presenta un resumen general con puntaje, intentos, errores y duración de cada etapa, y se guarda una entrada consolidada en el ranking con nivel **Progresivo**.

## Tiempo y puntaje

El tiempo empieza al destapar la primera carta y se detiene al encontrar la última pareja. El puntaje de cada nivel se mantiene entre `0` y `99999`.

### Componentes de la fórmula

- Base: `100 × parejas encontradas`.
- Racha: por cada acierto consecutivo se suma `mínimo(100, 20 × longitud de la racha)`. Los bonus obtenidos se acumulan durante el nivel.
- Errores consecutivos: cada error resta `penalización del nivel × longitud de la racha de errores`. La penalización base es 10 en Fácil, 20 en Medio y 30 en Difícil.
- Tiempo: se resta un punto por segundo, con un máximo de 3600 puntos de descuento.
- Finalización: al terminar se suman 300 puntos.
- Rapidez: al terminar se suma `máximo(0, mínimo(300, (12 × parejas totales − segundos) × 2))`.
- Eficiencia: al terminar se suma `máximo(0, mínimo(250, 250 − 25 × intentos extra))`, donde los intentos extra son los que superan la cantidad mínima de parejas.

La fórmula final es:

`puntaje = limitar(0, 99999, base + rachas + finalización + rapidez + eficiencia − errores consecutivos − tiempo)`

Ejemplo: una partida perfecta en Fácil, con 8 intentos, 0 errores y 60 segundos, obtiene 800 puntos por parejas, 600 por la racha completa, 300 por finalización, 72 por rapidez y 250 por eficiencia, y resta 60 por tiempo. El resultado es `800 + 600 + 300 + 72 + 250 − 60 = 1962` puntos.

En el modo progresivo, el puntaje general es la suma de los puntajes finales de Fácil, Medio y Difícil.

## Ranking local

Cada partida clásica terminada se guarda en LocalStorage. En el modo progresivo se guarda el resultado consolidado después de completar los tres niveles. El modal **Ranking** permite ordenar el historial y borrarlo. La confirmación de borrado se presenta dentro de la interfaz; no se utilizan diálogos nativos del navegador.

El filtro **Nivel o modo** permite mostrar todo el historial, un nivel clásico específico o las partidas progresivas. Se aplica junto con el orden elegido y solo cambia la vista. El borrado confirmado elimina todo el historial, aun con un filtro activo.

Los registros dañados, incompletos o con valores fuera de los límites se descartan de forma segura. El historial conserva como máximo las 100 entradas más recientes.

Si el navegador rechaza la escritura, los resultados quedan en memoria hasta que cierres o recargues la página. Si rechaza el borrado, el ranking conserva el historial y muestra un aviso.

Si la tabla no entra en el modal, usá Tab para enfocarla y las flechas izquierda y derecha para recorrer las columnas. Escape cierra el ranking.

## Tema, accesibilidad y sonidos

Los controles **Modo oscuro** y **Sonidos** guardan su preferencia en LocalStorage y la restauran en visitas posteriores. La interfaz conserva foco visible, nombres accesibles y mensajes de estado. Las cartas seleccionadas, incorrectas y emparejadas se distinguen también con símbolos, texto y etiquetas accesibles, sin depender únicamente del color.

Los sonidos se sintetizan en el navegador con Web Audio a partir de frecuencias declaradas en `js/sonidos.js`. Son una creación programática propia del proyecto: no incluyen grabaciones, fuentes ni material de terceros y no requieren una licencia externa adicional.

## Reiniciar o cambiar los datos

**Reiniciar partida** vuelve a mezclar el nivel actual y reinicia sus contadores. **Jugar otra vez** repite una partida clásica o inicia una nueva serie progresiva. **Volver al inicio** permite cambiar el nombre, el modo o la dificultad y cancela cualquier espera pendiente.

## Contacto

La página de contacto valida nombre, correo y mensaje. El destinatario configurado en `js/contacto.js` es `cintia.lucero@alumnos.uai.edu.ar`. Con datos válidos, **Abrir borrador de correo** prepara el destinatario, el asunto y el contenido mediante `mailto:` para que el usuario revise y envíe el mensaje desde su cliente de correo.

## Tecnologías y restricciones

HTML5 semántico, CSS3 con Flexbox y JavaScript ES5 en modo estricto. La lógica no utiliza frameworks, librerías, módulos ES6, eventos inline, CSS Grid, Float ni diálogos `alert`, `prompt` o `confirm`.

## Organización de JavaScript

- `inicio.js` valida el formulario y coordina los niveles. `mazo.js` crea y mezcla las parejas. `partida.js` controla las selecciones, el reloj lógico y la fórmula. `tablero.js` presenta ese estado, gestiona los temporizadores y registra los resultados.
- `almacenamiento.js` guarda el historial y las preferencias. `ranking.js` consulta, filtra y ordena el historial. `dialogos.js` comparte el control de foco y cierre entre el ranking y `ayuda.js`.
- `preferencias.js` aplica el tema, `sonidos.js` sintetiza los efectos y `contacto.js` valida el formulario de contacto y prepara el enlace de correo.

## Pruebas automáticas

Con Node.js 18 o posterior, ejecutá desde la raíz del repositorio:

```sh
node --test pruebas/memotest.test.js
```

La suite usa módulos incluidos en Node.js. Simula el DOM, el reloj y LocalStorage para probar el juego y los modales. La apariencia, el foco nativo y el audio real se comprueban en un navegador.
