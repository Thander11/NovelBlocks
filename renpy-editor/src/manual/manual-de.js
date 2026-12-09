// NovelBlocks — Benutzerhandbuch (Deutsch). {{key}} = Text der Oberfläche
(window.MANUALS = window.MANUALS || {}).de = {
  title: 'Handbuch zu NovelBlocks',
  search: 'Im Handbuch suchen',
  contents: 'Inhalt',
  noResults: 'Kein Abschnitt enthält diesen Text.',
  html: `
<section id="intro">
  <h2>Willkommen</h2>
  <p>NovelBlocks ist ein visueller Editor für Visual Novels mit <a href="https://www.renpy.org" target="_blank" rel="noopener">Ren'Py</a>. Statt den gesamten Code von Hand zu schreiben, baust du jede Szene aus <strong>Blöcken</strong> (Dialoge, Hintergrundwechsel, Figuren, die kommen und gehen, Entscheidungen…) und der Editor schreibt den Ren'Py-Code für dich. Der Code ist jederzeit sichtbar, wenn du willst, und du kannst ihn direkt bearbeiten.</p>
  <p>Der Editor arbeitet mit den Dateien deines Ren'Py-Projekts: Was du hier speicherst, ist ein normales Projekt, das du auch mit dem Ren'Py-Launcher oder einem beliebigen Texteditor öffnen kannst.</p>
  <p><strong>Gerade erst angefangen?</strong> Klicke in der Seitenleiste auf <em>{{tut_button}}</em>: eine mit NovelBlocks erstellte Visual Novel, in der Professor Sloth fragt, was du wissen willst, und es erklärt. Du kannst sie spielen oder im Editor öffnen, um zu sehen, wie jeder Teil gemacht ist (vorerst nur auf Spanisch).</p>
  <div class="man-note"><strong>Code-Wörter.</strong> Namen aus dem Ren'Py-Code (<code>label</code>, <code>jump</code>, <code>call</code>, <code>Solid</code>…) bleiben in allen Sprachen gleich, damit sie zu dem passen, was du im Code siehst.</div>
  <p>NovelBlocks ist ein unabhängiges, inoffizielles Werkzeug: Es ist nicht mit dem Ren'Py-Projekt verbunden oder von ihm unterstützt. Danksagungen und Lizenzen findest du unter <em>Einstellungen → Über und Danksagungen</em>.</p>
</section>

<section id="start">
  <h2>Erste Schritte</h2>
  <h3>Was du brauchst</h3>
  <p>Um das <strong>Spiel zu testen</strong>, <strong>neue Projekte zu erstellen</strong> und es zu <strong>erstellen (bauen)</strong>, brauchst du Ren'Py (das SDK) auf deinem Computer. Findet der Editor es nicht, bietet er drei Möglichkeiten an:</p>
  <ul>
    <li><strong>Ren'Py 8.3.4 herunterladen und installieren (empfohlen):</strong> lädt die mit NovelBlocks getestete Version von renpy.org herunter (etwa 155 MB), prüft, dass die Datei nicht beschädigt ist, und installiert sie im gewählten Ordner. Du kannst auch die neueste Version installieren, auch wenn sie nicht getestet ist.</li>
    <li><strong>Versionen:</strong> Unter <em>Einstellungen → Ren'Py</em> siehst du, welche Version der Editor verwendet und ob es die getestete ist. Macht eine neue Ren'Py-Version Probleme, öffne <em>Ändern oder installieren</em>: Dort stehen die Ren'Py-Versionen auf deinem Computer, und mit <em>Verwenden</em> wechselst du zurück zu 8.3.4. Eine Installation entfernt nie vorhandene Versionen.</li>
    <li><strong>{{renpy_go_website}}</strong>, um es selbst herunterzuladen.</li>
    <li><strong>{{renpy_select_existing}}:</strong> du wählst die Datei <code>renpy.exe</code> deiner Installation.</li>
  </ul>
  <p>Du kannst das jederzeit unter <a href="#settings">{{settings}}</a> → Ren'Py → <em>{{renpy_change_or_install}}</em> ändern.</p>
  <h3>Der Hauptbildschirm</h3>
  <ul>
    <li><strong>Seitenleiste (links):</strong> die Bereiche des Editors (<em>{{map_button}}, {{nav_scenes}}, {{declarations}}</em>), die Gruppe <strong>{{nav_interface}}</strong> (<em>{{main_menu_button}}, {{gui_editor_title}}, {{menus_editor_title}}</em>), die Projektaktionen (<em>{{open_project}}, {{new_project}}, {{game_settings}}, {{tl_title}}, {{build_game}}</em>) und unten <em>{{launch_project}}</em>, dieses <em>{{manual}}</em> und die <em>{{settings}}</em> des Editors. Darunter steht der Ordner des geöffneten Projekts.</li>
    <li><strong>Kopfzeile:</strong> die aktive <code>.rpy</code>-Datei, das <em>{{target_label}}</em>, das Menü <em>{{panels_show}}</em> zur Auswahl der Bereiche, <em>{{clear_all}}</em> und <em>{{save_to_file}}</em>.</li>
    <li><strong>Arbeitsbereich:</strong> die Dateiliste, die Blockpalette, die Blockliste der Szene, die Szenenvorschau und die Codevorschau.</li>
  </ul>
  <p>Die Seitenleiste lässt sich mit dem Knopf neben dem Namen des Editors oder mit <kbd>Strg</kbd>+<kbd>B</kbd> <strong>einklappen</strong>, um mehr Platz zu haben. Eingeklappt erscheint sie, wenn du die Maus an den linken Fensterrand bewegst, und verschwindet wieder, wenn du sie wegbewegst. Solange sie ausgefahren ist, heftet die Schaltfläche <strong>Anheften</strong> sie wieder fest links an.</p>
  <p><strong>Panels nach deinem Geschmack.</strong> Dateien, Block hinzufügen, Blöcke der Szene, Szenenvorschau, Codevorschau und das Handbuch sind Panels: Ziehe ihren Reiter an einen Rand oder auf ein anderes Panel, um es dort abzulegen oder als Reiter zu gruppieren, und ziehe die Grenze zwischen Panels, um die Größe zu ändern. Die Schaltfläche in der Ecke macht ein Panel <em>schwebend</em> (ein Fenster über dem Rest) oder <em>dockt</em> es wieder an. Das <em>X</em> des Reiters schließt es, und das Menü <em>Anzeigen</em> öffnet es wieder oder <em>setzt das Layout zurück</em>. Der Editor merkt sich, wie du es lässt. Das Handbuch öffnet sich nicht beim Start: Es erscheint als Fenster über seinen Knopf (oder F1) und schließt sich mit dem X auf seinem Reiter.</p>
  <div class="man-tip"><strong>Tipp:</strong> Drücke jederzeit <kbd>F1</kbd>, um dieses Handbuch zu öffnen.</div>
</section>

<section id="projects">
  <h2>Projekte</h2>
  <h3>Ein Projekt öffnen</h3>
  <p>Klicke auf <strong>{{open_project}}</strong> und wähle den Ordner deines Spiels (den, der den Ordner <code>game</code> enthält) oder direkt den Ordner <code>game</code>. Der Editor merkt sich das letzte Projekt und öffnet es beim nächsten Mal automatisch.</p>
  <p>Beim Öffnen legt der Editor an, was ihm fehlt: die Ordner <code>audio</code>, <code>images/characters</code>, <code>images/backgrounds</code>, <code>images/scenes</code> und <code>images/expressions</code> sowie die Dateien für die Deklarationen (<code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code>, <code>animations.rpy</code>, <code>positions.rpy</code> und <code>audio.rpy</code>). Deine anderen Dateien bleiben unberührt.</p>
  <p>Sind Bilder in Ordnern mit anderen Namen deklariert, fragt der Editor, ob er sie in die englischen Ordner verschieben und die Pfade in den <code>.rpy</code>-Dateien anpassen soll. Du kannst ablehnen.</p>
  <h3>Ein neues Projekt erstellen</h3>
  <p>Klicke auf <strong>{{new_project}}</strong>, gib einen Namen ein, wähle die <strong>Auflösung</strong> (1920×1080 ist ein guter Mittelweg) und die <strong>Farben der Oberfläche</strong> des Spiels. Das Projekt wird mit Ren'Py in deinem <em>{{projects_dir}}</em> erstellt (ist keiner festgelegt, fragt der Editor danach) und automatisch geöffnet.</p>
  <h3>Änderungen außerhalb des Editors</h3>
  <p>Bearbeitest du eine <code>.rpy</code>-Datei mit einem anderen Programm (oder ändert Claude sie, siehe <a href="#claude">{{claude_connection}}</a>), bemerkt der Editor das und lädt die Projektdaten neu.</p>
</section>

<section id="declarations">
  <h2>{{declarations}}: Figuren, Bilder und mehr</h2>
  <p>Das Fenster <strong>{{declarations}}</strong> enthält alles, was die Geschichte verwendet: Figuren, ihre Bilder, Hintergründe… Was du hier hinzufügst, erscheint danach in den Auswahllisten der Blöcke. Es hat diese Reiter:</p>
  <ul>
    <li><strong>{{tab_characters}}:</strong> Jede Figur hat einen <em>{{char_id}}</em> (den Namen im Code), einen <em>{{char_name}}</em>, die Farbe des Namens und die Kennung ihrer Ausdrücke.</li>
    <li><strong>{{tab_sprites}}:</strong> die Bilder jeder Figur, nach Typ geordnet (zum Beispiel ein Outfit). Sie heißen <code>figur_typ_kennung</code> (z. B. <code>Ryu_hunter_1</code>). Du kannst einzelne Bilder hinzufügen oder mit <em>{{add_batch}}</em> viele auf einmal.</li>
    <li><strong>{{tab_expressions}}:</strong> die Seitenbilder (side images), die den Dialog begleiten.</li>
    <li><strong>{{tab_backgrounds}}</strong> und <strong>{{tab_scenes}}:</strong> die Hintergründe der Orte und die Illustrationen (CGs) besonderer Momente.</li>
    <li><strong>{{tab_animations}}</strong> und <strong>{{tab_positions}}:</strong> die <code>transform</code>s und Positionen, die du beim Anzeigen von Figuren nutzen kannst.</li>
    <li><strong>Positionen visuell:</strong> Der Reiter Positionen zeigt eine Bühne mit dem Hintergrund und der Figur deiner Wahl und all deinen Positionen als Hilfslinien. Zieh die Figur in jede Richtung (oder nutze die Pfeiltasten), um die Position festzulegen, und klicke auf <em>Speichern</em>, um sie in <code>positions.rpy</code> zu schreiben; <em>Zur gespeicherten zurück</em> macht Ungespeichertes rückgängig. Verschiebst du eine bildschirmhohe Figur nach oben oder unten, gibt die Position an, wo ihre Füße stehen (<code>ypos</code> mit <code>yanchor=1.0</code>), da <code>yalign</code> sie nicht bewegen könnte. <em>Neue Position</em> erstellt eine, der Papierkorb löscht sie (mit Warnung, wenn eine Szene sie nutzt), und die von Ren'Py (<code>left</code>, <code>center</code> …) lassen sich als Ausgangspunkt kopieren.</li>
    <li><strong>Effekte:</strong> Im Reiter Effekte erstellst du eigene Effekte für Figuren und Hintergründe (Wackeln, Unschärfe, Herzschlag, Schweben, Sepia, Nacht …), mit einer Vorschau, die sie abspielt. Ein Effekt besteht aus Schritten: <em>Beim Erscheinen</em> (wie es direkt beim Erscheinen aussieht) oder <em>Plötzliche Änderung</em>, <em>Animation</em> (mit Verlauf und Dauer) oder <em>Pause</em>, jeweils mit den gewünschten Eigenschaften (Deckkraft, Unschärfe, Zoom, Drehung, Versatz, Sättigung, Helligkeit, Kontrast, Farbton, Tönung oder Position), und er kann sich wiederholen. Beginne mit einer Vorlage oder von Grund auf; Änderungen landen beim Klick auf <em>Speichern</em> in <code>animations.rpy</code>. Zum Verwenden fügst du sie in den Blöcken Sprite zeigen, Mehrere zeigen und Szenenwechsel einzeln im Feld <em>Effekte</em> hinzu (sie stehen in einer Liste, in der Reihenfolge, in der sie wirken, jeder mit einem ✕ zum Entfernen): Die Szenenvorschau spielt sie ab.</li>
    <li><strong>Variablen:</strong> was sich die Geschichte merkt (die Freundschaft mit einer Figur, die gewählte Waffe…). Gib Name, Typ (<em>Zahl</em>, <em>Ja oder nein</em> oder <em>Text</em>), Anfangswert und auf Wunsch eine Beschreibung an; der Editor schreibt die <code>default</code>-Zeile für dich in <code>variables.rpy</code>. Die Liste zeigt alle Variablen deiner Novel, wo sie stehen und wie oft sie verwendet werden, und weist auf solche hin, die ohne Deklaration verwendet werden. <em>Zwischen Spieldurchläufen merken</em> speichert sie als <code>persistent</code> (z. B. für freigeschaltete Extras).</li>
  </ul>
  <p>In <code>characters.rpy</code> hat jede Figur ihren eigenen Block: <code># Name</code>, ihr <code>define</code> und darunter ihre Sprites, nach Typ gruppiert mit <code>## Name Typ</code>. Neue Figuren werden alphabetisch hinter den vorhandenen eingeordnet (wenn du die Hauptfiguren an den Anfang gestellt hast, bleiben sie dort), und als <em>unbekannt</em> markierte kommen in den Abschnitt <code># Unknown</code> am Anfang.</p>
  <p>Beim Löschen fragt der Editor, ob auch die Bilddatei gelöscht oder behalten werden soll.</p>
</section>

<section id="scenes">
  <h2>{{nav_scenes}}: der Block-Editor</h2>
  <p>Das ist der Hauptbereich. Eine Szene ist ein Ren'Py-<code>label</code>, und ihr Inhalt ist eine Liste von Blöcken.</p>
  <h3>Dateien und Ziel-label</h3>
  <ul>
    <li>Im Bereich <strong>{{panel_files}}</strong> wählst du die aktive <code>.rpy</code>-Datei. <strong>+</strong> erstellt eine neue Datei.</li>
    <li>Unter <strong>{{target_label}}</strong> wählst du das label, das du bearbeiten willst: Der Editor lädt seine Blöcke. Wählst du <em>{{end_of_file}}</em>, wird beim Speichern etwas Neues ans Ende der Datei angefügt.</li>
  </ul>
  <h3>Blöcke hinzufügen und anordnen</h3>
  <p>Die Palette <strong>{{palette_title}}</strong> gruppiert die Blöcke nach Farben: <em>{{block_group_text}}, {{block_group_scene}}, {{block_group_flow}}, {{block_group_audio}}, {{block_group_advanced}}</em> (und <em>{{block_group_patch}}</em>, wenn du ihn aktiviert hast). Ein Klick öffnet das Formular; der neue Block kommt <strong>unter den ausgewählten Block</strong>.</p>
  <p>Klicke auf einen Block, um ihn auszuwählen: Seine Aktionen erscheinen (<em>{{btn_edit}}, {{btn_duplicate}}, {{btn_duplicate_end}}, {{btn_move_up}}, {{btn_move_down}}, {{btn_delete}}</em>) und die Vorschau zeigt die Szene in diesem Moment. Doppelklick zum Bearbeiten. Du kannst Blöcke auch ziehen, um sie neu anzuordnen.</p>
  <p>Um ihn woanders einzufügen: <strong>Ziehe</strong> den Blocktyp aus der Palette an die gewünschte Stelle (eine Linie zeigt, wo er landet), oder fahre mit der Maus zwischen zwei Blöcke und klicke auf das erscheinende <strong>+</strong>, um zu wählen, welcher Block dort hinkommt.</p>
  <table>
    <tr><th>Taste</th><th>Aktion</th></tr>
    <tr><td><kbd>↑</kbd> <kbd>↓</kbd></td><td>Vorherigen oder nächsten Block auswählen</td></tr>
    <tr><td><kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></td><td>Block nach oben oder unten verschieben</td></tr>
    <tr><td><kbd>Enter</kbd></td><td>Block bearbeiten</td></tr>
    <tr><td><kbd>Entf</kbd></td><td>Block löschen (mit Rückfrage)</td></tr>
  </table>
  <h3>Speichern</h3>
  <p><strong>{{save_to_file}}</strong> schreibt die Blöcke in die aktive Datei: Gibt es ein Ziel-label, <strong>ersetzt es dessen gesamten Inhalt</strong> (nach Rückfrage); sonst wird ans Ende angefügt. <strong>{{clear_all}}</strong> leert die Blockliste, ohne die Datei zu ändern.</p>
  <p>Hast du ungespeicherte Änderungen und wechselst label oder Datei, warnt dich der Editor, bevor sie verloren gehen.</p>
  <h3>Bereiche</h3>
  <p>Mit <strong>{{panels_show}}</strong> wählst du, welche Bereiche zu sehen sind: <em>{{panel_files}}, {{panel_palette}}, {{panel_preview}}</em> und <em>{{panel_code}}</em>. Die Größe änderst du, indem du die Ränder ziehst; ein Doppelklick auf einen Rand stellt die Anfangsgröße wieder her. Der Editor merkt sich deine Aufteilung.</p>
  <h3>Tastenkürzel</h3>
  <ul>
    <li><kbd>Strg</kbd>+<kbd>C</kbd> kopiert den ausgewählten Block, <kbd>Strg</kbd>+<kbd>X</kbd> schneidet ihn aus; <kbd>Strg</kbd>+<kbd>V</kbd> fügt ihn direkt unter dem ausgewählten Block ein. Mit dem <strong>+</strong> zwischen den Blöcken kannst du ihn auch in jede Lücke einfügen.</li>
    <li><kbd>Strg</kbd>+<kbd>Z</kbd> macht die letzten Änderungen der Szene rückgängig (auch Erstellen, Löschen oder Verschieben von Blöcken), <kbd>Strg</kbd>+<kbd>Y</kbd> stellt sie wieder her.</li>
    <li><kbd>Strg</kbd>+<kbd>S</kbd> speichert die Szene.</li>
    <li>Mehrere Blöcke auswählen: <kbd>Strg</kbd>+Klick fügt einen hinzu oder entfernt ihn, <kbd>Umschalt</kbd>+Klick wählt alle zwischen zwei Blöcken, <kbd>Umschalt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> erweitert die Auswahl und <kbd>Strg</kbd>+<kbd>A</kbd> wählt alle (<kbd>Esc</kbd> hebt sie auf). Oben erscheint eine Leiste zum Kopieren, Ausschneiden, Duplizieren oder Löschen, und die Tastenkürzel wirken auf alle.</li>
  </ul>
  <p>Während du in einem Feld oder im Code schreibst, funktionieren diese Tasten dort wie gewohnt.</p>
</section>

<section id="blocks">
  <h2>Blocktypen</h2>
  <h3>{{block_group_text}}</h3>
  <ul>
    <li><strong>{{block_dialogue}}:</strong> was eine Figur sagt. Du kannst einen seitlichen <em>Ausdruck</em> für diesen Moment wählen und ihn als <em>Gedanken</em> markieren (kursiv zwischen &lt;&lt; &gt;&gt;).</li>
    <li><strong>{{block_narration}}:</strong> Text des Erzählers, ohne Namen.</li>
  </ul>
  <h3>{{block_group_scene}}</h3>
  <ul>
    <li><strong>{{block_scene}}:</strong> zeigt einen Hintergrund oder eine Illustration (<code>scene</code>) und entfernt alle Figuren. Du kannst einen Übergang (<code>with</code>) und Effekte hinzufügen, etwa Unschärfe (<code>blur</code>).</li>
    <li><strong>{{block_show}}:</strong> lässt eine Figur erscheinen (<code>show</code>). Du wählst das Bild, die Position oder Animation (<code>at</code>), den Übergang, ob sie hinter einem anderen Bild steht (<code>behind</code>), ob sie gespiegelt ist (<code>xflip</code>) und ihre Effekte, etwa Unschärfe (<code>blur</code>).</li>
    <li><strong>{{block_show_multi}}:</strong> mehrere Figuren gleichzeitig, mit einem gemeinsamen Übergang.</li>
    <li><strong>{{block_hide}}</strong> und <strong>{{block_hide_multi}}:</strong> entfernen Figuren vom Bildschirm (<code>hide</code>). Der Editor schlägt die vor, die laut den vorherigen Blöcken zu sehen sind.</li>
    <li><strong>{{block_solid}}:</strong> eine einfarbige Ebene (zum Beispiel ein Abblenden nach Schwarz oder eine Tönung), mit Deckkraft.</li>
  </ul>
  <h3>{{block_group_flow}}</h3>
  <ul>
    <li><strong>{{block_menu}}:</strong> ein Auswahlmenü (<code>menu</code>). Jede Option kann zu einem label springen (<code>jump</code>), es aufrufen (<code>call</code>), Code ausführen oder eigene Blöcke enthalten. Du kannst eine Figur neben den Optionen zeigen und die Optionen links wie eine Gedankenblase anordnen.</li>
    <li><strong>{{block_condition}}:</strong> Blöcke, die nur ausgeführt werden, wenn eine Bedingung erfüllt ist (<code>if</code>), mit optionalem <code>elif</code> und <code>else</code>. Beispiel: <code>freundschaft &gt;= 3 and not gestanden</code>.</li>
    <li><strong>{{block_jump}}:</strong> springt zu einem anderen label und kehrt nicht zurück.</li>
    <li><strong>{{block_call}}:</strong> geht zu einem anderen label und kehrt hierher zurück, wenn dieses mit <code>return</code> endet. Praktisch für Teile, die sich an mehreren Stellen wiederholen.</li>
    <li><strong>{{block_label}}:</strong> erstellt ein neues label, direkt danach oder am Ende der Datei.</li>
    <li><strong>{{block_pause}}:</strong> wartet einige Sekunden oder, wenn leer, bis der Spieler klickt.</li>
  </ul>
  <h3>{{block_group_audio}}</h3>
  <ul>
    <li><strong>{{block_music}}:</strong> Musik abspielen (<code>play</code>), einreihen (<code>queue</code>) oder stoppen (<code>stop</code>), in Schleife oder nicht. Du kannst die Dateien in <code>game/audio</code> vorher anhören.</li>
  </ul>
  <h3>{{block_group_advanced}}</h3>
  <ul>
    <li><strong>{{block_comment}}:</strong> eine Notiz für dich, die im Spiel nicht erscheint.</li>
    <li><strong>{{block_custom}}:</strong> beliebiger Ren'Py-Code, für den es keinen eigenen Block gibt.</li>
  </ul>
  <h3>Blöcke in Blöcken</h3>
  <p>Die Optionen einer <em>{{block_menu}}</em> und die Zweige einer <em>{{block_condition}}</em> können weitere Blöcke enthalten. Ihr Formular hat eine Knopfleiste zum Hinzufügen und eine Liste zum Bearbeiten, Umordnen oder Löschen.</p>
</section>

<section id="preview">
  <h2>{{scene_preview}} und {{code_preview}}</h2>
  <h3>{{scene_preview}}</h3>
  <p>Zeigt, wie die Szene beim ausgewählten Block aussieht: Hintergrund, Figuren an ihrer Position, die Dialogbox mit Name und Text oder die Optionen einer Entscheidung. Sie nutzt Auflösung, Farben, Schriften und Größen deiner <code>gui.rpy</code> und sieht dem Spiel daher sehr ähnlich. Übergänge und Animationen werden nicht abgespielt.</p>
  <p>Ziehe den unteren Rand, um sie höher oder niedriger zu machen.</p>
  <p><strong>Figuren verschieben:</strong> Zieh eine Figur in der Vorschau an eine andere Stelle. Beim Loslassen wählst du: eine neue Position für diesen Block oder die genutzte Position verschieben (wenn es deine ist; sie ändert sich in allen Szenen, die sie nutzen).</p>
  <h3>{{code_preview}}</h3>
  <p>Zeigt den Ren'Py-Code, den deine Blöcke erzeugen. Du kannst ihn <strong>direkt bearbeiten</strong>: Die Blöcke folgen dem, was du schreibst. <kbd>Strg</kbd>+<kbd>Z</kbd> macht rückgängig, <kbd>Strg</kbd>+<kbd>Y</kbd> stellt wieder her. <em>{{copy_code}}</em> kopiert ihn in die Zwischenablage, <em>{{export}}</em> speichert ihn in einer eigenen Datei.</p>
  <div class="man-tip"><strong>{{spellcheck}}:</strong> Wenn du sie in den {{settings}} aktivierst, werden Tippfehler in den Texten der Geschichte unterstrichen. Rechtsklick auf ein Wort zeigt Vorschläge oder fügt es dem Wörterbuch hinzu.</div>
</section>

<section id="map">
  <h2>{{map_title}}</h2>
  <p>Die <strong>{{map_button}}</strong> zeigt alle Szenen (labels) als verbundene Karten, damit du auf einen Blick siehst, wie die Geschichte verläuft und wohin jede Entscheidung führt.</p>
  <ul>
    <li>Jede Karte zeigt den Namen des labels, ein Vorschaubild seines Hintergrunds, eine Zusammenfassung (die erste Zeile oder den Kommentar nach <code>label name:</code>), wie viele Figuren und Entscheidungen es hat und seine Länge.</li>
    <li>Die Linien zeigen <strong>{{map_legend_jump}}</strong> (durchgezogen), <strong>{{map_legend_call}}</strong> (gestrichelt) und <strong>{{map_legend_choice}}</strong>, mit dem Text der Option und gegebenenfalls ihrer Bedingung.</li>
    <li>Markierungen: <strong>{{map_badge_start}}</strong> (das label <code>start</code>), <strong>{{map_badge_ending}}</strong> (beendet das Spiel), <strong>{{map_badge_missing}}</strong> (etwas springt zu einem label, das noch nicht geschrieben ist) und <strong>{{map_badge_unreachable}}</strong> (nichts führt zu dieser Szene). Szenen mit Patch-Inhalt tragen die Markierung <em>{{map_patch}}</em>.</li>
    <li>labels mit Parametern (Hilfsroutinen) werden nicht angezeigt, damit die Karte übersichtlich bleibt.</li>
  </ul>
  <h3>Bewegen</h3>
  <p>Ziehe, um dich zu bewegen, und nutze das Mausrad (oder <em>{{map_zoom_in}}, {{map_zoom_out}}</em> und <em>{{map_fit}}</em>) zum Zoomen.</p>
  <h3>Seitenleiste</h3>
  <ul>
    <li><strong>{{map_tab_scene}}:</strong> Klicke auf eine Karte, um ihre Datei zu sehen, zu welchen Szenen sie führt und von welchen man hinkommt, ihre Figuren und ihre Entscheidungen mit der Wirkung jeder Option. <em>{{map_open}}</em> lädt sie in den Szenen-Editor.</li>
    <li><strong>{{map_tab_vars}}:</strong> die Variablen der Geschichte, ihr Anfangswert, wo sie sich ändern und wo sie abgefragt werden. Ein Klick auf eine Variable hebt diese Szenen auf der Karte hervor. Hat eine Variable keinen Anfangswert, empfiehlt der Editor ein <code>default</code>.</li>
  </ul>
</section>

<section id="main-menu">
  <h2>{{main_menu_button}}</h2>
  <p>Gestalte das Hauptmenü des Spiels ohne Code. Aktiviere <strong>{{mm_enabled}}</strong> und stelle ein:</p>
  <ul>
    <li><strong>Hintergrund:</strong> der ursprüngliche des Projekts, eine Farbe, ein Bild, ein animiertes GIF (der Editor zerlegt es in Einzelbilder, da Ren'Py keine GIFs abspielt) oder ein Video (WebM empfohlen).</li>
    <li><strong>Obere Ebene:</strong> die dunkle Seitenleiste des ursprünglichen Menüs und eine Abdunklung des Hintergrunds.</li>
    <li><strong>Titel</strong> und <strong>Version:</strong> Text, Größe, Schrift, Farbe, Kontur und Position.</li>
    <li><strong>Schaltflächen:</strong> welche angezeigt werden ({{mm_btn_start}}, {{mm_btn_load}}, {{mm_btn_preferences}}, {{mm_btn_about}}, {{mm_btn_help}}, {{mm_btn_quit}}), senkrechte oder waagerechte Anordnung, Ausrichtung, Abstand, Farben und Hintergrund. Jede Schaltfläche kann Text, ein Bild oder Text auf einem Hintergrundbild sein und eine <em>eigene Position</em> haben.</li>
    <li>Die <strong>Musik</strong> des Menüs, aus dem Ordner <code>game/audio</code>.</li>
  </ul>
  <p>In der Vorschau kannst du Titel und Schaltflächen an ihren Platz <strong>ziehen</strong>. <em>{{mm_save}}</em> schreibt es ins Projekt, <em>{{mm_test}}</em> startet das Spiel, <em>{{mm_reset}}</em> stellt die Anfangswerte her und <em>{{discard_changes}}</em> verwirft Ungespeichertes.</p>
  <h3>Schriften</h3>
  <p>Schriften werden ins Spiel kopiert, daher werden nur solche mit einer <strong>freien Lizenz</strong> angeboten, die die Weitergabe erlaubt. Die meisten Systemschriften (Arial, Calibri…) erlauben das nicht. Mit <em>{{mm_fonts_get_free}}</em> bekommst du mehr.</p>
</section>

<section id="gui">
  <h2>{{gui_editor_title}}</h2>
  <p>Ändere das Aussehen der Spieloberfläche (was <code>gui.rpy</code> festlegt) und sieh das Ergebnis sofort. Die Vorschau hat drei Registerkarten: <strong>{{gui_tab_dialogue}}</strong>, <strong>{{gui_tab_choice}}</strong> und <strong>{{gui_tab_quick}}</strong>; die Einstellungen rechts richten sich nach der Registerkarte. Die Menüs (Speichern, Laden, Einstellungen …) bearbeitest du in <a href="#game-menus">{{menus_editor_title}}</a>.</p>
  <ul>
    <li><strong>{{gui_section_text}}:</strong> Schriften und Größen von Dialog, Namen und Menüs; Farben; Akzentfarbe; <em>{{gui_cps}}</em> (Buchstaben pro Sekunde; 0 = alles auf einmal).</li>
    <li><strong>{{gui_section_textbox}}</strong> und <strong>{{gui_section_name}}:</strong> Höhe, Position und Breite des Textes, Ausrichtung und die Namensbox.</li>
    <li><strong>{{gui_section_choice}}:</strong> Breite, Textgröße, Abstand, Farben und Hintergrund der Schaltflächen.</li>
    <li><strong>{{gui_tab_quick}}:</strong> die kleinen Schaltflächen unter dem Dialogfeld. Klicke auf die Gruppe oder eine Schaltfläche, um sie zu bearbeiten, und zieh sie; es funktioniert wie die Navigation in <a href="#game-menus">{{menus_editor_title}}</a> (Position, Zeile oder Spalte, Texte, Stil und einzelne Schaltflächen).</li>
  </ul>
  <p>Für jedes Bild (Dialogbox, Namensbox, Schaltflächen, Menühintergrund) wählst du zwischen <strong>{{gui_image_keep}}</strong> (das vorhandene Bild des Projekts), <strong>{{gui_image_own}}</strong> oder <strong>{{gui_image_generated}}</strong> (der Editor zeichnet es mit Farbe, Deckkraft, abgerundeten Ecken und Rand deiner Wahl). Bevor ein Bild zum ersten Mal ersetzt wird, sichert er das Original in <code>gui/editor_backup</code>.</p>
  <p>In der Vorschau kannst du Dialogbox, Namen und Schaltflächen <strong>ziehen</strong>, um sie zu verschieben und ihre Größe zu ändern.</p>
  <h3>Google Fonts</h3>
  <p><em>{{gfonts_open}}</em> öffnet einen Katalog von Schriften unter der SIL Open Font License, die du mit deinem Spiel nutzen und weitergeben darfst. Beim Hinzufügen wird die Schrift mit ihrer Lizenz in den Ordner <code>fonts</code> des Projekts geladen. Du kannst auch eine Schrift aus einer Datei hinzufügen.</p>
  <p><em>{{save}}</em> schreibt nur die geänderten Werte; <em>{{discard_changes}}</em> verwirft Ungespeichertes.</p>
</section>

<section id="game-menus">
  <h2>{{menus_editor_title}}</h2>
  <p>Ändere das Aussehen der Menüs, die Ren'Py während des Spiels zeigt, und sieh jedes in der Vorschau. Bearbeitet werden dieselben Dateien wie in <a href="#gui">{{gui_editor_title}}</a> (<code>gui.rpy</code> und <code>options.rpy</code>). Die Registerkarten:</p>
  <ul>
    <li><strong>{{gui_tab_common}}:</strong> was alle Menüs teilen: der Hintergrund und die Ebene darüber, die Farben der Schaltflächen, Titel und Beschriftungen und die Position der Navigationsschaltflächen links (du kannst sie auch ziehen).</li>
    <li><strong>{{gui_tab_saveload}}:</strong> Spalten und Zeilen der Speicherplätze, ihre Größe (zieh die Ecke des ersten Platzes), Abstand, Größe des Bildschirmfotos, Text und Hintergrund der Plätze und die Seitenschaltflächen.</li>
    <li><strong>{{gui_tab_prefs}}:</strong> Abstände, Größe der Beschriftungen und die Schieberegler (Leiste und Regler, die auch mit „{{gui_image_generated}}“ gezeichnet werden können).</li>
    <li><strong>{{gui_tab_history}}:</strong> Höhe jedes Eintrags sowie Position, Breite und Ausrichtung von Name und Text. Zieh den Namen, den Text, seinen rechten Rand oder den unteren Rand des Eintrags.</li>
    <li><strong>{{gui_tab_about}}:</strong> der Text des Bildschirms „Über“ (<code>gui.about</code> in <code>options.rpy</code>). Eine Leerzeile beginnt einen neuen Absatz.</li>
    <li><strong>{{gui_tab_confirm}}:</strong> der Rahmen von Fragen wie „Möchtest du das Spiel wirklich beenden?“ und die Ebene, die den Hintergrund abdunkelt.</li>
  </ul>
  <p>Bilder funktionieren wie in {{gui_editor_title}}: „{{gui_image_keep}}“, „{{gui_image_own}}“ oder „{{gui_image_generated}}“, mit einer Kopie des Originals in <code>gui/editor_backup</code>. Beide Editoren können gleichzeitig offen sein: Jeder speichert nur, was er geändert hat, ohne zu überschreiben, was der andere gespeichert hat. Die Größe des Bildschirmfotos gilt für Spielstände, die danach gespeichert werden.</p>
  <h3>Auswählen, verschieben und gestalten</h3>
  <p>Klicke auf einen Teil der Vorschau (Titel, Navigation, Zurück-Schaltfläche, Inhaltsbereich, Speicherplätze, Seitenschaltflächen, Bestätigungsfenster, Schnellmenü …) oder auf seinen Namen im Bereich <strong>{{gm_inspector}}</strong>. Bewegliche Teile ziehst du mit der Maus oder den Pfeiltasten (Umschalt: in 10er-Schritten); Inhaltsbereich und Bestätigungsfenster lassen sich auch an ihrer Ecke in der Größe ändern.</p>
  <ul>
    <li><strong>{{gm_layout}}:</strong> genaue Position, Richtung (Navigation und Schnellmenü als Spalte oder Zeile), Abstand und den Titel ausblenden.</li>
    <li><strong>{{gm_buttons}}:</strong> Text jeder Schaltfläche der Navigation und des Schnellmenüs ändern oder sie entfernen.</li>
    <li><strong>{{gm_text}}:</strong> Schrift, Größe, Farben normal / bei Mauszeiger darüber / ausgewählt, fett, kursiv, Buchstabenabstand, Kontur und Schatten.</li>
    <li><strong>{{gm_background}}:</strong> wie jetzt, keiner, gezeichnet (Farbe, Deckkraft, abgerundete Ecken und Rahmen, auch bei Mauszeiger darüber) oder ein eigenes Bild je Zustand, mit Innenabstand und Mindestbreite.</li>
  </ul>
  <p><strong>Jede Schaltfläche einzeln.</strong> Klicke in der Navigation und im Schnellmenü auf eine Schaltfläche (oder ihren Stift in der Liste), um sie allein zu bearbeiten: ihr Text, ein <strong>Bild</strong> statt Text (normal und bei Mauszeiger darüber, mit Größe), ihr eigener Textstil und Hintergrund und <strong>{{gm_btn_own_position}}</strong>. Ziehst du eine Schaltfläche in der Vorschau, verlässt sie die Gruppe und bleibt, wo du sie loslässt – so kommt jede an ihren eigenen Platz. Um die ganze Gruppe zu bewegen, nimm den Griff an ihrer Ecke (oder zieh den Raum zwischen den Schaltflächen). Entferne das Häkchen bei <strong>{{gm_btn_own_position}}</strong>, um eine Schaltfläche in ihre Gruppe zurückzulegen. Was du an einer Schaltfläche nicht änderst, bleibt wie beim Rest der Gruppe.</p>
  <p>Unter <strong>{{gm_section_global}}</strong> (Registerkarte {{gui_tab_common}}) wählst du die <strong>Übergänge</strong> beim Öffnen, Wechseln und Schließen der Menüs, die <strong>Klänge</strong> aller Schaltflächen und einen eigenen <strong>Mauszeiger</strong>.</p>
  <p>Alles wird in <code>game/game_menus_custom.rpy</code> gespeichert, wie das Hauptmenü in <code>main_menu_custom.rpy</code>. Deine <code>screens.rpy</code> bleibt unverändert: Wenn nötig (Speicherplätze verschieben, Navigation als Zeile, Schaltflächen umbenennen …), enthält die Datei eine Kopie dieses Bildschirms deines Projekts mit der Änderung. Löschst du die Datei, kommen die üblichen Menüs zurück. Ist ein Bildschirm deiner <code>screens.rpy</code> stark verändert, weist der Editor darauf hin und lässt diesen Teil in Ruhe.</p>
</section>

<section id="languages">
  <h2>{{tl_title}}</h2>
  <p>Veröffentliche die Novel mit dem Übersetzungssystem von Ren'Py in anderen Sprachen. Du schreibst die Szenen in einer Sprache, der Originalsprache, und jede hinzugefügte Sprache speichert ihre übersetzten Texte in <code>game/tl/&lt;sprache&gt;/</code>. Was nicht übersetzt ist, erscheint im Original – du kannst also veröffentlichen, auch wenn noch etwas fehlt.</p>
  <ol>
    <li><strong>{{tl_add}}:</strong> Wähle die Sprache, und Ren'Py bereitet alle Texte der Novel zum Übersetzen vor (das dauert ein paar Sekunden). Ren'Pys eigene Texte (Ja, Nein, Hinweise …) werden automatisch ausgefüllt, wenn das SDK sie in dieser Sprache hat.</li>
    <li><strong>In der Liste übersetzen:</strong> links das Original, rechts die Übersetzung. Filtere nach <em>{{tl_filter_pending}}</em>, <em>{{tl_filter_done}}</em> oder <em>{{tl_filter_all}}</em>, wähle einen Teil (jede Szene oder <em>{{tl_strings}}</em>) oder suche einen Text. Klicke auf <em>{{mm_save}}</em>, um zu schreiben.</li>
    <li><strong>{{tl_update}}:</strong> Wenn du die Geschichte änderst, kommen die neuen Zeilen hinzu. Bearbeitete Zeilen werden <em>{{tl_filter_old}}</em>: Beim Übersetzen der neuen Fassung bietet der Editor die frühere Übersetzung an, wenn sie sich ähneln, und danach kannst du die alten löschen.</li>
    <li><strong>{{tl_test}}:</strong> öffnet das Spiel direkt in dieser Sprache.</li>
  </ol>
  <h3>Hilfen beim Übersetzen</h3>
  <ul>
    <li><strong>{{tl_export}}</strong> erstellt eine Tabelle (CSV), die sich in Excel, LibreOffice oder Google Sheets öffnen lässt – für eine Übersetzerin oder einen Übersetzer. Mit <strong>{{tl_import}}</strong> kommen die Übersetzungen der Spalte <em>translation</em> in die Liste, damit du sie vor dem Speichern prüfst.</li>
    <li><strong>{{tl_ai}}</strong> bittet den Agenten im KI-Chat, das Offene (oder die gewählte Szene) mit den Werkzeugen von NovelBlocks zu übersetzen. Jede Änderung wird protokolliert und lässt sich rückgängig machen.</li>
  </ul>
  <h3>{{tl_settings}}</h3>
  <ul>
    <li><strong>{{tl_source}}</strong>: die Sprache, in der du die Novel schreibst.</li>
    <li><strong>{{tl_selector}}</strong>: fügt den Einstellungen eine Gruppe von Schaltflächen zum Sprachwechsel hinzu, mit dem Namen, den du für jede wählst.</li>
    <li><strong>{{tl_start}}</strong>: das Original, die Systemsprache des Spielers (falls übersetzt) oder eine bestimmte. Nur beim ersten Mal: Danach merkt sich das Spiel die Wahl.</li>
    <li><strong>{{tl_font}}</strong> je Sprache: Chinesisch, Japanisch oder Koreanisch brauchen eine Schrift mit ihren Zeichen.</li>
    <li><strong>{{tl_names}}</strong>: Ren'Py übersetzt nur Namen, die als <code>Character(_("Name"))</code> geschrieben sind; eine Schaltfläche bereitet die vorhandenen vor, und neue Figuren werden so angelegt.</li>
  </ul>
  <p>Diese Einstellungen werden in <code>game/languages_custom.rpy</code> gespeichert; deine <code>screens.rpy</code> bleibt unverändert.</p>
</section>

<section id="game-settings">
  <h2>{{game_settings}}</h2>
  <h3>{{game_tab_general}}</h3>
  <ul>
    <li><strong>{{game_name}}</strong> und <strong>{{game_version}}</strong> (<code>config.name</code> und <code>config.version</code>).</li>
    <li><strong>{{game_build_name}}</strong> (<code>build.name</code>): ohne Leerzeichen und Akzente; wird für die erstellten Dateien verwendet. Er folgt dem Spielnamen, bis du ihn von Hand änderst.</li>
    <li><strong>{{game_icon}}:</strong> Wähle ein Bild (am besten quadratisch, 512×512 oder größer), und der Editor erstellt das Fenstersymbol sowie die Symbole für Windows (<code>icon.ico</code>) und Mac (<code>icon.icns</code>).</li>
  </ul>
  <p>Der Ordner der Spielstände ändert sich nicht mit dem Namen, damit Spieler bei einem Update ihre Spielstände nicht verlieren.</p>
  <h3>{{patch}}</h3>
  <p>Siehe <a href="#patch">Patches</a>.</p>
</section>

<section id="checkpoints">
  <h2>Checkpoints: ab einer Stelle testen</h2>
  <p>Mit einem <strong>Checkpoint</strong> testest du die Geschichte ab einer bestimmten Stelle, mit den Variablen so, wie du willst, ohne von vorne zu spielen.</p>
  <ol>
    <li>Füge in einer beliebigen Szene den Block <strong>Checkpoint</strong> (Gruppe <em>Testen</em> der Palette) direkt vor der Stelle ein, an der du beginnen willst.</li>
    <li>Gib ihm einen Namen und die Variablen mit ihrem Wert, zum Beispiel <code>freundschaft = 3</code> und <code>waffe = Schwert</code>. Zahlen und <code>True</code>/<code>False</code> bleiben so; Text bekommt seine Anführungszeichen automatisch. Der Editor findet die Variablen deiner Novel und zeigt sie als Schaltflächen: Klicke eine an, um sie mit ihrem Anfangswert hinzuzufügen. Der Wert wird je nach Typ gewählt: ein Zahlenfeld (mit den Werten der Geschichte), Ja/Nein für True/False und eine Liste der Texte, die die Geschichte verwendet.</li>
    <li>Klicke auf <strong>Ab hier testen</strong>. Hat die Szene ungespeicherte Änderungen, speichert der Editor sie zuerst. Das Spiel öffnet sich direkt beim nächsten Block, mit diesen Variablen.</li>
  </ol>
  <p>Im Skript ist ein Checkpoint nur ein Kommentar (<code>## checkpoint: …</code>): Das Spiel führt ihn nicht aus, und er wird nicht kompiliert. Er belegt auch keinen Speicherplatz von Ren'Py.</p>
  <p>In der Seitenleiste zeigt <strong>Checkpoints</strong> alle Checkpoints des Projekts zum Testen oder Löschen. Um ab einem Checkpoint zu starten, muss danach in derselben Szene ein Block folgen.</p>
</section>

<section id="build">
  <h2>{{build_game}}</h2>
  <p><strong>{{build_game}}</strong> erstellt die Dateien, die andere herunterladen und ohne Ren'Py spielen können. Wähle die Systeme:</p>
  <ul>
    <li><strong>{{build_pkg_win}}</strong> (.zip), <strong>{{build_pkg_linux}}</strong> (.tar.bz2) und <strong>{{build_pkg_mac}}</strong> (App in einer .zip).</li>
    <li><strong>{{build_pkg_pc}}:</strong> eine einzige .zip für beide.</li>
    <li><strong>{{build_pkg_market}}:</strong> eine .zip mit allen drei Systemen, bereit für den Upload in einen Shop.</li>
  </ul>
  <p>Wähle den Zielordner und klicke auf <em>{{build_start}}</em>. Du siehst den Fortschritt; du kannst den Dialog währenddessen ausblenden (du wirst benachrichtigt, wenn es fertig ist) oder abbrechen. Am Ende führt <em>{{build_open_folder}}</em> zu den Dateien.</p>
  <p>Hat deine Novel einen Patch, wählst du hier außerdem die Version (siehe <a href="#patch">Patches</a>).</p>
  <h3>Android</h3>
  <p>Im selben Dialog kannst du <strong>APK</strong> (zum Testen auf dem Handy oder zum selbst Verteilen, z. B. auf itch.io) und <strong>AAB</strong> (das Format, das Google Play verlangt) ankreuzen. Beim ersten Mal führt dich der Editor durch vier Schritte und lädt das Nötige für dich herunter:</p>
  <ol>
    <li><strong>Android-Werkzeuge von Ren'Py (RAPT)</strong>, etwa 60 MB, in deinem Ren'Py-Ordner.</li>
    <li><strong>Java 21</strong>, etwa 190 MB, nur für den Editor.</li>
    <li><strong>Android SDK</strong>, mehrere hundert MB. Vor der Installation musst du die Bedingungen von Google akzeptieren (du kannst sie direkt im Dialog lesen).</li>
    <li><strong>Signaturschlüssel:</strong> gib deinen Namen oder den deines Studios ein und klicke auf <em>Erstellen</em>. Sie werden im Projektordner als <code>android.keystore</code> und <code>bundle.keystore</code> gespeichert.</li>
  </ol>
  <div class="man-note"><strong>Wichtig:</strong> Sichere die Schlüssel. Wenn du sie verlierst, kannst du keine Updates deiner App mehr veröffentlichen.</div>
  <p>Danach füllst du die <strong>App-Daten</strong> aus: Name, Kurzname (unter dem Symbol), <em>Paket</em> (z. B. <code>com.deinstudio.deinspiel</code>; nach der Veröffentlichung nicht mehr änderbar), Version, Versionsnummer (eine ganze Zahl, die bei jedem Google-Play-Update steigen muss) und Ausrichtung. Sie werden in <code>android.json</code> gespeichert.</p>
  <p>Der erste Android-Build dauert eine Weile, weil weitere Werkzeuge geladen werden; die nächsten sind viel schneller.</p>
  <h3>Das Spiel testen</h3>
  <p><strong>{{launch_project}}</strong> in der Seitenleiste öffnet deine Novel mit Ren'Py so, wie sie gespeichert ist. Gibt es Fehler im Code, zeigt Ren'Py sie beim Start.</p>
</section>

<section id="patch">
  <h2>Patches</h2>
  <p>Manche Novels erscheinen in Shops wie Steam ohne einen Teil ihres Inhalts, und die Autoren bieten diesen Inhalt auf ihrer Website als <strong>Patch</strong> an, den die Spieler dem Spiel hinzufügen. Der Editor bereitet alles für dich vor.</p>
  <h3>1. Den Patch aktivieren</h3>
  <p>Aktiviere unter <strong>{{game_settings}} → {{patch}}</strong> die Option <em>{{patch_enable}}</em>, gib ihm einen Namen und schreibe die Anleitung für die Spieler (sie liegt dem Patch als Textdatei bei). Rechts siehst du, was der Patch enthält, und mögliche Probleme.</p>
  <h3>2. Patch-Inhalte markieren</h3>
  <ul>
    <li><strong>Block „{{block_patch}}“</strong> (Gruppe <em>{{block_group_patch}}</em> der Palette). Er hat zwei Teile:
      <ul>
        <li><strong>{{patch_with}}:</strong> die Blöcke, die nur Spieler mit Patch sehen. Sie werden getrennt gespeichert, in <code>game/patch/</code>.</li>
        <li><strong>{{patch_without}}:</strong> was Spieler ohne Patch sehen (zum Beispiel auf Steam). Darf leer bleiben: Dann geht die Geschichte einfach weiter.</li>
      </ul>
      Um Patch-Inhalte zu speichern, braucht die Szene ein <em>{{target_label}}</em>.</li>
    <li><strong>Bilder:</strong> Mit <em>{{patch_choose_images}}</em> markierst du die, die nur zum Patch gehören. Der Editor verschiebt sie samt Deklaration nach <code>images/patch/</code>. Entfernst du das Häkchen, kommen sie zurück ins Spiel.</li>
  </ul>
  <p>In der Szenenvorschau erscheint der Schalter <strong>{{patch_without}} / {{patch_with}}</strong>, um beide Versionen zu sehen, und auf der Karte tragen Szenen mit Patch-Inhalt ihre Markierung.</p>
  <h3>3. Erstellen</h3>
  <p>Unter <strong>{{build_game}}</strong> wählst du:</p>
  <ul>
    <li><strong>{{build_patch_split}}:</strong> für Steam. Das Spiel enthält den Patch-Inhalt nicht (auch nicht gesperrt) und der Patch kommt in einer eigenen .zip, mit gepacktem Inhalt ohne lesbaren Code, plus Anleitung.</li>
    <li><strong>{{build_patch_full}}:</strong> alles in einem Spiel, für deine Website oder itch.io.</li>
    <li><strong>{{build_patch_base}}:</strong> um ein Update hochzuladen, wenn sich der Patch nicht geändert hat.</li>
  </ul>
  <p>Vor dem Erstellen prüft der Editor, dass nichts im Spiel vom Patch abhängt: zum Beispiel ein Patch-Bild, das auch in einer normalen Szene vorkommt, oder ein Sprung zu einer Szene, die nur im Patch existiert.</p>
  <h3>Für die Spieler</h3>
  <p>Den Patch installieren heißt, die .zip in den Spielordner (wo die ausführbare Datei liegt) zu entpacken. Das Spiel erkennt ihn von selbst. Auf dem Mac liegt der Spielordner in der App; wenn du für Mac veröffentlichst, erkläre das in der Anleitung.</p>
  <div class="man-note"><strong>Regeln der Shops:</strong> Prüfe vor der Veröffentlichung auf Steam oder einem anderen Shop deren Regeln zu Inhalten, die außerhalb des Shops hinzugefügt werden.</div>
</section>

<section id="settings">
  <h2>{{settings}} des Editors</h2>
  <ul>
    <li><strong>{{theme}}:</strong> <em>{{theme_dark}}, {{theme_light}}, {{theme_oled}}</em> oder <em>{{theme_custom}}</em>. Beim benutzerdefinierten Thema öffnet <em>{{custom_theme_edit}}</em> einen Editor, in dem du die Farben der Oberfläche und des Codes wählst; Änderungen sind sofort sichtbar. <em>{{custom_theme_reset}}</em> stellt die Anfangsfarben her und <em>{{cancel}}</em> verwirft die Änderungen.</li>
    <li><strong>Meine Themes:</strong> Gib im Farbeditor einen Namen ein und klicke auf <em>Theme speichern</em>, um die aktuellen Farben zu behalten. Deine Themes erscheinen in den Einstellungen unter dem Theme: Klicke auf eines, um sofort zu wechseln. Mit dem X im Farbeditor löschst du es.</li>
    <li><strong>{{language}}:</strong> Spanisch, Englisch, Deutsch, Französisch, Italienisch, Portugiesisch, Russisch, vereinfachtes und traditionelles Chinesisch sowie Japanisch.</li>
    <li><strong>{{spellcheck}}:</strong> die Sprachen, in denen die Texte der Geschichte geprüft werden.</li>
    <li><strong>Ren'Py:</strong> welche Installation verwendet wird, und der Knopf, um sie zu ändern oder eine andere zu installieren.</li>
    <li><strong>{{projects_dir}}:</strong> wo neue Projekte erstellt werden.</li>
    <li><strong>{{claude_connection}}:</strong> siehe nächsten Abschnitt.</li>
    <li><strong>{{update_title}}:</strong> die Version des Editors und der Knopf <em>{{update_check}}</em>. Der installierte Editor sucht selbst nach Updates, lädt sie im Hintergrund herunter und meldet sich, wenn eines bereit ist: Es wird mit <em>{{update_restart}}</em> oder beim nächsten Schließen des Editors installiert.</li>
  </ul>
</section>

<section id="claude">
  <h2>{{claude_connection}}</h2>
  <p>Wenn du <strong>Claude Code</strong> oder <strong>Claude Desktop</strong> nutzt, kannst du es mit dem Editor verbinden und mit eigenen Worten Fragen zu deiner Novel stellen: „Welche Entscheidungen gibt es an Tag 2?“, „Zeig mir, wie der Anfang dieser Szene aussieht“, „Füge dieser Entscheidung eine neue Option hinzu“… Es funktioniert mit deinem eigenen Claude-Konto, solange der Editor geöffnet ist.</p>
  <h3>Chat im Editor</h3>
  <p>Am bequemsten: Klicke in der Seitenleiste auf <strong>Chat mit Claude</strong> und schreib ihm wie einem Menschen. Er öffnet sich als weiteres Panel, das du beliebig platzieren oder schweben lassen kannst. Nichts muss aktiviert oder kopiert werden: Der Chat verbindet sich selbst mit deiner Novel.</p>
  <ul>
    <li>Er nutzt <strong>Claude Code</strong> mit deinem eigenen Claude-Konto, ohne Schlüssel oder Zusatzkosten. Fehlt es, bietet das Panel die Installation mit dem offiziellen Installer und danach die <em>Anmeldung</em> an (dein Browser öffnet sich).</li>
    <li>Während er antwortet, siehst du, was er sich ansieht („Liest die Szene start…“). Mit der Stopp-Schaltfläche hältst du ihn an.</li>
    <li>Aus Sicherheitsgründen kann Claude im Chat nur die Werkzeuge des Editors nutzen: Er führt keine Programme aus und bearbeitet keine Dateien selbst. Alles, was er ändert, lässt sich unter <em>Änderungen von Claude</em> rückgängig machen.</li>
    <li>Jedes Projekt behält sein Gespräch und macht dort weiter, wo du aufgehört hast; <em>Neues Gespräch</em> beginnt ein anderes.</li>
    <li><strong>Gespräche</strong> zeigt die früheren Gespräche dieses Projekts mit Datum: Klicke eines an, um es zu öffnen und weiterzuführen (Claude erinnert sich an das Gesagte), oder lösche es mit dem Papierkorb. <em>Neues Gespräch</em> behält das aktuelle in der Liste und beginnt ein anderes.</li>
    <li><strong>Geöffnete Szene:</strong> Unter dem Textfeld sendet <em>Mit der Szene</em> auch die geöffnete Szene mit, damit Claude sie vor sich hat. Klicke darauf, um sie zu entfernen oder hinzuzufügen.</li>
  <li><strong>Vor Änderungen fragen:</strong> Ist dieses Kästchen aktiviert, fragt Claude dich im Chat vor jeder Änderung an der Novel und zeigt, was es schreiben wird. Klicke auf <em>Erlauben</em> oder <em>Ablehnen</em>. Lesen braucht keine Erlaubnis.</li>
  <li><strong>Änderungen an deiner Novel:</strong> Nach jeder Antwort, die etwas ändert, erscheint eine Karte mit den Änderungen. <em>Änderungen ansehen</em> zeigt vorher und nachher (Hinzugefügtes grün, Entferntes rot) und <em>Rückgängig</em> stellt den alten Stand wieder her.</li>
  <li><strong>Bearbeiten, kopieren und erneut versuchen:</strong> Fahre über eine deiner Nachrichten und klicke auf den Stift, um sie zu ändern und erneut zu senden; das Gespräch geht von dort aus weiter. Bei Claudes Antworten kopiert der Kopieren-Knopf sie, und wenn etwas fehlschlägt, sendet <em>Erneut versuchen</em> deine letzte Nachricht noch einmal.</li>
    <li><strong>KI-Agent:</strong> Oben im Chat wählst du, mit wem du sprichst: <em>Claude</em> (mit deinem Claude-Abo), <em>Gemini</em> (kostenlos mit deinem Google-Konto), <em>OpenCode</em> (kostenlos, ohne Konto, mit seinen Gratis-Modellen) oder <em>Codex</em> (mit deinem ChatGPT-Abo). Jedes Gespräch bleibt beim Agenten, mit dem es begonnen hat. Fehlt die Installation oder Anmeldung, zeigt der Chat einen Knopf dafür; Gemini, OpenCode und Codex brauchen Node.js zur Installation.</li>
  <li>Mit jedem Agenten wird die Novel nur über die Werkzeuge des Editors geändert: Der Agent führt keine Befehle aus und schreibt keine Dateien selbst, und alles lässt sich rückgängig machen.</li>
    <li><strong>Bilder:</strong> Füge ein Bild ins Textfeld ein (Strg+V), zieh es in den Chat oder klicke auf den Bild-Knopf, um es mit deiner Nachricht zu senden, z. B. einen Screenshot deines Spiels oder eine Skizze. Bis zu 6 pro Nachricht; sehr große werden automatisch verkleinert. Claude sieht sie immer; Gemini, OpenCode und Codex, wenn der Agent Bilder annimmt (sonst sagt er es dir).</li>
  </ul>
  <h3>Aktivieren</h3>
  <ol>
    <li>Aktiviere unter <strong>{{settings}} → {{claude_connection}}</strong> die Option <em>{{claude_enable}}</em>. Sie ist zunächst aus.</li>
    <li><strong>Claude Code:</strong> Klicke auf <em>{{claude_copy_command}}</em> und führe ihn einmal in einem Terminal aus.</li>
    <li><strong>Claude Desktop:</strong> Klicke auf <em>{{claude_desktop_add}}</em> (der Editor sichert vorher dessen Konfiguration) und starte Claude Desktop neu.</li>
  </ol>
  <p>Der Status zeigt, ob Claude verbunden ist und wie viele Anfragen es gestellt hat. Die Verbindung akzeptiert nur Programme auf deinem eigenen Computer, die den Schlüssel haben. <em>{{claude_new_key}}</em> macht den alten ungültig (du musst den Claude-Code-Befehl erneut ausführen), und unter <em>{{claude_port}}</em> kannst du den Port ändern, falls ein anderes Programm ihn nutzt.</p>
  <h3>Was Claude kann</h3>
  <ul>
    <li><strong>Nachschlagen:</strong> das Projekt, die Karte der Geschichte, den Code jedes labels oder jeder Datei, Figuren, Bilder und Audio, Variablen, Oberflächeneinstellungen und eine Fehlerprüfung (Sprünge zu fehlenden labels, fehlende Bilder oder Audiodateien…).</li>
    <li><strong>Ändern:</strong> labels und Dateien schreiben oder bearbeiten, Figuren, Hintergründe, Illustrationen und Variablen hinzufügen, die Oberfläche sowie Name und Version des Spiels ändern.</li>
    <li><strong>Sehen und zeigen:</strong> ein Bild jedes Moments einer Szene erhalten, ein label im Editor oder auf der Karte öffnen und das Spiel starten.</li>
  </ul>
  <h3>Änderungen von Claude rückgängig machen</h3>
  <p>Vor jeder Änderung sichert der Editor die betroffenen Dateien und vermerkt sie unter <strong>{{claude_changes}}</strong> (im selben Bereich der {{settings}}). Dort kannst du jede Änderung <strong>rückgängig machen</strong>; wurde die Datei danach bearbeitet, warnt er dich vorher. Bei jeder Änderung durch Claude erscheint ein Hinweis, und ändert Claude das geöffnete label, lädt der Editor es neu (oder fragt, welche Version du willst, falls du ungespeicherte Änderungen hattest).</p>
</section>

<section id="git">
  <h2>Git und GitHub</h2>
  <p>Mit <strong>Git und GitHub</strong> (in der Seitenleiste) speicherst du Versionen deiner Novel und lädst sie auf GitHub hoch, wie mit GitHub Desktop. Es nutzt das auf deinem Computer installierte Git; beim ersten Hochladen öffnet Git ein Fenster zur Anmeldung bei GitHub. Der Editor sieht dein Passwort nie.</p>
  <ul>
    <li><strong>Änderungen:</strong> die seit dem letzten Commit geänderten Dateien. Klicke eine an, um zu sehen, was sich geändert hat (Hinzugefügtes grün, Entferntes rot; bei Bildern vorher und nachher). Markiere die gewünschten, schreibe eine Zusammenfassung und klicke auf <em>Commit</em>. Mit Rechtsklick verwirfst du die Änderungen einer Datei.</li>
    <li><strong>Verlauf:</strong> alle Commits mit ihren Änderungen. Den letzten kannst du, solange er nicht auf GitHub ist, <em>rückgängig</em> machen: Seine Änderungen kommen zurück in die Liste.</li>
    <li><strong>Branches:</strong> Klicke auf den aktuellen Branch, um zu wechseln, einen neuen zu erstellen (Namen eingeben und <em>Neuer Branch</em> klicken), einen anderen in den aktuellen zu mergen oder ihn zu löschen. Hast du beim Wechseln Änderungen, wählst du, ob sie mitkommen oder im bisherigen Branch zurückgelegt werden.</li>
    <li><strong>Synchronisieren:</strong> Der Knopf neben dem Branch macht das Passende: <em>Veröffentlichen</em>, <em>Push</em> deiner Commits, <em>Pull</em> der Commits von GitHub oder <em>Fetch</em>, um nach neuen Commits zu sehen. Pull, Push, Merge und Fetch heißen in allen Sprachen wie bei GitHub.</li>
    <li><strong>Konflikte:</strong> Wurde eine Datei beim Merge in beiden Branches geändert, wähle die Version, die bleibt, und klicke auf <em>Merge abschließen</em>.</li>
    <li><strong>Merge:</strong> Klicke auf den Merge-Knopf in der Leiste des Panels (oder <em>Anderen Branch in … mergen</em> im Branch-Menü) und wähle den Branch, dessen Commits zum aktuellen hinzukommen sollen, auch solche, die nur auf GitHub sind.</li>
    <li><strong>.gitignore:</strong> Beim Erstellen des Repositorys fragt der Editor, ob du eine <code>.gitignore</code> für Ren'Py möchtest (damit die von Ren'Py erzeugten Dateien, Spielstände, Protokolle und Builds nicht hochgeladen werden) oder ob du schon eine hast oder sie selbst schreibst. Fehlen deiner <code>.gitignore</code> Regeln oder sind ausgeschlossene Dateien noch in Git (wie <code>.rpyc</code>), sagt dir das Panel Bescheid und behebt es per Knopfdruck.</li>
  </ul>
  <h3>Deine Novel zum ersten Mal auf GitHub hochladen</h3>
  <ol>
    <li>Nutzt das Projekt Git noch nicht, klicke auf <em>Repository erstellen</em> und mach deinen ersten Commit.</li>
    <li>Klicke auf <em>Repository auf GitHub erstellen</em>, erstelle es leer und kopiere seine Adresse.</li>
    <li>Füge sie im Panel ein und klicke auf <em>Verbinden und hochladen</em>.</li>
  </ol>
  <p>Du kannst auch ein Repository von GitHub <em>klonen</em>: Es wird heruntergeladen und im Editor geöffnet. Beim Wechseln des Branches oder Holen von Änderungen liest der Editor die Dateien neu ein; hat die geöffnete Szene ungespeicherte Änderungen, warnt er dich vorher.</p>
</section>

<section id="files">
  <h2>Dateien, die der Editor anlegt</h2>
  <table>
    <tr><th>Datei oder Ordner</th><th>Wofür</th></tr>
    <tr><td><code>characters.rpy</code>, <code>backgrounds.rpy</code>, <code>scenes.rpy</code>, <code>expressions.rpy</code></td><td>Deklarationen von Figuren und Bildern</td></tr>
    <tr><td><code>animations.rpy</code>, <code>positions.rpy</code>, <code>audio.rpy</code></td><td>Animationen, Positionen und Audio</td></tr>
    <tr><td><code>gui/main_menu_custom/</code> und seine <code>.rpy</code></td><td>Das eigene Hauptmenü</td></tr>
    <tr><td><code>gui/editor_backup/</code></td><td>Die Originalbilder der Oberfläche vor deinen Änderungen</td></tr>
    <tr><td><code>fonts/</code></td><td>Die hinzugefügten Schriften mit ihrer Lizenz</td></tr>
    <tr><td><code>patch_support.rpy</code>, <code>patch/</code>, <code>images/patch/</code></td><td>Der Patch (wenn aktiviert)</td></tr>
    <tr><td><code>.renpy-editor/</code> (neben <code>game</code>)</td><td>Patch-Einstellungen (gehören in Git). Nicht Teil des Spiels. Die Sicherungen der Änderungen von Claude liegen getrennt im Datenordner von NovelBlocks auf deinem Computer.</td></tr>
  </table>
</section>

<section id="report">
  <h2>{{report_title}}</h2>
  <p>Wenn etwas nicht funktioniert oder dir etwas fehlt, klicke in der Seitenleiste auf <strong>{{report_button}}</strong>. Deine Nachricht geht direkt an den Autor des Editors.</p>
  <ul>
    <li>Wähle <strong>{{report_kind_bug}}</strong> oder <strong>{{report_kind_idea}}</strong>, gib einen Titel ein und beschreibe es genau. Bei einem Problem hilft es sehr, zu sagen, was du gemacht hast, was du erwartet hast und was passiert ist.</li>
    <li><strong>{{report_email}}</strong>: nur, damit dir geantwortet werden kann.</li>
    <li><strong>{{report_tech}}</strong> fügt die Version des Editors, das System und die Sprache hinzu. Vor dem Senden siehst du genau, was dabei ist; deine Novel und deine Dateien werden nie gesendet.</li>
    <li><strong>{{report_via}}</strong> <em>{{report_via_email}}</em> geht direkt an den Autor, ohne Konto. Wenn du GitHub bevorzugst, wähle <em>{{report_via_github}}</em>: Im Browser öffnet sich ein bereits ausgefülltes öffentliches Issue, das du mit deinem Konto veröffentlichst.</li>
  </ul>
  <p>Ohne Verbindung kannst du mit <em>{{report_copy}}</em> die Nachricht auf anderem Weg senden.</p>
</section>

<section id="troubleshooting">
  <h2>Häufige Probleme</h2>
  <dl>
    <dt>„{{renpy_required_title}}“ oder das Spiel startet nicht</dt>
    <dd>Prüfe unter {{settings}} → Ren'Py, ob der Pfad auf deine <code>renpy.exe</code> zeigt, oder nutze <em>{{renpy_change_or_install}}</em>.</dd>
    <dt>Eine Figur oder ein Hintergrund erscheint nicht in den Auswahllisten</dt>
    <dd>Sie müssen im Fenster <a href="#declarations">{{declarations}}</a> deklariert sein (oder in den Deklarationsdateien des Editors).</dd>
    <dt>Die Vorschau zeigt ein Feld mit dem Namen eines Bildes</dt>
    <dd>Das Bild ist nicht deklariert oder seine Datei fehlt. Die Karte und Claudes Prüfung helfen, solche Fälle zu finden.</dd>
    <dt>Eine installierte Schrift fehlt</dt>
    <dd>Es werden nur Schriften mit freier Lizenz gezeigt, weil sie ins Spiel kopiert werden. Suche eine ähnliche bei Google Fonts.</dd>
    <dt>Ich habe Änderungen an einem label verloren</dt>
    <dd>{{save_to_file}} ersetzt den Inhalt des Ziel-labels. Hat Claude die Änderung gemacht, kannst du sie unter <em>{{claude_changes}}</em> rückgängig machen.</dd>
  </dl>
</section>
`
};
