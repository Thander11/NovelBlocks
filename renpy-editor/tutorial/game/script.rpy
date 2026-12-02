# Tutorial de NovelBlocks, hecho con el propio NovelBlocks.
# El profesor Sloth pregunta qué quieres saber y cada elección lleva a un tema.

label start:

    scene aula
    with fade

    show Sloth_profe_sonrisa
    with dissolve

    Sloth "¡Hola! Bienvenido a NovelBlocks."

    Sloth "Soy el profesor Sloth y hoy seré tu guía."

    Sloth "Esto que estás viendo es una novela visual hecha con el propio NovelBlocks: el aula, yo mismo y este texto son bloques."

    Sloth "Cuando acabes, abre el tutorial en el editor y podrás ver cómo está hecha cada parte."

    jump tutorial_menu

label tutorial_menu:

    Sloth "Dime, ¿qué quieres saber?"

    menu:

        "¿Qué es NovelBlocks y cómo empiezo?":
            jump tut_inicio

        "Escribir una escena con bloques":
            jump tut_bloques

        "Personajes, sprites y fondos":
            jump tut_declaraciones

        "Decisiones, saltos y el mapa de la historia":
            jump tut_decisiones

        "Posiciones y efectos":
            jump tut_efectos

        "Menú principal, interfaz y menús del juego":
            jump tut_interfaz

        "Probar, compilar y guardar el trabajo":
            jump tut_publicar

        "Traducir la novela":
            jump tut_traducir

        "Ayuda de la IA":
            jump tut_ia

        "Ya está, ¡gracias!":
            jump tut_fin

label tut_inicio:

    hide Sloth_profe_sonrisa
    show Sloth_profe_sereno

    Sloth "NovelBlocks es un editor para hacer novelas visuales con Ren'Py, el motor que usan muchísimos juegos del género."

    Sloth "En vez de escribir todo el código a mano, construyes cada escena con bloques: un diálogo, un cambio de fondo, un personaje que entra..."

    Sloth "Por detrás, el editor escribe el código de Ren'Py por ti. Siempre puedes verlo, y cambiarlo si quieres."

    Sloth "Para empezar, en la barra lateral tienes «Nuevo proyecto» para crear una novela, o «Abrir carpeta del proyecto» si ya tienes una."

    Sloth "La primera vez te pedirá el SDK de Ren'Py, que es el programa que hace funcionar el juego. NovelBlocks puede descargarlo por ti."

    Sloth "Y cuando quieras ver cómo va tu novela, pulsa «Iniciar juego»: se abre tal y como la verá el jugador."

    hide Sloth_profe_sereno
    show Sloth_profe_sonrisa

    Sloth "Si alguna vez te pierdes, pulsa F1 y se abrirá el manual. Ahí está todo con más detalle."

    jump tutorial_menu

label tut_bloques:

    Sloth "Cada escena de tu novela es un «label» de Ren'Py: un trozo de la historia con nombre propio."

    Sloth "Eliges la escena en «Label destino» y ves sus bloques en orden, como una lista de instrucciones."

    Sloth "A la izquierda tienes la paleta, con los bloques agrupados en Texto, Escena, Flujo, Audio y Avanzado."

    "Esto, por ejemplo, es un bloque de Narración: texto que no dice nadie."

    Sloth "Y esto es un bloque de Diálogo: lo dice un personaje y su nombre aparece encima."

    Sloth "Para añadir un bloque, arrástralo desde la paleta hasta su sitio, o pasa el ratón entre dos bloques y pulsa el «+»."

    Sloth "Haz doble clic en un bloque para editarlo y arrástralo para cambiarlo de orden. También puedes copiar, cortar y pegar varios a la vez."

    Sloth "Mientras trabajas, la vista previa te enseña cómo queda ese momento del juego: el fondo, los personajes y el texto."

    Sloth "Y si te apetece escribir a mano, el panel de código muestra el Ren'Py de la escena, y el bloque «Código libre» te deja poner lo que quieras."

    Sloth "Con el botón «Ventanas» eliges qué paneles ves, y puedes moverlos y colocarlos a tu gusto."

    jump tutorial_menu

label tut_declaraciones:

    Sloth "Antes de usar un personaje o un fondo, hay que declararlo. Eso se hace en «Declaraciones»."

    Sloth "En Personajes creas a cada uno con su nombre, y en Sprites añades sus dibujos, agrupados por personaje y tipo."

    Sloth "Cada expresión es un sprite distinto. Mira, ahora estoy sonriendo..."

    hide Sloth_profe_sonrisa
    show Sloth_profe_sereno

    Sloth "...ahora estoy sereno..."

    hide Sloth_profe_sereno
    show Sloth_profe_desafio

    Sloth "...y ahora, con cara de desafío."

    hide Sloth_profe_desafio
    show Sloth_profe_sonrisa

    Sloth "En Fondos y Escenas van las imágenes de los escenarios, como esta aula."

    Sloth "En Expresiones, las caritas que pueden salir junto al texto. Y en Variables, lo que tu historia tiene que recordar, como la amistad con un personaje."

    Sloth "Todo lo que declares aparece después en los bloques, en listas para elegir. Nada de escribir nombres de archivo a mano."

    jump tutorial_menu

label tut_decisiones:

    Sloth "Una novela visual brilla cuando el jugador decide. Para eso está el bloque «Decisión»."

    Sloth "Por ejemplo: ¿qué te gusta más, el café o el té?"

    menu:

        "El café":
            Sloth "Buena elección. A mí me mantiene despierto, que no es poco para un perezoso."

        "El té":
            Sloth "Tranquilo y sin prisas. Me gusta tu estilo."

    Sloth "Cada opción tiene sus propios bloques. Desde ahí puedes seguir en la misma escena o saltar a otra."

    Sloth "«Jump» salta a otra escena y sigue desde allí. «Call» la recorre y después vuelve al punto donde estaba."

    Sloth "Con las Variables y el bloque «Condición», la historia recuerda lo que eligió el jugador y cambia según eso."

    Sloth "Para ver la historia entera, abre el «Mapa»: cada escena es una caja y las flechas son los saltos y las decisiones."

    Sloth "Un truco: el bloque «Checkpoint» te deja probar el juego desde un punto concreto, con las variables como quieras, sin jugar desde el principio."

    jump tutorial_menu

label tut_efectos:

    Sloth "Ahora, algo más visual. Mira esto."

    show Sloth_profe_sonrisa at left
    with move

    Sloth "Puedo ponerme a la izquierda..."

    show Sloth_profe_sonrisa at right
    with move

    Sloth "...a la derecha..."

    show Sloth_profe_sonrisa at center
    with move

    Sloth "...o volver al centro."

    Sloth "Las posiciones se crean en Declaraciones › Posiciones, arrastrando al personaje por la pantalla. También puedes arrastrarlo en la vista previa de la escena."

    show Sloth_profe_sonrisa at center, blur

    Sloth "Y esto es un efecto: un desenfoque."

    show Sloth_profe_sonrisa at center

    Sloth "En Declaraciones › Efectos puedes crear los tuyos, como temblores, fundidos o saltos, paso a paso y viéndolos en movimiento."

    Sloth "Luego, en el bloque «Mostrar sprite», eliges los efectos de una lista, en el orden que quieras."

    Sloth "Y entre un momento y otro puedes usar transiciones, como el fundido con el que he aparecido al principio."

    jump tutorial_menu

label tut_interfaz:

    Sloth "Tu juego no es solo la historia: también importa cómo se ve."

    Sloth "En el grupo «Interfaz» de la barra lateral tienes tres editores."

    Sloth "«Menú principal»: el fondo, el título, los botones y la música de la primera pantalla del juego."

    Sloth "«Interfaz del juego»: la caja de diálogo, los nombres, las fuentes, los botones de las decisiones y el menú rápido."

    Sloth "«Menús del juego»: guardar, cargar, opciones, historial... Puedes seleccionar cualquier parte, arrastrarla y cambiarle el estilo, para que tu juego no parezca uno más."

    Sloth "Y en todos tienes las fuentes de Google, para darle a tu novela una letra con personalidad."

    jump tutorial_menu

label tut_publicar:

    Sloth "Cuando quieras ver cómo va todo, pulsa «Iniciar juego»."

    Sloth "En «Ajustes del juego» pones el nombre, la versión y el icono de tu novela."

    Sloth "Con «Compilar juego» creas la versión para Windows, Linux o Mac, lista para subirla a itch.io, Steam o donde quieras."

    Sloth "Si parte de tu contenido no puede ir en todas las tiendas, puedes separarlo en un parche."

    hide Sloth_profe_sonrisa
    show Sloth_profe_serio

    Sloth "Y algo muy importante: «Git y GitHub» guarda el historial de tu novela. Cada cambio queda registrado, puedes volver atrás y trabajar en ramas."

    Sloth "Créeme: algún día te alegrarás de tenerlo."

    hide Sloth_profe_serio
    show Sloth_profe_sonrisa

    jump tutorial_menu

label tut_traducir:

    Sloth "¿Quieres que tu novela llegue a más gente? Tradúcela."

    Sloth "En «Traducir» añades un idioma y Ren'Py prepara todos los textos de tu novela."

    Sloth "Después traduces en una lista, con el original al lado. Lo que aún no esté traducido se ve en el idioma original."

    Sloth "Puedes exportar los textos para un traductor, o pedírselos a la IA del chat."

    Sloth "Y desde sus ajustes añades un selector de idioma a las opciones del juego."

    jump tutorial_menu

label tut_ia:

    Sloth "Un secreto: no estás solo."

    Sloth "En el chat con IA puedes hablar con un asistente, como Claude o Gemini, que puede leer tu novela."

    Sloth "Puede revisar escenas, proponerte ideas, escribir borradores o traducir, y cada cambio que haga se puede deshacer."

    hide Sloth_profe_sonrisa
    show Sloth_profe_serio

    Sloth "Eso sí: la historia es tuya. Úsalo como ayudante, no como autor."

    hide Sloth_profe_serio
    show Sloth_profe_sonrisa

    Sloth "Y si encuentras un fallo o se te ocurre una mejora, usa «Reportar o sugerir»."

    jump tutorial_menu

label tut_fin:

    Sloth "Pues eso es todo por hoy."

    Sloth "Recuerda que el manual lo explica todo con más detalle, y que puedes volver a este tutorial cuando quieras."

    Sloth "Ahora te toca a ti. ¡Ve y crea tu propia historia!"

    hide Sloth_profe_sonrisa
    with dissolve

    # (fin del archivo: al llegar aquí, el juego vuelve al menú principal)
