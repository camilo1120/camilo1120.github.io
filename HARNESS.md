# MULTIVERSE ROOM · Arnés de desarrollo y pruebas

El arnés reúne el mapa del proyecto, las instrucciones de trabajo, una referencia para detectar cambios fuera del Stage 14 y pruebas de la compilación en Chrome. Funciona desde una copia extraída del ZIP, sin claves ni conexión a GitHub.

## Reproducir una entrega

Usa Node.js 20 o posterior, npm y Chrome de escritorio. La entrega se verificó con Node 24. Abre una terminal en la carpeta que contiene `package.json`. La instalación inicial de dependencias requiere acceso al registro de npm.

```sh
npm ci
npm run harness:scope
npm run harness
```

| Comando | Cuándo usarlo | Resultado |
| --- | --- | --- |
| `npm run dev` | Inspección visual | Abre el sitio en la dirección local que imprime Vite y elige 14 en el menú. |
| `npm run harness -- --smoke` | En cada iteración | Compila, ejecuta los controles del sitio y recorre el flujo en escritorio. |
| `npm run harness` | Revisión completa | Ejecuta el flujo en escritorio y dos vistas táctiles emuladas. Cierra su propio Chrome y servidor local al terminar. |
| `npm run harness:scope` | Entrega del Stage 14 | Compara siete grupos de archivos con la revisión aprobada de la flor. Funciona incluso sin instalar dependencias. |

Si Chrome está en una ruta personalizada, asigna `CHROME_PATH` a su ejecutable antes de lanzar el arnés. En PowerShell se puede usar `$env:CHROME_PATH = 'C:\ruta\chrome.exe'`. Si el equipo bloquea `npm.ps1`, usa `npm.cmd`.

## Cómo interpretar las pruebas

[portfolio-harness.mjs](scripts/portfolio-harness.mjs) compila con Vite y ejecuta las pruebas existentes de [verify-build.mjs](scripts/verify-build.mjs). Sirve la compilación en la interfaz local con un puerto disponible. Cualquier comprobación fallida devuelve un código de salida distinto de cero.

| Perfil | Tamaño | Interacción |
| --- | --- | --- |
| Escritorio | 1440 × 900 | Ratón, Enter y flecha derecha |
| Móvil vertical | 390 × 844 | Selección táctil y menú móvil |
| Móvil horizontal | 844 × 390 | Táctil con movimiento reducido al entrar |

- **Estructura.** Los 15 identificadores deben ser únicos y coincidir en orden con los dos menús. Se recorre el trayecto 13 → 14 → 15 → 14.
- **Catálogo.** Se comparan las tarjetas con los datos fuente, los contadores y las categorías. Cada lienzo debe tener dibujo visible y cargar su recurso. Se comprueban selección, ficha, filtros, idiomas y presencia de los controles dentro de la pantalla.
- **Movimiento.** El arnés lee el visor durante 16 fotogramas en pausa, con color y tras reanudar. En pausa deben registrarse cero transiciones. Al entrar se comprueba que existan tonos verdes o azules en los logos. Al activar Rojo CRT deben desaparecer y al desactivarlo deben volver. Al reanudar debe haber movimiento. La tolerancia de dos unidades por canal evita falsos positivos por redondeos de Chrome.
- **Errores.** Se recogen las excepciones de página y las respuestas HTTP locales con error. Revisa `output/playwright/report.json`, en particular `ok`, `errors`, `motion` y `captures`. Abre las imágenes que enumera ese informe. Un fallo en el navegador intenta guardar `failure-<perfil>.png`.

Las pruebas cubren la estructura general y las interacciones del tramo final. Una revisión visual sigue siendo útil para juzgar las siluetas, el ritmo y el contraste. El móvil se emula en Chrome. Quedan fuera de esta prueba las cámaras reales, Safari y la interacción individual con cada uno de los primeros doce stages.

## Mapa para trabajar con agentes

| Punto de entrada | Responsabilidad |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Alcance, convenciones y revisión antes de publicar |
| [index.html](index.html) y [src/main.js](src/main.js) | Secciones, orden, eventos y navegación |
| [src/styles.css](src/styles.css) | Bloque «STAGE 14 · Archivo CRT» y reglas adaptables |
| [knight-ascii-stage.js](src/modules/knight-ascii-stage.js) | Flor del 13, identificador histórico `stage-05-knight-ascii` |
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
