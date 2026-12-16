# Modelo visual aprobado de Inicio

Referencia de consolidación CT.5.4.4. El titular aprobó el aspecto actual; esta
descripción no autoriza cambios visuales ni su extensión automática a otras
páginas.

## Composición

El principio es «el paisaje acoge, la bruma comunica y el símbolo evoca». Los
cinco planos siguientes describen una composición visual en dos dimensiones,
no una escena tridimensional ni cinco capas físicas uniformes en toda la página:

1. **Paisaje profundo:** dos capas fijas al viewport, detrás del contenido.
2. **Atmósfera posterior:** campos y pseudoelementos con gradientes radiales
   perlados y ligeramente azulados, máscaras y transparencias variables.
3. **Evocaciones simbólicas:** imágenes integradas cuando corresponda; las
   piedras, el cuenco y los árboles retirados del ensayo permanecen ocultos
   sin eliminar sus archivos. Las láminas didácticas se conservan legibles.
4. **Atmósfera periférica anterior:** prolongaciones suaves que sugieren
   profundidad y oclusión sin movimiento artificial. Su posición y apilamiento
   dependen de cada sección; no existe una capa frontal única para toda Inicio.
5. **Contenido:** textos, láminas y controles por encima de las capas de lectura.
   Las brumas se dibujan en pseudoelementos independientes, sin aplicarles su
   opacidad al texto, y emplean `pointer-events: none`.

Las máscaras y los gradientes simulan integración atmosférica; no existe
paralaje ni desplazamiento independiente del paisaje. El resultado depende
también de los límites, máscaras y contextos de apilamiento de cada sección.

## Continuidad, transiciones y respaldos

- `index.html` asigna paisajes a las secciones con `data-landscape`.
  `assets/js/home-landscapes.js` observa la sección próxima al centro,
  precarga imágenes y alterna dos capas fijas por opacidad; la transición CSS
  dura 1,4 segundos. Selecciona la variante WebP móvil hasta 900 px. La imagen
  inicial también está declarada en CSS. Los errores de carga se registran en
  la consola.
- `prefers-reduced-motion` desactiva la transición de los paisajes. No se
  incorpora movimiento a la bruma.
- `assets/css/visual-identity.css` define las capas paisajísticas y parte de la
  identidad; `assets/css/home-atmosphere-pilot.css` contiene el tratamiento
  experimental específico de Inicio, delimitado por
  `body.home-page.home-atmosphere-pilot`. Su orden de carga es significativo.
- La cabecera emplea una bruma con `backdrop-filter` y reglas alternativas para
  navegadores sin esa función. Los filtros y máscaras deben evaluarse en los
  navegadores reales antes de extender el modelo.
- En «Textos para profundizar», `assets/images/identidad/bruma-procedural.svg`
  aporta una capa estática experimental con `feTurbulence` y
  `feDisplacementMap`, combinada con gradientes CSS. Estos gradientes también
  proporcionan una base si el SVG no se muestra; no equivalen a una garantía de
  renderizado idéntico en todos los navegadores.

## Elementos candidatos a reutilización

- El marcado de secciones con `data-landscape`, el selector de variantes, la
  precarga y la alternancia de capas, adaptando imágenes y posiciones a cada
  página.
- Los campos atmosféricos compartidos, gradientes asimétricos y máscaras
  progresivas, sin vincular automáticamente una veladura a cada texto.
- El aislamiento entre decoración y contenido, la navegación existente, el
  tratamiento de movimiento reducido y los respaldos CSS de la cabecera y la
  bruma experimental.

Estos componentes son candidatos, no una biblioteca genérica ya validada.
Requieren adaptación y aprobación visual por página, y pruebas de contraste,
compatibilidad y coste antes de reutilizarlos.

## Referencia reversible y alcance

La referencia local `referencia-inicio-aprobado-20261214-1929` se conservó
fuera del repositorio, en los archivos de esta sesión. Contiene una copia del
árbol anterior a este documento, un bundle de las referencias Git alcanzables,
la rama y el HEAD, el estado, el listado del índice y las diferencias binarias
preparadas y no preparadas. El manifiesto `sha256.txt` registra los archivos de
la copia y sus metadatos Git. Los archivos sin seguimiento están en la copia
del árbol, no en los parches. La integridad de 163 archivos se comprobó por
SHA-256. Una restauración en un clon aislado reprodujo los 155 archivos del
árbol, el índice y las 145 entradas del estado Git anteriores a este documento.

El bundle no es una copia de `.git`: no incluye configuración local, hooks,
reflogs ni objetos no alcanzables. Antes de restaurar, comprobar el manifiesto
y el bundle; ensayar cualquier recuperación en una copia separada, sin
sobrescribir el trabajo existente. El árbol preserva el contenido aprobado;
reconstruir el estado preparado requiere también el historial, los parches y
el listado del índice. Esta referencia es local a la sesión y debe conservarse
por separado si se necesita fuera de ella.

## Evolución y validación pendientes

La naturalización adicional de la bruma, mediante el SVG experimental u otras
técnicas, queda como mejora futura; no modificar ahora el aspecto aprobado.
Quedan pendientes, sin considerarse superadas:

- Contraste efectivo sobre todos los paisajes y durante sus transiciones.
- Adaptación en escritorio, tableta y móvil, incluidos desbordamientos.
- Accesibilidad con teclado, lectores de pantalla y movimiento reducido.
- Interacción y navegación, incluidos controles y enlaces.
- Rendimiento y compatibilidad real de máscaras, filtros, SVG y precargas.

La respuesta HTTP de la vista previa no sustituye estas pruebas visuales y
funcionales. La automatización del navegador había fallado por tiempo de
espera de conexión; no se dispone de una validación visual automatizada.
