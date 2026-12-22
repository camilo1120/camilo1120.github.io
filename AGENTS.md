# MULTIVERSE ROOM · Guía de trabajo

El objetivo es mantener la experiencia de los 15 stages mientras se itera sobre partes concretas. Usa [HARNESS.md](HARNESS.md) para reproducir las pruebas y [README.md](README.md) para ubicar cada escena.

## Antes de editar

1. Anota el resultado visible, la revisión de partida, los archivos previstos y los elementos que deben quedar intactos. En un clon, revisa `git status --short` y `git diff` para conservar el trabajo previo.
2. Localiza la sección en `index.html` y sigue su ID en `src/main.js`. La numeración visible sigue el orden de las secciones. Los nombres históricos de varios módulos conservan otra numeración.
3. Reproduce el estado inicial en una copia local. Para fallos, conserva la interacción que los produce y una prueba que pueda detectarlos.

## Al implementar

- Mantén los estilos dentro del stage. Reutiliza el controlador, el motor de sonido y el cambio de idioma del sitio. Conserva navegación por teclado, táctil y movimiento reducido.
- Calcula máscaras, geometrías y texturas fuera del bucle de dibujo. Suspende el trabajo cuando la escena salga de pantalla o la pestaña esté oculta.
- Si el cambio altera la navegación, comprueba las dos listas de saltos, los botones anterior y siguiente, los textos ES/EN y la numeración del README.
- Guarda las capturas de prueba en `output/playwright/`. Excluye credenciales, cachés y material temporal de la entrega.

## Antes de entregar

- Ejecuta `npm run harness -- --smoke` para iterar y `npm run harness` para la revisión completa. Para la entrega del Archivo CRT ejecuta también `npm run harness:scope`. Ante un fallo, revisa la captura y corrige su causa antes de repetir la prueba.
- Si el trabajo es en otra escena, amplía las pruebas de esa escena y sus dos vecinas. El control de alcance del 14 está ligado a su revisión de partida.
- Muestra una vista previa local con el cambio, las pruebas y las limitaciones. Camilo revisa la copia antes de publicar. Su autorización para un stage se limita a ese cambio.
- Tras la autorización correspondiente, conserva los fuentes en `main` y sirve la compilación desde `gh-pages`. Revisa el diff de ambas ramas y comprueba el sitio en vivo. El arnés solo ejecuta tareas locales.
