// NovelBlocks — Manuel d'utilisation (français). {{key}} = texte de l'interface
(window.MANUALS = window.MANUALS || {}).fr = {
  title: 'Manuel de NovelBlocks',
  search: 'Rechercher dans le manuel',
  contents: 'Sommaire',
  noResults: 'Aucune section ne contient ce texte.',
  html: `
<section id="intro">
  <h2>Bienvenue</h2>
  <p>NovelBlocks est un éditeur visuel pour créer des visual novels avec <a href="https://www.renpy.org" target="_blank" rel="noopener">Ren'Py</a>. Au lieu d'écrire tout le code à la main, tu construis chaque scène avec des <strong>blocs</strong> (dialogues, changements de décor, personnages qui entrent et sortent, choix…) et l'éditeur écrit le code Ren'Py pour toi. Le code reste toujours visible si tu le souhaites, et tu peux le modifier directement.</p>
  <p>L'éditeur travaille sur les fichiers de ton projet Ren'Py : ce que tu enregistres ici est un projet normal, que tu peux aussi ouvrir avec le lanceur de Ren'Py ou n'importe quel éditeur de texte.</p>
  <p><strong>Vous débutez ?</strong> Cliquez sur <em>{{tut_button}}</em> dans la barre latérale : c'est un visual novel fait avec NovelBlocks où le professeur Sloth vous demande ce que vous voulez savoir et vous l'explique. Vous pouvez y jouer, ou l'ouvrir dans l'éditeur pour voir comment chaque partie est faite (pour l'instant en espagnol uniquement).</p>
  <div class="man-note"><strong>Mots du code.</strong> Les noms qui viennent du code de Ren'Py (<code>label</code>, <code>jump</code>, <code>call</code>, <code>Solid</code>…) restent identiques dans toutes les langues, pour correspondre à ce que tu vois dans le code.</div>
  <p>NovelBlocks est un outil indépendant et non officiel : il n'est ni affilié ni approuvé par le projet Ren'Py. Les crédits et licences se trouvent dans <em>Paramètres → À propos et crédits</em>.</p>
</section>

<section id="start">
  <h2>Premiers pas</h2>
  <h3>Ce qu'il te faut</h3>
  <p>Pour <strong>tester le jeu</strong>, <strong>créer des projets</strong> et <strong>compiler</strong>, il faut Ren'Py (le SDK) sur ton ordinateur. Si l'éditeur ne le trouve pas, il propose trois options :</p>
  <ul>
    <li><strong>Télécharger et installer Ren'Py 8.3.4 (recommandée) :</strong> télécharge depuis renpy.org la version testée avec NovelBlocks (environ 155 Mo), vérifie que le fichier n'est pas endommagé et l'installe dans le dossier choisi. Tu peux aussi installer la dernière version, même si elle n'est pas testée.</li>
    <li><strong>Versions :</strong> <em>Réglages → Ren'Py</em> indique quelle version utilise l'éditeur et si c'est celle testée. Si une nouvelle version de Ren'Py pose problème, ouvre <em>Changer ou installer</em> : les Ren'Py de ton ordinateur y sont listés et <em>Utiliser</em> te ramène à la 8.3.4. Installer une autre version ne supprime jamais celles que tu as.</li>
    <li><strong>{{renpy_go_website}}</strong> pour le télécharger toi-même.</li>
    <li><strong>{{renpy_select_existing}} :</strong> tu choisis le fichier <code>renpy.exe</code> de ton installation.</li>
  </ul>
  <p>Tu peux le changer à tout moment dans <a href="#settings">{{settings}}</a> → Ren'Py → <em>{{renpy_change_or_install}}</em>.</p>
  <h3>L'écran principal</h3>
  <ul>
    <li><strong>Barre latérale (à gauche) :</strong> les sections de l'éditeur (<em>{{map_button}}, {{nav_scenes}}, {{declarations}}</em>), le groupe <strong>{{nav_interface}}</strong> (<em>{{main_menu_button}}, {{gui_editor_title}}, {{menus_editor_title}}</em>), les actions du projet (<em>{{open_project}}, {{new_project}}, {{game_settings}}, {{tl_title}}, {{build_game}}</em>) et, en bas, <em>{{launch_project}}</em>, ce <em>{{manual}}</em> et les <em>{{settings}}</em> de l'éditeur. Le dossier du projet ouvert s'affiche en dessous.</li>
    <li><strong>En-tête :</strong> le fichier <code>.rpy</code> actif, le <em>{{target_label}}</em>, le menu <em>{{panels_show}}</em> pour choisir les panneaux, <em>{{clear_all}}</em> et <em>{{save_to_file}}</em>.</li>
    <li><strong>Zone de travail :</strong> la liste des fichiers, la palette de blocs, la liste des blocs de la scène, l'aperçu de la scène et l'aperçu du code.</li>
  </ul>
  <p>La barre latérale peut être <strong>repliée</strong> avec le bouton à côté du nom de l'éditeur ou avec <kbd>Ctrl</kbd>+<kbd>B</kbd>, pour gagner de la place. Repliée, elle apparaît quand tu amènes la souris au bord gauche de la fenêtre et se cache quand tu t'en éloignes. Quand elle est sortie, le bouton <strong>Épingler</strong> la fixe de nouveau à gauche.</p>
  <p><strong>Des panneaux à ton goût.</strong> Fichiers, Ajouter un bloc, Blocs de la scène, Aperçu de la scène, Aperçu du code et le Manuel sont des panneaux : fais glisser leur onglet vers un bord ou sur un autre panneau pour le placer là ou le regrouper en onglets, et fais glisser la limite entre deux panneaux pour les redimensionner. Le bouton dans le coin de chaque panneau le rend <em>flottant</em> (une fenêtre déplaçable au-dessus du reste) ou l'<em>ancre</em> à nouveau. Le <em>X</em> de l'onglet le ferme, et le menu <em>Afficher</em> le rouvre ou <em>réinitialise la disposition</em>. L'éditeur se souvient de ta disposition. Le Manuel ne s'ouvre pas au démarrage : il s'ouvre en fenêtre avec son bouton (ou F1) et se ferme avec le X de son onglet.</p>
  <div class="man-tip"><strong>Astuce :</strong> appuie sur <kbd>F1</kbd> à tout moment pour ouvrir ce manuel.</div>
</section>

<section id="projects">
  <h2>Projets</h2>
  <h3>Ouvrir un projet</h3>
  <p>Clique sur <strong>{{open_project}}</strong> et choisis le dossier de ton jeu (celui qui contient le dossier <code>game</code>) ou directement le dossier <code>game</code>. L'éditeur se souvient du dernier projet et l'ouvre automatiquement la fois suivante.</p>
  <p>À l'ouverture, l'éditeur crée ce dont il a besoin s'il manque : les dossiers <code>audio</code>, <code>images/characters</code>, <code>images/backgrounds</code>, <code>images/scenes</code> et <code>images/expressions</code>, et les fichiers où il garde les déclarations (<code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code>, <code>animations.rpy</code>, <code>positions.rpy</code> et <code>audio.rpy</code>). Il ne touche pas à tes autres fichiers.</p>
  <p>Si des images sont déclarées dans des dossiers avec d'autres noms, l'éditeur demande s'il doit les déplacer dans les dossiers en anglais et mettre à jour les chemins dans les <code>.rpy</code>. Tu peux refuser.</p>
  <h3>Créer un nouveau projet</h3>
  <p>Clique sur <strong>{{new_project}}</strong>, tape un nom, choisis la <strong>résolution</strong> (1920×1080 est un bon compromis) et les <strong>couleurs de l'interface</strong> du jeu. Le projet est créé avec Ren'Py dans ton <em>{{projects_dir}}</em> (s'il n'est pas défini, l'éditeur le demande) et s'ouvre automatiquement.</p>
  <h3>Modifications faites hors de l'éditeur</h3>
  <p>Si tu modifies un <code>.rpy</code> avec un autre programme (ou si Claude le modifie, voir <a href="#claude">{{claude_connection}}</a>), l'éditeur s'en rend compte et recharge les données du projet.</p>
</section>

<section id="declarations">
  <h2>{{declarations}} : personnages, images et plus</h2>
  <p>La fenêtre <strong>{{declarations}}</strong> réunit tout ce que l'histoire utilise : personnages, leurs images, décors… Ce que tu ajoutes ici apparaît ensuite dans les sélecteurs des blocs. Elle a ces onglets :</p>
  <ul>
    <li><strong>{{tab_characters}} :</strong> chaque personnage a un <em>{{char_id}}</em> (celui du code), un <em>{{char_name}}</em>, la couleur du nom et l'étiquette de ses expressions.</li>
    <li><strong>{{tab_sprites}} :</strong> les images de chaque personnage, classées par type (par exemple une tenue). Elles se nomment <code>personnage_type_identifiant</code> (ex. <code>Ryu_hunter_1</code>). Tu peux ajouter des images une par une ou utiliser <em>{{add_batch}}</em> pour en ajouter beaucoup d'un coup.</li>
    <li><strong>{{tab_expressions}} :</strong> les visages latéraux (side images) qui accompagnent le dialogue.</li>
    <li><strong>{{tab_backgrounds}}</strong> et <strong>{{tab_scenes}} :</strong> les décors de chaque lieu et les illustrations (CG) de moments précis.</li>
    <li><strong>{{tab_animations}}</strong> et <strong>{{tab_positions}} :</strong> les <code>transform</code> et positions utilisables pour afficher les personnages.</li>
    <li><strong>Positions en visuel :</strong> l'onglet Positions montre une scène avec le fond et le personnage de ton choix et toutes tes positions comme repères. Fais glisser le personnage dans n'importe quelle direction (ou utilise les flèches) pour placer la position, puis clique sur <em>Enregistrer</em> pour l'écrire dans <code>positions.rpy</code> ; <em>Revenir à l'enregistrée</em> annule ce que tu n'as pas enregistré. Quand tu montes ou descends un personnage aussi haut que l'écran, la position indique où vont ses pieds (<code>ypos</code> avec <code>yanchor=1.0</code>), car <code>yalign</code> ne pourrait pas le déplacer. <em>Nouvelle position</em> en crée une, la corbeille la supprime (avec un avertissement si une scène l'utilise), et celles de Ren'Py (<code>left</code>, <code>center</code>…) peuvent être copiées comme point de départ.</li>
    <li><strong>Effets :</strong> l'onglet Effets permet de créer tes propres effets pour les personnages et les fonds (secousse, flou, battement, flottement, sépia, nuit…), avec un aperçu qui les joue. Un effet est une suite d'étapes : <em>À l'apparition</em> (son aspect dès qu'il apparaît) ou <em>Changement d'un coup</em>, <em>Animation</em> (avec son rythme et sa durée) ou <em>Pause</em>, chacune avec les propriétés voulues (opacité, flou, zoom, rotation, décalage, saturation, luminosité, contraste, teinte, couleur ou position), et il peut se répéter. Pars d'un modèle ou de zéro ; les changements vont dans <code>animations.rpy</code> quand tu cliques sur <em>Enregistrer</em>. Pour les utiliser, ajoute-les un par un dans le champ <em>Effets</em> (ils s'affichent dans une liste, dans l'ordre où ils s'appliquent, chacun avec un ✕ pour le retirer) des blocs Afficher un sprite, Afficher plusieurs et Changement de scène : l'aperçu de la scène les joue.</li>
    <li><strong>Variables :</strong> ce dont l'histoire se souvient (l'amitié avec un personnage, l'arme choisie…). Indique un nom, un type (<em>Nombre</em>, <em>Oui ou non</em> ou <em>Texte</em>), une valeur initiale et, si tu veux, une description ; l'éditeur écrit la ligne <code>default</code> pour toi dans <code>variables.rpy</code>. La liste montre toutes les variables de ton visual novel, où elles sont et combien de fois elles sont utilisées, et signale celles utilisées sans être déclarées. <em>Retenir entre les parties</em> les enregistre en <code>persistent</code> (pour des bonus débloqués, par exemple).</li>
  </ul>
  <p>Dans <code>characters.rpy</code>, chaque personnage a son bloc : <code># Nom</code>, son <code>define</code> puis ses sprites, regroupés par type avec <code>## Nom type</code>. Les nouveaux personnages se placent par ordre alphabétique après ceux que tu as déjà (si tu as mis les protagonistes en premier, ils restent en premier), et ceux marqués comme <em>inconnus</em> vont dans la section <code># Unknown</code> du début.</p>
  <p>Quand tu supprimes quelque chose, l'éditeur demande s'il faut aussi supprimer le fichier image ou le garder.</p>
</section>

<section id="scenes">
  <h2>{{nav_scenes}} : l'éditeur de blocs</h2>
  <p>C'est la section principale. Une scène est un <code>label</code> Ren'Py, et son contenu est une liste de blocs.</p>
  <h3>Fichiers et label cible</h3>
  <ul>
    <li>Dans le panneau <strong>{{panel_files}}</strong>, tu choisis le fichier <code>.rpy</code> actif. <strong>+</strong> crée un nouveau fichier.</li>
    <li>Dans <strong>{{target_label}}</strong>, tu choisis le label à modifier : l'éditeur charge ses blocs. Si tu choisis <em>{{end_of_file}}</em>, ce que tu enregistres est ajouté à la fin du fichier comme quelque chose de nouveau.</li>
  </ul>
  <h3>Ajouter et organiser les blocs</h3>
  <p>La palette <strong>{{palette_title}}</strong> regroupe les blocs par couleur : <em>{{block_group_text}}, {{block_group_scene}}, {{block_group_flow}}, {{block_group_audio}}, {{block_group_advanced}}</em> (et <em>{{block_group_patch}}</em> si tu l'as activé). Un clic ouvre son formulaire ; le nouveau bloc se place <strong>sous le bloc sélectionné</strong>.</p>
  <p>Clique sur un bloc pour le sélectionner : ses actions apparaissent (<em>{{btn_edit}}, {{btn_duplicate}}, {{btn_duplicate_end}}, {{btn_move_up}}, {{btn_move_down}}, {{btn_delete}}</em>) et l'aperçu montre la scène à ce moment. Double-clic pour le modifier. Tu peux aussi faire glisser les blocs pour les réordonner.</p>
  <p>Pour le placer ailleurs : <strong>fais glisser</strong> le type de bloc depuis la palette jusqu'à l'endroit voulu (une ligne indique où il tombera), ou passe la souris entre deux blocs et clique sur le <strong>+</strong> qui apparaît pour choisir le bloc à y mettre.</p>
  <table>
    <tr><th>Touche</th><th>Action</th></tr>
    <tr><td><kbd>↑</kbd> <kbd>↓</kbd></td><td>Sélectionner le bloc précédent ou suivant</td></tr>
    <tr><td><kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></td><td>Monter ou descendre le bloc</td></tr>
    <tr><td><kbd>Entrée</kbd></td><td>Modifier le bloc</td></tr>
    <tr><td><kbd>Suppr</kbd></td><td>Supprimer le bloc (avec confirmation)</td></tr>
  </table>
  <h3>Enregistrer</h3>
  <p><strong>{{save_to_file}}</strong> écrit les blocs dans le fichier actif : s'il y a un label cible, il <strong>remplace tout son contenu</strong> (après confirmation) ; sinon, il les ajoute à la fin. <strong>{{clear_all}}</strong> vide la liste des blocs sans toucher au fichier.</p>
  <p>Si tu as des modifications non enregistrées et que tu changes de label ou de fichier, l'éditeur te prévient avant de les perdre.</p>
  <h3>Panneaux</h3>
  <p>Avec <strong>{{panels_show}}</strong>, tu choisis les panneaux visibles : <em>{{panel_files}}, {{panel_palette}}, {{panel_preview}}</em> et <em>{{panel_code}}</em>. Tu peux les redimensionner en faisant glisser leurs bords ; un double-clic sur un bord rétablit sa taille initiale. L'éditeur se souvient de ta disposition.</p>
  <h3>Raccourcis clavier</h3>
  <ul>
    <li><kbd>Ctrl</kbd>+<kbd>C</kbd> copie le bloc sélectionné et <kbd>Ctrl</kbd>+<kbd>X</kbd> le coupe ; <kbd>Ctrl</kbd>+<kbd>V</kbd> le colle juste sous le bloc sélectionné. Tu peux aussi le coller dans n'importe quel espace avec le <strong>+</strong> entre les blocs.</li>
    <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> annule les dernières modifications de la scène (y compris créer, supprimer ou déplacer des blocs) et <kbd>Ctrl</kbd>+<kbd>Y</kbd> les rétablit.</li>
    <li><kbd>Ctrl</kbd>+<kbd>S</kbd> enregistre la scène.</li>
    <li>Pour sélectionner plusieurs blocs : <kbd>Ctrl</kbd>+clic en ajoute ou en retire un, <kbd>Maj</kbd>+clic sélectionne tous ceux entre deux blocs, <kbd>Maj</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> étend la sélection et <kbd>Ctrl</kbd>+<kbd>A</kbd> les sélectionne tous (<kbd>Échap</kbd> l'annule). Une barre en haut permet de les copier, couper, dupliquer ou supprimer, et les raccourcis s'appliquent à tous.</li>
  </ul>
  <p>Quand tu écris dans un champ ou dans le code, ces touches y fonctionnent comme d'habitude.</p>
</section>

<section id="blocks">
  <h2>Types de blocs</h2>
  <h3>{{block_group_text}}</h3>
  <ul>
    <li><strong>{{block_dialogue}} :</strong> ce que dit un personnage. Tu peux choisir une <em>expression</em> latérale pour ce moment et le marquer comme <em>pensée</em> (affiché en italique entre &lt;&lt; &gt;&gt;).</li>
    <li><strong>{{block_narration}} :</strong> texte du narrateur, sans nom.</li>
  </ul>
  <h3>{{block_group_scene}}</h3>
  <ul>
    <li><strong>{{block_scene}} :</strong> affiche un décor ou une illustration (<code>scene</code>) et retire tous les personnages. Tu peux ajouter une transition (<code>with</code>) et des effets, comme le flou (<code>blur</code>).</li>
    <li><strong>{{block_show}} :</strong> fait apparaître un personnage (<code>show</code>). Tu choisis l'image, la position ou l'animation (<code>at</code>), la transition, s'il passe derrière une autre image (<code>behind</code>), s'il est retourné (<code>xflip</code>) et ses effets, comme le flou (<code>blur</code>).</li>
    <li><strong>{{block_show_multi}} :</strong> plusieurs personnages à la fois, avec une transition commune.</li>
    <li><strong>{{block_hide}}</strong> et <strong>{{block_hide_multi}} :</strong> retirent des personnages de l'écran (<code>hide</code>). L'éditeur propose ceux qui sont à l'écran d'après les blocs précédents.</li>
    <li><strong>{{block_solid}} :</strong> un calque de couleur unie (par exemple un fondu au noir ou une teinte), avec son opacité.</li>
  </ul>
  <h3>{{block_group_flow}}</h3>
  <ul>
    <li><strong>{{block_menu}} :</strong> un menu d'options (<code>menu</code>). Chaque option peut sauter vers un label (<code>jump</code>), l'appeler (<code>call</code>), exécuter du code ou contenir ses propres blocs. Tu peux afficher un personnage à côté des options et les placer à gauche comme une bulle de pensée.</li>
    <li><strong>{{block_condition}} :</strong> des blocs qui ne s'exécutent que si une condition est remplie (<code>if</code>), avec <code>elif</code> et <code>else</code> facultatifs. Exemple : <code>amitie &gt;= 3 and not avoue</code>.</li>
    <li><strong>{{block_jump}} :</strong> saute vers un autre label sans revenir.</li>
    <li><strong>{{block_call}} :</strong> va vers un autre label et, quand celui-ci se termine par <code>return</code>, revient ici. Pratique pour les passages répétés à plusieurs endroits.</li>
    <li><strong>{{block_label}} :</strong> crée un nouveau label, juste après ou à la fin du fichier.</li>
    <li><strong>{{block_pause}} :</strong> attend quelques secondes ou, si le champ est vide, jusqu'à ce que le joueur clique.</li>
  </ul>
  <h3>{{block_group_audio}}</h3>
  <ul>
    <li><strong>{{block_music}} :</strong> lancer (<code>play</code>), mettre en file (<code>queue</code>) ou arrêter (<code>stop</code>) la musique, en boucle ou non. Tu peux écouter les fichiers de <code>game/audio</code> avant de choisir.</li>
  </ul>
  <h3>{{block_group_advanced}}</h3>
  <ul>
    <li><strong>{{block_comment}} :</strong> une note pour toi, qui n'apparaît pas dans le jeu.</li>
    <li><strong>{{block_custom}} :</strong> n'importe quel code Ren'Py qui n'a pas de bloc dédié.</li>
  </ul>
  <h3>Blocs dans des blocs</h3>
  <p>Les options d'un bloc <em>{{block_menu}}</em> et les branches d'une <em>{{block_condition}}</em> peuvent contenir d'autres blocs. Leur formulaire a une rangée de boutons pour les ajouter et une liste pour les modifier, les réordonner ou les supprimer.</p>
</section>

<section id="preview">
  <h2>{{scene_preview}} et {{code_preview}}</h2>
  <h3>{{scene_preview}}</h3>
  <p>Montre la scène au bloc sélectionné : décor, personnages à leur position, boîte de dialogue avec nom et texte, ou options d'un choix. Il utilise la résolution, les couleurs, les polices et les tailles de ton <code>gui.rpy</code> : il ressemble donc beaucoup au jeu. Les transitions et animations ne sont pas jouées.</p>
  <p>Fais glisser son bord inférieur pour l'agrandir ou le réduire.</p>
  <p><strong>Déplacer les personnages :</strong> fais glisser un personnage dans l'aperçu pour le placer ailleurs. En le lâchant, tu choisis entre une nouvelle position pour ce bloc ou déplacer la position qu'il utilise (si c'est la tienne ; elle change dans toutes les scènes qui l'utilisent).</p>
  <h3>{{code_preview}}</h3>
  <p>Montre le code Ren'Py produit par tes blocs. Tu peux le <strong>modifier directement</strong> : les blocs suivent ce que tu écris. <kbd>Ctrl</kbd>+<kbd>Z</kbd> annule et <kbd>Ctrl</kbd>+<kbd>Y</kbd> rétablit. <em>{{copy_code}}</em> le copie dans le presse-papiers et <em>{{export}}</em> l'enregistre dans un fichier à part.</p>
  <div class="man-tip"><strong>{{spellcheck}} :</strong> si tu l'actives dans les {{settings}}, les fautes de frappe des textes de l'histoire sont soulignées. Clic droit sur un mot pour voir des suggestions ou l'ajouter au dictionnaire.</div>
</section>

<section id="map">
  <h2>{{map_title}}</h2>
  <p>La <strong>{{map_button}}</strong> montre toutes les scènes (labels) sous forme de cartes reliées, pour voir d'un coup d'œil comment avance l'histoire et où mène chaque choix.</p>
  <ul>
    <li>Chaque carte montre le nom du label, une miniature de son décor, un résumé (sa première ligne, ou le commentaire écrit après <code>label nom:</code>), son nombre de personnages et de choix, et sa longueur.</li>
    <li>Les lignes indiquent <strong>{{map_legend_jump}}</strong> (continue), <strong>{{map_legend_call}}</strong> (pointillée) et <strong>{{map_legend_choice}}</strong>, avec le texte de l'option et sa condition éventuelle.</li>
    <li>Badges : <strong>{{map_badge_start}}</strong> (le label <code>start</code>), <strong>{{map_badge_ending}}</strong> (termine le jeu), <strong>{{map_badge_missing}}</strong> (un saut vise un label pas encore écrit) et <strong>{{map_badge_unreachable}}</strong> (rien ne mène à cette scène). Les scènes avec du contenu de patch portent la marque <em>{{map_patch}}</em>.</li>
    <li>Les labels avec paramètres (routines d'aide) ne sont pas affichés, pour ne pas encombrer la carte.</li>
  </ul>
  <h3>Se déplacer</h3>
  <p>Fais glisser pour te déplacer et utilise la molette (ou <em>{{map_zoom_in}}, {{map_zoom_out}}</em> et <em>{{map_fit}}</em>) pour zoomer.</p>
  <h3>Panneau latéral</h3>
  <ul>
    <li><strong>{{map_tab_scene}} :</strong> clique sur une carte pour voir son fichier, les scènes vers lesquelles elle mène et celles qui y mènent, ses personnages et ses choix avec l'effet de chaque option. <em>{{map_open}}</em> la charge dans l'éditeur de scènes.</li>
    <li><strong>{{map_tab_vars}} :</strong> les variables de l'histoire, leur valeur initiale, où elles changent et où elles sont testées. Un clic sur une variable surligne ces scènes sur la carte. Si une variable n'a pas de valeur initiale, l'éditeur recommande d'ajouter un <code>default</code>.</li>
  </ul>
</section>

<section id="main-menu">
  <h2>{{main_menu_button}}</h2>
  <p>Conçois le menu principal du jeu sans écrire de code. Active <strong>{{mm_enabled}}</strong> et règle :</p>
  <ul>
    <li><strong>Fond :</strong> celui d'origine du projet, une couleur, une image, un GIF animé (l'éditeur en extrait les images, car Ren'Py ne lit pas les GIF) ou une vidéo (WebM recommandé).</li>
    <li><strong>Calque supérieur :</strong> le panneau latéral sombre du menu d'origine et un assombrissement du fond.</li>
    <li><strong>Titre</strong> et <strong>version :</strong> texte, taille, police, couleur, contour et position.</li>
    <li><strong>Boutons :</strong> lesquels s'affichent ({{mm_btn_start}}, {{mm_btn_load}}, {{mm_btn_preferences}}, {{mm_btn_about}}, {{mm_btn_help}}, {{mm_btn_quit}}), disposition verticale ou horizontale, alignement, espacement, couleurs et fond. Chaque bouton peut être du texte, une image ou du texte sur une image de fond, et avoir sa <em>propre position</em>.</li>
    <li>La <strong>musique</strong> du menu, depuis le dossier <code>game/audio</code>.</li>
  </ul>
  <p>Dans l'aperçu, tu peux <strong>faire glisser</strong> le titre et les boutons pour les placer. <em>{{mm_save}}</em> l'écrit dans le projet, <em>{{mm_test}}</em> lance le jeu, <em>{{mm_reset}}</em> revient aux valeurs initiales et <em>{{discard_changes}}</em> abandonne ce qui n'est pas enregistré.</p>
  <h3>Polices</h3>
  <p>Les polices sont copiées dans le jeu : seules celles dont la <strong>licence libre</strong> permet la distribution sont proposées. La plupart des polices du système (Arial, Calibri…) ne le permettent pas. Utilise <em>{{mm_fonts_get_free}}</em> pour en obtenir d'autres.</p>
</section>

<section id="gui">
  <h2>{{gui_editor_title}}</h2>
  <p>Modifiez l'apparence de l'interface du jeu (ce que définit <code>gui.rpy</code>) et voyez le résultat aussitôt. L'aperçu a trois onglets : <strong>{{gui_tab_dialogue}}</strong>, <strong>{{gui_tab_choice}}</strong> et <strong>{{gui_tab_quick}}</strong> ; les réglages de droite suivent l'onglet. Les menus (sauvegarder, charger, préférences…) se modifient dans <a href="#game-menus">{{menus_editor_title}}</a>.</p>
  <ul>
    <li><strong>{{gui_section_text}} :</strong> polices et tailles du dialogue, des noms et des menus ; couleurs ; couleur d'accent ; <em>{{gui_cps}}</em> (lettres par seconde ; 0 = tout d'un coup).</li>
    <li><strong>{{gui_section_textbox}}</strong> et <strong>{{gui_section_name}} :</strong> hauteur, position et largeur du texte, alignement et boîte du nom.</li>
    <li><strong>{{gui_section_choice}} :</strong> largeur, taille du texte, espacement, couleurs et fond des boutons.</li>
    <li><strong>{{gui_tab_quick}} :</strong> les petits boutons sous la boîte de dialogue. Cliquez sur le groupe ou sur un bouton pour le modifier, et faites-le glisser ; cela fonctionne comme la navigation de <a href="#game-menus">{{menus_editor_title}}</a> (position, ligne ou colonne, textes, style et boutons séparés).</li>
  </ul>
  <p>Pour chaque image (boîte de dialogue, boîte du nom, boutons, fond des menus), tu choisis entre <strong>{{gui_image_keep}}</strong> (celle du projet), <strong>{{gui_image_own}}</strong> ou <strong>{{gui_image_generated}}</strong> (l'éditeur la dessine avec la couleur, l'opacité, les coins arrondis et la marge de ton choix). Avant de remplacer une image pour la première fois, il garde l'originale dans <code>gui/editor_backup</code>.</p>
  <p>Dans l'aperçu, tu peux <strong>faire glisser</strong> la boîte de dialogue, le nom et les boutons pour les déplacer et les redimensionner.</p>
  <h3>Google Fonts</h3>
  <p><em>{{gfonts_open}}</em> ouvre un catalogue de polices sous licence SIL Open Font License, utilisables et distribuables avec ton jeu. En ajouter une la télécharge dans le dossier <code>fonts</code> du projet avec sa licence. Tu peux aussi ajouter une police depuis un fichier.</p>
  <p><em>{{save}}</em> n'écrit que les valeurs modifiées ; <em>{{discard_changes}}</em> abandonne ce qui n'est pas enregistré.</p>
</section>

<section id="game-menus">
  <h2>{{menus_editor_title}}</h2>
  <p>Modifiez l'apparence des menus que Ren'Py affiche pendant le jeu, en voyant chacun dans l'aperçu. L'éditeur modifie les mêmes fichiers que <a href="#gui">{{gui_editor_title}}</a> (<code>gui.rpy</code> et <code>options.rpy</code>). Ses onglets :</p>
  <ul>
    <li><strong>{{gui_tab_common}} :</strong> ce que partagent tous les menus : le fond et le calque par-dessus, les couleurs des boutons, les titres et libellés, et la position des boutons de navigation à gauche (vous pouvez aussi les faire glisser).</li>
    <li><strong>{{gui_tab_saveload}} :</strong> colonnes et lignes d'emplacements, leur taille (faites glisser le coin du premier), l'espacement, la taille de la capture, le texte et le fond des emplacements, et les boutons de page.</li>
    <li><strong>{{gui_tab_prefs}} :</strong> espacements, taille des libellés et curseurs (barre et poignée, qui peuvent aussi être dessinées avec « {{gui_image_generated}} »).</li>
    <li><strong>{{gui_tab_history}} :</strong> hauteur de chaque entrée, et position, largeur et alignement du nom et du texte. Faites glisser le nom, le texte, son bord droit ou le bord bas de l'entrée.</li>
    <li><strong>{{gui_tab_about}} :</strong> le texte de l'écran « À propos » (<code>gui.about</code> dans <code>options.rpy</code>). Une ligne vide commence un autre paragraphe.</li>
    <li><strong>{{gui_tab_confirm}} :</strong> le cadre des questions comme « Voulez-vous vraiment quitter ? » et le calque qui assombrit l'arrière-plan.</li>
  </ul>
  <p>Les images fonctionnent comme dans {{gui_editor_title}} : « {{gui_image_keep}} », « {{gui_image_own}} » ou « {{gui_image_generated}} », avec une copie de l'original dans <code>gui/editor_backup</code>. Les deux éditeurs peuvent être ouverts en même temps : chacun n'enregistre que ce qu'il a changé, sans défaire ce que l'autre a enregistré. La taille de la capture s'applique aux parties sauvegardées ensuite.</p>
  <h3>Sélectionner, déplacer et styliser</h3>
  <p>Cliquez sur une partie de l'aperçu (titre, navigation, bouton Retour, zone de contenu, emplacements, boutons de page, fenêtre de confirmation, menu rapide…) ou sur son nom dans le panneau <strong>{{gm_inspector}}</strong>. Les parties mobiles se déplacent à la souris ou avec les flèches (Maj : par 10) ; la zone de contenu et la fenêtre de confirmation se redimensionnent aussi par leur coin.</p>
  <ul>
    <li><strong>{{gm_layout}} :</strong> position exacte, direction (la navigation et le menu rapide peuvent être en colonne ou en ligne), espacement, et masquer le titre.</li>
    <li><strong>{{gm_buttons}} :</strong> changez le texte de chaque bouton de la navigation et du menu rapide, ou retirez-le.</li>
    <li><strong>{{gm_text}} :</strong> police, taille, couleurs normale / au survol / sélectionnée, gras, italique, espacement des lettres, contour et ombre.</li>
    <li><strong>{{gm_background}} :</strong> comme maintenant, aucun, dessiné (couleur, opacité, coins arrondis et bordure, aussi au survol) ou votre image par état, avec marges intérieures et largeur minimale.</li>
  </ul>
  <p><strong>Chaque bouton séparément.</strong> Dans la navigation et le menu rapide, cliquez sur un bouton (ou sur son crayon dans la liste) pour le modifier seul : son texte, le remplacer par une <strong>image</strong> (normale et au survol, avec sa taille), son propre style de texte et son fond, et <strong>{{gm_btn_own_position}}</strong>. Faites glisser un bouton dans l'aperçu et il sort du groupe : il reste là où vous le lâchez, pour placer chacun où vous voulez. Pour déplacer tout le groupe, utilisez la poignée qui apparaît à son coin (ou faites glisser l'espace entre les boutons). Décochez <strong>{{gm_btn_own_position}}</strong> pour remettre un bouton dans son groupe. Ce que vous ne changez pas dans un bouton reste comme le reste du groupe.</p>
  <p>Dans <strong>{{gm_section_global}}</strong> (onglet {{gui_tab_common}}), vous choisissez les <strong>transitions</strong> à l'ouverture, au changement et à la fermeture des menus, les <strong>sons</strong> de tous les boutons et votre propre <strong>curseur de souris</strong>.</p>
  <p>Tout est enregistré dans <code>game/game_menus_custom.rpy</code>, comme le menu principal dans <code>main_menu_custom.rpy</code>. Votre <code>screens.rpy</code> n'est pas modifié : au besoin (déplacer les emplacements, mettre la navigation en ligne, renommer des boutons…), le fichier contient une copie de cet écran de votre projet avec le changement. Supprimez le fichier et les menus habituels reviennent. Si un écran de votre <code>screens.rpy</code> a été très modifié, l'éditeur le signale et ne touche pas à cette partie.</p>
</section>

<section id="languages">
  <h2>{{tl_title}}</h2>
  <p>Publiez le roman dans d'autres langues avec le système de traduction de Ren'Py. Vous écrivez les scènes dans une langue, l'originale, et chaque langue ajoutée garde ses textes traduits dans <code>game/tl/&lt;langue&gt;/</code>. Ce qui n'est pas traduit s'affiche dans l'original : vous pouvez publier même s'il manque quelque chose.</p>
  <ol>
    <li><strong>{{tl_add}} :</strong> choisissez la langue et Ren'Py prépare tous les textes du roman à traduire (quelques secondes). Les textes propres à Ren'Py (Oui, Non, avertissements…) se remplissent seuls quand le SDK les a dans cette langue.</li>
    <li><strong>Traduisez dans la liste :</strong> l'original à gauche, la traduction à droite. Filtrez par <em>{{tl_filter_pending}}</em>, <em>{{tl_filter_done}}</em> ou <em>{{tl_filter_all}}</em>, choisissez une partie (chaque scène, ou <em>{{tl_strings}}</em>) ou cherchez un texte. Cliquez sur <em>{{mm_save}}</em> pour l'écrire.</li>
    <li><strong>{{tl_update}} :</strong> quand vous changez l'histoire, les nouvelles répliques sont ajoutées. Celles que vous avez modifiées deviennent <em>{{tl_filter_old}}</em> : en traduisant la nouvelle version, l'éditeur propose l'ancienne traduction si elles se ressemblent, puis vous pouvez supprimer les anciennes.</li>
    <li><strong>{{tl_test}} :</strong> ouvre le jeu directement dans cette langue.</li>
  </ol>
  <h3>Aides à la traduction</h3>
  <ul>
    <li><strong>{{tl_export}}</strong> crée un tableau (CSV) qui s'ouvre dans Excel, LibreOffice ou Google Sheets, pour un traducteur. Avec <strong>{{tl_import}}</strong>, les traductions de la colonne <em>translation</em> entrent dans la liste pour que vous les vérifiiez avant d'enregistrer.</li>
    <li><strong>{{tl_ai}}</strong> demande à l'agent du chat d'IA de traduire ce qui reste (ou la scène choisie) avec les outils de NovelBlocks. Chaque changement est consigné et peut être annulé.</li>
  </ul>
  <h3>{{tl_settings}}</h3>
  <ul>
    <li><strong>{{tl_source}}</strong> : la langue dans laquelle vous écrivez le roman.</li>
    <li><strong>{{tl_selector}}</strong> : ajoute aux Préférences un groupe de boutons pour changer de langue, avec le nom choisi pour chacune.</li>
    <li><strong>{{tl_start}}</strong> : l'original, la langue du système du joueur (si elle est traduite) ou une langue précise. Seulement la première fois : ensuite le jeu retient le choix du joueur.</li>
    <li><strong>{{tl_font}}</strong> par langue : le chinois, le japonais ou le coréen ont besoin d'une police avec leurs caractères.</li>
    <li><strong>{{tl_names}}</strong> : Ren'Py ne traduit que les noms écrits <code>Character(_("Nom"))</code> ; un bouton prépare ceux que vous avez, et les nouveaux personnages sont créés ainsi.</li>
  </ul>
  <p>Ces réglages sont enregistrés dans <code>game/languages_custom.rpy</code> ; votre <code>screens.rpy</code> n'est pas modifié.</p>
</section>

<section id="game-settings">
  <h2>{{game_settings}}</h2>
  <h3>{{game_tab_general}}</h3>
  <ul>
    <li><strong>{{game_name}}</strong> et <strong>{{game_version}}</strong> (<code>config.name</code> et <code>config.version</code>).</li>
    <li><strong>{{game_build_name}}</strong> (<code>build.name</code>) : sans espaces ni accents ; sert pour les fichiers créés à la compilation. Il suit le nom du jeu jusqu'à ce que tu le modifies à la main.</li>
    <li><strong>{{game_icon}} :</strong> choisis une image (de préférence carrée, 512×512 ou plus) et l'éditeur crée l'icône de la fenêtre et celles de Windows (<code>icon.ico</code>) et Mac (<code>icon.icns</code>).</li>
  </ul>
  <p>Le dossier des sauvegardes ne change pas avec le nom, pour que les joueurs ne perdent pas leurs parties lors d'une mise à jour.</p>
  <h3>{{patch}}</h3>
  <p>Voir <a href="#patch">Patchs</a>.</p>
</section>

<section id="checkpoints">
  <h2>Checkpoints : tester à partir d'un point</h2>
  <p>Un <strong>checkpoint</strong> permet de tester l'histoire à partir d'un point précis, avec les variables comme tu le souhaites, sans rejouer depuis le début.</p>
  <ol>
    <li>Dans n'importe quelle scène, ajoute le bloc <strong>Checkpoint</strong> (groupe <em>Tests</em> de la palette) juste avant l'endroit où tu veux commencer.</li>
    <li>Donne-lui un nom et les variables avec leur valeur, par exemple <code>amitie = 3</code> et <code>arme = Epee</code>. Les nombres et <code>True</code>/<code>False</code> restent tels quels ; le texte reçoit ses guillemets tout seul. L'éditeur trouve les variables de ton visual novel et les affiche en boutons : clique sur une pour l'ajouter avec sa valeur initiale. La valeur se choisit selon le type : une case pour les nombres (avec les valeurs de l'histoire), Oui/Non pour True/False et une liste des textes utilisés par l'histoire.</li>
    <li>Clique sur <strong>Tester d'ici</strong>. Si la scène a des modifications non enregistrées, l'éditeur l'enregistre d'abord. Le jeu s'ouvre juste au bloc suivant, avec ces variables.</li>
  </ol>
  <p>Dans le script, un checkpoint n'est qu'un commentaire (<code>## checkpoint: …</code>) : le jeu ne l'exécute pas et il n'est pas compilé. Il n'utilise aucun emplacement de sauvegarde de Ren'Py non plus.</p>
  <p>Dans la barre latérale, <strong>Checkpoints</strong> liste tous ceux du projet pour les tester ou les supprimer. Pour démarrer d'un checkpoint, il faut un bloc après lui dans la même scène.</p>
</section>

<section id="build">
  <h2>{{build_game}}</h2>
  <p><strong>{{build_game}}</strong> crée les fichiers que d'autres peuvent télécharger et jouer sans avoir Ren'Py. Choisis les systèmes :</p>
  <ul>
    <li><strong>{{build_pkg_win}}</strong> (.zip), <strong>{{build_pkg_linux}}</strong> (.tar.bz2) et <strong>{{build_pkg_mac}}</strong> (application compressée en .zip).</li>
    <li><strong>{{build_pkg_pc}} :</strong> un seul .zip pour les deux.</li>
    <li><strong>{{build_pkg_market}} :</strong> un .zip avec les trois systèmes, prêt à être envoyé sur une boutique.</li>
  </ul>
  <p>Choisis le dossier de destination et clique sur <em>{{build_start}}</em>. Tu vois la progression ; tu peux masquer la fenêtre pendant ce temps (tu seras prévenu à la fin) ou l'arrêter. À la fin, <em>{{build_open_folder}}</em> t'amène aux fichiers.</p>
  <p>Si ton roman a un patch, c'est aussi ici que tu choisis la version (voir <a href="#patch">Patchs</a>).</p>
  <h3>Android</h3>
  <p>Dans le même dialogue, tu peux cocher <strong>APK</strong> (pour tester sur un téléphone ou le distribuer toi-même, par exemple sur itch.io) et <strong>AAB</strong> (le format demandé par Google Play). La première fois, l'éditeur te guide en quatre étapes et télécharge ce qu'il faut pour toi :</p>
  <ol>
    <li><strong>Outils Android de Ren'Py (RAPT)</strong>, environ 60 Mo, dans ton dossier Ren'Py.</li>
    <li><strong>Java 21</strong>, environ 190 Mo, uniquement pour l'éditeur.</li>
    <li><strong>SDK Android</strong>, plusieurs centaines de Mo. Avant de l'installer, tu dois accepter les conditions de Google (tu peux les lire depuis le dialogue).</li>
    <li><strong>Clés de signature :</strong> écris ton nom ou celui de ton studio et clique sur <em>Créer</em>. Elles sont enregistrées dans le dossier du projet sous <code>android.keystore</code> et <code>bundle.keystore</code>.</li>
  </ol>
  <div class="man-note"><strong>Important :</strong> fais une sauvegarde des clés. Si tu les perds, tu ne pourras plus publier de mises à jour de ton application.</div>
  <p>Remplis ensuite les <strong>infos de l'application</strong> : nom, nom court (sous l'icône), <em>paquet</em> (par exemple <code>com.tonstudio.tonjeu</code> ; il ne peut plus changer après la publication), version, numéro de version (un entier qui doit augmenter à chaque mise à jour sur Google Play) et orientation. Elles sont enregistrées dans <code>android.json</code>.</p>
  <p>La première compilation Android prend du temps car elle télécharge d'autres outils ; les suivantes sont bien plus rapides.</p>
  <h3>Tester le jeu</h3>
  <p><strong>{{launch_project}}</strong>, dans la barre latérale, ouvre ton roman avec Ren'Py tel qu'il est enregistré. S'il y a des erreurs dans le code, Ren'Py les affiche au démarrage.</p>
</section>

<section id="patch">
  <h2>Patchs</h2>
  <p>Certains romans sortent sur des boutiques comme Steam sans une partie de leur contenu, et l'auteur propose ce contenu sur son site sous forme de <strong>patch</strong> que les joueurs ajoutent au jeu. L'éditeur prépare tout pour toi.</p>
  <h3>1. Activer le patch</h3>
  <p>Dans <strong>{{game_settings}} → {{patch}}</strong>, active <em>{{patch_enable}}</em>, donne-lui un nom et écris les instructions pour les joueurs (elles sont incluses dans le patch sous forme de fichier texte). À droite, tu vois ce que contient le patch et les problèmes éventuels.</p>
  <h3>2. Marquer le contenu du patch</h3>
  <ul>
    <li><strong>Bloc « {{block_patch}} »</strong> (groupe <em>{{block_group_patch}}</em> de la palette). Il a deux parties :
      <ul>
        <li><strong>{{patch_with}} :</strong> les blocs que seuls les joueurs avec le patch voient. Ils sont gardés à part, dans <code>game/patch/</code>.</li>
        <li><strong>{{patch_without}} :</strong> ce que voient les joueurs sans le patch (par exemple sur Steam). Peut rester vide : l'histoire continue simplement.</li>
      </ul>
      Pour enregistrer du contenu du patch, la scène doit avoir un <em>{{target_label}}</em>.</li>
    <li><strong>Images :</strong> avec <em>{{patch_choose_images}}</em>, tu marques celles qui ne vont que dans le patch. L'éditeur les déplace dans <code>images/patch/</code> avec leur déclaration. Les décocher les remet dans le jeu.</li>
  </ul>
  <p>L'aperçu de la scène affiche le sélecteur <strong>{{patch_without}} / {{patch_with}}</strong> pour voir les deux versions, et sur la carte les scènes avec du contenu de patch portent leur marque.</p>
  <h3>3. Compiler</h3>
  <p>Dans <strong>{{build_game}}</strong>, tu choisis :</p>
  <ul>
    <li><strong>{{build_patch_split}} :</strong> pour Steam. Le jeu sort sans le contenu du patch (même pas verrouillé) et le patch dans un .zip séparé, avec son contenu empaqueté et sans code lisible, plus les instructions.</li>
    <li><strong>{{build_patch_full}} :</strong> tout dans un même jeu, pour ton site ou itch.io.</li>
    <li><strong>{{build_patch_base}} :</strong> pour publier une mise à jour quand le patch n'a pas changé.</li>
  </ul>
  <p>Avant de compiler, l'éditeur vérifie que rien dans le jeu ne dépend du patch : par exemple une image du patch utilisée dans une scène normale, ou un saut vers une scène qui n'existe que dans le patch.</p>
  <h3>Pour les joueurs</h3>
  <p>Installer le patch, c'est décompresser le .zip dans le dossier du jeu (là où se trouve l'exécutable). Le jeu le détecte tout seul. Sur Mac, le dossier du jeu est dans l'application ; si tu publies pour Mac, explique-le dans les instructions.</p>
  <div class="man-note"><strong>Règles des boutiques :</strong> avant de publier sur Steam ou une autre boutique, vérifie ses règles sur le contenu ajouté en dehors de la boutique.</div>
</section>

<section id="settings">
  <h2>{{settings}} de l'éditeur</h2>
  <ul>
    <li><strong>{{theme}} :</strong> <em>{{theme_dark}}, {{theme_light}}, {{theme_oled}}</em> ou <em>{{theme_custom}}</em>. Avec le thème personnalisé, <em>{{custom_theme_edit}}</em> ouvre un éditeur où tu choisis les couleurs de l'interface et du code ; les changements s'affichent aussitôt. <em>{{custom_theme_reset}}</em> revient aux couleurs initiales et <em>{{cancel}}</em> annule les changements.</li>
    <li><strong>Mes thèmes :</strong> dans l'éditeur de couleurs, écris un nom et clique sur <em>Enregistrer le thème</em> pour garder les couleurs actuelles. Tes thèmes apparaissent dans les Réglages, sous le thème : clique sur l'un d'eux pour l'utiliser tout de suite. Le X de l'éditeur de couleurs le supprime.</li>
    <li><strong>{{language}} :</strong> espagnol, anglais, allemand, français, italien, portugais, russe, chinois simplifié, chinois traditionnel et japonais.</li>
    <li><strong>{{spellcheck}} :</strong> les langues dans lesquelles les textes de l'histoire sont vérifiés.</li>
    <li><strong>Ren'Py :</strong> l'installation utilisée, et le bouton pour la changer ou en installer une autre.</li>
    <li><strong>{{projects_dir}} :</strong> où sont créés les nouveaux projets.</li>
    <li><strong>{{claude_connection}} :</strong> voir la section suivante.</li>
    <li><strong>{{update_title}} :</strong> la version de l'éditeur et le bouton <em>{{update_check}}</em>. L'éditeur installé les cherche tout seul, les télécharge en arrière-plan et te prévient quand une est prête : elle s'installe avec <em>{{update_restart}}</em> ou à la prochaine fermeture de l'éditeur.</li>
  </ul>
</section>

<section id="claude">
  <h2>{{claude_connection}}</h2>
  <p>Si tu utilises <strong>Claude Code</strong> ou <strong>Claude Desktop</strong>, tu peux le connecter à l'éditeur et lui poser des questions sur ton roman avec tes propres mots : « quels choix y a-t-il au jour 2 ? », « montre-moi le début de cette scène », « ajoute une option à ce choix »… Cela fonctionne avec ton propre compte Claude, tant que l'éditeur est ouvert.</p>
  <h3>Chat dans l'éditeur</h3>
  <p>Le plus simple : clique sur <strong>Chat avec Claude</strong> dans la barre latérale et écris-lui comme à une personne. Il s'ouvre comme un panneau de plus, à placer où tu veux ou à laisser flottant. Rien à activer ni de commande à copier : le chat se connecte tout seul à ton visual novel.</p>
  <ul>
    <li>Il utilise <strong>Claude Code</strong> avec ton propre compte Claude, sans clés ni frais en plus. S'il manque, le panneau propose de l'installer avec l'installateur officiel puis de <em>se connecter</em> (ton navigateur s'ouvre).</li>
    <li>Pendant qu'il répond, tu vois ce qu'il consulte (« Lit la scène start… »). Le bouton d'arrêt l'interrompt.</li>
    <li>Par sécurité, dans le chat Claude ne peut utiliser que les outils de l'éditeur : il n'exécute pas de programmes et ne modifie pas de fichiers de lui-même. Tout ce qu'il change peut être annulé dans <em>Modifications de Claude</em>.</li>
    <li>Chaque projet garde sa conversation et reprend où tu l'as laissée ; <em>Nouvelle conversation</em> en commence une autre.</li>
    <li><strong>Conversations</strong> affiche les précédentes de ce projet avec leur date : clique sur l'une pour l'ouvrir et reprendre où tu en étais (Claude se souvient de ce qui a été dit), ou supprime-la avec la corbeille. <em>Nouvelle conversation</em> garde l'actuelle dans la liste et en commence une autre.</li>
    <li><strong>Scène ouverte :</strong> sous la zone de texte, <em>Avec la scène</em> envoie aussi la scène ouverte, pour que Claude l'ait sous les yeux. Clique dessus pour l'enlever ou la remettre.</li>
  <li><strong>Demander avant de modifier :</strong> avec cette case cochée, Claude te demande dans le chat avant chaque modification du visual novel et te montre ce qu'il va écrire. Clique sur <em>Autoriser</em> ou <em>Refuser</em>. La lecture ne demande pas d'autorisation.</li>
  <li><strong>Modifications de ton visual novel :</strong> après chaque réponse qui modifie quelque chose, une carte liste les modifications. <em>Voir les modifications</em> montre l'avant et l'après (ajouts en vert, suppressions en rouge) et <em>Annuler</em> remet tout comme avant.</li>
  <li><strong>Modifier, copier et réessayer :</strong> survole un de tes messages et clique sur le crayon pour le modifier et le renvoyer ; la conversation reprend à partir de ce point. Sur les réponses de Claude, le bouton copier les copie, et si quelque chose échoue, <em>Réessayer</em> renvoie ton dernier message.</li>
    <li><strong>Agent IA :</strong> en haut du chat, tu choisis à qui parler : <em>Claude</em> (avec ton abonnement Claude), <em>Gemini</em> (gratuit avec ton compte Google), <em>OpenCode</em> (gratuit, sans compte, avec ses modèles gratuits) ou <em>Codex</em> (avec ton abonnement ChatGPT). Chaque conversation reste avec l'agent avec lequel elle a commencé. S'il faut l'installer ou se connecter, le chat te l'indique avec un bouton ; Gemini, OpenCode et Codex ont besoin de Node.js pour s'installer.</li>
  <li>Avec n'importe quel agent, le visual novel ne se modifie qu'avec les outils de l'éditeur : l'agent n'exécute pas de commandes et n'écrit pas de fichiers lui-même, et tout peut être annulé.</li>
    <li><strong>Images :</strong> collez une image dans la zone de texte (Ctrl+V), glissez-la dans le chat ou cliquez sur le bouton image pour l'envoyer avec votre message, par exemple une capture de votre jeu ou un croquis. Jusqu'à 6 par message ; les très grandes sont réduites automatiquement. Claude les voit toujours ; Gemini, OpenCode et Codex, si l'agent accepte les images (sinon, il vous le dit).</li>
  </ul>
  <h3>L'activer</h3>
  <ol>
    <li>Dans <strong>{{settings}} → {{claude_connection}}</strong>, coche <em>{{claude_enable}}</em>. Elle est désactivée par défaut.</li>
    <li><strong>Claude Code :</strong> clique sur <em>{{claude_copy_command}}</em> et exécute-la une fois dans un terminal.</li>
    <li><strong>Claude Desktop :</strong> clique sur <em>{{claude_desktop_add}}</em> (l'éditeur garde d'abord une copie de sa configuration) et redémarre Claude Desktop.</li>
  </ol>
  <p>L'état indique si Claude est connecté et combien de requêtes il a faites. La connexion n'accepte que les programmes de ton propre ordinateur qui ont la clé. <em>{{claude_new_key}}</em> invalide l'ancienne (il faudra relancer la commande de Claude Code) et <em>{{claude_port}}</em> te permet de changer de port si un autre programme utilise le même.</p>
  <h3>Ce que Claude peut faire</h3>
  <ul>
    <li><strong>Consulter :</strong> le projet, la carte de l'histoire, le code de n'importe quel label ou fichier, les personnages, images et sons, les variables, les réglages de l'interface et une vérification des problèmes (sauts vers des labels inexistants, images ou sons manquants…).</li>
    <li><strong>Modifier :</strong> écrire ou modifier des labels et fichiers, ajouter des personnages, décors, illustrations et variables, et changer l'interface ou le nom et la version du jeu.</li>
    <li><strong>Voir et montrer :</strong> obtenir une image de n'importe quel moment d'une scène, ouvrir un label dans l'éditeur ou sur la carte, et lancer le jeu.</li>
  </ul>
  <h3>Modifications de Claude et annulation</h3>
  <p>Avant chaque modification, l'éditeur garde une copie des fichiers concernés et la note dans <strong>{{claude_changes}}</strong> (dans la même section des {{settings}}). De là, tu peux <strong>annuler</strong> n'importe quelle modification ; si le fichier a été modifié ensuite, il te prévient d'abord. Une notification apparaît à chaque modification de Claude, et s'il modifie le label ouvert, l'éditeur le recharge (ou te demande quelle version garder si tu avais des modifications non enregistrées).</p>
</section>

<section id="git">
  <h2>Git et GitHub</h2>
  <p>Avec <strong>Git et GitHub</strong> (dans la barre latérale), tu gardes des versions de ton visual novel et tu le mets sur GitHub, comme avec GitHub Desktop. Il utilise le Git installé sur ton ordinateur ; la première fois que tu envoies, Git ouvre une fenêtre pour te connecter à GitHub. L'éditeur ne voit jamais ton mot de passe.</p>
  <ul>
    <li><strong>Changements :</strong> les fichiers modifiés depuis le dernier commit. Clique sur l'un d'eux pour voir ce qui a changé (ajouts en vert, suppressions en rouge ; pour les images, avant et après). Coche ceux à garder, écris un résumé et clique sur <em>Commit</em>. Un clic droit permet de jeter les changements d'un fichier.</li>
    <li><strong>Historique :</strong> tous les commits, avec ce qui a changé dans chacun. Le dernier, tant qu'il n'est pas sur GitHub, peut être <em>annulé</em> : ses changements reviennent dans la liste.</li>
    <li><strong>Branches :</strong> clique sur la branche actuelle pour en changer, en créer une (écris son nom et clique sur <em>Nouvelle branche</em>), faire le merge d'une autre dans l'actuelle ou la supprimer. Si tu as des changements en changeant de branche, tu choisis de les emmener ou de les laisser de côté dans la branche où tu étais.</li>
    <li><strong>Synchroniser :</strong> le bouton à côté de la branche fait ce qu'il faut : <em>Publier</em>, <em>Push</em> de tes commits, <em>Pull</em> de ceux de GitHub ou <em>Fetch</em> pour voir s'il y a de nouveaux commits. Pull, Push, Merge et Fetch gardent leur nom GitHub dans toutes les langues.</li>
    <li><strong>Conflits :</strong> si un fichier a changé dans les deux branches lors d'un merge, choisis la version qui reste et clique sur <em>Terminer le merge</em>.</li>
    <li><strong>Merge :</strong> clique sur le bouton de merge dans la barre du panneau (ou <em>Merge d'une autre branche dans…</em> dans le menu des branches) et choisis la branche dont tu veux ajouter les commits à l'actuelle, y compris celles qui ne sont que sur GitHub.</li>
    <li><strong>.gitignore :</strong> en créant le dépôt, l'éditeur demande si tu veux un <code>.gitignore</code> pour Ren'Py (pour ne pas envoyer les fichiers que Ren'Py crée seul, les sauvegardes, les journaux ni les compilations), ou si tu en as déjà un ou l'écriras toi-même. S'il manque des règles à ton <code>.gitignore</code>, ou si des fichiers exclus sont encore gardés dans Git (comme les <code>.rpyc</code>), le panneau te le signale et le corrige d'un clic.</li>
  </ul>
  <h3>Mettre ton visual novel sur GitHub pour la première fois</h3>
  <ol>
    <li>Si le projet n'utilise pas encore Git, clique sur <em>Créer le dépôt</em> et fais ton premier commit.</li>
    <li>Clique sur <em>Créer le dépôt sur GitHub</em>, crée-le vide et copie son adresse.</li>
    <li>Colle-la dans le panneau et clique sur <em>Relier et envoyer</em>.</li>
  </ol>
  <p>Tu peux aussi <em>Cloner</em> un dépôt GitHub : il est téléchargé et ouvert dans l'éditeur. Quand tu changes de branche ou récupères des changements, l'éditeur relit les fichiers ; si la scène ouverte a des changements non enregistrés, il te prévient avant.</p>
</section>

<section id="files">
  <h2>Fichiers créés par l'éditeur</h2>
  <table>
    <tr><th>Fichier ou dossier</th><th>À quoi il sert</th></tr>
    <tr><td><code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code></td><td>Déclarations des personnages et des images</td></tr>
    <tr><td><code>animations.rpy</code>, <code>positions.rpy</code>, <code>audio.rpy</code></td><td>Animations, positions et audio</td></tr>
    <tr><td><code>gui/main_menu_custom/</code> et son <code>.rpy</code></td><td>Le menu principal personnalisé</td></tr>
    <tr><td><code>gui/editor_backup/</code></td><td>Les images d'origine de l'interface avant tes changements</td></tr>
    <tr><td><code>fonts/</code></td><td>Les polices ajoutées, avec leur licence</td></tr>
    <tr><td><code>patch_support.rpy</code>, <code>patch/</code>, <code>images/patch/</code></td><td>Le patch (si activé)</td></tr>
    <tr><td><code>.renpy-editor/</code> (à côté de <code>game</code>)</td><td>Réglages du patch (à garder dans Git). Non inclus dans le jeu. Les copies des modifications de Claude sont gardées à part, dans le dossier de données de NovelBlocks sur ton ordinateur.</td></tr>
  </table>
</section>

<section id="report">
  <h2>{{report_title}}</h2>
  <p>Si quelque chose ne marche pas ou te manque, clique sur <strong>{{report_button}}</strong> dans la barre latérale. Ton message arrive directement à l'auteur de l'éditeur.</p>
  <ul>
    <li>Choisis <strong>{{report_kind_bug}}</strong> ou <strong>{{report_kind_idea}}</strong>, donne un titre et explique en détail. Pour un problème, il est très utile de dire ce que tu faisais, ce que tu attendais et ce qui s'est passé.</li>
    <li><strong>{{report_email}}</strong> : seulement pour pouvoir te répondre.</li>
    <li><strong>{{report_tech}}</strong> ajoute la version de l'éditeur, le système et la langue. Avant l'envoi, tu vois exactement ce qui est inclus ; ton roman et tes fichiers ne sont jamais envoyés.</li>
    <li><strong>{{report_via}}</strong> <em>{{report_via_email}}</em>, il arrive directement à l'auteur, sans compte. Si tu préfères GitHub, choisis <em>{{report_via_github}}</em> : une issue publique déjà remplie s'ouvre dans le navigateur, et tu la publies avec ton compte.</li>
  </ul>
  <p>Sans connexion, tu peux utiliser <em>{{report_copy}}</em> pour l'envoyer autrement.</p>
</section>

<section id="troubleshooting">
  <h2>Problèmes fréquents</h2>
  <dl>
    <dt>« {{renpy_required_title}} » ou le jeu ne se lance pas</dt>
    <dd>Vérifie dans {{settings}} → Ren'Py que le chemin pointe vers ton <code>renpy.exe</code>, ou utilise <em>{{renpy_change_or_install}}</em>.</dd>
    <dt>Un personnage ou un décor n'apparaît pas dans les sélecteurs</dt>
    <dd>Il doit être déclaré dans la fenêtre <a href="#declarations">{{declarations}}</a> (ou dans les fichiers de déclarations de l'éditeur).</dd>
    <dt>L'aperçu affiche un cadre avec le nom d'une image</dt>
    <dd>Cette image n'est pas déclarée ou son fichier n'existe pas. La carte et la vérification de Claude aident aussi à trouver ces cas.</dd>
    <dt>Je ne trouve pas une police installée</dt>
    <dd>Seules les polices sous licence libre apparaissent, car elles sont copiées dans le jeu. Cherches-en une semblable dans Google Fonts.</dd>
    <dt>J'ai perdu des modifications d'un label</dt>
    <dd>{{save_to_file}} remplace le contenu du label cible. Si c'est Claude qui l'a modifié, tu peux annuler dans <em>{{claude_changes}}</em>.</dd>
  </dl>
</section>
`
};
