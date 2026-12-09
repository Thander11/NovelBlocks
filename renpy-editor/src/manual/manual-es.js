// NovelBlocks — Manual de uso (español)
(window.MANUALS = window.MANUALS || {}).es = {
  title: 'Manual de NovelBlocks',
  search: 'Buscar en el manual',
  contents: 'Contenido',
  noResults: 'No hay ninguna sección que contenga ese texto.',
  html: `
<section id="intro">
  <h2>Bienvenida</h2>
  <p>NovelBlocks es un editor visual para crear novelas visuales con <a href="https://www.renpy.org" target="_blank" rel="noopener">Ren'Py</a>. En lugar de escribir todo el código a mano, construyes cada escena con <strong>bloques</strong> (diálogos, cambios de fondo, personajes que entran y salen, decisiones…) y el editor escribe el código de Ren'Py por ti. El código siempre está a la vista si lo quieres, y puedes editarlo directamente.</p>
  <p>El editor trabaja sobre los archivos de tu proyecto de Ren'Py: lo que guardas aquí es un proyecto normal que puedes abrir también con el launcher de Ren'Py o con cualquier editor de texto.</p>
  <p><strong>¿Empiezas?</strong> Pulsa <em>Tutorial</em> en la barra lateral: es una novela visual hecha con NovelBlocks en la que el profesor Sloth te pregunta qué quieres saber y te lo explica. Puedes jugarla, o abrirla en el editor para ver cómo está hecha cada parte.</p>
  <div class="man-note"><strong>Palabras de código.</strong> Los nombres que vienen del código de Ren'Py (<code>label</code>, <code>jump</code>, <code>call</code>, <code>Solid</code>…) se mantienen igual en todos los idiomas, para que coincidan con lo que verás en el código.</div>
  <p>NovelBlocks es una herramienta independiente y no oficial: no está afiliada ni respaldada por el proyecto Ren'Py. Los créditos y licencias están en <em>Ajustes → Acerca de y créditos</em>.</p>
</section>

<section id="start">
  <h2>Primeros pasos</h2>
  <h3>Lo que necesitas</h3>
  <p>Para <strong>probar el juego</strong>, <strong>crear proyectos nuevos</strong> y <strong>compilar</strong> hace falta tener Ren'Py (el SDK) en el ordenador. Si el editor no lo encuentra, te ofrece tres opciones:</p>
  <ul>
    <li><strong>Descargar e instalar Ren'Py 8.3.4 (recomendada):</strong> descarga desde renpy.org la versión probada con NovelBlocks (unos 155 MB), comprueba que el archivo no está dañado y la instala en la carpeta que elijas. También puedes instalar la última versión, aunque no esté probada.</li>
    <li><strong>Versiones:</strong> en <em>Ajustes → Ren'Py</em> ves qué versión usa el editor y si es la probada. Si una versión nueva de Ren'Py da problemas, abre <em>Cambiar o instalar</em>: ahí aparecen los Ren'Py que tienes en el equipo y con <em>Usar</em> vuelves a la 8.3.4. Instalar otra versión nunca borra las que ya tienes.</li>
    <li><strong>Ir a la web de Ren'Py</strong> para descargarlo tú.</li>
    <li><strong>Ya lo tengo instalado:</strong> eliges el archivo <code>renpy.exe</code> de tu instalación.</li>
  </ul>
  <p>Puedes cambiarlo cuando quieras en <a href="#settings">Ajustes</a> → Ren'Py → <em>Cambiar o instalar</em>.</p>
  <h3>La pantalla principal</h3>
  <ul>
    <li><strong>Barra lateral (izquierda):</strong> las secciones del editor (<em>Mapa, Escenas, Declaraciones</em>), el grupo <strong>Interfaz</strong> (<em>Menú principal, Interfaz del juego, Menús del juego</em>), las acciones del proyecto (<em>Abrir carpeta del proyecto, Nuevo proyecto, Ajustes del juego, Traducir, Compilar juego</em>) y, abajo, <em>Iniciar juego</em>, este <em>Manual</em> y los <em>Ajustes</em> del editor. Debajo aparece la carpeta del proyecto abierto.</li>
    <li><strong>Cabecera:</strong> el archivo <code>.rpy</code> activo, el <em>Label destino</em>, el menú <em>Mostrar</em> para elegir qué paneles ver, <em>Limpiar todo</em> y <em>Guardar en archivo</em>.</li>
    <li><strong>Zona de trabajo:</strong> la lista de archivos, la paleta de bloques, la lista de bloques de la escena, la vista previa de la escena y la vista previa del código.</li>
  </ul>
  <p>La barra lateral se puede <strong>plegar</strong> con el botón junto al nombre del editor o con <kbd>Ctrl</kbd>+<kbd>B</kbd>, para tener más espacio. Plegada, sale sola al llevar el ratón al borde izquierdo de la ventana y se esconde al apartarlo. Mientras está fuera, el botón <strong>Fijar</strong> la deja otra vez fija a la izquierda.</p>
  <p><strong>Paneles a tu gusto.</strong> Archivos, Añadir bloque, Bloques de la escena, Vista previa de la escena, Vista previa del código y el Manual son paneles: arrastra su pestaña a un borde o encima de otro panel para colocarlo ahí o juntarlo en pestañas, y arrastra el borde entre paneles para cambiar su tamaño. El botón de la esquina de cada panel lo hace <em>flotante</em> (una ventana que puedes mover encima del resto) o lo vuelve a <em>acoplar</em>. La <em>X</em> de la pestaña lo cierra, y el menú <em>Mostrar</em> lo vuelve a abrir o <em>restablece la distribución</em>. El editor recuerda cómo lo dejas. El Manual no sale al arrancar: se abre como ventana con su botón (o F1) y se cierra con la X de su pestaña.</p>
  <div class="man-tip"><strong>Consejo:</strong> pulsa <kbd>F1</kbd> en cualquier momento para abrir este manual.</div>
</section>

<section id="projects">
  <h2>Proyectos</h2>
  <h3>Abrir un proyecto</h3>
  <p>Pulsa <strong>Abrir carpeta del proyecto</strong> y elige la carpeta de tu juego (la que contiene la carpeta <code>game</code>) o directamente la carpeta <code>game</code>. El editor recuerda el último proyecto y lo abre solo la próxima vez.</p>
  <p>Al abrirlo, el editor prepara lo que necesita si no existe: las carpetas <code>audio</code>, <code>images/characters</code>, <code>images/backgrounds</code>, <code>images/scenes</code> e <code>images/expressions</code>, y los archivos donde guarda las declaraciones (<code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code>, <code>animations.rpy</code>, <code>positions.rpy</code> y <code>audio.rpy</code>). No toca tus otros archivos.</p>
  <p>Si tienes imágenes declaradas en carpetas con otro nombre (por ejemplo <code>personajes</code> en lugar de <code>characters</code>), el editor te pregunta si quieres moverlas a las carpetas en inglés y actualizar las rutas en los <code>.rpy</code>. Puedes decir que no.</p>
  <h3>Crear un proyecto nuevo</h3>
  <p>Pulsa <strong>Nuevo proyecto</strong>, escribe un nombre, elige la <strong>resolución</strong> (1920×1080 es un buen término medio) y los <strong>colores de la interfaz</strong> del juego. El proyecto se crea con Ren'Py en tu <em>carpeta de proyectos</em> (si no la tienes definida, el editor te la pide) y se abre automáticamente.</p>
  <h3>Cambios desde fuera del editor</h3>
  <p>Si editas un <code>.rpy</code> con otro programa (o lo cambia Claude, ver <a href="#claude">Conexión con Claude</a>), el editor lo detecta y recarga los datos del proyecto.</p>
</section>

<section id="declarations">
  <h2>Declaraciones: personajes, imágenes y más</h2>
  <p>La ventana <strong>Declaraciones</strong> reúne todo lo que la historia usa: personajes, sus imágenes, fondos… Lo que añades aquí aparece luego en los selectores de los bloques. Tiene estas pestañas:</p>
  <ul>
    <li><strong>Personajes:</strong> cada personaje tiene un <em>nombre no visible</em> (el que se usa en el código, solo letras), el <em>nombre visible en la historia</em>, el color del nombre y la etiqueta de sus expresiones.</li>
    <li><strong>Sprites:</strong> las imágenes de cada personaje, organizadas por tipo (por ejemplo, el uniforme o la ropa). Se nombran como <code>personaje_tipo_identificación</code> (ej. <code>Ryu_hunter_1</code>). Puedes añadir imágenes sueltas o <em>Importar carpeta</em> para añadir muchas de una vez.</li>
    <li><strong>Expresiones:</strong> las caras laterales (side images) que acompañan al diálogo.</li>
    <li><strong>Fondos</strong> y <strong>Escenas:</strong> los fondos de cada lugar y las ilustraciones (CG) de momentos concretos.</li>
    <li><strong>Animaciones</strong> y <strong>Posiciones:</strong> los <code>transform</code> y las posiciones que puedes usar al mostrar personajes.</li>
    <li><strong>Posiciones de forma visual:</strong> en la pestaña Posiciones ves un escenario con el fondo y el personaje que elijas y todas tus posiciones como guías. Arrastra al personaje en cualquier dirección (o usa las flechas) para colocar la posición, y pulsa <em>Guardar</em> para escribirla en <code>positions.rpy</code>; <em>Volver a la guardada</em> deshace lo que no hayas guardado. Al bajar o subir a un personaje tan alto como la pantalla, la posición indica dónde van sus pies (<code>ypos</code> con <code>yanchor=1.0</code>), porque <code>yalign</code> no podría moverlo. Con <em>Nueva posición</em> creas una, con la papelera la borras (te avisa si alguna escena la usa) y las de Ren'Py (<code>left</code>, <code>center</code>…) se pueden copiar como punto de partida.</li>
    <li><strong>Efectos:</strong> en la pestaña Efectos creas tus propios efectos para personajes y fondos (temblor, desenfoque, latido, flotar, sepia, noche…), con una vista previa que los reproduce. Un efecto son pasos: <em>Al aparecer</em> (cómo se ve nada más aparecer) o <em>Cambio de golpe</em>, <em>Animación</em> (con su ritmo y duración) o <em>Pausa</em>, cada uno con las propiedades que quieras (opacidad, desenfoque, zoom, giro, desplazamiento, saturación, brillo, contraste, tono, teñido o posición), y se puede repetir. Empieza desde una plantilla o desde cero; los cambios se guardan en <code>animations.rpy</code> al pulsar <em>Guardar</em>. Para usarlos, añádelos uno a uno en el campo <em>Efectos</em> (salen en una lista, en el orden en que se aplican, cada uno con una ✕ para quitarlo) de los bloques Mostrar sprite, Mostrar varios y Cambio de escena: la vista previa de la escena los reproduce.</li>
    <li><strong>Variables:</strong> lo que la historia recuerda (la amistad con un personaje, el arma elegida…). Pon nombre, tipo (<em>Número</em>, <em>Sí o no</em> o <em>Texto</em>), valor inicial y, si quieres, una descripción; el editor escribe la línea <code>default</code> por ti en <code>variables.rpy</code>. La lista muestra todas las de tu novela, dónde están y cuántas veces se usan, y avisa de las que la historia usa sin haberlas declarado. <em>Recordar entre partidas</em> las guarda como <code>persistent</code> (para extras desbloqueados, por ejemplo).</li>
  </ul>
  <p>En <code>characters.rpy</code> cada personaje tiene su bloque: <code># Nombre</code>, su <code>define</code> y debajo sus sprites, agrupados por tipo con <code>## Nombre tipo</code>. Los personajes nuevos se colocan por orden alfabético detrás de los que ya tienes (si pusiste a los protagonistas primero, siguen primero), y los que marcas como <em>desconocidos</em> van a la sección <code># Unknown</code> del principio.</p>
  <p>Al eliminar algo, el editor te pregunta si quieres borrar también el archivo de imagen o conservarlo.</p>
</section>

<section id="scenes">
  <h2>Escenas: el editor de bloques</h2>
  <p>Es la sección principal. Una escena es un <code>label</code> de Ren'Py, y su contenido es una lista de bloques.</p>
  <h3>Archivos y label destino</h3>
  <ul>
    <li>En el panel <strong>Archivos</strong> eliges el archivo <code>.rpy</code> activo. Con <strong>+</strong> creas un archivo nuevo.</li>
    <li>En <strong>Label destino</strong> eliges qué label quieres editar: el editor carga sus bloques. Si eliges <em>— Al final del archivo —</em>, lo que guardes se añadirá al final del archivo como algo nuevo.</li>
  </ul>
  <h3>Añadir y organizar bloques</h3>
  <p>La paleta <strong>Añadir bloque</strong> agrupa los bloques por colores: <em>Texto, Escena, Flujo, Audio, Avanzado</em> (y <em>Parche</em> si lo has activado). Al pulsar uno se abre su formulario; el bloque nuevo se coloca <strong>debajo del bloque seleccionado</strong>.</p>
  <p>Haz clic en un bloque para seleccionarlo: aparecen sus acciones (<em>Editar, Duplicar debajo, Duplicar al final, Subir, Bajar, Eliminar</em>) y la vista previa muestra la escena en ese momento. Doble clic para editarlo. También puedes arrastrar los bloques para reordenarlos.</p>
  <p>Para ponerlo en otro sitio: <strong>arrastra</strong> el tipo de bloque desde la paleta hasta donde quieras (una línea marca dónde caerá), o pasa el ratón entre dos bloques y pulsa el <strong>+</strong> que aparece para elegir qué bloque poner ahí.</p>
  <table>
    <tr><th>Tecla</th><th>Acción</th></tr>
    <tr><td><kbd>↑</kbd> <kbd>↓</kbd></td><td>Seleccionar el bloque anterior o siguiente</td></tr>
    <tr><td><kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></td><td>Subir o bajar el bloque</td></tr>
    <tr><td><kbd>Intro</kbd></td><td>Editar el bloque</td></tr>
    <tr><td><kbd>Supr</kbd></td><td>Eliminar el bloque (pide confirmación)</td></tr>
  </table>
  <h3>Guardar</h3>
  <p><strong>Guardar en archivo</strong> escribe los bloques en el archivo activo: si hay un label destino, <strong>sustituye todo su contenido</strong> (te lo confirma antes); si no, lo añade al final. <strong>Limpiar todo</strong> vacía la lista de bloques sin tocar el archivo.</p>
  <p>Si tienes cambios sin guardar y cambias de label o de archivo, el editor te avisa antes de descartarlos.</p>
  <h3>Paneles</h3>
  <p>Con <strong>Mostrar</strong> eliges qué paneles ver: <em>Archivos, Bloques, Vista previa</em> y <em>Código</em>. Puedes cambiar el tamaño de los paneles arrastrando sus bordes; un doble clic en el borde devuelve el tamaño inicial. El editor recuerda tu distribución.</p>
  <h3>Atajos de teclado</h3>
  <ul>
    <li><kbd>Ctrl</kbd>+<kbd>C</kbd> copia el bloque seleccionado y <kbd>Ctrl</kbd>+<kbd>X</kbd> lo corta; <kbd>Ctrl</kbd>+<kbd>V</kbd> lo pega justo debajo del bloque seleccionado. También puedes pegarlo en cualquier hueco con el <strong>+</strong> que sale entre los bloques.</li>
    <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> deshace los últimos cambios de la escena (también crear, borrar o mover bloques) y <kbd>Ctrl</kbd>+<kbd>Y</kbd> los rehace.</li>
    <li><kbd>Ctrl</kbd>+<kbd>S</kbd> guarda la escena.</li>
    <li>Para seleccionar varios bloques: <kbd>Ctrl</kbd>+clic añade o quita uno, <kbd>Mayús</kbd>+clic selecciona todos los que hay entre dos, <kbd>Mayús</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> amplía la selección y <kbd>Ctrl</kbd>+<kbd>A</kbd> los selecciona todos (<kbd>Esc</kbd> la quita). Arriba sale una barra para copiarlos, cortarlos, duplicarlos o borrarlos, y los atajos funcionan con todos a la vez.</li>
  </ul>
  <p>Mientras escribes en un campo o en el código, estas teclas funcionan como siempre en ese campo.</p>
</section>

<section id="blocks">
  <h2>Tipos de bloque</h2>
  <h3>Texto</h3>
  <ul>
    <li><strong>Diálogo:</strong> lo que dice un personaje. Puedes elegir una <em>expresión</em> lateral para ese momento y marcarlo como <em>pensamiento</em> (se muestra en cursiva y entre &lt;&lt; &gt;&gt;).</li>
    <li><strong>Narración:</strong> texto del narrador, sin nombre.</li>
  </ul>
  <h3>Escena</h3>
  <ul>
    <li><strong>Cambio de escena:</strong> pone un fondo o una ilustración (<code>scene</code>) y quita a todos los personajes. Puedes añadir una transición (<code>with</code>) y efectos, como el desenfoque (<code>blur</code>).</li>
    <li><strong>Mostrar sprite:</strong> hace aparecer a un personaje (<code>show</code>). Eliges la imagen, la posición o animación (<code>at</code>), la transición, si va detrás de otra imagen (<code>behind</code>), si se voltea (<code>xflip</code>) y sus efectos, como el desenfoque (<code>blur</code>).</li>
    <li><strong>Mostrar varios:</strong> varios personajes a la vez, con una transición conjunta.</li>
    <li><strong>Ocultar sprite</strong> y <strong>Ocultar varios:</strong> quitan personajes de la pantalla (<code>hide</code>). El editor te propone los que están en pantalla según los bloques anteriores.</li>
    <li><strong>Solid:</strong> una capa de color sólido (por ejemplo, para un fundido a negro o un tinte), con su opacidad.</li>
  </ul>
  <h3>Flujo</h3>
  <ul>
    <li><strong>Decisión:</strong> un menú de opciones (<code>menu</code>). Cada opción puede saltar a un label (<code>jump</code>), llamarlo (<code>call</code>), ejecutar código o contener sus propios bloques. Puedes mostrar a un personaje junto a las opciones y colocarlas a la izquierda como un bocadillo de pensamiento.</li>
    <li><strong>Condición:</strong> bloques que solo se ejecutan si se cumple una condición (<code>if</code>), con <code>elif</code> y <code>else</code> opcionales. Ejemplo: <code>amistad &gt;= 3 and not ya_confeso</code>.</li>
    <li><strong>Jump:</strong> salta a otro label y no vuelve.</li>
    <li><strong>Call:</strong> va a otro label y, cuando este termina con <code>return</code>, vuelve aquí. Útil para partes que se repiten en varios sitios.</li>
    <li><strong>Label:</strong> crea un label nuevo, a continuación o al final del archivo.</li>
    <li><strong>Pausa:</strong> espera unos segundos o, si lo dejas vacío, hasta que el jugador haga clic.</li>
  </ul>
  <h3>Audio</h3>
  <ul>
    <li><strong>Música:</strong> reproducir (<code>play</code>), poner en cola (<code>queue</code>) o parar (<code>stop</code>) la música, en bucle o no. Puedes escuchar los archivos de <code>game/audio</code> antes de elegir.</li>
  </ul>
  <h3>Avanzado</h3>
  <ul>
    <li><strong>Comentario:</strong> una nota para ti que no aparece en el juego.</li>
    <li><strong>Código libre:</strong> cualquier código de Ren'Py que no tenga un bloque propio.</li>
  </ul>
  <h3>Bloques dentro de bloques</h3>
  <p>Las opciones de una <em>Decisión</em> y las ramas de una <em>Condición</em> pueden contener otros bloques. En su formulario tienes una fila de botones para añadirlos y una lista donde editarlos, reordenarlos o eliminarlos.</p>
</section>

<section id="preview">
  <h2>Vista previa de la escena y del código</h2>
  <h3>Vista previa de la escena</h3>
  <p>Muestra cómo se ve la escena en el bloque seleccionado: fondo, personajes en su posición, caja de diálogo con el nombre y el texto, o las opciones de una decisión. Usa la resolución, colores, fuentes y tamaños de tu <code>gui.rpy</code>, así que se parece mucho a lo que verás en el juego. No reproduce transiciones ni animaciones.</p>
  <p>Arrastra el borde inferior para hacerla más alta o más baja.</p>
  <p><strong>Mover personajes:</strong> arrastra a un personaje en la vista previa para colocarlo en otro sitio. Al soltarlo eliges entre crear una posición nueva para ese bloque o mover la posición que usa (si es tuya; cambia en todas las escenas que la usan).</p>
  <h3>Vista previa del código</h3>
  <p>Muestra el código de Ren'Py que generan tus bloques. Puedes <strong>editarlo directamente</strong>: los bloques se actualizan con lo que escribas. <kbd>Ctrl</kbd>+<kbd>Z</kbd> deshace y <kbd>Ctrl</kbd>+<kbd>Y</kbd> rehace. <em>Copiar código</em> lo copia al portapapeles y <em>Exportar</em> lo guarda en un archivo aparte.</p>
  <div class="man-tip"><strong>Corrector ortográfico:</strong> si lo activas en Ajustes, los textos de la historia muestran las erratas subrayadas. Haz clic derecho sobre una palabra para ver sugerencias o añadirla al diccionario.</div>
</section>

<section id="map">
  <h2>Mapa de la historia</h2>
  <p>El <strong>Mapa</strong> muestra todas las escenas (labels) como tarjetas conectadas, para ver de un vistazo cómo avanza la historia y a dónde lleva cada decisión.</p>
  <ul>
    <li>Cada tarjeta muestra el nombre del label, una miniatura de su fondo, un resumen (su primera línea o el comentario escrito tras <code>label nombre:</code>), cuántos personajes y decisiones tiene y su tamaño.</li>
    <li>Las líneas indican <strong>Jump</strong> (continua), <strong>Call</strong> (discontinua) y <strong>Decisión</strong>, con el texto de la opción y la condición si la hay.</li>
    <li>Insignias: <strong>INICIO</strong> (el label <code>start</code>), <strong>FINAL</strong> (termina el juego), <strong>NO EXISTE</strong> (hay saltos a un label que aún no has escrito) y <strong>SIN CONEXIÓN</strong> (nada lleva a esa escena). Las escenas con contenido del parche llevan la marca <em>parche</em>.</li>
    <li>Los labels con parámetros (rutinas de ayuda) no se muestran, para no llenar el mapa.</li>
  </ul>
  <h3>Moverse por el mapa</h3>
  <p>Arrastra para desplazarte y usa la rueda del ratón (o los botones <em>Acercar, Alejar</em> y <em>Ajustar</em>) para el zoom.</p>
  <h3>Panel lateral</h3>
  <ul>
    <li><strong>Escena:</strong> al hacer clic en una tarjeta ves su archivo, a qué escenas lleva y desde cuáles se llega, sus personajes y sus decisiones con lo que hace cada opción. <em>Abrir para editar</em> la carga en el editor de escenas.</li>
    <li><strong>Variables:</strong> las variables de la historia, su valor inicial, dónde cambian y dónde se consultan. Al hacer clic en una, el mapa resalta esas escenas. Si una variable no tiene valor inicial, el editor te recomienda añadir <code>default</code>.</li>
  </ul>
</section>

<section id="main-menu">
  <h2>Menú principal</h2>
  <p>Diseña el menú principal del juego sin escribir código. Activa <strong>Usar menú personalizado</strong> y ajusta:</p>
  <ul>
    <li><strong>Fondo:</strong> el original del proyecto, un color, una imagen, un GIF animado (el editor extrae sus fotogramas, porque Ren'Py no reproduce GIF) o un vídeo (recomendado WebM).</li>
    <li><strong>Capa superior:</strong> el panel lateral oscuro del menú original y un oscurecimiento del fondo.</li>
    <li><strong>Título</strong> y <strong>versión:</strong> texto, tamaño, fuente, color, contorno y posición.</li>
    <li><strong>Botones:</strong> cuáles se muestran (Empezar, Cargar, Opciones, Acerca de, Ayuda, Salir), disposición vertical u horizontal, alineación, separación, colores y fondo. Cada botón puede ser de texto, de imagen o de texto con imagen de fondo, y puede tener una <em>posición propia</em>.</li>
    <li><strong>Música</strong> del menú, de la carpeta <code>game/audio</code>.</li>
  </ul>
  <p>En la vista previa puedes <strong>arrastrar</strong> el título y los botones para colocarlos. <em>Guardar</em> lo escribe en el proyecto, <em>Probar en Ren'Py</em> abre el juego, <em>Restablecer</em> vuelve a los valores iniciales y <em>Cancelar cambios</em> descarta lo que no hayas guardado.</p>
  <h3>Fuentes</h3>
  <p>Las fuentes se copian dentro del juego, así que solo se ofrecen las que tienen una <strong>licencia libre</strong> que permite distribuirlas. La mayoría de las fuentes del sistema (Arial, Calibri…) no lo permiten. Usa <em>Fuentes libres (Google Fonts)</em> para conseguir más.</p>
</section>

<section id="gui">
  <h2>Interfaz del juego</h2>
  <p>Cambia el aspecto de la interfaz del juego (lo que define <code>gui.rpy</code>) viendo el resultado al momento. La vista previa tiene tres pestañas: <strong>{{gui_tab_dialogue}}</strong>, <strong>{{gui_tab_choice}}</strong> y <strong>{{gui_tab_quick}}</strong>; los ajustes de la derecha se filtran según la pestaña. Los menús (guardar, cargar, opciones…) se editan en <a href="#game-menus">{{menus_editor_title}}</a>.</p>
  <ul>
    <li><strong>Texto general:</strong> fuentes y tamaños del diálogo, de los nombres y de los menús; colores; color de acento; <em>velocidad del texto</em> (letras por segundo; 0 = todo de golpe).</li>
    <li><strong>Caja de diálogo</strong> y <strong>Nombre del personaje:</strong> altura, posición y ancho del texto, alineación y la caja del nombre.</li>
    <li><strong>{{gui_section_choice}}:</strong> ancho, tamaño del texto, separación, colores y fondo de los botones.</li>
    <li><strong>{{gui_tab_quick}}:</strong> los botones pequeños bajo la caja de diálogo. Haz clic en el grupo o en un botón para editarlo, y arrástralo; se edita igual que la navegación de <a href="#game-menus">{{menus_editor_title}}</a> (posición, fila o columna, textos, estilo y botones por separado).</li>
  </ul>
  <p>Para cada imagen (caja de diálogo, caja del nombre, botones, fondo de los menús) eliges entre <strong>Actual</strong> (la que ya tiene el proyecto), <strong>Imagen propia</strong> o <strong>Color y forma</strong> (el editor la genera con el color, opacidad, esquinas redondeadas y margen que elijas). Antes de sustituir una imagen por primera vez, guarda la original en <code>gui/editor_backup</code>.</p>
  <p>En la vista previa puedes <strong>arrastrar</strong> la caja de diálogo, el nombre y los botones para moverlos y cambiar su tamaño.</p>
  <h3>Fuentes de Google</h3>
  <p><em>Fuentes de Google…</em> abre un catálogo de fuentes con licencia SIL Open Font License, que puedes usar y distribuir con tu juego. Al añadir una, se descarga en la carpeta <code>fonts</code> del proyecto junto con su licencia. También puedes añadir una fuente desde un archivo.</p>
  <p><em>Guardar</em> escribe solo los valores que has cambiado; <em>Cancelar cambios</em> descarta lo que no hayas guardado.</p>
</section>

<section id="game-menus">
  <h2>{{menus_editor_title}}</h2>
  <p>Cambia el aspecto de los menús que Ren'Py muestra durante el juego, viendo cada uno en la vista previa. Edita los mismos archivos que <a href="#gui">{{gui_editor_title}}</a> (<code>gui.rpy</code> y <code>options.rpy</code>). Sus pestañas:</p>
  <ul>
    <li><strong>{{gui_tab_common}}:</strong> lo que comparten todos los menús: el fondo y la capa que va encima, los colores de los botones, los títulos y etiquetas, y la posición de los botones de navegación de la izquierda (también puedes arrastrarlos).</li>
    <li><strong>{{gui_tab_saveload}}:</strong> columnas y filas de huecos, su tamaño (arrastra la esquina del primer hueco), la separación, el tamaño de la captura, el texto y el fondo de los huecos, y los botones de página.</li>
    <li><strong>{{gui_tab_prefs}}:</strong> separaciones, tamaño de las etiquetas y los deslizadores (barra y tirador, que también se pueden dibujar con «{{gui_image_generated}}»).</li>
    <li><strong>{{gui_tab_history}}:</strong> alto de cada entrada y posición, ancho y alineación del nombre y del texto. Arrastra el nombre, el texto, su borde derecho o el borde de abajo de la entrada.</li>
    <li><strong>{{gui_tab_about}}:</strong> el texto de la pantalla «Acerca de» (<code>gui.about</code> en <code>options.rpy</code>). Una línea en blanco empieza otro párrafo.</li>
    <li><strong>{{gui_tab_confirm}}:</strong> el marco de preguntas como «¿Seguro que quieres salir?» y la capa que oscurece lo que hay detrás.</li>
  </ul>
  <p>Las imágenes funcionan igual que en {{gui_editor_title}}: «{{gui_image_keep}}», «{{gui_image_own}}» o «{{gui_image_generated}}», con copia de la original en <code>gui/editor_backup</code>. Los dos editores pueden estar abiertos a la vez: cada uno guarda solo lo que ha cambiado, sin deshacer lo que guardó el otro. El tamaño de la captura afecta a las partidas que se guarden después.</p>
  <h3>Seleccionar, mover y dar estilo</h3>
  <p>Haz clic en cualquier parte de la vista previa (título, navegación, botón Volver, zona de contenido, huecos, botones de página, ventana de confirmación, menú rápido…) o en su nombre en el panel <strong>{{gm_inspector}}</strong>. Las que se pueden mover se arrastran con el ratón o con las flechas del teclado (Mayús: de 10 en 10); la zona de contenido y la ventana de confirmación también se redimensionan desde su esquina.</p>
  <ul>
    <li><strong>{{gm_layout}}:</strong> posición exacta, dirección (la navegación y el menú rápido pueden ir en columna o en fila), separación y ocultar el título.</li>
    <li><strong>{{gm_buttons}}:</strong> cambia el texto de cada botón de la navegación y del menú rápido, o quítalo.</li>
    <li><strong>{{gm_text}}:</strong> fuente, tamaño, colores normal / al pasar el ratón / seleccionado, negrita, cursiva, espacio entre letras, contorno y sombra.</li>
    <li><strong>{{gm_background}}:</strong> como ahora, sin fondo, dibujado (color, opacidad, esquinas redondeadas y borde, también al pasar el ratón) o una imagen tuya por estado, con márgenes y ancho mínimo.</li>
  </ul>
  <p><strong>Cada botón por separado.</strong> En la navegación y en el menú rápido, haz clic en un botón (o en su lápiz de la lista) para editarlo solo: su texto, cambiarlo por una <strong>imagen</strong> (normal y al pasar el ratón, con su tamaño), su propio estilo de texto y fondo, y <strong>{{gm_btn_own_position}}</strong>. Arrastra un botón en la vista previa y sale del grupo: se queda donde lo sueltes, para colocar cada uno donde quieras. Para mover el grupo entero, usa el asa que aparece en su esquina (o arrastra el hueco entre botones). La casilla <strong>{{gm_btn_own_position}}</strong> lo devuelve a su grupo al desmarcarla. Lo que no cambies en un botón es igual que en el resto del grupo.</p>
  <p>En <strong>{{gm_section_global}}</strong> (pestaña {{gui_tab_common}}) eliges las <strong>transiciones</strong> al abrir, cambiar y cerrar menús, los <strong>sonidos</strong> de todos los botones y un <strong>cursor del ratón</strong> propio.</p>
  <p>Todo esto se guarda en <code>game/game_menus_custom.rpy</code>, igual que el menú principal en <code>main_menu_custom.rpy</code>. Tu <code>screens.rpy</code> no se modifica: cuando hace falta (mover los huecos, poner la navegación en fila, renombrar botones…), el archivo lleva una copia de esa pantalla de tu proyecto con el cambio. Si borras el archivo, vuelven los menús de siempre. Si una pantalla de tu <code>screens.rpy</code> está muy cambiada, el editor lo avisa y no toca esa parte.</p>
</section>

<section id="languages">
  <h2>{{tl_title}}</h2>
  <p>Publica la novela en otros idiomas con el sistema de traducción de Ren'Py. Escribes las escenas en un idioma, el original, y cada idioma que añadas guarda sus textos traducidos en <code>game/tl/&lt;idioma&gt;/</code>. Lo que no esté traducido se muestra en el original, así que puedes publicar aunque falte algo.</p>
  <ol>
    <li><strong>{{tl_add}}:</strong> elige el idioma y Ren'Py prepara todos los textos de la novela para traducirlos (tarda unos segundos). Los textos propios de Ren'Py (Sí, No, avisos…) se rellenan solos cuando el SDK los tiene en ese idioma.</li>
    <li><strong>Traduce en la lista:</strong> el original a la izquierda y la traducción a la derecha. Filtra por <em>{{tl_filter_pending}}</em>, <em>{{tl_filter_done}}</em> o <em>{{tl_filter_all}}</em>, elige una parte (cada escena, o <em>{{tl_strings}}</em>) o busca un texto. Pulsa <em>{{mm_save}}</em> para escribirlo.</li>
    <li><strong>{{tl_update}}:</strong> cuando cambies la historia, añade las frases nuevas. Las frases que editaste quedan como <em>{{tl_filter_old}}</em>: al traducir la versión nueva, el editor te ofrece la traducción anterior si se parece, y luego puedes borrar las antiguas.</li>
    <li><strong>{{tl_test}}:</strong> abre el juego directamente en ese idioma.</li>
  </ol>
  <h3>Ayudas para traducir</h3>
  <ul>
    <li><strong>{{tl_export}}</strong> crea una tabla (CSV) que se abre con Excel, LibreOffice o Google Sheets, para un traductor. Con <strong>{{tl_import}}</strong> las traducciones de la columna <em>translation</em> entran en la lista para que las revises antes de guardar.</li>
    <li><strong>{{tl_ai}}</strong> pide al agente del chat de IA que traduzca lo pendiente (o la escena elegida) con las herramientas de NovelBlocks. Cada cambio queda registrado y se puede deshacer.</li>
  </ul>
  <h3>{{tl_settings}}</h3>
  <ul>
    <li><strong>{{tl_source}}</strong>: el idioma en que escribes la novela.</li>
    <li><strong>{{tl_selector}}</strong>: añade a Opciones un grupo de botones para cambiar de idioma, con el nombre que elijas para cada uno.</li>
    <li><strong>{{tl_start}}</strong>: el original, el del sistema del jugador (si está traducido) o uno concreto. Solo la primera vez: luego el juego recuerda la elección del jugador.</li>
    <li><strong>{{tl_font}}</strong> por idioma: chino, japonés o coreano necesitan una fuente con sus caracteres.</li>
    <li><strong>{{tl_names}}</strong>: Ren'Py solo traduce los nombres escritos como <code>Character(_("Nombre"))</code>; un botón prepara los que ya tienes, y los personajes nuevos se crean así.</li>
  </ul>
  <p>Estos ajustes se guardan en <code>game/languages_custom.rpy</code>; tu <code>screens.rpy</code> no se modifica.</p>
</section>

<section id="game-settings">
  <h2>Ajustes del juego</h2>
  <h3>General</h3>
  <ul>
    <li><strong>Nombre del juego</strong> y <strong>Versión</strong> (<code>config.name</code> y <code>config.version</code>).</li>
    <li><strong>Nombre de los archivos</strong> (<code>build.name</code>): sin espacios ni acentos; se usa para los archivos que crea la compilación. Sigue al nombre del juego hasta que lo cambias a mano.</li>
    <li><strong>Icono del juego:</strong> elige una imagen (mejor cuadrada, de 512×512 o más) y el editor crea el icono de la ventana y los iconos de Windows (<code>icon.ico</code>) y Mac (<code>icon.icns</code>).</li>
  </ul>
  <p>La carpeta de las partidas guardadas no cambia al cambiar el nombre, para que los jugadores no pierdan sus partidas al actualizar el juego.</p>
  <h3>Parche</h3>
  <p>Ver <a href="#patch">Parches</a>.</p>
</section>

<section id="checkpoints">
  <h2>Checkpoints: probar desde un punto</h2>
  <p>Un <strong>checkpoint</strong> sirve para probar la historia desde un punto concreto, con las variables como tú quieras, sin tener que jugar desde el principio.</p>
  <ol>
    <li>En cualquier escena, añade el bloque <strong>Checkpoint</strong> (grupo <em>Pruebas</em> de la paleta) justo antes de donde quieras empezar.</li>
    <li>Ponle un nombre y las variables con su valor, por ejemplo <code>amistad = 3</code> y <code>arma = Espada</code>. Los números y <code>True</code>/<code>False</code> se quedan como están; el texto se pone entre comillas solo. El editor encuentra las variables de tu novela y las muestra como botones: pulsa una para añadirla con su valor inicial. El valor se elige según el tipo: una casilla para los números (con los valores que usa la historia), Sí/No para True/False y una lista con los textos que usa la historia, por ejemplo Espada, Pistola o Ambas.</li>
    <li>Pulsa <strong>Probar desde aquí</strong>. Si la escena tiene cambios sin guardar, el editor la guarda primero. El juego se abre justo en el bloque siguiente, con esas variables.</li>
  </ol>
  <p>En el guion, un checkpoint es solo un comentario (<code>## checkpoint: …</code>): el juego no lo ejecuta y no se compila. Tampoco usa ninguna ranura de guardado de Ren'Py, así que no se llenan.</p>
  <p>En la barra lateral, <strong>Checkpoints</strong> muestra todos los del proyecto para probarlos o borrarlos. Para empezar desde un checkpoint, después de él tiene que haber algún bloque en la misma escena.</p>
</section>

<section id="build">
  <h2>Compilar el juego</h2>
  <p><strong>Compilar juego</strong> crea los archivos que otras personas pueden descargar y jugar sin tener Ren'Py. Elige los sistemas:</p>
  <ul>
    <li><strong>Windows</strong> (.zip), <strong>Linux</strong> (.tar.bz2) y <strong>Mac</strong> (aplicación comprimida en .zip).</li>
    <li><strong>Windows y Linux juntos:</strong> un solo .zip para los dos.</li>
    <li><strong>Para tiendas (itch.io, Steam…):</strong> un .zip con los tres sistemas, preparado para subirlo a una tienda.</li>
  </ul>
  <p>Elige la carpeta de destino y pulsa <em>Compilar</em>. Verás el progreso; puedes ocultar el diálogo mientras tanto (te avisará al terminar) o pararlo. Al acabar, <em>Abrir carpeta</em> te lleva a los archivos.</p>
  <p>Si tu novela tiene un parche, aquí eliges además qué versión compilar (ver <a href="#patch">Parches</a>).</p>
  <h3>Android</h3>
  <p>En el mismo diálogo puedes marcar <strong>APK</strong> (para probar en el móvil o repartirlo tú, por ejemplo en itch.io) y <strong>AAB</strong> (el formato que pide Google Play). La primera vez el editor te guía por cuatro pasos y descarga lo necesario por ti:</p>
  <ol>
    <li><strong>Herramientas de Android de Ren'Py (RAPT)</strong>, unos 60 MB, dentro de tu carpeta de Ren'Py.</li>
    <li><strong>Java 21</strong>, unos 190 MB, solo para el editor.</li>
    <li><strong>SDK de Android</strong>, varios cientos de MB. Antes de instalarlo tienes que aceptar los términos de Google (puedes leerlos desde el propio diálogo).</li>
    <li><strong>Claves de firma:</strong> escribe tu nombre o el de tu estudio y pulsa <em>Crear</em>. Se guardan en la carpeta del proyecto como <code>android.keystore</code> y <code>bundle.keystore</code>.</li>
  </ol>
  <div class="man-note"><strong>Importante:</strong> haz una copia de seguridad de las claves. Si las pierdes, no podrás publicar actualizaciones de tu app.</div>
  <p>Después rellena los <strong>datos de la app</strong>: nombre, nombre corto (bajo el icono), <em>paquete</em> (por ejemplo <code>com.tuestudio.tujuego</code>; no se puede cambiar una vez publicada), versión, número de versión (un entero que debe subir en cada actualización de Google Play) y orientación. Se guardan en <code>android.json</code>.</p>
  <p>La primera compilación para Android tarda bastante porque descarga más herramientas; las siguientes son mucho más rápidas.</p>
  <h3>Probar el juego</h3>
  <p><strong>Iniciar juego</strong>, en la barra lateral, abre tu novela con Ren'Py tal como está guardada. Si hay errores en el código, Ren'Py los mostrará al arrancar.</p>
</section>

<section id="patch">
  <h2>Parches</h2>
  <p>Algunas novelas se publican en tiendas como Steam sin parte de su contenido, y el autor ofrece ese contenido en su web como un <strong>parche</strong> que los jugadores añaden al juego. El editor lo prepara todo por ti.</p>
  <h3>1. Activar el parche</h3>
  <p>En <strong>Ajustes del juego → Parche</strong>, activa <em>Esta novela tiene un parche</em>, ponle nombre y escribe las instrucciones para los jugadores (se incluyen en el parche como un archivo de texto). A la derecha ves qué incluye el parche y los posibles problemas.</p>
  <h3>2. Marcar el contenido del parche</h3>
  <ul>
    <li><strong>Bloque «Contenido del parche»</strong> (grupo <em>Parche</em> de la paleta). Tiene dos partes:
      <ul>
        <li><strong>Con parche:</strong> los bloques que solo ve quien tiene el parche. Se guardan aparte, en <code>game/patch/</code>.</li>
        <li><strong>Sin parche:</strong> lo que ve quien juega sin él (por ejemplo, en Steam). Puede quedarse vacío: entonces la historia sigue sin más.</li>
      </ul>
      Para guardar contenido del parche, la escena tiene que tener un <em>Label destino</em>.</li>
    <li><strong>Imágenes:</strong> con <em>Elegir imágenes del parche…</em> marcas las que solo van en el parche. El editor las mueve a <code>images/patch/</code> junto con su declaración. Desmarcarlas las devuelve al juego.</li>
  </ul>
  <p>En la vista previa de la escena aparece el selector <strong>Sin parche / Con parche</strong> para ver las dos versiones, y en el mapa las escenas con contenido del parche llevan su marca.</p>
  <h3>3. Compilar</h3>
  <p>En <strong>Compilar juego</strong> eliges:</p>
  <ul>
    <li><strong>Juego sin parche + parche aparte:</strong> para Steam. El juego sale sin el contenido del parche (ni siquiera bloqueado) y el parche en un .zip aparte, con su contenido empaquetado y sin código legible, más las instrucciones.</li>
    <li><strong>Versión completa:</strong> todo en un mismo juego, para tu web o itch.io.</li>
    <li><strong>Solo el juego sin parche:</strong> para subir una actualización cuando el parche no ha cambiado.</li>
  </ul>
  <p>Antes de compilar, el editor comprueba que nada del juego depende del parche: por ejemplo, una imagen del parche que también se usa en una escena normal o un salto a una escena que solo existe en el parche.</p>
  <h3>Para los jugadores</h3>
  <p>Instalar el parche consiste en descomprimir el .zip dentro de la carpeta del juego (donde está el ejecutable). El juego lo detecta solo. En Mac, la carpeta del juego está dentro de la aplicación; si publicas para Mac, explícalo en las instrucciones.</p>
  <div class="man-note"><strong>Normas de las tiendas:</strong> antes de publicar en Steam u otra tienda, revisa sus normas sobre contenido que se añade fuera de la tienda.</div>
</section>

<section id="settings">
  <h2>Ajustes del editor</h2>
  <ul>
    <li><strong>Tema:</strong> <em>Oscuro, Claro, OLED</em> o <em>Personalizado</em>. Con el personalizado, <em>Editar colores</em> abre un editor donde eliges los colores de la interfaz y del código; los cambios se ven al momento. <em>Restablecer colores</em> vuelve a los iniciales y <em>Cancelar</em> descarta los cambios.</li>
    <li><strong>Mis temas:</strong> en el editor de colores, escribe un nombre y pulsa <em>Guardar tema</em> para guardar los colores actuales. Tus temas aparecen en Ajustes, bajo el tema: pulsa uno para cambiar a él al momento. Con la X del editor de colores lo borras.</li>
    <li><strong>Idioma:</strong> español, inglés, alemán, francés, italiano, portugués, ruso, chino simplificado, chino tradicional y japonés.</li>
    <li><strong>Corrector ortográfico:</strong> los idiomas en los que se revisan los textos de la historia.</li>
    <li><strong>Ren'Py:</strong> qué instalación se usa, y el botón para cambiarla o instalar otra.</li>
    <li><strong>Carpeta de proyectos:</strong> dónde se crean los proyectos nuevos.</li>
    <li><strong>Conexión con Claude:</strong> ver la sección siguiente.</li>
    <li><strong>Versión y actualizaciones:</strong> la versión del editor y el botón para buscar actualizaciones. El editor instalado las busca solo, las descarga en segundo plano y te avisa cuando hay una lista: se instala al pulsar <em>Reiniciar y actualizar</em> o la próxima vez que cierres el editor.</li>
  </ul>
</section>

<section id="claude">
  <h2>Conexión con Claude</h2>
  <p>Si usas <strong>Claude Code</strong> o <strong>Claude Desktop</strong>, puedes conectarlo al editor para pedirle cosas sobre tu novela con tus palabras: «¿qué decisiones hay en el día 2?», «enséñame cómo se ve el principio de esta escena», «añade una opción nueva en esta decisión»… Funciona con tu propia cuenta de Claude, mientras el editor está abierto.</p>
  <h3>Chat dentro del editor</h3>
  <p>La forma más cómoda: pulsa <strong>Chat con Claude</strong> en la barra lateral y escríbele como a una persona. Se abre como un panel más, que puedes colocar donde quieras o dejar flotando. No hace falta activar nada ni copiar comandos: el chat se conecta solo a tu novela.</p>
  <ul>
    <li>Usa <strong>Claude Code</strong> con tu propia cuenta de Claude, sin claves ni pagos aparte. Si no lo tienes, el panel te ofrece instalarlo con el instalador oficial y luego <em>Iniciar sesión</em> (se abre tu navegador).</li>
    <li>Mientras responde, ves qué está mirando («Leyendo la escena start…»). Con el botón de parar lo detienes.</li>
    <li>Por seguridad, en el chat Claude solo puede usar las herramientas del editor: no ejecuta programas ni edita archivos por su cuenta. Todo lo que cambie se puede deshacer en <em>Cambios de Claude</em>.</li>
    <li>Cada proyecto guarda su conversación y sigue donde la dejaste; <em>Nueva conversación</em> empieza otra.</li>
    <li><strong>Conversaciones</strong> muestra las anteriores de este proyecto, con su fecha: pulsa una para abrirla y seguir donde la dejaste (Claude recuerda lo que se habló), o bórrala con la papelera. <em>Nueva conversación</em> guarda la actual en la lista y empieza otra.</li>
    <li><strong>Escena abierta:</strong> bajo el cuadro de texto, <em>Con la escena</em> envía también la escena que tienes abierta, para que Claude la tenga delante. Púlsalo para quitarla o ponerla.</li>
  <li><strong>Pedir permiso antes de cambiar:</strong> con esta casilla marcada, Claude te pregunta en el chat antes de cada cambio en la novela y te enseña qué va a escribir. Pulsa <em>Permitir</em> o <em>Denegar</em>. Leer no necesita permiso.</li>
  <li><strong>Cambios en tu novela:</strong> tras cada respuesta que cambia algo aparece una tarjeta con los cambios. <em>Ver cambios</em> muestra el antes y el después (en verde lo añadido, en rojo lo quitado) y <em>Deshacer</em> lo devuelve a como estaba.</li>
  <li><strong>Editar, copiar y reintentar:</strong> pasa el ratón por un mensaje tuyo y pulsa el lápiz para cambiarlo y volver a enviarlo; la conversación sigue desde ese punto. En las respuestas de Claude, el botón de copiar las copia, y si algo falla, <em>Reintentar</em> vuelve a enviar tu último mensaje.</li>
    <li><strong>Agente de IA:</strong> arriba del chat eliges con quién hablar: <em>Claude</em> (con tu suscripción de Claude), <em>Gemini</em> (gratis con tu cuenta de Google), <em>OpenCode</em> (gratis, sin cuenta, con sus modelos gratuitos) o <em>Codex</em> (con tu suscripción de ChatGPT). Cada conversación sigue con el agente con el que empezó. Si falta instalarlo o iniciar sesión, el chat te lo indica con un botón; Gemini, OpenCode y Codex necesitan Node.js para instalarse.</li>
  <li>Con cualquier agente, la novela solo se cambia con las herramientas del editor: el agente no ejecuta comandos ni escribe archivos por su cuenta, y todo lo que cambie se puede deshacer.</li>
    <li><strong>Imágenes:</strong> pega una imagen en el cuadro de texto (Ctrl+V), arrástrala al chat o pulsa el botón de imagen para enviarla con tu mensaje, por ejemplo una captura de tu juego o un boceto. Hasta 6 por mensaje; las muy grandes se reducen solas. Claude las ve siempre; Gemini, OpenCode y Codex, si el agente acepta imágenes (si no, te lo dice).</li>
  </ul>
  <h3>Activarla</h3>
  <ol>
    <li>En <strong>Ajustes → Conexión con Claude</strong>, marca <em>Activar conexión</em>. Viene desactivada.</li>
    <li><strong>Claude Code:</strong> pulsa <em>Copiar comando</em> y ejecútalo una vez en una terminal.</li>
    <li><strong>Claude Desktop:</strong> pulsa <em>Añadir a Claude Desktop</em> (el editor guarda antes una copia de su configuración) y reinicia Claude Desktop.</li>
  </ol>
  <p>El estado indica si Claude está conectado y cuántas consultas ha hecho. La conexión solo acepta programas de tu propio ordenador que tengan la clave. <em>Nueva clave</em> invalida la anterior (tendrás que volver a ejecutar el comando de Claude Code) y <em>Puerto</em> te deja cambiarlo si otro programa usa el mismo.</p>
  <h3>Qué puede hacer Claude</h3>
  <ul>
    <li><strong>Consultar:</strong> el proyecto, el mapa de la historia, el código de cualquier label o archivo, los personajes, las imágenes y el audio, las variables, los ajustes de la interfaz y una revisión de errores (saltos a labels que no existen, imágenes o audios que faltan…).</li>
    <li><strong>Cambiar:</strong> escribir o editar labels y archivos, añadir personajes, fondos, ilustraciones y variables, y cambiar la interfaz o el nombre y la versión del juego.</li>
    <li><strong>Ver y enseñar:</strong> obtener una imagen de cualquier momento de una escena, abrir un label en el editor o en el mapa e iniciar el juego.</li>
  </ul>
  <h3>Cambios de Claude y deshacer</h3>
  <p>Antes de cada cambio, el editor guarda una copia de los archivos afectados y lo apunta en <strong>Cambios de Claude</strong> (en la misma sección de Ajustes). Desde ahí puedes <strong>deshacer</strong> cualquier cambio; si el archivo se modificó después, te avisa antes. Cada vez que Claude cambia algo aparece un aviso, y si cambia el label que tienes abierto, el editor lo recarga (o te pregunta qué versión quieres si tenías cambios sin guardar).</p>
</section>

<section id="git">
  <h2>Git y GitHub</h2>
  <p>Con <strong>Git y GitHub</strong> (en la barra lateral) guardas versiones de tu novela y la subes a GitHub, como con GitHub Desktop. Usa el Git instalado en tu equipo; la primera vez que subas algo, Git abrirá una ventana para iniciar sesión en GitHub. El editor nunca ve tu contraseña.</p>
  <ul>
    <li><strong>Cambios:</strong> la lista de archivos que han cambiado desde el último commit. Pulsa uno para ver qué cambió (en verde lo añadido, en rojo lo quitado; en las imágenes, el antes y el después). Marca los que quieras guardar, escribe un resumen y pulsa <em>Commit</em>. Con clic derecho puedes descartar los cambios de un archivo.</li>
    <li><strong>Historial:</strong> todos los commits, con lo que cambió en cada uno. El último, mientras no esté en GitHub, se puede <em>Deshacer</em>: sus cambios vuelven a la lista.</li>
    <li><strong>Ramas:</strong> pulsa la rama actual para cambiar a otra, crear una nueva (escribe su nombre y pulsa <em>Nueva rama</em>), hacer merge de otra en la actual o borrarla. Si tienes cambios al cambiar de rama, eliges llevártelos o dejarlos guardados en la rama donde estabas.</li>
    <li><strong>Sincronizar:</strong> el botón de al lado de la rama hace lo que toque: <em>Publicar</em>, <em>Push</em> de tus commits, <em>Pull</em> de los de GitHub o <em>Fetch</em> para ver si hay commits nuevos. Pull, Push, Merge y Fetch se llaman igual que en GitHub, en todos los idiomas.</li>
    <li><strong>Conflictos:</strong> si al hacer merge un archivo cambió en las dos ramas, elige qué versión se queda y pulsa <em>Terminar el merge</em>.</li>
    <li><strong>Merge:</strong> pulsa el botón de merge de la barra del panel (o <em>Merge de otra rama en…</em> dentro del menú de ramas) y elige la rama cuyos commits quieres añadir a la actual, también las que solo están en GitHub.</li>
    <li><strong>.gitignore:</strong> al crear el repositorio, el editor pregunta si quieres un <code>.gitignore</code> para Ren'Py (para no subir los archivos que Ren'Py genera solo, las partidas guardadas, los registros ni las compilaciones), o si ya tienes uno o lo harás tú. Si a tu <code>.gitignore</code> le faltan reglas, o hay archivos excluidos que siguen guardados en Git (como los <code>.rpyc</code>), el panel te lo dice y lo arregla con un botón.</li>
  </ul>
  <h3>Subir tu novela a GitHub por primera vez</h3>
  <ol>
    <li>Si el proyecto aún no usa Git, pulsa <em>Crear repositorio</em> y haz tu primer commit.</li>
    <li>Pulsa <em>Crear repositorio en GitHub</em>, créalo vacío y copia su dirección.</li>
    <li>Pégala en el panel y pulsa <em>Conectar y subir</em>.</li>
  </ol>
  <p>También puedes <em>Clonar</em> un repositorio de GitHub: se descarga y se abre en el editor. Al cambiar de rama o traer cambios, el editor vuelve a leer los archivos; si la escena abierta tiene cambios sin guardar, te avisa antes.</p>
</section>

<section id="files">
  <h2>Qué archivos crea el editor</h2>
  <table>
    <tr><th>Archivo o carpeta</th><th>Para qué sirve</th></tr>
    <tr><td><code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code></td><td>Declaraciones de personajes e imágenes</td></tr>
    <tr><td><code>animations.rpy</code>, <code>positions.rpy</code>, <code>audio.rpy</code></td><td>Animaciones, posiciones y audio</td></tr>
    <tr><td><code>gui/main_menu_custom/</code> y su <code>.rpy</code></td><td>El menú principal personalizado</td></tr>
    <tr><td><code>gui/editor_backup/</code></td><td>Las imágenes originales de la interfaz antes de cambiarlas</td></tr>
    <tr><td><code>fonts/</code></td><td>Las fuentes que añades, con su licencia</td></tr>
    <tr><td><code>patch_support.rpy</code>, <code>patch/</code>, <code>images/patch/</code></td><td>El parche (si lo activas)</td></tr>
    <tr><td><code>.renpy-editor/</code> (junto a <code>game</code>)</td><td>Ajustes del parche (sí conviene guardarlos en Git). No va en el juego. Las copias de los cambios de Claude se guardan aparte, en la carpeta de datos de NovelBlocks de tu equipo.</td></tr>
  </table>
</section>

<section id="report">
  <h2>Reportar un problema o sugerir algo</h2>
  <p>Si algo no funciona o echas algo en falta, pulsa <strong>Reportar o sugerir</strong> en la barra lateral. Tu mensaje le llega directamente al autor del editor.</p>
  <ul>
    <li>Elige si es <strong>un problema</strong> o <strong>una sugerencia</strong>, ponle un título y cuéntalo con detalle. En un problema ayuda mucho explicar qué hacías, qué esperabas y qué pasó.</li>
    <li><strong>Tu correo</strong> es opcional: solo sirve para poder contestarte.</li>
    <li><strong>Adjuntar datos técnicos</strong> añade la versión del editor, el sistema y el idioma. Antes de enviar ves exactamente qué se incluye; tu novela y tus archivos nunca se envían.</li>
    <li><strong>¿Por correo o en GitHub?</strong> Por correo le llega directamente al autor y no necesitas cuenta. Si prefieres GitHub, elige <em>En GitHub</em>: se abre en el navegador una issue pública ya rellenada, que publicas con tu cuenta.</li>
  </ul>
  <p>Si no hay conexión, puedes <em>Copiar el mensaje</em> para enviarlo de otra forma.</p>
</section>

<section id="troubleshooting">
  <h2>Problemas frecuentes</h2>
  <dl>
    <dt>«Ren'Py es necesario» o el juego no se inicia</dt>
    <dd>Comprueba en Ajustes → Ren'Py que la ruta apunta a tu <code>renpy.exe</code>, o usa <em>Cambiar o instalar</em>.</dd>
    <dt>Un personaje o fondo no aparece en los selectores</dt>
    <dd>Tiene que estar declarado en la ventana <a href="#declarations">Declaraciones</a> (o en los archivos de declaraciones del editor).</dd>
    <dt>La vista previa muestra un recuadro con el nombre de una imagen</dt>
    <dd>Esa imagen no está declarada o su archivo no existe. El mapa y la revisión de Claude también te ayudan a encontrar estos casos.</dd>
    <dt>No encuentro una fuente instalada</dt>
    <dd>Solo se muestran las fuentes con licencia libre, porque se copian dentro del juego. Busca una parecida en Fuentes de Google.</dd>
    <dt>He perdido cambios de un label</dt>
    <dd>Guardar en archivo sustituye el contenido del label destino. Si el cambio lo hizo Claude, puedes deshacerlo en <em>Cambios de Claude</em>.</dd>
  </dl>
</section>
`
};
