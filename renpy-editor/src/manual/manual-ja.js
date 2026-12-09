// NovelBlocks — ユーザーマニュアル（日本語）。{{key}} = 画面上の表示
(window.MANUALS = window.MANUALS || {}).ja = {
  title: 'NovelBlocks マニュアル',
  search: 'マニュアルを検索',
  contents: '目次',
  noResults: 'この文字列を含むセクションはありません。',
  html: `
<section id="intro">
  <h2>はじめに</h2>
  <p>NovelBlocks は、<a href="https://www.renpy.org" target="_blank" rel="noopener">Ren'Py</a> でビジュアルノベルを作るためのビジュアルエディターです。すべてのコードを手で書く代わりに、<strong>ブロック</strong>（セリフ、背景の切り替え、キャラクターの登場と退場、選択肢など）を並べて各シーンを作ると、エディターが Ren'Py のコードを書いてくれます。コードはいつでも表示でき、直接編集することもできます。</p>
  <p>エディターは Ren'Py プロジェクトのファイルをそのまま扱います。ここで保存したものは普通のプロジェクトなので、Ren'Py のランチャーやテキストエディターでも開けます。</p>
  <p><strong>はじめての方へ：</strong>サイドバーの<em>{{tut_button}}</em>を押してください。NovelBlocks で作ったビジュアルノベルで、スロース先生が知りたいことを聞いて説明してくれます。プレイすることも、エディターで開いて各部分の作り方を見ることもできます（現在はスペイン語のみ）。</p>
  <div class="man-note"><strong>コードの用語。</strong>Ren'Py のコードに由来する名前（<code>label</code>、<code>jump</code>、<code>call</code>、<code>Solid</code> など）は、コードと一致するようにすべての言語で同じ表記にしています。</div>
  <p>NovelBlocks は独立した非公式のツールで、Ren'Py プロジェクトとは提携しておらず、承認も受けていません。クレジットとライセンスは<em>設定 → このアプリについて・クレジット</em>にあります。</p>
</section>

<section id="start">
  <h2>最初のステップ</h2>
  <h3>必要なもの</h3>
  <p><strong>ゲームのテスト</strong>、<strong>新しいプロジェクトの作成</strong>、<strong>ビルド</strong>には、パソコンに Ren'Py（SDK）が必要です。エディターが見つけられない場合は、次の 3 つから選べます。</p>
  <ul>
    <li><strong>Ren'Py 8.3.4 をダウンロードしてインストール（推奨）：</strong>NovelBlocks で動作確認済みのバージョン（約 155 MB）を renpy.org からダウンロードし、ファイルが壊れていないか確認して、選んだフォルダーにインストールします。未確認ですが最新版をインストールすることもできます。</li>
    <li><strong>バージョン：</strong><em>設定 → Ren'Py</em> で、エディターが使っているバージョンと、それが動作確認済みかどうかがわかります。新しい Ren'Py で問題が起きたら<em>変更またはインストール</em>を開いてください。このコンピューターの Ren'Py が一覧表示され、<em>使う</em>で 8.3.4 に戻せます。別のバージョンをインストールしても既存のものは消えません。</li>
    <li><strong>{{renpy_go_website}}</strong>：自分でダウンロードします。</li>
    <li><strong>{{renpy_select_existing}}：</strong>インストール済みの <code>renpy.exe</code> を選びます。</li>
  </ul>
  <p>あとからいつでも <a href="#settings">{{settings}}</a> → Ren'Py → <em>{{renpy_change_or_install}}</em> で変更できます。</p>
  <h3>メイン画面</h3>
  <ul>
    <li><strong>サイドバー（左）：</strong>エディターの各セクション（<em>{{map_button}}、{{nav_scenes}}、{{declarations}}</em>）、<strong>{{nav_interface}}</strong>グループ（<em>{{main_menu_button}}、{{gui_editor_title}}、{{menus_editor_title}}</em>）、プロジェクトの操作（<em>{{open_project}}、{{new_project}}、{{game_settings}}、{{tl_title}}、{{build_game}}</em>）、下部に<em>{{launch_project}}</em>、この<em>{{manual}}</em>、エディターの<em>{{settings}}</em>があります。その下に開いているプロジェクトのフォルダーが表示されます。</li>
    <li><strong>ヘッダー：</strong>作業中の <code>.rpy</code> ファイル、<em>{{target_label}}</em>、表示するパネルを選ぶ<em>{{panels_show}}</em>メニュー、<em>{{clear_all}}</em>、<em>{{save_to_file}}</em>。</li>
    <li><strong>作業エリア：</strong>ファイル一覧、ブロックパレット、シーンのブロック一覧、シーンのプレビュー、コードのプレビュー。</li>
  </ul>
  <p>エディター名の横のボタンか <kbd>Ctrl</kbd>+<kbd>B</kbd> でサイドバーを<strong>折りたたむ</strong>と、作業スペースが広がります。折りたたんだ状態でマウスをウィンドウの左端に持っていくと表示され、離すと隠れます。サイドバーが出ている間は、<strong>固定</strong>ボタンで左側に固定し直せます。</p>
  <p><strong>パネルを自由に配置。</strong>ファイル、ブロックを追加、シーンのブロック、シーンのプレビュー、コードのプレビュー、マニュアルはパネルです。タブを端や別のパネルの上にドラッグすると、そこに置いたりタブとしてまとめたりでき、パネル間の境界をドラッグするとサイズを変えられます。各パネルの角のボタンで<em>フロート</em>（他の上に浮かせて動かせるウィンドウ）にしたり、もう一度<em>ドッキング</em>したりできます。タブの <em>X</em> で閉じ、<em>表示</em>メニューから再び開いたり<em>レイアウトをリセット</em>したりできます。配置はエディターが覚えています。マニュアルは起動時には開きません。マニュアルのボタン（または F1）でウィンドウとして開き、タブの X で閉じます。</p>
  <div class="man-tip"><strong>ヒント：</strong>いつでも <kbd>F1</kbd> を押すとこのマニュアルが開きます。</div>
</section>

<section id="projects">
  <h2>プロジェクト</h2>
  <h3>プロジェクトを開く</h3>
  <p><strong>{{open_project}}</strong>を押し、ゲームのフォルダー（<code>game</code> フォルダーを含むもの）か、<code>game</code> フォルダーそのものを選びます。エディターは最後のプロジェクトを覚えていて、次回は自動で開きます。</p>
  <p>開いたとき、足りないものがあればエディターが作成します。<code>audio</code>、<code>images/characters</code>、<code>images/backgrounds</code>、<code>images/scenes</code>、<code>images/expressions</code> の各フォルダーと、宣言を保存するファイル（<code>characters.rpy</code>、<code>backgrounds.rpy</code>、<code>scenes.rpy</code>、<code>expressions.rpy</code>、<code>animations.rpy</code>、<code>positions.rpy</code>、<code>audio.rpy</code>）です。ほかのファイルには触れません。</p>
  <p>別の名前のフォルダーで宣言された画像がある場合、英語名のフォルダーに移動して <code>.rpy</code> のパスを更新するか確認されます。断ることもできます。</p>
  <h3>新しいプロジェクトを作る</h3>
  <p><strong>{{new_project}}</strong>を押して名前を入力し、<strong>解像度</strong>（1920×1080 がバランスのよい選択です）とゲームの<strong>インターフェースの色</strong>を選びます。プロジェクトは Ren'Py によって<em>{{projects_dir}}</em>に作成され（未設定ならエディターが尋ねます）、自動で開きます。</p>
  <h3>エディター外での変更</h3>
  <p>ほかのプログラムで <code>.rpy</code> を編集した場合（または Claude が変更した場合。<a href="#claude">{{claude_connection}}</a>を参照）、エディターはそれを検知してプロジェクトのデータを読み込み直します。</p>
</section>

<section id="declarations">
  <h2>{{declarations}}：キャラクター、画像など</h2>
  <p><strong>{{declarations}}</strong>ウィンドウには、物語で使うもの（キャラクター、その画像、背景など）がまとまっています。ここで追加したものが、各ブロックの選択リストに表示されます。次のタブがあります。</p>
  <ul>
    <li><strong>{{tab_characters}}：</strong>各キャラクターには「{{char_id}}」（コードで使う名前）、「{{char_name}}」、名前の色、表情のタグがあります。</li>
    <li><strong>{{tab_sprites}}：</strong>キャラクターごとの画像で、種類（衣装など）ごとに整理されています。名前は <code>キャラクター_種類_番号</code>（例：<code>Ryu_hunter_1</code>）です。1 枚ずつ追加するか、<em>{{add_batch}}</em>でまとめて追加できます。</li>
    <li><strong>{{tab_expressions}}：</strong>セリフに添えるサイドイメージ（side image）。</li>
    <li><strong>{{tab_backgrounds}}</strong>と<strong>{{tab_scenes}}：</strong>各場所の背景と、特定の場面のイラスト（CG）。</li>
    <li><strong>{{tab_animations}}</strong>と<strong>{{tab_positions}}：</strong>キャラクターを表示するときに使える <code>transform</code> と位置。</li>
    <li><strong>位置を見ながら編集：</strong>「位置」タブには、選んだ背景とキャラクターのステージが表示され、すべての位置がガイド線で示されます。キャラクターを好きな方向にドラッグ（または矢印キー）して位置を決め、<em>保存</em>を押すと <code>positions.rpy</code> に書き込まれます。<em>保存済みに戻す</em>で未保存の変更を取り消せます。画面と同じ高さのキャラクターを上下に動かすと、位置は足の位置（<code>ypos</code> と <code>yanchor=1.0</code>）で記録されます。<code>yalign</code> では動かせないためです。<em>新しい位置</em>で作成、ごみ箱で削除（使っているシーンがあれば警告）でき、Ren'Py の位置（<code>left</code>、<code>center</code>…）は出発点としてコピーできます。</li>
    <li><strong>エフェクト：</strong>「エフェクト」タブで、キャラクターや背景用の自分だけのエフェクト（揺れ、ぼかし、鼓動、ふわふわ、セピア、夜…）を作れます。プレビューで再生されます。エフェクトはステップの組み合わせです：<em>登場時</em>（登場した瞬間の見た目）または<em>一瞬で変化</em>、<em>アニメーション</em>（動き方と長さ付き）、<em>一時停止</em>。各ステップに好きなプロパティ（不透明度、ぼかし、ズーム、回転、ずらし、彩度、明るさ、コントラスト、色相、色付け、位置）を設定でき、繰り返しもできます。テンプレートからでも空からでも始められ、<em>保存</em>で <code>animations.rpy</code> に書き込まれます。使うときは、「スプライトを表示」「複数を表示」「シーン切り替え」ブロックの<em>エフェクト</em>欄で 1 つずつ追加します（適用される順にリストに並び、それぞれ ✕ で外せます）。シーンのプレビューで再生されます。</li>
    <li><strong>変数：</strong>ストーリーが覚えておくこと（キャラクターとの友情、選んだ武器など）。名前、種類（<em>数値</em>、<em>はい／いいえ</em>、<em>テキスト</em>）、初期値、必要なら説明を入力すると、エディターが <code>variables.rpy</code> に <code>default</code> 行を書きます。一覧にはノベルのすべての変数、その場所と使用回数が表示され、宣言せずに使われている変数も知らせます。<em>プレイをまたいで記憶する</em>を選ぶと <code>persistent</code> として保存されます（解放したおまけなど）。</li>
  </ul>
  <p><code>characters.rpy</code> では、キャラクターごとにブロックがあります：<code># 名前</code>、その <code>define</code>、その下に種類ごとにまとめたスプライト（見出しは <code>## 名前 種類</code>）。新しいキャラクターは既存のキャラクターの後ろにアルファベット順で追加されます（主人公を先頭に置いていれば先頭のまま）。<em>不明</em>にしたキャラクターは先頭の <code># Unknown</code> セクションに入ります。</p>
  <p>削除するときは、画像ファイルも削除するか残すかを確認されます。</p>
</section>

<section id="scenes">
  <h2>{{nav_scenes}}：ブロックエディター</h2>
  <p>ここがメインのセクションです。シーンは Ren'Py の <code>label</code> で、その中身はブロックの並びです。</p>
  <h3>ファイルと対象の label</h3>
  <ul>
    <li><strong>{{panel_files}}</strong>パネルで作業中の <code>.rpy</code> ファイルを選びます。<strong>+</strong> で新しいファイルを作れます。</li>
    <li><strong>{{target_label}}</strong>で編集する label を選ぶと、そのブロックが読み込まれます。<em>{{end_of_file}}</em>を選ぶと、保存した内容は新しいものとしてファイルの末尾に追加されます。</li>
  </ul>
  <h3>ブロックの追加と並べ替え</h3>
  <p><strong>{{palette_title}}</strong>パレットでは、ブロックが色ごとにまとめられています：<em>{{block_group_text}}、{{block_group_scene}}、{{block_group_flow}}、{{block_group_audio}}、{{block_group_advanced}}</em>（パッチを有効にしていれば<em>{{block_group_patch}}</em>も）。押すとフォームが開き、新しいブロックは<strong>選択中のブロックの下</strong>に入ります。</p>
  <p>ブロックをクリックすると選択され、操作（<em>{{btn_edit}}、{{btn_duplicate}}、{{btn_duplicate_end}}、{{btn_move_up}}、{{btn_move_down}}、{{btn_delete}}</em>）が表示され、プレビューにその時点のシーンが映ります。ダブルクリックで編集します。ドラッグで並べ替えることもできます。</p>
  <p>別の場所に置くには、パレットからブロックの種類を好きな位置まで<strong>ドラッグ</strong>するか（線で落ちる位置が示されます）、2 つのブロックの間にマウスを合わせて現れる <strong>+</strong> を押し、そこに置くブロックを選びます。</p>
  <table>
    <tr><th>キー</th><th>操作</th></tr>
    <tr><td><kbd>↑</kbd> <kbd>↓</kbd></td><td>前または次のブロックを選択</td></tr>
    <tr><td><kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></td><td>ブロックを上下に移動</td></tr>
    <tr><td><kbd>Enter</kbd></td><td>ブロックを編集</td></tr>
    <tr><td><kbd>Delete</kbd></td><td>ブロックを削除（確認あり）</td></tr>
  </table>
  <h3>保存</h3>
  <p><strong>{{save_to_file}}</strong>は、ブロックを作業中のファイルに書き込みます。対象の label があれば<strong>その中身をすべて置き換え</strong>（確認あり）、なければ末尾に追加します。<strong>{{clear_all}}</strong>はファイルに触れずにブロック一覧を空にします。</p>
  <p>未保存の変更があるまま label やファイルを切り替えると、失う前にエディターが知らせます。</p>
  <h3>パネル</h3>
  <p><strong>{{panels_show}}</strong>で表示するパネルを選びます：<em>{{panel_files}}、{{panel_palette}}、{{panel_preview}}</em>、<em>{{panel_code}}</em>。端をドラッグするとサイズを変えられ、端をダブルクリックすると最初のサイズに戻ります。レイアウトは記憶されます。</p>
  <h3>キーボードショートカット</h3>
  <ul>
    <li><kbd>Ctrl</kbd>+<kbd>C</kbd> で選択中のブロックをコピー、<kbd>Ctrl</kbd>+<kbd>X</kbd> で切り取り、<kbd>Ctrl</kbd>+<kbd>V</kbd> で選択中のブロックのすぐ下に貼り付けます。ブロックの間の <strong>+</strong> から好きな位置に貼り付けることもできます。</li>
    <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> でシーンの最近の変更（ブロックの作成・削除・移動も含む）を元に戻し、<kbd>Ctrl</kbd>+<kbd>Y</kbd> でやり直します。</li>
    <li><kbd>Ctrl</kbd>+<kbd>S</kbd> でシーンを保存します。</li>
    <li>複数のブロックを選ぶには：<kbd>Ctrl</kbd>+クリックで追加・解除、<kbd>Shift</kbd>+クリックで2つの間をすべて選択、<kbd>Shift</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> で選択を広げ、<kbd>Ctrl</kbd>+<kbd>A</kbd> ですべて選択（<kbd>Esc</kbd> で解除）。上にバーが出て、コピー・切り取り・複製・削除ができ、ショートカットもまとめて使えます。</li>
  </ul>
  <p>入力欄やコードに入力している間は、これらのキーはその場所で通常どおり動作します。</p>
</section>

<section id="blocks">
  <h2>ブロックの種類</h2>
  <h3>{{block_group_text}}</h3>
  <ul>
    <li><strong>{{block_dialogue}}：</strong>キャラクターのセリフ。その場面のサイドの<em>表情</em>を選んだり、<em>心の声</em>（&lt;&lt; &gt;&gt; に囲まれた斜体）にしたりできます。</li>
    <li><strong>{{block_narration}}：</strong>名前のない地の文。</li>
  </ul>
  <h3>{{block_group_scene}}</h3>
  <ul>
    <li><strong>{{block_scene}}：</strong>背景やイラストを表示し（<code>scene</code>）、キャラクターをすべて消します。トランジション（<code>with</code>）や、ぼかし（<code>blur</code>）などのエフェクトを追加できます。</li>
    <li><strong>{{block_show}}：</strong>キャラクターを表示します（<code>show</code>）。画像、位置やアニメーション（<code>at</code>）、トランジション、別の画像の後ろに置くか（<code>behind</code>）、反転（<code>xflip</code>）、ぼかし（<code>blur</code>）などのエフェクトを選べます。</li>
    <li><strong>{{block_show_multi}}：</strong>複数のキャラクターを共通のトランジションで同時に表示します。</li>
    <li><strong>{{block_hide}}</strong>と<strong>{{block_hide_multi}}：</strong>キャラクターを画面から消します（<code>hide</code>）。前のブロックから、今画面にいるキャラクターが候補に出ます。</li>
    <li><strong>{{block_solid}}：</strong>単色のレイヤー（黒へのフェードや色かぶせなど）で、不透明度を設定できます。</li>
  </ul>
  <h3>{{block_group_flow}}</h3>
  <ul>
    <li><strong>{{block_menu}}：</strong>選択肢のメニュー（<code>menu</code>）。各選択肢は label へのジャンプ（<code>jump</code>）、呼び出し（<code>call</code>）、コードの実行、独自のブロックを持つことができます。選択肢の横にキャラクターを表示したり、選択肢を心の声の吹き出しのように左側に置いたりできます。</li>
    <li><strong>{{block_condition}}：</strong>条件を満たすときだけ実行するブロック（<code>if</code>）。<code>elif</code> と <code>else</code> は任意です。例：<code>yuujou &gt;= 3 and not kokuhaku</code>。</li>
    <li><strong>{{block_jump}}：</strong>別の label へ移動し、戻ってきません。</li>
    <li><strong>{{block_call}}：</strong>別の label へ移動し、そこが <code>return</code> で終わるとここに戻ります。複数の場所で繰り返す部分に便利です。</li>
    <li><strong>{{block_label}}：</strong>新しい label を、すぐ後ろかファイルの末尾に作ります。</li>
    <li><strong>{{block_pause}}：</strong>数秒待つか、空欄ならプレイヤーがクリックするまで待ちます。</li>
  </ul>
  <h3>{{block_group_audio}}</h3>
  <ul>
    <li><strong>{{block_music}}：</strong>音楽の再生（<code>play</code>）、予約（<code>queue</code>）、停止（<code>stop</code>）。ループの有無も選べます。選ぶ前に <code>game/audio</code> のファイルを試聴できます。</li>
  </ul>
  <h3>{{block_group_advanced}}</h3>
  <ul>
    <li><strong>{{block_comment}}：</strong>ゲームには表示されない自分用のメモ。</li>
    <li><strong>{{block_custom}}：</strong>専用のブロックがない Ren'Py のコード。</li>
  </ul>
  <h3>ブロックの中のブロック</h3>
  <p>「{{block_menu}}」の選択肢と「{{block_condition}}」の分岐には、ほかのブロックを入れられます。フォームには追加用のボタンの列と、編集・並べ替え・削除ができる一覧があります。</p>
</section>

<section id="preview">
  <h2>{{scene_preview}}と{{code_preview}}</h2>
  <h3>{{scene_preview}}</h3>
  <p>選択中のブロックの時点でのシーンを表示します。背景、所定の位置のキャラクター、名前と文章の入ったテキストボックス、または選択肢です。<code>gui.rpy</code> の解像度・色・フォント・サイズを使うので、ゲームとよく似た見た目になります。トランジションやアニメーションは再生しません。</p>
  <p>下端をドラッグすると高さを変えられます。</p>
  <p><strong>キャラクターを動かす：</strong>プレビューでキャラクターをドラッグすると別の場所に置けます。離したときに、そのブロック用の新しい位置を作るか、使っている位置を移動するか（自分の位置の場合。使っているすべてのシーンで変わります）を選べます。</p>
  <h3>{{code_preview}}</h3>
  <p>ブロックから生成される Ren'Py のコードを表示します。<strong>直接編集</strong>でき、ブロックも入力に合わせて変わります。<kbd>Ctrl</kbd>+<kbd>Z</kbd> で元に戻し、<kbd>Ctrl</kbd>+<kbd>Y</kbd> でやり直します。<em>{{copy_code}}</em>はクリップボードにコピーし、<em>{{export}}</em>は別ファイルに保存します。</p>
  <div class="man-tip"><strong>{{spellcheck}}：</strong>{{settings}}で有効にすると、物語の文章の誤字に下線が引かれます。単語を右クリックすると候補の表示や辞書への追加ができます。</div>
</section>

<section id="map">
  <h2>{{map_title}}</h2>
  <p><strong>{{map_button}}</strong>は、すべてのシーン（label）をつながったカードとして表示し、物語の流れや各選択肢の行き先がひと目でわかるようにします。</p>
  <ul>
    <li>各カードには label の名前、背景のサムネイル、概要（最初のセリフ、または <code>label 名前:</code> の後ろに書いたコメント）、キャラクターと選択肢の数、長さが表示されます。</li>
    <li>線は<strong>{{map_legend_jump}}</strong>（実線）、<strong>{{map_legend_call}}</strong>（破線）、<strong>{{map_legend_choice}}</strong>を表し、選択肢の文章と条件（あれば）が付きます。</li>
    <li>バッジ：<strong>{{map_badge_start}}</strong>（<code>start</code> の label）、<strong>{{map_badge_ending}}</strong>（ゲームが終わる）、<strong>{{map_badge_missing}}</strong>（まだ書いていない label へのジャンプがある）、<strong>{{map_badge_unreachable}}</strong>（どこからもたどり着けない）。パッチのコンテンツがあるシーンには「{{map_patch}}」の印が付きます。</li>
    <li>引数のある label（補助ルーチン）は、マップが混み合わないよう表示しません。</li>
  </ul>
  <h3>マップの操作</h3>
  <p>ドラッグで移動し、マウスホイール（または<em>{{map_zoom_in}}、{{map_zoom_out}}</em>、<em>{{map_fit}}</em>）で拡大縮小します。</p>
  <h3>サイドパネル</h3>
  <ul>
    <li><strong>{{map_tab_scene}}：</strong>カードをクリックすると、ファイル、行き先のシーンと来る元のシーン、登場キャラクター、各選択肢の効果が表示されます。<em>{{map_open}}</em>でシーンエディターに読み込みます。</li>
    <li><strong>{{map_tab_vars}}：</strong>物語の変数、初期値、変わる場所、確認される場所。変数をクリックすると、該当するシーンがマップ上で強調されます。初期値がない変数には <code>default</code> を追加するよう勧められます。</li>
  </ul>
</section>

<section id="main-menu">
  <h2>{{main_menu_button}}</h2>
  <p>コードを書かずにゲームのメインメニューを作れます。<strong>{{mm_enabled}}</strong>をオンにして、次を調整します。</p>
  <ul>
    <li><strong>背景：</strong>プロジェクト元々の背景、単色、画像、アニメーション GIF（Ren'Py は GIF を再生できないため、エディターがフレームを取り出します）、動画（WebM 推奨）。</li>
    <li><strong>上のレイヤー：</strong>元のメニューの暗いサイドパネルと、背景を暗くする効果。</li>
    <li><strong>タイトル</strong>と<strong>バージョン：</strong>文字、サイズ、フォント、色、縁取り、位置。</li>
    <li><strong>ボタン：</strong>表示するボタン（{{mm_btn_start}}、{{mm_btn_load}}、{{mm_btn_preferences}}、{{mm_btn_about}}、{{mm_btn_help}}、{{mm_btn_quit}}）、縦並びか横並び、揃え、間隔、色、背景。各ボタンは文字、画像、背景画像の上の文字にでき、<em>独自の位置</em>を持たせることもできます。</li>
    <li>メニューの<strong>音楽</strong>（<code>game/audio</code> フォルダーから）。</li>
  </ul>
  <p>プレビューでタイトルやボタンを<strong>ドラッグ</strong>して配置できます。<em>{{mm_save}}</em>でプロジェクトに書き込み、<em>{{mm_test}}</em>でゲームを起動し、<em>{{mm_reset}}</em>で初期値に戻し、<em>{{discard_changes}}</em>で未保存の内容を破棄します。</p>
  <h3>フォント</h3>
  <p>フォントはゲームの中にコピーされるため、配布が認められた<strong>フリーライセンス</strong>のものだけが表示されます。システムのフォントの多く（Arial、Calibri など）は配布できません。<em>{{mm_fonts_get_free}}</em>でほかのフォントを入手できます。</p>
</section>

<section id="gui">
  <h2>{{gui_editor_title}}</h2>
  <p>ゲームのインターフェース（<code>gui.rpy</code> で定義される部分）の見た目を変え、結果をすぐに確認できます。プレビューには<strong>{{gui_tab_dialogue}}</strong>、<strong>{{gui_tab_choice}}</strong>、<strong>{{gui_tab_quick}}</strong>の 3 つのタブがあり、右側の設定はタブに合わせて切り替わります。メニュー（セーブ、ロード、設定…）は<a href="#game-menus">{{menus_editor_title}}</a>で編集します。</p>
  <ul>
    <li><strong>{{gui_section_text}}：</strong>セリフ・名前・メニューのフォントとサイズ、色、アクセントカラー、<em>{{gui_cps}}</em>（1 秒あたりの文字数。0 = 一度に表示）。</li>
    <li><strong>{{gui_section_textbox}}</strong>と<strong>{{gui_section_name}}：</strong>文章の高さ・位置・幅、揃え、名前ボックス。</li>
    <li><strong>{{gui_section_choice}}：</strong>ボタンの幅、文字サイズ、間隔、色、背景。</li>
    <li><strong>{{gui_tab_quick}}：</strong>セリフ枠の下の小さなボタンです。グループかボタンをクリックして編集し、ドラッグで動かせます。<a href="#game-menus">{{menus_editor_title}}</a>のナビゲーションと同じように使えます（位置、横・縦の並び、文字、スタイル、ボタンの個別編集）。</li>
  </ul>
  <p>各画像（テキストボックス、名前ボックス、ボタン、メニューの背景）は「{{gui_image_keep}}」（プロジェクトにある画像）、「{{gui_image_own}}」、「{{gui_image_generated}}」（選んだ色・不透明度・角の丸み・余白でエディターが描画）から選べます。初めて画像を置き換える前に、元の画像を <code>gui/editor_backup</code> に保存します。</p>
  <p>プレビューでテキストボックス、名前、ボタンを<strong>ドラッグ</strong>して、移動やサイズ変更ができます。</p>
  <h3>Google Fonts</h3>
  <p><em>{{gfonts_open}}</em>は SIL Open Font License のフォントのカタログを開きます。これらはゲームと一緒に使用・配布できます。追加すると、ライセンスとともにプロジェクトの <code>fonts</code> フォルダーにダウンロードされます。ファイルからフォントを追加することもできます。</p>
  <p><em>{{save}}</em>は変更した値だけを書き込み、<em>{{discard_changes}}</em>は未保存の内容を破棄します。</p>
</section>

<section id="game-menus">
  <h2>{{menus_editor_title}}</h2>
  <p>プレイ中に Ren'Py が表示するメニューの見た目を、ひとつずつプレビューで確認しながら変えられます。編集するファイルは<a href="#gui">{{gui_editor_title}}</a>と同じです（<code>gui.rpy</code> と <code>options.rpy</code>）。タブ：</p>
  <ul>
    <li><strong>{{gui_tab_common}}：</strong>すべてのメニューに共通する部分。背景とその上のレイヤー、ボタンの色、タイトルとラベル、左側のナビゲーションボタンの位置（ドラッグでも動かせます）。</li>
    <li><strong>{{gui_tab_saveload}}：</strong>スロットの列数と行数、サイズ（最初のスロットの角をドラッグ）、間隔、スクリーンショットのサイズ、スロットの文字と背景、ページボタン。</li>
    <li><strong>{{gui_tab_prefs}}：</strong>間隔、ラベルのサイズ、スライダー（バーとつまみ。「{{gui_image_generated}}」で描くこともできます）。</li>
    <li><strong>{{gui_tab_history}}：</strong>各項目の高さと、名前・テキストの位置、幅、揃え。名前、テキスト、その右端、項目の下端をドラッグできます。</li>
    <li><strong>{{gui_tab_about}}：</strong>「ゲームについて」画面の文章（<code>options.rpy</code> の <code>gui.about</code>）。空行で新しい段落になります。</li>
    <li><strong>{{gui_tab_confirm}}：</strong>「本当に終了しますか？」などの質問の枠と、後ろを暗くするレイヤー。</li>
  </ul>
  <p>画像は{{gui_editor_title}}と同じく「{{gui_image_keep}}」「{{gui_image_own}}」「{{gui_image_generated}}」から選べ、元の画像は <code>gui/editor_backup</code> にコピーされます。2 つのエディターは同時に開けます。それぞれ自分が変えた部分だけを保存し、もう一方が保存した内容を元に戻しません。スクリーンショットのサイズは、その後のセーブに適用されます。</p>
  <h3>選択・移動・スタイル</h3>
  <p>プレビューの好きな部分（タイトル、ナビゲーション、戻るボタン、コンテンツ領域、スロット、ページボタン、確認ウィンドウ、クイックメニュー…）か、<strong>{{gm_inspector}}</strong>パネルの名前をクリックします。動かせる部分はマウスか矢印キーで移動できます（Shift で 10 ずつ）。コンテンツ領域と確認ウィンドウは角をドラッグしてサイズも変えられます。</p>
  <ul>
    <li><strong>{{gm_layout}}：</strong>正確な位置、並べ方（ナビゲーションとクイックメニューは縦・横を選べます）、間隔、タイトルの非表示。</li>
    <li><strong>{{gm_buttons}}：</strong>ナビゲーションとクイックメニューの各ボタンの文字を変えたり、消したりできます。</li>
    <li><strong>{{gm_text}}：</strong>フォント、サイズ、通常・ホバー・選択時の色、太字、斜体、文字間隔、縁取り、影。</li>
    <li><strong>{{gm_background}}：</strong>今のまま、なし、描画（色、不透明度、角の丸み、枠線。ホバー時も設定可）、または状態ごとの自分の画像。余白と最小の幅も設定できます。</li>
  </ul>
  <p><strong>ボタンを 1 つずつ。</strong>ナビゲーションとクイックメニューでは、ボタン（またはリストの鉛筆）をクリックするとそのボタンだけを編集できます：文字、<strong>画像</strong>への置き換え（通常とホバー時、サイズ付き）、独自の文字スタイルと背景、そして<strong>{{gm_btn_own_position}}</strong>。プレビューでボタンをドラッグするとグループから外れ、離した場所に残ります。こうして 1 つずつ好きな場所に置けます。グループ全体を動かすには、角に出るハンドルを使います（ボタンの間の隙間をドラッグしても動きます）。<strong>{{gm_btn_own_position}}</strong>のチェックを外すとボタンはグループに戻ります。ボタンで変えない部分は、グループのほかのボタンと同じです。</p>
  <p><strong>{{gm_section_global}}</strong>（{{gui_tab_common}}タブ）では、メニューを開く・切り替える・閉じるときの<strong>トランジション</strong>、すべてのボタンの<strong>効果音</strong>、自分の<strong>マウスカーソル</strong>を選べます。</p>
  <p>すべて <code>game/game_menus_custom.rpy</code> に保存されます（メインメニューの <code>main_menu_custom.rpy</code> と同じ仕組み）。<code>screens.rpy</code> は変更しません。必要なとき（スロットの移動、ナビゲーションを横並びにする、ボタン名の変更…）は、プロジェクトのその画面のコピーに変更を加えて入れます。ファイルを削除するといつものメニューに戻ります。<code>screens.rpy</code> の画面が大きく変更されている場合は、エディターがそれを知らせ、その部分には手を付けません。</p>
</section>

<section id="languages">
  <h2>{{tl_title}}</h2>
  <p>Ren'Py の翻訳システムで、ノベルを他の言語でも公開できます。シーンは 1 つの言語（原文）で書き、追加した言語ごとに翻訳文が <code>game/tl/&lt;言語&gt;/</code> に保存されます。未翻訳の部分は原文で表示されるので、途中でも公開できます。</p>
  <ol>
    <li><strong>{{tl_add}}：</strong>言語を選ぶと、Ren'Py がノベルのすべての文章を翻訳できる状態にします（数秒かかります）。Ren'Py 自身の文章（はい、いいえ、お知らせ…）は、SDK にその言語があれば自動で入ります。</li>
    <li><strong>リストで翻訳：</strong>左が原文、右が翻訳です。「{{tl_filter_pending}}」「{{tl_filter_done}}」「{{tl_filter_all}}」で絞り込み、パート（各シーンや「{{tl_strings}}」）を選んだり、文章を検索したりできます。「{{mm_save}}」で書き込みます。</li>
    <li><strong>{{tl_update}}：</strong>ストーリーを変えたら、新しいセリフを追加します。編集したセリフは「{{tl_filter_old}}」になります。新しい版を翻訳するとき、似ていれば以前の翻訳を提案し、その後古いものを削除できます。</li>
    <li><strong>{{tl_test}}：</strong>その言語でゲームを直接開きます。</li>
  </ol>
  <h3>翻訳のための機能</h3>
  <ul>
    <li><strong>{{tl_export}}</strong>は、Excel、LibreOffice、Google スプレッドシートで開ける表（CSV）を翻訳者向けに作ります。<strong>{{tl_import}}</strong>で「translation」列の翻訳がリストに入り、保存前に確認できます。</li>
    <li><strong>{{tl_ai}}</strong>は、AI チャットのエージェントに、未翻訳の部分（または選んだシーン）を NovelBlocks のツールで翻訳するよう頼みます。変更はすべて記録され、元に戻せます。</li>
  </ul>
  <h3>{{tl_settings}}</h3>
  <ul>
    <li><strong>{{tl_source}}</strong>：ノベルを書いている言語。</li>
    <li><strong>{{tl_selector}}</strong>：設定画面に言語を切り替えるボタンのグループを追加します。各言語の名前は自由に決められます。</li>
    <li><strong>{{tl_start}}</strong>：原文、プレイヤーのシステムの言語（翻訳があれば）、または特定の言語。最初だけで、その後はプレイヤーの選択を覚えます。</li>
    <li>言語ごとの<strong>{{tl_font}}</strong>：中国語・日本語・韓国語には、その文字を含むフォントが必要です。</li>
    <li><strong>{{tl_names}}</strong>：Ren'Py が翻訳するのは <code>Character(_("名前"))</code> と書かれた名前だけです。ボタン 1 つで既存の名前を準備でき、新しいキャラクターは最初からこの形で作られます。</li>
  </ul>
  <p>これらの設定は <code>game/languages_custom.rpy</code> に保存され、<code>screens.rpy</code> は変更しません。</p>
</section>

<section id="game-settings">
  <h2>{{game_settings}}</h2>
  <h3>{{game_tab_general}}</h3>
  <ul>
    <li><strong>{{game_name}}</strong>と<strong>{{game_version}}</strong>（<code>config.name</code> と <code>config.version</code>）。</li>
    <li><strong>{{game_build_name}}</strong>（<code>build.name</code>）：空白やアクセント記号なし。ビルドで作られるファイルの名前に使われます。手で変えるまでは、ゲーム名に合わせて変わります。</li>
    <li><strong>{{game_icon}}：</strong>画像（できれば正方形で 512×512 以上）を選ぶと、ウィンドウのアイコンと Windows（<code>icon.ico</code>）・Mac（<code>icon.icns</code>）のアイコンが作られます。</li>
  </ul>
  <p>名前を変えてもセーブデータのフォルダーは変わらないので、アップデート後もプレイヤーのセーブは失われません。</p>
  <h3>{{patch}}</h3>
  <p><a href="#patch">パッチ</a>を参照してください。</p>
</section>

<section id="checkpoints">
  <h2>チェックポイント：途中からテストする</h2>
  <p><strong>チェックポイント</strong>を使うと、最初からプレイしなくても、好きな変数の値で物語の特定の地点からテストできます。</p>
  <ol>
    <li>任意のシーンで、始めたい位置の直前に<strong>チェックポイント</strong>ブロック（パレットの<em>テスト</em>グループ）を追加します。</li>
    <li>名前と変数・値を入力します。例：<code>yuujou = 3</code>、<code>buki = Tsurugi</code>。数値と <code>True</code>/<code>False</code> はそのまま、テキストには自動で引用符が付きます。エディターがノベルの変数を見つけてボタンで表示します。クリックすると初期値付きで追加されます。値は種類に応じて選べます：数値は入力欄（ストーリーで使われる値を表示）、True/False は「はい/いいえ」、テキストはストーリーで使われるテキストの一覧から。</li>
    <li><strong>ここからテスト</strong>を押します。シーンに未保存の変更があれば、先に保存されます。ゲームは次のブロックから、その変数の状態で始まります。</li>
  </ol>
  <p>スクリプト上のチェックポイントはコメント（<code>## checkpoint: …</code>）にすぎず、ゲームでは実行されず、コンパイルもされません。Ren'Py のセーブスロットも使いません。</p>
  <p>サイドバーの<strong>チェックポイント</strong>で、プロジェクトのすべてのチェックポイントをテスト・削除できます。チェックポイントから始めるには、同じシーン内でその後にブロックが必要です。</p>
</section>

<section id="build">
  <h2>{{build_game}}</h2>
  <p><strong>{{build_game}}</strong>は、Ren'Py がなくてもダウンロードして遊べるファイルを作ります。システムを選びます。</p>
  <ul>
    <li><strong>{{build_pkg_win}}</strong>（.zip）、<strong>{{build_pkg_linux}}</strong>（.tar.bz2）、<strong>{{build_pkg_mac}}</strong>（.zip に圧縮したアプリ）。</li>
    <li><strong>{{build_pkg_pc}}：</strong>両方に使える 1 つの .zip。</li>
    <li><strong>{{build_pkg_market}}：</strong>3 つのシステムを含む .zip で、ストアへのアップロード用。</li>
  </ul>
  <p>出力先のフォルダーを選んで<em>{{build_start}}</em>を押します。進行状況が表示されます。その間ダイアログを隠しても（終わると通知されます）、中止してもかまいません。完了したら<em>{{build_open_folder}}</em>でファイルを開けます。</p>
  <p>ノベルにパッチがある場合は、ここでビルドするバージョンも選びます（<a href="#patch">パッチ</a>を参照）。</p>
  <h3>Android</h3>
  <p>同じダイアログで <strong>APK</strong>（スマホでのテストや、itch.io などでの自分での配布向け）と <strong>AAB</strong>（Google Play が求める形式）を選べます。初回はエディターが 4 つのステップを案内し、必要なものをダウンロードします：</p>
  <ol>
    <li><strong>Ren'Py の Android ツール（RAPT）</strong>：約 60 MB。Ren'Py のフォルダーに入ります。</li>
    <li><strong>Java 21</strong>：約 190 MB。エディター専用です。</li>
    <li><strong>Android SDK</strong>：数百 MB。インストール前に Google の利用規約への同意が必要です（ダイアログから読めます）。</li>
    <li><strong>署名キー：</strong>あなたまたはスタジオの名前を入力して<em>作成</em>を押します。プロジェクトのフォルダーに <code>android.keystore</code> と <code>bundle.keystore</code> として保存されます。</li>
  </ol>
  <div class="man-note"><strong>重要：</strong>キーをバックアップしてください。失うと、アプリのアップデートを公開できなくなります。</div>
  <p>次に<strong>アプリの情報</strong>を入力します：アプリ名、短い名前（アイコンの下）、<em>パッケージ名</em>（例：<code>com.yourstudio.yourgame</code>。公開後は変更できません）、バージョン、バージョン番号（Google Play でのアップデートごとに増やす整数）、画面の向き。これらは <code>android.json</code> に保存されます。</p>
  <p>最初の Android ビルドは追加のツールをダウンロードするため時間がかかります。2 回目以降はずっと速くなります。</p>
  <h3>ゲームのテスト</h3>
  <p>サイドバーの<strong>{{launch_project}}</strong>は、保存されている状態のノベルを Ren'Py で開きます。コードにエラーがあれば、起動時に Ren'Py が表示します。</p>
</section>

<section id="patch">
  <h2>パッチ</h2>
  <p>Steam などのストアでは一部のコンテンツを除いて販売し、そのコンテンツを作者のサイトで<strong>パッチ</strong>として配布し、プレイヤーがゲームに追加する、という形をとるノベルがあります。エディターがその準備をすべて行います。</p>
  <h3>1. パッチを有効にする</h3>
  <p><strong>{{game_settings}} → {{patch}}</strong>で「{{patch_enable}}」をオンにし、名前を付け、プレイヤー向けの説明を書きます（テキストファイルとしてパッチに含まれます）。右側にはパッチの内容と問題点が表示されます。</p>
  <h3>2. パッチのコンテンツを指定する</h3>
  <ul>
    <li><strong>「{{block_patch}}」ブロック</strong>（パレットの「{{block_group_patch}}」グループ）。2 つの部分があります。
      <ul>
        <li><strong>{{patch_with}}：</strong>パッチを導入したプレイヤーだけが見るブロック。<code>game/patch/</code> に別に保存されます。</li>
        <li><strong>{{patch_without}}：</strong>パッチのないプレイヤー（Steam など）が見る内容。空のままでもかまいません。その場合、物語はそのまま続きます。</li>
      </ul>
      パッチのコンテンツを保存するには、シーンに「{{target_label}}」が必要です。</li>
    <li><strong>画像：</strong><em>{{patch_choose_images}}</em>で、パッチにだけ入れる画像を指定します。エディターは宣言とともに <code>images/patch/</code> へ移動します。チェックを外すとゲームに戻ります。</li>
  </ul>
  <p>シーンのプレビューには両方のバージョンを見るための<strong>{{patch_without}} / {{patch_with}}</strong>の切り替えが表示され、マップではパッチのコンテンツがあるシーンに印が付きます。</p>
  <h3>3. ビルド</h3>
  <p><strong>{{build_game}}</strong>で次から選びます。</p>
  <ul>
    <li><strong>{{build_patch_split}}：</strong>Steam 向け。ゲームにはパッチのコンテンツが（ロックされた形でも）含まれず、パッチは別の .zip になります。中身はパッケージ化され、読めるコードは含まれず、説明が付きます。</li>
    <li><strong>{{build_patch_full}}：</strong>すべてを 1 つのゲームに。自分のサイトや itch.io 向け。</li>
    <li><strong>{{build_patch_base}}：</strong>パッチに変更がないときのアップデート用。</li>
  </ul>
  <p>ビルドの前に、ゲーム側がパッチに依存していないかを確認します。たとえば、通常のシーンでも使われているパッチの画像や、パッチにしかないシーンへのジャンプです。</p>
  <h3>プレイヤー向け</h3>
  <p>パッチの導入は、.zip をゲームのフォルダー（実行ファイルのある場所）に展開するだけです。ゲームが自動で認識します。Mac ではゲームのフォルダーがアプリの中にあるので、Mac 向けに公開する場合は説明に書いておきましょう。</p>
  <div class="man-note"><strong>ストアの規約：</strong>Steam などのストアで公開する前に、ストア外で追加されるコンテンツに関する規約を確認してください。</div>
</section>

<section id="settings">
  <h2>エディターの{{settings}}</h2>
  <ul>
    <li><strong>{{theme}}：</strong><em>{{theme_dark}}、{{theme_light}}、{{theme_oled}}</em>、<em>{{theme_custom}}</em>。カスタムでは<em>{{custom_theme_edit}}</em>で、インターフェースとコードの色を選ぶエディターが開き、変更はすぐに反映されます。<em>{{custom_theme_reset}}</em>で最初の色に戻し、<em>{{cancel}}</em>で変更を取り消します。</li>
    <li><strong>マイテーマ：</strong>色の編集画面で名前を入力して<em>テーマを保存</em>を押すと、今の色を保存できます。保存したテーマは設定のテーマの下に表示され、クリックするとすぐに切り替わります。色の編集画面の X で削除できます。</li>
    <li><strong>{{language}}：</strong>スペイン語、英語、ドイツ語、フランス語、イタリア語、ポルトガル語、ロシア語、簡体字中国語、繁体字中国語、日本語。</li>
    <li><strong>{{spellcheck}}：</strong>物語の文章をチェックする言語。</li>
    <li><strong>Ren'Py：</strong>使用中のインストールと、変更や別のインストールのためのボタン。</li>
    <li><strong>{{projects_dir}}：</strong>新しいプロジェクトの作成先。</li>
    <li><strong>{{claude_connection}}：</strong>次のセクションを参照。</li>
    <li><strong>{{update_title}}：</strong>エディターのバージョンと「{{update_check}}」ボタン。インストールしたエディターは自動でアップデートを探してバックグラウンドでダウンロードし、準備ができると知らせます。「{{update_restart}}」を押すか、次にエディターを閉じたときにインストールされます。</li>
  </ul>
</section>

<section id="claude">
  <h2>{{claude_connection}}</h2>
  <p><strong>Claude Code</strong> や <strong>Claude Desktop</strong> を使っているなら、エディターに接続して、ノベルについて自分の言葉で頼めます。「2 日目にはどんな選択肢がある？」「このシーンの冒頭がどう見えるか見せて」「この選択肢に新しい項目を追加して」など。エディターを開いている間、自分の Claude アカウントで動作します。</p>
  <h3>エディター内のチャット</h3>
  <p>いちばん手軽な方法：サイドバーの<strong>Claude とチャット</strong>を押して、人に話すように書き込みます。パネルのひとつとして開くので、好きな場所に置いたりフロートにしたりできます。設定やコマンドのコピーは不要で、チャットが自動でノベルに接続します。</p>
  <ul>
    <li>あなた自身の Claude アカウントで <strong>Claude Code</strong> を使います（キーや追加料金は不要）。未インストールなら、公式インストーラーでのインストールと<em>サインイン</em>（ブラウザーが開きます）をパネルが案内します。</li>
    <li>回答中は、何を見ているか（「シーン start を読んでいます…」）が表示されます。停止ボタンで止められます。</li>
    <li>安全のため、チャットの Claude はエディターのツールしか使えません。プログラムを実行したり、勝手にファイルを編集したりしません。変更はすべて <em>Claude の変更</em> から元に戻せます。</li>
    <li>会話はプロジェクトごとに保存され、続きから再開できます。<em>新しい会話</em>で別の会話を始められます。</li>
    <li><strong>会話</strong>には、このプロジェクトの過去の会話が日付付きで表示されます。クリックすると開いて続きから話せます（Claude は話した内容を覚えています）。ごみ箱で削除もできます。<em>新しい会話</em>を押すと、今の会話を一覧に残して別の会話を始めます。</li>
    <li><strong>開いているシーン：</strong>入力欄の下の<em>シーン付き</em>は、開いているシーンも送り、Claude が直接見られるようにします。クリックで外す／付けるを切り替えます。</li>
  <li><strong>変更前に確認する：</strong>チェックを入れると、ノベルを変更する前に毎回 Claude がチャットで確認し、書き込む内容を見せます。<em>許可</em>か<em>拒否</em>をクリックしてください。読むだけなら許可は不要です。</li>
  <li><strong>ノベルへの変更：</strong>何かを変更した回答のあとに、変更の一覧カードが表示されます。<em>変更を見る</em>で変更前後（追加は緑、削除は赤）を確認でき、<em>元に戻す</em>で元の状態に戻せます。</li>
  <li><strong>編集・コピー・再試行：</strong>自分のメッセージにマウスを乗せて鉛筆をクリックすると、変更して再送信できます。会話はその時点から続きます。Claude の回答ではコピーボタンでコピーでき、エラーが出たら<em>再試行</em>で最後のメッセージを送り直せます。</li>
    <li><strong>AI エージェント：</strong>チャットの上部で話す相手を選びます：<em>Claude</em>（Claude のサブスクリプションで）、<em>Gemini</em>（Google アカウントで無料）、<em>OpenCode</em>（無料・アカウント不要、無料モデルで）、<em>Codex</em>（ChatGPT のサブスクリプションで）。各会話は始めたときのエージェントのまま続きます。インストールやログインが必要なときはチャットにボタンが表示されます。Gemini・OpenCode・Codex のインストールには Node.js が必要です。</li>
  <li>どのエージェントでも、ノベルの変更はエディターのツールを通してのみ行われます。エージェントが自分でコマンドを実行したりファイルを書き込んだりすることはなく、変更はすべて元に戻せます。</li>
    <li><strong>画像：</strong>入力欄に画像を貼り付ける（Ctrl+V）、チャットにドラッグする、または画像ボタンを押すと、メッセージと一緒に送れます（ゲームのスクリーンショットやラフなど）。1 回のメッセージで 6 枚まで、大きすぎる画像は自動で縮小されます。Claude はいつでも見られます。Gemini・OpenCode・Codex は、エージェントが画像に対応していれば見られます（未対応ならそう表示されます）。</li>
  </ul>
  <h3>有効にする</h3>
  <ol>
    <li><strong>{{settings}} → {{claude_connection}}</strong>で「{{claude_enable}}」にチェックを入れます。最初はオフです。</li>
    <li><strong>Claude Code：</strong><em>{{claude_copy_command}}</em>を押し、ターミナルで一度実行します。</li>
    <li><strong>Claude Desktop：</strong><em>{{claude_desktop_add}}</em>を押し（エディターは先にその設定のコピーを保存します）、Claude Desktop を再起動します。</li>
  </ol>
  <p>状態欄には、Claude が接続しているかと、リクエスト数が表示されます。接続を受け付けるのは、自分のパソコン上でキーを持つプログラムだけです。<em>{{claude_new_key}}</em>は古いキーを無効にします（Claude Code のコマンドを再実行する必要があります）。ほかのプログラムが同じポートを使っている場合は「{{claude_port}}」で変更できます。</p>
  <h3>Claude ができること</h3>
  <ul>
    <li><strong>調べる：</strong>プロジェクト、物語のマップ、任意の label やファイルのコード、キャラクター、画像と音声、変数、インターフェースの設定、問題のチェック（存在しない label へのジャンプ、足りない画像や音声など）。</li>
    <li><strong>変更する：</strong>label やファイルの作成・編集、キャラクター・背景・イラスト・変数の追加、インターフェースやゲームの名前とバージョンの変更。</li>
    <li><strong>見る・見せる：</strong>シーンの任意の場面の画像の取得、エディターやマップで label を開く、ゲームの起動。</li>
  </ul>
  <h3>Claude の変更と取り消し</h3>
  <p>変更のたびに、エディターは対象ファイルのコピーを保存し、<strong>{{claude_changes}}</strong>（同じ設定のセクション）に記録します。そこから任意の変更を<strong>取り消せます</strong>。その後ファイルが編集されていれば、先に知らせます。Claude が何かを変更するたびに通知が表示され、開いている label が変更された場合は読み込み直します（未保存の変更があれば、どちらのバージョンにするか尋ねます）。</p>
</section>

<section id="git">
  <h2>Git と GitHub</h2>
  <p>サイドバーの <strong>Git と GitHub</strong> で、ノベルのバージョンを保存して GitHub に置くことができます。GitHub Desktop と同じような使い方です。このコンピューターにインストールされた Git を使い、初めて送信するときは Git が GitHub へのログイン画面を開きます。エディターがパスワードを見ることはありません。</p>
  <ul>
    <li><strong>変更：</strong>最後のコミット以降に変わったファイルの一覧です。ファイルをクリックすると変更内容が表示されます（追加は緑、削除は赤、画像は変更前と変更後）。保存したいものをチェックし、概要を書いて<em>コミット</em>を押します。右クリックでファイルの変更を破棄できます。</li>
    <li><strong>履歴：</strong>すべてのコミットと、それぞれの変更内容です。最後のコミットは GitHub に送る前なら<em>元に戻す</em>ことができ、変更は一覧に戻ります。</li>
    <li><strong>ブランチ：</strong>現在のブランチをクリックすると、別のブランチへの切り替え、新しいブランチの作成（名前を入力して<em>新しいブランチ</em>）、別のブランチの merge、削除ができます。切り替えるときに変更があれば、持っていくか、元のブランチに取っておくかを選べます。</li>
    <li><strong>同期：</strong>ブランチの横のボタンが必要なことをします：<em>公開</em>、コミットの <em>Push</em>、GitHub のコミットの <em>Pull</em>、新しいコミットを確認する <em>Fetch</em>。Pull・Push・Merge・Fetch はどの言語でも GitHub と同じ名前です。</li>
    <li><strong>競合：</strong>merge で両方のブランチで変更されたファイルがあれば、残すバージョンを選んで<em>Merge を完了</em>を押します。</li>
    <li><strong>Merge：</strong>パネルのバーにある merge ボタン（またはブランチメニューの<em>別のブランチを…に Merge</em>）を押し、現在のブランチにコミットを加えたいブランチを選びます。GitHub にしかないブランチも選べます。</li>
    <li><strong>.gitignore：</strong>リポジトリを作成するとき、Ren'Py 用の <code>.gitignore</code> が必要か（Ren'Py が自動で作るファイル、セーブデータ、ログ、ビルドを送らないため）、すでに持っているか自分で書くかを尋ねます。<code>.gitignore</code> にルールが足りない場合や、除外されたファイルが Git に残っている場合（<code>.rpyc</code> など）は、パネルが知らせてボタン一つで直します。</li>
  </ul>
  <h3>初めてノベルを GitHub に置く</h3>
  <ol>
    <li>プロジェクトがまだ Git を使っていなければ<em>リポジトリを作成</em>を押し、最初のコミットをします。</li>
    <li><em>GitHub でリポジトリを作成</em>を押して空のリポジトリを作り、そのアドレスをコピーします。</li>
    <li>パネルに貼り付けて<em>つないで送信</em>を押します。</li>
  </ol>
  <p>GitHub のリポジトリを<em>クローン</em>することもできます。ダウンロードされてエディターで開きます。ブランチを切り替えたり変更を取得したりすると、エディターはファイルを読み直します。開いているシーンに未保存の変更があれば、先に知らせます。</p>
</section>

<section id="files">
  <h2>エディターが作るファイル</h2>
  <table>
    <tr><th>ファイルまたはフォルダー</th><th>用途</th></tr>
    <tr><td><code>characters.rpy</code>、<code>backgrounds.rpy</code>、<code>scenes.rpy</code>、<code>expressions.rpy</code></td><td>キャラクターと画像の宣言</td></tr>
    <tr><td><code>animations.rpy</code>、<code>positions.rpy</code>、<code>audio.rpy</code></td><td>アニメーション、位置、音声</td></tr>
    <tr><td><code>gui/main_menu_custom/</code> とその <code>.rpy</code></td><td>カスタムのメインメニュー</td></tr>
    <tr><td><code>gui/editor_backup/</code></td><td>変更前のインターフェースの元画像</td></tr>
    <tr><td><code>fonts/</code></td><td>追加したフォントとそのライセンス</td></tr>
    <tr><td><code>patch_support.rpy</code>、<code>patch/</code>、<code>images/patch/</code></td><td>パッチ（有効時）</td></tr>
    <tr><td><code>.renpy-editor/</code>（<code>game</code> と同じ階層）</td><td>パッチの設定（Git に保存しておくのがおすすめ）。ゲームには含まれません。Claude の変更のコピーは、このコンピューターの NovelBlocks のデータフォルダーに別に保存されます。</td></tr>
  </table>
</section>

<section id="report">
  <h2>{{report_title}}</h2>
  <p>動かないものや足りないものがあれば、サイドバーの<strong>{{report_button}}</strong>を押してください。メッセージはエディターの作者に直接届きます。</p>
  <ul>
    <li>「{{report_kind_bug}}」か「{{report_kind_idea}}」を選び、タイトルを付けて詳しく書きます。問題の場合は、何をしていて、どうなるはずが、実際にはどうなったかを書くととても助かります。</li>
    <li><strong>{{report_email}}</strong>：返信のためだけに使います。</li>
    <li><strong>{{report_tech}}</strong>は、エディターのバージョン、システム、言語を添付します。送信前に含まれる内容を確認でき、ノベルやファイルが送られることはありません。</li>
    <li><strong>{{report_via}}</strong>「{{report_via_email}}」は作者に直接届き、アカウントは不要です。GitHub のほうがよければ「{{report_via_github}}」を選ぶと、入力済みの公開 issue がブラウザーで開き、自分のアカウントで公開できます。</li>
  </ul>
  <p>接続できないときは、<em>{{report_copy}}</em>でほかの方法で送れます。</p>
</section>

<section id="troubleshooting">
  <h2>よくある問題</h2>
  <dl>
    <dt>「{{renpy_required_title}}」と表示される、またはゲームが起動しない</dt>
    <dd>{{settings}} → Ren'Py で、パスが <code>renpy.exe</code> を指しているか確認するか、<em>{{renpy_change_or_install}}</em>を使ってください。</dd>
    <dt>キャラクターや背景が選択リストに出てこない</dt>
    <dd><a href="#declarations">{{declarations}}</a>ウィンドウ（またはエディターの宣言ファイル）で宣言されている必要があります。</dd>
    <dt>プレビューに画像名の入った枠が表示される</dt>
    <dd>その画像が宣言されていないか、ファイルがありません。マップや Claude のチェックでも、このような箇所を見つけられます。</dd>
    <dt>インストール済みのフォントが見つからない</dt>
    <dd>フォントはゲームにコピーされるため、フリーライセンスのものだけが表示されます。Google Fonts で似たものを探してください。</dd>
    <dt>label の変更が消えた</dt>
    <dd>{{save_to_file}}は対象の label の中身を置き換えます。Claude による変更なら、<em>{{claude_changes}}</em>で取り消せます。</dd>
  </dl>
</section>
`
};
