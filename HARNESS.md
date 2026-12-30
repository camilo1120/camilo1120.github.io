# MULTIVERSE ROOM · Arnés de desarrollo y pruebas

El arnés recorre los 15 stages. La integración de Compilo Amatista en el stage 13 parte de `8b77cc3` y conserva el espejo Nokia. El gestor de navegación compartido prioriza el destino de cada salto y el código de movimiento excluye la portada.

## Qué protege esta versión

- `harness:cover` compara seis grupos de huellas con [cover.json](harness/cover.json). Comprueba HTML, estilos y controlador de la portada, sus recursos y WASM y el catálogo de 28 logos. No compara los píxeles de una animación en dos momentos distintos.
- `harness` vuelve a compilar y prueba Amatista, el catálogo de marcas y la navegación entre los stages 12 y 15 en tres perfiles de Chrome.
- `harness:amatista` usa el sitio compilado y una cámara simulada con un lienzo en memoria. Comprueba el giro, zoom, pausa, cámara denegada, demo, reintento, selector, postales con y sin Amatista, apagado, carga diferida y la vista fija sin WebGL 2. Guarda las pruebas en `output/playwright/amatista`. No concede permisos de cámara reales.
- `node scripts/check-amatista-motion.mjs` observa los uniforms WebGL del Stage 13 y comprueba entrada, los dos parpadeos, fundido, reaparición del ciclo, pausa durante un cierre y suspensión de la pestaña. Abre Chrome en escritorio y en movimiento reducido. No concede permisos de cámara.
- `harness:all` usa la última compilación de `dist`. Recorre los 15 stages a 1440 × 900 y 390 × 844 con emulación táctil. Contrasta ambos menús con el orden del DOM, comprueba los lienzos y recursos visibles, toma capturas y prueba una interacción por escena. Las muestras cortas de fotogramas sirven como orientación. No miden el rendimiento sostenido.

Los archivos de [stage-motion.js](src/modules/stage-motion.js), [service-art.js](src/modules/service-art.js) y [refinements.css](src/refinements.css) contienen las mejoras compartidas de presentación. Cada escena gestiona el trabajo de su propio lienzo. Comprueba también la navegación interrumpida, el cambio de idioma y la preferencia de movimiento reducido al editar estos archivos.

## Rendimiento de los 15 stages

Ejecuta `npm run harness:perf` para revisar la web publicada en Chrome. Para una compilación local, levanta `npm run preview -- --port 4173` después del build y ejecuta `npm run harness:perf -- --url http://127.0.0.1:4173`. Puedes limitar la prueba con `--profile desktop` o `--profile mobile` y cambiar la carpeta con `--out RUTA`. Corre una prueba gráfica a la vez.

El informe se guarda en `output/playwright/performance/report.json`. Los dos perfiles recorren el orden real del menú. Tras una pausa inicial se toman muestras de 2 segundos por escena. Al salir se esperan 480 ms y se observa el stage anterior durante 650 ms.

- `rafHz` indica cuántas veces por segundo Chrome atendió el callback de animación. `p95Ms` indica el intervalo que el 95 % de las muestras no supera. Una tarea larga ocupa al menos 50 ms del hilo principal.
- `drawHz` cuenta intervalos con llamadas de dibujo en al menos un canvas de la escena. No mide los fotogramas presentados por la GPU. Las animaciones CSS y los vídeos pueden funcionar sin esas llamadas. El modo móvil usa emulación y la misma GPU del equipo.
- Revisa `warnings` si la sección seguía visible o si hubo dibujo en más de dos intervalos tras salir. Las cargas tardías pueden provocar dibujos puntuales. Comprueba el caso antes de atribuirlo a una animación continua.
- Los recursos del propio sitio se anotan en la primera muestra tras terminar su descarga. La carga anticipada y la caché impiden atribuir todos los bytes a la escena visible. El sondeo se ejecuta solo en el navegador de prueba.

## Habitación Lo-Fi y rendimiento

La copia de la habitación parte de `83b1f99`. La escena vive en `src/modules/room08/` y su controlador en `src/modules/lofi-room-3d.js`. La cama se construye en `bed.js`, el deportivo y la figura en `collectibles.js`, y el escritorio en `desk.js`. La cabecera de la cama queda a la izquierda y el teclado del escritorio mira hacia el centro desde la derecha. En vertical, la cámara se aleja al desplazar la vista hacia la cama. La tecla V acerca la colección, C acerca el escritorio y 2 activa la carrera en pantalla. El enlace directo a la habitación se alinea al cargar y cede el control ante la primera interacción. La portada conserva sus huellas.

- Ejecuta `npm run build` y después `npm run harness:room`. Prueba el enlace al 08, sus dos vecinos, la orientación lateral de la cama y del escritorio, la extrusión de las cinco poses (dos caras planas, contornos coincidentes, cantos a 90° y espesor de 0,28 unidades), las proporciones originales del dibujo, la estabilidad de la cabeza al escribir y el parpadeo, diez zonas interactivas con el ratón, las repisas con la tecla V y con gestos táctiles, los tres modos, RGB, biografía y desplazamiento táctil. Comprueba que el renderizado se detenga fuera de pantalla. Incluye vista horizontal con movimiento reducido. Guarda los datos en `output/playwright/room`. La instrumentación se añade a la respuesta local de la prueba en Chrome y queda fuera del sitio compilado.
- Usa `npm run harness:all` para la compilación local. Solo si necesitas comprobar el sitio público, usa `npm run harness:all -- --live --out output/playwright/publicada`. Esta opción abre la web de GitHub Pages en Chrome sin cuenta ni permisos. No publica ni envía formularios. El móvil en esta modalidad usa 390 × 844 y DPR 2. Para repetir un intervalo, añade por ejemplo `--profile desktop --from 12 --to 14` y selecciona otra carpeta de salida.
- Para comparar dos compilaciones conservadas, ejecuta `node scripts/compare-portfolio.mjs --before RUTA_ANTERIOR --after RUTA_ACTUAL --rounds 2 --seconds 13`. Sirve ambas de forma local y alterna el orden con contextos nuevos. Registra el trabajo de la portada, el primer dibujo, los dibujos completos del 13, las pausas, la transferencia por recurso, los logos del 14 y si el 13 sigue dibujando al salir. Usa una versión con la flor y otra con el retrato. No ejecutes otras pruebas gráficas a la vez.
- Los intervalos rAF de la auditoría capturan la respuesta del navegador al entrar a cada sección. Los dibujos del lienzo de la comparativa miden envíos de trabajo, sin garantía de presentación física en pantalla. La emulación comparte GPU y CPU con el PC. Para medir temperatura, batería y velocidad de un teléfono, repite la navegación en un dispositivo real.

## Reproducir una entrega

Usa Node.js 20 o posterior, npm y Chrome de escritorio. La entrega se verificó con Node 24. Abre una terminal en la carpeta que contiene `package.json`. La instalación inicial de dependencias requiere acceso al registro de npm.

```sh
npm ci
npm run harness:cover
npm run harness
npm run harness:amatista
npm run harness:all
```

El informe del recorrido completo se guarda en `output/playwright/audit/report.json`, junto a 30 capturas. Para conservar una comparación puedes ejecutar `npm run harness:all -- --dist ../anterior/dist --out output/playwright/antes`. Para repetir un perfil añade `--profile mobile` o `--profile desktop`. Si editas el código, vuelve a compilar antes de ejecutar ese recorrido.

Las advertencias por desbordamiento se revisan por separado. En la portada original hay decoración que supera el ancho de la sección en ambos perfiles. Los botones permanecen dentro de la vista. El arnés no concede permisos de cámara o micrófono, ni valida WebAR en un dispositivo físico o el envío de mensajes.

| Comando | Cuándo usarlo | Resultado |
| --- | --- | --- |
| `npm run dev` | Inspección visual | Abre la dirección local de Vite y elige 13 en el menú. Prueba la órbita y la pausa antes de pasar al 14. |
| `npm run harness -- --smoke` | En cada iteración | Compila, ejecuta los controles del sitio y recorre el flujo en escritorio. |
| `npm run harness` | Revisión completa | Ejecuta el flujo en escritorio y dos vistas táctiles emuladas. Cierra su propio Chrome y servidor local al terminar. |
| `npm run harness:scope` | Solo para reproducir la entrega histórica del Stage 14. Detecta como diferencias los cambios intencionales de esta copia. | Compara siete grupos de archivos con la revisión aprobada de la flor. Funciona incluso sin instalar dependencias. |

Si Chrome está en una ruta personalizada, asigna `CHROME_PATH` a su ejecutable antes de lanzar el arnés. En PowerShell se puede usar `$env:CHROME_PATH = 'C:\ruta\chrome.exe'`. Si el equipo bloquea `npm.ps1`, usa `npm.cmd`.

## Cómo interpretar las pruebas

[portfolio-harness.mjs](scripts/portfolio-harness.mjs) compila con Vite y ejecuta las pruebas existentes de [verify-build.mjs](scripts/verify-build.mjs). Sirve la compilación en la interfaz local con un puerto disponible. Cualquier comprobación fallida devuelve un código de salida distinto de cero.

| Perfil | Tamaño | Interacción |
| --- | --- | --- |
| Escritorio | 1440 × 900 | Ratón, Enter y flecha derecha |
| Móvil vertical | 390 × 844 | Selección táctil y menú móvil |
| Móvil horizontal | 844 × 390 | Táctil con movimiento reducido al entrar |

- **Estructura.** Los 15 identificadores deben ser únicos y coincidir en orden con los dos menús. Se recorre el trayecto 13 → 12 → 13 → 14 → 15 → 14.
- **Compilo Amatista.** La prueba espera a que el primer fotograma esté listo y comprueba el contexto WebGL 2. Guarda `stage13-<perfil>.png` y compara el centro del retrato en pausa y tras reanudarlo. El perfil horizontal debe llegar con la animación pausada. También comprueba que el botón del espejo Nokia esté visible y que su panel siga cerrado. El recorrido de los 15 stages prueba además el toque en el retrato y el restablecimiento de la vista.
- **Catálogo.** Se comparan las tarjetas con los datos fuente, los contadores y las categorías. Cada lienzo debe tener dibujo visible y cargar su recurso. Se comprueban selección, ficha, filtros, idiomas y presencia de los controles dentro de la pantalla.
- **Movimiento.** El arnés lee el visor durante 16 fotogramas en pausa, con color y tras reanudar. En pausa deben registrarse cero transiciones. Al entrar se comprueba que existan tonos verdes o azules en los logos. Al activar Rojo CRT deben desaparecer y al desactivarlo deben volver. Al reanudar debe haber movimiento. La tolerancia de dos unidades por canal evita falsos positivos por redondeos de Chrome.
- **Errores.** Se recogen las excepciones de página y las respuestas HTTP locales con error. Revisa `output/playwright/report.json`, en particular `ok`, `errors`, `portrait`, `motion` y `captures`. Abre las imágenes que enumera ese informe. Un fallo en el navegador intenta guardar `failure-<perfil>.png`.

Las pruebas cubren la estructura general y las interacciones del tramo final. Una revisión visual sigue siendo útil para juzgar las siluetas, el ritmo y el contraste. El móvil se emula en Chrome. La cámara real, la captura de postales y Safari requieren una prueba aparte. Para probar una interacción en cada stage ejecuta también `npm run harness:all`.

## Mapa para trabajar con agentes

| Punto de entrada | Responsabilidad |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Alcance, convenciones y revisión antes de publicar |
| [index.html](index.html) y [src/main.js](src/main.js) | Secciones, orden, eventos y navegación |
| [src/styles.css](src/styles.css) | Bloque «STAGE 14 · Archivo CRT» y reglas adaptables |
| [amatista-stage.js](src/modules/amatista-stage.js) y [amatista-renderer.js](src/modules/amatista-renderer.js) | Retrato interactivo del 13, identificador histórico `stage-05-knight-ascii` |
| [nokia-mirror.js](src/modules/nokia-mirror.js) | Espejo LCD del 13 y captura de postales |
| [levitating-logos-stage.js](src/modules/levitating-logos-stage.js) | Catálogo, máscaras, iluminación, filtros e inspector del 14 |
| [stage11-camilo-watcher.js](src/modules/stage11-camilo-watcher.js) | Contacto del 15, identificador histórico `stage-11-contact` |

### Decisiones del Stage 14

El catálogo conserva 9 marcas, 10 herramientas de IA y 9 de diseño y 3D. Se reutilizan los archivos del portafolio. Las dos miniaturas horizontales de Alkosto y Ktronix usan emblemas compactos. El visor muestra los diseños completos. La iluminación se inspira en [la referencia de movimiento](https://x.com/iamnotsrc/status/2134370684205670710) y se genera localmente.

El visor se inicia en CRBRO IA. Pulso lanza una onda desde el logo elegido. En pausa avanza una sola imagen. Cada visita comienza con los colores de marca. Activa Rojo CRT para aplicar una paleta roja a todos los logos y desactívalo para recuperar sus colores. El modo de movimiento reducido comienza en pausa. Las flechas izquierda y derecha recorren la categoría cuando el foco está en la cuadrícula.

### Protección de alcance

[check-scope.mjs](scripts/check-scope.mjs) compara huellas SHA-256 con [stage-14.json](harness/stage-14.json), generado desde el árbol limpio de `729f137`. Se normalizan los saltos de línea en texto. Se omiten el bloque de estilo del 14, su sección HTML y los dos cambios de nombre que identifican ese stage. El catálogo se comprueba por separado del controlador.

También se protegen los demás módulos, los recursos de `public`, el motor, la API, la configuración de Vite y Vercel, y los scripts anteriores. Se excluyen las cachés de voz y compilación, la documentación raíz, los archivos de npm y el propio arnés. Revisa sus diferencias con Git antes de integrar.

Si otra tarea cambia intencionalmente el alcance, define qué debe quedar intacto y crea la referencia correspondiente desde una revisión limpia. Para auditar la referencia de este stage puedes generar un archivo candidato con `node scripts/check-scope.mjs --snapshot RUTA_LIMPIA REVISION > candidato.json`. Compáralo con el archivo vigente. Evita actualizar la referencia a partir de una copia que falle las pruebas.

## Añadir una escena a la cobertura

1. Escribe el recorrido que reproduce el problema e identifica un resultado observable, como un filtro, una miniatura cargada o un cambio de píxeles.
2. Crea una función de prueba junto a `verifyLogos`. Llámala con `check` desde `exercise` y usa los identificadores reales del DOM.
3. Comprueba que la prueba detecte el fallo en una copia temporal. Repite la ejecución sobre el cambio y revisa las capturas en los tres perfiles.
4. Registra el punto de partida, los archivos cambiados, las pruebas y las limitaciones al entregar la copia. El informe y las imágenes son evidencias de esa ejecución y pueden renovarse con el mismo comando.

## Revisión local de los stages 08, 09 y 12

La referencia es la compilación limpia de `2f32738`. Guarda esa carpeta de distribución fuera de la copia en edición. Ambas versiones se sirven solo en 127.0.0.1. Los siguientes comandos suponen una referencia en `../perf-0812-base`. Ajusta la ruta si la guardaste en otra ubicación.

```sh
npm run build
npm run harness:room
npm run harness:all -- --from 7 --to 13 --out output/playwright/neighbors
npm run harness:parity -- --before ../perf-0812-base
npm run harness:compare-scenes -- --before ../perf-0812-base --rounds 2
```

- La comparación ejecuta Chrome en serie con contextos independientes y alterna el orden de las compilaciones. Toma muestras al entrar en 08, 09, 10, 12, 13 y volver al 08. En la copia detecta lienzos sin dibujo visible, trabajo de canvas con menos de un píxel de la sección visible, errores de página y animaciones CSS que no se pausan. Para inspeccionar solo una compilación usa `--single --after dist`.
- El p95 mide intervalos entre llamadas de animación del navegador. Las tasas por canvas cuentan intervalos que contienen operaciones de dibujo. Los dos indicadores varían con la carga de la CPU y de la GPU. No abras dos pruebas gráficas simultáneas. El móvil se emula con un viewport de 390 × 844 a 2×.
- La prueba de paridad compara las cinco poses y sus coordenadas, una secuencia de matrices de la habitación, imágenes del parpadeo y de la interfaz de Éxodo en instantes fijos, y las curvas del resplandor. Los accesos a los controladores se agregan únicamente en las rutas locales de la prueba. No compara píxel a píxel la página completa con animaciones aleatorias.
- Si cambias las poses, conserva los PNG originales y codifica copias WebP sin pérdida con la opción de preservación de RGB transparente (por ejemplo, `cwebp -lossless -exact -m 6 -q 100`). Ejecuta `node scripts/prepare-room-outlines.mjs` antes de compilar. Verifica que WebP y PNG tengan los mismos datos RGBA y genera los contornos del personaje sin necesidad de leer los píxeles en el navegador.

## Grabadora de casete retro (Stage 10)

Después de `npm ci` y `npm run build`, ejecuta `npm run harness:deck`. Chrome reproduce los dos archivos de audio del proyecto con su salida silenciada. El informe y las capturas quedan en `output/playwright/retro10`. Para repetir un solo perfil, usa `npm run harness:deck -- --profile mobile`. También se admiten `desktop` y `landscape`.

- En escritorio y móvil emulado, prueba la pausa y reanudación, el cambio de cara, el volumen, la búsqueda con teclado y la suspensión del lienzo al salir de la sección.
- En horizontal con movimiento reducido debe ser posible reproducir la música con el lienzo quieto.
- Para comprobar la navegación entra por `/?lang=es#stage-boombox-deck`, repite con `lang=en` y ejecuta `npm run harness:all -- --from 9 --to 11 --out output/playwright/adjacent`.
- Para medir el dibujo, ejecuta `node scripts/measure-retro-deck.mjs`. Para la referencia usa `node scripts/measure-retro-deck.mjs "RUTA_AL_DIST_ANTERIOR"`. Los archivos `before-10.json` y `after-10.json` registran tres segundos de la cara B. El campo `fps` cuenta llamadas de dibujo por segundo y `msPerSec` mide el tiempo síncrono de JavaScript para dibujar. La medida excluye el tiempo de GPU y los otros stages.
- El analizador utiliza el sonido del propio reproductor cuando el navegador ofrece `captureStream` y Web Audio. En los demás casos se usa una animación de ritmo decorativa. No necesita micrófono. El arnés comprueba el estado y avance del reproductor. La escucha y las limitaciones de volumen de iOS requieren un dispositivo físico.

## Personaje de Contacto (Stage 15)

Ejecuta `npm run build` y luego `npm run harness:contact`. La ruta histórica de Contacto es `#stage-11-contact`. El botón para cambiar la mirada y las tarjetas guían la cabeza y los ojos. Pulsa el personaje para probar el silbido.

El arnés prueba Chrome en escritorio, móvil emulado y horizontal con movimiento reducido. Comprueba la actividad del lienzo, el cambio de destino, la pausa fuera de pantalla y la reanudación. Guarda capturas y el informe en `output/playwright/contact15`. Revisa visualmente el encaje de las gafas, los párpados y las suelas durante el movimiento. Para probar el límite con Marcas ejecuta `npm run harness:all -- --from 14 --to 15 --out output/playwright/last15`.

## Luz de Lo-Fi y acabados del contacto (08 y 15)

La portada se conserva como referencia. Las pupilas del personaje sentado se dibujan con el recorte direccional y los párpados del propio lienzo. El relieve, la luz difusa y las notas se reutilizan mientras el personaje está activo. Los cuatro enlaces conservan su destino y su etiqueta. Sus reflejos usan transformaciones y opacidad. Se puede probar la inclinación con ratón o recorrerlos con Tab.

- Ejecuta `npm run build`, `npm run harness:cover`, `npm run harness:room`, `npm run harness:contact` y `npm run harness:foil`. Este último comprueba los cuatro enlaces sin abrirlos, la dirección del giro, el restablecimiento al salir, el foco y el movimiento reducido. Deja las capturas de las tarjetas en `output/playwright/foil15`.
- El halo de Lo-Fi usa una superficie de dos triángulos, con profundidad y una textura de cinco siluetas precalculadas. Al cambiar los contornos vuelve a ejecutar `node scripts/prepare-room-halo.mjs` después de generar `outlines.json` y antes de compilar. La prueba de la habitación comprueba el tamaño de la textura, su correspondencia con las cinco poses y la pausa al salir.
- Para medir solo esta copia usa `npm run harness:glow -- --rounds 2`. Si tienes la compilación de la primera vista de Contacto añade `--before ruta/a/dist` al final para comparar en orden alterno. Sirve versiones locales. Usa perfiles independientes, sin otras pruebas gráficas en paralelo. Los resultados quedan en `output/playwright/glow-cost/report.json`.
- Cada muestra dura 2,6 segundos. `sceneFPS` cuenta dibujos del personaje o renders de la habitación por segundo. `p95ms` mide el intervalo entre callbacks del navegador. `contactJSms` estima el coste síncrono de la función de dibujo del contacto, sin incluir el trabajo asíncrono de la GPU. Las cifras varían con el equipo y la carga. El móvil se emula en Chrome.
- Revisa las vecinas con `npm run harness:all -- --from 7 --to 9 --out output/playwright/adj08` y `npm run harness:all -- --from 14 --to 15 --out output/playwright/adj15`. Para la pasada general ejecuta `npm run harness`.
