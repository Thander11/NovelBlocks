// NovelBlocks — 使用手册（简体中文）。{{key}} = 界面上的文字
(window.MANUALS = window.MANUALS || {})['zh-CN'] = {
  title: 'NovelBlocks 使用手册',
  search: '搜索手册',
  contents: '目录',
  noResults: '没有章节包含这段文字。',
  html: `
<section id="intro">
  <h2>欢迎</h2>
  <p>NovelBlocks 是一款用 <a href="https://www.renpy.org" target="_blank" rel="noopener">Ren'Py</a> 制作视觉小说的可视化编辑器。你不必手写全部代码，而是用<strong>块</strong>（对话、更换背景、角色登场和退场、选项……）来搭建每个场景，编辑器会替你写出 Ren'Py 代码。只要你愿意，代码随时可见，也可以直接修改。</p>
  <p>编辑器直接处理你的 Ren'Py 项目文件：在这里保存的就是一个普通项目，也可以用 Ren'Py 启动器或任何文本编辑器打开。</p>
  <p><strong>刚开始？</strong>点击侧边栏中的<em>{{tut_button}}</em>：这是一部用 NovelBlocks 制作的视觉小说，Sloth 教授会问你想了解什么并加以讲解。你可以游玩，也可以在编辑器中打开，看看每个部分是怎么做的（目前只有西班牙语）。</p>
  <div class="man-note"><strong>代码词汇。</strong>来自 Ren'Py 代码的名称（<code>label</code>、<code>jump</code>、<code>call</code>、<code>Solid</code>……）在所有语言中保持不变，以便与代码中看到的一致。</div>
  <p>NovelBlocks 是一个独立的非官方工具，与 Ren'Py 项目没有关联，也未获其认可。致谢与许可证见<em>设置 → 关于与致谢</em>。</p>
</section>

<section id="start">
  <h2>入门</h2>
  <h3>需要准备什么</h3>
  <p>要<strong>测试游戏</strong>、<strong>新建项目</strong>和<strong>构建</strong>，电脑上需要有 Ren'Py（SDK）。如果编辑器找不到它，会提供三个选项：</p>
  <ul>
    <li><strong>下载并安装 Ren'Py 8.3.4（推荐）：</strong>从 renpy.org 下载与 NovelBlocks 一起测试过的版本（约 155 MB），检查文件是否完好，并安装到你选择的文件夹。也可以安装最新版本，尽管它未经测试。</li>
    <li><strong>版本：</strong>在<em>设置 → Ren'Py</em> 中可以看到编辑器使用的版本以及是否为测试过的版本。如果新版本的 Ren'Py 出现问题，打开<em>更改或安装</em>：其中列出了电脑上的 Ren'Py，点击<em>使用</em>即可回到 8.3.4。安装其他版本绝不会删除已有的版本。</li>
    <li><strong>{{renpy_go_website}}</strong>，自己下载。</li>
    <li><strong>{{renpy_select_existing}}：</strong>选择你安装的 <code>renpy.exe</code> 文件。</li>
  </ul>
  <p>之后可以随时在 <a href="#settings">{{settings}}</a> → Ren'Py → <em>{{renpy_change_or_install}}</em> 中更改。</p>
  <h3>主界面</h3>
  <ul>
    <li><strong>侧边栏（左侧）：</strong>编辑器的各个部分（<em>{{map_button}}、{{nav_scenes}}、{{declarations}}</em>）、<strong>{{nav_interface}}</strong>组（<em>{{main_menu_button}}、{{gui_editor_title}}、{{menus_editor_title}}</em>）、项目操作（<em>{{open_project}}、{{new_project}}、{{game_settings}}、{{tl_title}}、{{build_game}}</em>），底部是<em>{{launch_project}}</em>、本<em>{{manual}}</em>和编辑器的<em>{{settings}}</em>。下方显示当前打开的项目文件夹。</li>
    <li><strong>顶部栏：</strong>当前的 <code>.rpy</code> 文件、<em>{{target_label}}</em>、用于选择面板的<em>{{panels_show}}</em>菜单、<em>{{clear_all}}</em>和<em>{{save_to_file}}</em>。</li>
    <li><strong>工作区：</strong>文件列表、块面板、场景的块列表、场景预览和代码预览。</li>
  </ul>
  <p>可以用编辑器名称旁的按钮或 <kbd>Ctrl</kbd>+<kbd>B</kbd> <strong>收起</strong>侧边栏，以腾出更多空间。收起后，把鼠标移到窗口左边缘时它会自动出现，移开后再隐藏。侧边栏滑出时，点击<strong>固定</strong>按钮可将其重新固定在左侧。</p>
  <p><strong>按你的习惯摆放面板。</strong>文件、添加块、场景块、场景预览、代码预览和手册都是面板：把标签拖到边缘或另一个面板上，就能放在那里或合并为标签页；拖动面板之间的边界可以调整大小。每个面板角落的按钮可让它<em>浮动</em>（可在其他内容上方移动的窗口）或重新<em>停靠</em>。标签上的 <em>X</em> 用于关闭，<em>显示</em>菜单可重新打开面板或<em>重置布局</em>。编辑器会记住你的布局。手册不会在启动时打开：点击手册按钮（或按 F1）会以窗口形式打开，点击其标签上的 X 即可关闭。</p>
  <div class="man-tip"><strong>提示：</strong>随时按 <kbd>F1</kbd> 打开本手册。</div>
</section>

<section id="projects">
  <h2>项目</h2>
  <h3>打开项目</h3>
  <p>点击<strong>{{open_project}}</strong>，选择游戏的文件夹（包含 <code>game</code> 文件夹的那个）或直接选择 <code>game</code> 文件夹。编辑器会记住最后一个项目，下次自动打开。</p>
  <p>打开时，编辑器会创建缺少的内容：<code>audio</code>、<code>images/characters</code>、<code>images/backgrounds</code>、<code>images/scenes</code> 和 <code>images/expressions</code> 文件夹，以及保存声明的文件（<code>characters.rpy</code>、<code>backgrounds.rpy</code>、<code>scenes.rpy</code>、<code>expressions.rpy</code>、<code>animations.rpy</code>、<code>positions.rpy</code> 和 <code>audio.rpy</code>）。其他文件不会被改动。</p>
  <p>如果有图像声明在其他名称的文件夹中，编辑器会询问是否将它们移到英文名称的文件夹并更新 <code>.rpy</code> 中的路径。你可以拒绝。</p>
  <h3>新建项目</h3>
  <p>点击<strong>{{new_project}}</strong>，输入名称，选择<strong>分辨率</strong>（1920×1080 是比较折中的选择）和游戏的<strong>界面颜色</strong>。项目会由 Ren'Py 创建在你的<em>{{projects_dir}}</em>中（如果尚未设置，编辑器会询问），并自动打开。</p>
  <h3>在编辑器外所做的修改</h3>
  <p>如果你用其他程序修改了 <code>.rpy</code> 文件（或由 Claude 修改，参见 <a href="#claude">{{claude_connection}}</a>），编辑器会察觉并重新加载项目数据。</p>
</section>

<section id="declarations">
  <h2>{{declarations}}：角色、图像等</h2>
  <p><strong>{{declarations}}</strong>窗口汇集了故事用到的一切：角色、角色的图像、背景……在这里添加的内容会出现在各个块的选择器中。它包含以下选项卡：</p>
  <ul>
    <li><strong>{{tab_characters}}：</strong>每个角色有一个「{{char_id}}」（代码中使用的名称）、一个「{{char_name}}」、名字的颜色以及表情的标签。</li>
    <li><strong>{{tab_sprites}}：</strong>每个角色的图像，按类型分组（例如一套服装）。命名方式为 <code>角色_类型_编号</code>（例如 <code>Ryu_hunter_1</code>）。可以逐张添加，也可以用<em>{{add_batch}}</em>一次添加很多张。</li>
    <li><strong>{{tab_expressions}}：</strong>伴随对话出现的侧边头像（side image）。</li>
    <li><strong>{{tab_backgrounds}}</strong>和<strong>{{tab_scenes}}：</strong>各个地点的背景，以及特定时刻的插图（CG）。</li>
    <li><strong>{{tab_animations}}</strong>和<strong>{{tab_positions}}：</strong>显示角色时可以使用的 <code>transform</code> 和位置。</li>
    <li><strong>可视化位置：</strong>“位置”标签页会显示一个舞台，带有你选择的背景和角色，所有位置都以参考线显示。向任意方向拖动角色（或使用方向键）来设置位置，然后点击<em>保存</em>写入 <code>positions.rpy</code>；<em>恢复为已保存的</em>可撤销未保存的更改。上下移动与屏幕等高的角色时，位置会记录角色双脚的位置（<code>ypos</code> 加 <code>yanchor=1.0</code>），因为 <code>yalign</code> 无法移动它。<em>新建位置</em>可创建，垃圾桶可删除（如有场景使用会提醒你），Ren'Py 自带的位置（<code>left</code>、<code>center</code>…）可以复制作为起点。</li>
    <li><strong>效果：</strong>在“效果”标签页中可以为角色和背景创建自己的效果（震动、模糊、心跳、漂浮、怀旧、夜晚……），预览会实时播放。效果由步骤组成：<em>出现时</em>（刚出现时的样子）或<em>突然变化</em>、<em>动画</em>（带节奏和时长）或<em>暂停</em>，每一步都可设置所需属性（不透明度、模糊、缩放、旋转、偏移、饱和度、亮度、对比度、色相、着色或位置），还可以重复。可以从模板或从零开始；点击<em>保存</em>后写入 <code>animations.rpy</code>。使用时，在“显示立绘”“显示多个”和“切换场景”块的<em>效果</em>字段中逐个添加（它们按应用顺序显示在列表中，每个都有 ✕ 可移除）：场景预览会播放它们。</li>
    <li><strong>变量：</strong>故事需要记住的东西（与某个角色的友情、选择的武器……）。填写名称、类型（<em>数字</em>、<em>是或否</em>或<em>文本</em>）、初始值以及可选的说明；编辑器会替你在 <code>variables.rpy</code> 中写好 <code>default</code> 行。列表显示小说中的所有变量、它们的位置和使用次数，并提示那些未声明就被使用的变量。<em>在多次游玩之间记住</em>会将其保存为 <code>persistent</code>（例如用于已解锁的额外内容）。</li>
  </ul>
  <p>在 <code>characters.rpy</code> 中，每个角色都有自己的区块：<code># 名称</code>、它的 <code>define</code>，下面是按类型分组的立绘，类型标题为 <code>## 名称 类型</code>。新角色会按字母顺序排在已有角色之后（如果你把主角放在最前面，他们仍然在最前面），标记为<em>未知</em>的角色则放在开头的 <code># Unknown</code> 部分。</p>
  <p>删除某项时，编辑器会询问是否同时删除图像文件，还是保留它。</p>
</section>

<section id="scenes">
  <h2>{{nav_scenes}}：块编辑器</h2>
  <p>这是主要部分。一个场景就是一个 Ren'Py <code>label</code>，其内容是一系列块。</p>
  <h3>文件和目标 label</h3>
  <ul>
    <li>在<strong>{{panel_files}}</strong>面板中选择当前的 <code>.rpy</code> 文件。<strong>+</strong> 可新建文件。</li>
    <li>在<strong>{{target_label}}</strong>中选择要编辑的 label：编辑器会加载它的块。如果选择<em>{{end_of_file}}</em>，保存的内容会作为新内容追加到文件末尾。</li>
  </ul>
  <h3>添加和排列块</h3>
  <p><strong>{{palette_title}}</strong>面板按颜色给块分组：<em>{{block_group_text}}、{{block_group_scene}}、{{block_group_flow}}、{{block_group_audio}}、{{block_group_advanced}}</em>（如果已开启补丁，还有<em>{{block_group_patch}}</em>）。点击会打开它的表单；新块会放在<strong>所选块的下方</strong>。</p>
  <p>点击一个块即可选中：会出现它的操作（<em>{{btn_edit}}、{{btn_duplicate}}、{{btn_duplicate_end}}、{{btn_move_up}}、{{btn_move_down}}、{{btn_delete}}</em>），预览会显示该时刻的场景。双击可编辑。也可以拖动块来调整顺序。</p>
  <p>要放到其他位置：从面板中把块类型<strong>拖</strong>到想要的位置（会有一条线标出落点），或把鼠标移到两个块之间，点击出现的 <strong>+</strong> 来选择要插入的块。</p>
  <table>
    <tr><th>按键</th><th>操作</th></tr>
    <tr><td><kbd>↑</kbd> <kbd>↓</kbd></td><td>选择上一个或下一个块</td></tr>
    <tr><td><kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></td><td>上移或下移块</td></tr>
    <tr><td><kbd>Enter</kbd></td><td>编辑块</td></tr>
    <tr><td><kbd>Delete</kbd></td><td>删除块（会先确认）</td></tr>
  </table>
  <h3>保存</h3>
  <p><strong>{{save_to_file}}</strong>会把块写入当前文件：如果有目标 label，会<strong>替换它的全部内容</strong>（会先确认）；否则追加到末尾。<strong>{{clear_all}}</strong>会清空块列表，但不会改动文件。</p>
  <p>如果有未保存的修改，而你切换了 label 或文件，编辑器会在丢弃之前提醒你。</p>
  <h3>面板</h3>
  <p>通过<strong>{{panels_show}}</strong>选择要显示的面板：<em>{{panel_files}}、{{panel_palette}}、{{panel_preview}}</em>和<em>{{panel_code}}</em>。拖动边缘可调整面板大小；双击边缘可恢复初始大小。编辑器会记住你的布局。</p>
  <h3>键盘快捷键</h3>
  <ul>
    <li><kbd>Ctrl</kbd>+<kbd>C</kbd> 复制选中的块，<kbd>Ctrl</kbd>+<kbd>X</kbd> 剪切；<kbd>Ctrl</kbd>+<kbd>V</kbd> 将其粘贴到选中块的正下方。也可以用块之间的 <strong>+</strong> 粘贴到任意位置。</li>
    <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> 撤销场景中最近的更改（包括创建、删除或移动块），<kbd>Ctrl</kbd>+<kbd>Y</kbd> 重做。</li>
    <li><kbd>Ctrl</kbd>+<kbd>S</kbd> 保存场景。</li>
    <li>选择多个块：<kbd>Ctrl</kbd>+单击添加或移除一个，<kbd>Shift</kbd>+单击选择两个块之间的所有块，<kbd>Shift</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> 扩展选择，<kbd>Ctrl</kbd>+<kbd>A</kbd> 全选（<kbd>Esc</kbd> 取消）。顶部会出现一个工具栏，可以复制、剪切、复制一份或删除它们，快捷键也会同时作用于所有选中的块。</li>
  </ul>
  <p>在字段或代码中输入时，这些按键在该处照常工作。</p>
</section>

<section id="blocks">
  <h2>块的类型</h2>
  <h3>{{block_group_text}}</h3>
  <ul>
    <li><strong>{{block_dialogue}}：</strong>角色说的话。可以为这一刻选择一个侧边<em>表情</em>，也可以标记为<em>内心想法</em>（以斜体显示在 &lt;&lt; &gt;&gt; 之间）。</li>
    <li><strong>{{block_narration}}：</strong>旁白文字，没有名字。</li>
  </ul>
  <h3>{{block_group_scene}}</h3>
  <ul>
    <li><strong>{{block_scene}}：</strong>显示背景或插图（<code>scene</code>），并移除所有角色。可以添加转场（<code>with</code>）以及效果，例如模糊（<code>blur</code>）。</li>
    <li><strong>{{block_show}}：</strong>让角色出现（<code>show</code>）。可以选择图像、位置或动画（<code>at</code>）、转场、是否在另一张图像后面（<code>behind</code>）、是否翻转（<code>xflip</code>）以及它的效果，例如模糊（<code>blur</code>）。</li>
    <li><strong>{{block_show_multi}}：</strong>同时显示多个角色，使用同一个转场。</li>
    <li><strong>{{block_hide}}</strong>和<strong>{{block_hide_multi}}：</strong>把角色从画面中移除（<code>hide</code>）。编辑器会根据之前的块推荐当前在画面上的角色。</li>
    <li><strong>{{block_solid}}：</strong>一层纯色（例如淡出到黑色或叠加色调），可设置不透明度。</li>
  </ul>
  <h3>{{block_group_flow}}</h3>
  <ul>
    <li><strong>{{block_menu}}：</strong>选项菜单（<code>menu</code>）。每个选项可以跳转到某个 label（<code>jump</code>）、调用它（<code>call</code>）、执行代码或包含自己的块。可以在选项旁显示一个角色，并把选项放在左侧，像内心独白气泡一样。</li>
    <li><strong>{{block_condition}}：</strong>仅在条件满足时执行的块（<code>if</code>），可选 <code>elif</code> 和 <code>else</code>。例如：<code>youqing &gt;= 3 and not gaobai</code>。</li>
    <li><strong>{{block_jump}}：</strong>跳转到另一个 label，不再返回。</li>
    <li><strong>{{block_call}}：</strong>前往另一个 label，当它以 <code>return</code> 结束时回到这里。适合在多处重复使用的内容。</li>
    <li><strong>{{block_label}}：</strong>新建一个 label，放在当前位置之后或文件末尾。</li>
    <li><strong>{{block_pause}}：</strong>等待几秒；如果留空，则等待玩家点击。</li>
  </ul>
  <h3>{{block_group_audio}}</h3>
  <ul>
    <li><strong>{{block_music}}：</strong>播放（<code>play</code>）、排队（<code>queue</code>）或停止（<code>stop</code>）音乐，可选择是否循环。选择前可以试听 <code>game/audio</code> 中的文件。</li>
  </ul>
  <h3>{{block_group_advanced}}</h3>
  <ul>
    <li><strong>{{block_comment}}：</strong>给自己的备注，不会出现在游戏中。</li>
    <li><strong>{{block_custom}}：</strong>没有专属块的任意 Ren'Py 代码。</li>
  </ul>
  <h3>块中的块</h3>
  <p>「{{block_menu}}」的选项和「{{block_condition}}」的分支都可以包含其他块。它们的表单里有一排用于添加的按钮，以及一个可以编辑、排序或删除的列表。</p>
</section>

<section id="preview">
  <h2>{{scene_preview}}和{{code_preview}}</h2>
  <h3>{{scene_preview}}</h3>
  <p>显示所选块时的场景：背景、各就各位的角色、带名字和文字的对话框，或选项菜单。它使用你的 <code>gui.rpy</code> 中的分辨率、颜色、字体和尺寸，因此与游戏非常接近。不会播放转场和动画。</p>
  <p>拖动下边缘可以调整它的高度。</p>
  <p><strong>移动角色：</strong>在预览中拖动角色即可把它放到别处。松开后可选择为该块创建新位置，或移动它所用的位置（若是你的位置；所有使用它的场景都会改变）。</p>
  <h3>{{code_preview}}</h3>
  <p>显示由你的块生成的 Ren'Py 代码。你可以<strong>直接编辑</strong>：块会跟随你输入的内容更新。<kbd>Ctrl</kbd>+<kbd>Z</kbd> 撤销，<kbd>Ctrl</kbd>+<kbd>Y</kbd> 重做。<em>{{copy_code}}</em>会复制到剪贴板，<em>{{export}}</em>会保存为单独的文件。</p>
  <div class="man-tip"><strong>{{spellcheck}}：</strong>在{{settings}}中开启后，故事文本中的拼写错误会被标出下划线。右键单击单词可查看建议或将其加入词典。</div>
</section>

<section id="map">
  <h2>{{map_title}}</h2>
  <p><strong>{{map_button}}</strong>把所有场景（label）显示为相互连接的卡片，让你一眼看出故事如何推进、每个选项通向哪里。</p>
  <ul>
    <li>每张卡片显示 label 的名称、背景缩略图、摘要（第一句台词，或写在 <code>label 名称:</code> 之后的注释）、角色和选项的数量以及篇幅。</li>
    <li>连线表示<strong>{{map_legend_jump}}</strong>（实线）、<strong>{{map_legend_call}}</strong>（虚线）和<strong>{{map_legend_choice}}</strong>，并附有选项文字和条件（如果有）。</li>
    <li>标记：<strong>{{map_badge_start}}</strong>（<code>start</code> 这个 label）、<strong>{{map_badge_ending}}</strong>（游戏结束）、<strong>{{map_badge_missing}}</strong>（有跳转指向尚未编写的 label）和<strong>{{map_badge_unreachable}}</strong>（没有任何地方通向该场景）。含补丁内容的场景带有「{{map_patch}}」标记。</li>
    <li>带参数的 label（辅助例程）不会显示，以免地图过于拥挤。</li>
  </ul>
  <h3>浏览地图</h3>
  <p>拖动可移动视图，使用鼠标滚轮（或<em>{{map_zoom_in}}、{{map_zoom_out}}</em>和<em>{{map_fit}}</em>）可缩放。</p>
  <h3>侧边面板</h3>
  <ul>
    <li><strong>{{map_tab_scene}}：</strong>点击卡片可查看它所在的文件、通向哪些场景、从哪些场景到达，以及它的角色和选项及每个选项的效果。<em>{{map_open}}</em>会在场景编辑器中加载它。</li>
    <li><strong>{{map_tab_vars}}：</strong>故事中的变量、初始值、在哪里被修改、在哪里被检查。点击某个变量会在地图上高亮这些场景。如果变量没有初始值，编辑器会建议添加 <code>default</code>。</li>
  </ul>
</section>

<section id="main-menu">
  <h2>{{main_menu_button}}</h2>
  <p>无需写代码即可设计游戏的主菜单。开启<strong>{{mm_enabled}}</strong>并调整：</p>
  <ul>
    <li><strong>背景：</strong>项目原有的背景、纯色、图片、动态 GIF（Ren'Py 不能播放 GIF，所以编辑器会提取其帧）或视频（推荐 WebM）。</li>
    <li><strong>上层：</strong>原菜单的深色侧边面板，以及背景的变暗效果。</li>
    <li><strong>标题</strong>和<strong>版本号：</strong>文字、大小、字体、颜色、描边和位置。</li>
    <li><strong>按钮：</strong>显示哪些按钮（{{mm_btn_start}}、{{mm_btn_load}}、{{mm_btn_preferences}}、{{mm_btn_about}}、{{mm_btn_help}}、{{mm_btn_quit}}），纵向或横向排列、对齐、间距、颜色和背景。每个按钮可以是文字、图片或带背景图片的文字，并可以有<em>独立位置</em>。</li>
    <li>菜单的<strong>音乐</strong>，来自 <code>game/audio</code> 文件夹。</li>
  </ul>
  <p>在预览中可以<strong>拖动</strong>标题和按钮来摆放。<em>{{mm_save}}</em>写入项目，<em>{{mm_test}}</em>启动游戏，<em>{{mm_reset}}</em>恢复初始值，<em>{{discard_changes}}</em>放弃未保存的内容。</p>
  <h3>字体</h3>
  <p>字体会被复制到游戏中，所以只提供<strong>许可证允许分发</strong>的字体。大多数系统字体（Arial、Calibri……）不允许分发。使用<em>{{mm_fonts_get_free}}</em>获取更多字体。</p>
</section>

<section id="gui">
  <h2>{{gui_editor_title}}</h2>
  <p>修改游戏界面的外观（<code>gui.rpy</code> 定义的内容），并立即看到结果。预览有三个标签页：<strong>{{gui_tab_dialogue}}</strong>、<strong>{{gui_tab_choice}}</strong>和<strong>{{gui_tab_quick}}</strong>；右侧的设置随标签页变化。菜单（保存、读取、设置…）在<a href="#game-menus">{{menus_editor_title}}</a>中编辑。</p>
  <ul>
    <li><strong>{{gui_section_text}}：</strong>对话、名字和菜单的字体与字号；颜色；强调色；<em>{{gui_cps}}</em>（每秒显示的字数；0 = 一次全部显示）。</li>
    <li><strong>{{gui_section_textbox}}</strong>和<strong>{{gui_section_name}}：</strong>文字的高度、位置和宽度，对齐方式以及名字框。</li>
    <li><strong>{{gui_section_choice}}：</strong>按钮的宽度、文字大小、间距、颜色和背景。</li>
    <li><strong>{{gui_tab_quick}}：</strong>对话框下方的小按钮。点击整组或某个按钮即可编辑并拖动；用法与<a href="#game-menus">{{menus_editor_title}}</a>中的导航相同（位置、横排或竖排、文字、样式和单独的按钮）。</li>
  </ul>
  <p>每张图片（对话框、名字框、按钮、菜单背景）都可以选择「{{gui_image_keep}}」（项目已有的图片）、「{{gui_image_own}}」或「{{gui_image_generated}}」（编辑器按你选择的颜色、不透明度、圆角和边距绘制）。第一次替换某张图片前，编辑器会把原图保存在 <code>gui/editor_backup</code>。</p>
  <p>在预览中可以<strong>拖动</strong>对话框、名字和按钮来移动它们并调整大小。</p>
  <h3>Google Fonts</h3>
  <p><em>{{gfonts_open}}</em>会打开一个采用 SIL Open Font License 的字体目录，这些字体可以随你的游戏使用和分发。添加时，字体及其许可证会下载到项目的 <code>fonts</code> 文件夹。也可以从文件添加字体。</p>
  <p><em>{{save}}</em>只写入修改过的值；<em>{{discard_changes}}</em>放弃未保存的内容。</p>
</section>

<section id="game-menus">
  <h2>{{menus_editor_title}}</h2>
  <p>修改 Ren'Py 在游戏中显示的各个菜单的外观，并在预览中逐一查看。它编辑的文件与<a href="#gui">{{gui_editor_title}}</a>相同（<code>gui.rpy</code> 和 <code>options.rpy</code>）。标签页：</p>
  <ul>
    <li><strong>{{gui_tab_common}}：</strong>所有菜单共用的部分：背景及其上的覆盖层、按钮颜色、标题和标签，以及左侧导航按钮的位置（也可以拖动）。</li>
    <li><strong>{{gui_tab_saveload}}：</strong>存档位的列数和行数、大小（拖动第一个存档位的角）、间距、截图大小、存档位的文字和背景，以及页码按钮。</li>
    <li><strong>{{gui_tab_prefs}}：</strong>间距、标签大小和滑动条（滑轨和滑块，也可以用“{{gui_image_generated}}”绘制）。</li>
    <li><strong>{{gui_tab_history}}：</strong>每条记录的高度，以及名字和文字的位置、宽度和对齐方式。可以拖动名字、文字、文字的右边缘或记录的下边缘。</li>
    <li><strong>{{gui_tab_about}}：</strong>“关于”画面的文字（<code>options.rpy</code> 中的 <code>gui.about</code>）。空一行即开始新段落。</li>
    <li><strong>{{gui_tab_confirm}}：</strong>“确定要退出吗？”等提问的边框，以及使后方变暗的覆盖层。</li>
  </ul>
  <p>图片的用法与{{gui_editor_title}}相同：“{{gui_image_keep}}”、“{{gui_image_own}}”或“{{gui_image_generated}}”，原图会备份到 <code>gui/editor_backup</code>。两个编辑器可以同时打开：每个只保存自己修改的内容，不会撤销另一个保存的内容。截图大小对之后保存的存档生效。</p>
  <h3>选择、移动和设置样式</h3>
  <p>点击预览中的任意部分（标题、导航、返回按钮、内容区域、存档位、页码按钮、确认窗口、快捷菜单…），或在<strong>{{gm_inspector}}</strong>面板中点击其名称。可移动的部分可用鼠标或方向键拖动（Shift：每次 10）；内容区域和确认窗口还可以拖动角来调整大小。</p>
  <ul>
    <li><strong>{{gm_layout}}：</strong>精确位置、方向（导航和快捷菜单可纵向或横向排列）、间距，以及隐藏标题。</li>
    <li><strong>{{gm_buttons}}：</strong>修改导航和快捷菜单中每个按钮的文字，或将其移除。</li>
    <li><strong>{{gm_text}}：</strong>字体、大小、普通 / 悬停 / 选中颜色、粗体、斜体、字间距、描边和阴影。</li>
    <li><strong>{{gm_background}}：</strong>保持现状、无背景、绘制（颜色、不透明度、圆角和边框，悬停时也可设置），或为每种状态使用自己的图片，并可设置内边距和最小宽度。</li>
  </ul>
  <p><strong>单独编辑每个按钮。</strong>在导航和快捷菜单中，点击某个按钮（或列表中它的铅笔图标）即可单独编辑：文字、改为<strong>图片</strong>（普通和悬停，可调大小）、专属的文字样式和背景，以及<strong>{{gm_btn_own_position}}</strong>。在预览中拖动按钮，它就会脱离组并停在你松开的地方，这样每个按钮都能放到任意位置。要移动整组，请使用其角上出现的把手（或拖动按钮之间的空隙）。取消勾选<strong>{{gm_btn_own_position}}</strong>即可把按钮放回组内。按钮中未更改的设置与组内其他按钮相同。</p>
  <p>在<strong>{{gm_section_global}}</strong>（{{gui_tab_common}}标签页）中，可以选择打开、切换和关闭菜单时的<strong>转场</strong>、所有按钮的<strong>音效</strong>以及自己的<strong>鼠标指针</strong>。</p>
  <p>所有设置都保存在 <code>game/game_menus_custom.rpy</code> 中，就像主菜单保存在 <code>main_menu_custom.rpy</code> 中一样。你的 <code>screens.rpy</code> 不会被修改：需要时（移动存档位、横向排列导航、重命名按钮…），该文件会包含你项目中那个画面的副本并加以修改。删除该文件即可恢复原来的菜单。如果你的 <code>screens.rpy</code> 中某个画面改动很大，编辑器会提示并不修改该部分。</p>
</section>

<section id="languages">
  <h2>{{tl_title}}</h2>
  <p>使用 Ren'Py 的翻译系统，以其他语言发布小说。你用一种语言（原文）撰写场景，每添加一种语言，其译文都保存在 <code>game/tl/&lt;语言&gt;/</code> 中。未翻译的内容会以原文显示，所以即使有缺漏也可以发布。</p>
  <ol>
    <li><strong>{{tl_add}}：</strong>选择语言，Ren'Py 会准备好小说的所有文字以供翻译（需要几秒钟）。如果 SDK 中有该语言的版本，Ren'Py 自身的文字（是、否、提示…）会自动填好。</li>
    <li><strong>在列表中翻译：</strong>左边是原文，右边是译文。可按“{{tl_filter_pending}}”“{{tl_filter_done}}”“{{tl_filter_all}}”筛选，选择某个部分（各场景或“{{tl_strings}}”），或搜索文字。点击“{{mm_save}}”写入。</li>
    <li><strong>{{tl_update}}：</strong>修改故事后，添加新的台词。你修改过的台词会变成“{{tl_filter_old}}”：翻译新版本时，如果相似，编辑器会提供之前的译文，之后可以删除旧译文。</li>
    <li><strong>{{tl_test}}：</strong>直接以该语言打开游戏。</li>
  </ol>
  <h3>翻译辅助</h3>
  <ul>
    <li><strong>{{tl_export}}</strong>会生成一个表格（CSV），可用 Excel、LibreOffice 或 Google 表格打开，交给译者。用<strong>{{tl_import}}</strong>，“translation”列中的译文会进入列表，你可以在保存前检查。</li>
    <li><strong>{{tl_ai}}</strong>会请 AI 聊天中的助手用 NovelBlocks 的工具翻译待翻译内容（或所选场景）。每处更改都会记录，并可撤销。</li>
  </ul>
  <h3>{{tl_settings}}</h3>
  <ul>
    <li><strong>{{tl_source}}</strong>：你撰写小说所用的语言。</li>
    <li><strong>{{tl_selector}}</strong>：在设置中添加一组切换语言的按钮，名称由你为每种语言选择。</li>
    <li><strong>{{tl_start}}</strong>：原文、玩家系统的语言（若有翻译）或指定的语言。仅首次有效：之后游戏会记住玩家的选择。</li>
    <li>每种语言的<strong>{{tl_font}}</strong>：中文、日文或韩文需要包含其字符的字体。</li>
    <li><strong>{{tl_names}}</strong>：Ren'Py 只翻译写成 <code>Character(_("名字"))</code> 的名字；一个按钮可以处理已有的名字，新角色也会按此方式创建。</li>
  </ul>
  <p>这些设置保存在 <code>game/languages_custom.rpy</code> 中；你的 <code>screens.rpy</code> 不会被修改。</p>
</section>

<section id="game-settings">
  <h2>{{game_settings}}</h2>
  <h3>{{game_tab_general}}</h3>
  <ul>
    <li><strong>{{game_name}}</strong>和<strong>{{game_version}}</strong>（<code>config.name</code> 和 <code>config.version</code>）。</li>
    <li><strong>{{game_build_name}}</strong>（<code>build.name</code>）：不能有空格或重音符号；用于构建生成的文件。在你手动修改前，它会跟随游戏名称变化。</li>
    <li><strong>{{game_icon}}：</strong>选择一张图片（最好是正方形，512×512 或更大），编辑器会生成窗口图标以及 Windows（<code>icon.ico</code>）和 Mac（<code>icon.icns</code>）图标。</li>
  </ul>
  <p>存档文件夹不会随名称改变，这样玩家在游戏更新后不会丢失存档。</p>
  <h3>{{patch}}</h3>
  <p>参见<a href="#patch">补丁</a>。</p>
</section>

<section id="checkpoints">
  <h2>检查点：从某处开始测试</h2>
  <p><strong>检查点</strong>让你从故事的某个位置开始测试，并按你的需要设置变量，不必从头玩起。</p>
  <ol>
    <li>在任意场景中，把<strong>检查点</strong>块（调色板的<em>测试</em>组）放在你想开始的位置之前。</li>
    <li>给它起个名字，并填写变量及其值，例如 <code>youqing = 3</code> 和 <code>wuqi = Jian</code>。数字和 <code>True</code>/<code>False</code> 保持原样；文本会自动加上引号。编辑器会找出你小说中的变量并以按钮显示：点击即可连同初始值一起添加。值按类型选择：数字用数字框（并显示故事中用到的值），True/False 用是/否，文本则从故事中用到的文本列表中选择。</li>
    <li>点击<strong>从这里测试</strong>。如果场景有未保存的更改，编辑器会先保存。游戏会直接从下一个块开始，并带有这些变量。</li>
  </ol>
  <p>在脚本中，检查点只是一条注释（<code>## checkpoint: …</code>）：游戏不会执行它，也不会被编译。它也不占用 Ren'Py 的任何存档位。</p>
  <p>侧边栏中的<strong>检查点</strong>会列出项目中的所有检查点，可以测试或删除。要从检查点开始，同一场景中它之后必须还有一个块。</p>
</section>

<section id="build">
  <h2>{{build_game}}</h2>
  <p><strong>{{build_game}}</strong>会生成他人可以下载并在没有 Ren'Py 的情况下游玩的文件。选择系统：</p>
  <ul>
    <li><strong>{{build_pkg_win}}</strong>（.zip）、<strong>{{build_pkg_linux}}</strong>（.tar.bz2）和<strong>{{build_pkg_mac}}</strong>（压缩为 .zip 的应用）。</li>
    <li><strong>{{build_pkg_pc}}：</strong>两个系统共用一个 .zip。</li>
    <li><strong>{{build_pkg_market}}：</strong>包含三个系统的 .zip，可直接上传到商店。</li>
  </ul>
  <p>选择目标文件夹并点击<em>{{build_start}}</em>。你会看到进度；期间可以隐藏对话框（完成时会通知你）或停止构建。完成后，<em>{{build_open_folder}}</em>会带你找到文件。</p>
  <p>如果你的小说有补丁，也在这里选择要构建的版本（参见<a href="#patch">补丁</a>）。</p>
  <h3>Android</h3>
  <p>在同一个对话框中可以勾选 <strong>APK</strong>（用于在手机上测试或自行分发，例如在 itch.io 上）和 <strong>AAB</strong>（Google Play 要求的格式）。第一次使用时，编辑器会带你完成四个步骤，并替你下载所需内容：</p>
  <ol>
    <li><strong>Ren'Py 的 Android 工具（RAPT）</strong>，约 60 MB，放在你的 Ren'Py 文件夹中。</li>
    <li><strong>Java 21</strong>，约 190 MB，仅供编辑器使用。</li>
    <li><strong>Android SDK</strong>，数百 MB。安装前需要接受 Google 的条款（可以直接在对话框中阅读）。</li>
    <li><strong>签名密钥：</strong>输入你的名字或工作室名称，然后点击<em>创建</em>。它们会以 <code>android.keystore</code> 和 <code>bundle.keystore</code> 保存在项目文件夹中。</li>
  </ol>
  <div class="man-note"><strong>重要：</strong>请备份密钥。如果丢失，你将无法发布应用的更新。</div>
  <p>然后填写<strong>应用信息</strong>：名称、短名称（图标下方）、<em>包名</em>（例如 <code>com.yourstudio.yourgame</code>，发布后不能更改）、版本、版本号（每次在 Google Play 更新时都必须增加的整数）和方向。这些信息保存在 <code>android.json</code> 中。</p>
  <p>第一次 Android 构建需要较长时间，因为要下载更多工具；之后会快很多。</p>
  <h3>测试游戏</h3>
  <p>侧边栏的<strong>{{launch_project}}</strong>会用 Ren'Py 按已保存的状态打开你的小说。如果代码有错误，Ren'Py 会在启动时显示。</p>
</section>

<section id="patch">
  <h2>补丁</h2>
  <p>有些小说在 Steam 等商店发布时会去掉部分内容，作者再在自己的网站上把这些内容作为<strong>补丁</strong>提供，玩家自行加入游戏。编辑器会为你准备好一切。</p>
  <h3>1. 开启补丁</h3>
  <p>在<strong>{{game_settings}} → {{patch}}</strong>中开启「{{patch_enable}}」，为补丁命名，并写下给玩家的说明（会以文本文件的形式放入补丁）。右侧可以看到补丁包含的内容以及可能的问题。</p>
  <h3>2. 标记补丁内容</h3>
  <ul>
    <li><strong>「{{block_patch}}」块</strong>（面板中的「{{block_group_patch}}」组）。它有两部分：
      <ul>
        <li><strong>{{patch_with}}：</strong>只有装了补丁的玩家才能看到的块。它们单独保存在 <code>game/patch/</code> 中。</li>
        <li><strong>{{patch_without}}：</strong>没有补丁的玩家（例如 Steam 玩家）看到的内容。可以留空：故事会直接继续。</li>
      </ul>
      要保存补丁内容，场景必须有一个「{{target_label}}」。</li>
    <li><strong>图像：</strong>通过<em>{{patch_choose_images}}</em>标记只放进补丁的图像。编辑器会把它们连同声明一起移到 <code>images/patch/</code>。取消勾选即可放回游戏中。</li>
  </ul>
  <p>场景预览中会出现<strong>{{patch_without}} / {{patch_with}}</strong>切换，用来查看两个版本；地图上含补丁内容的场景也会带有标记。</p>
  <h3>3. 构建</h3>
  <p>在<strong>{{build_game}}</strong>中选择：</p>
  <ul>
    <li><strong>{{build_patch_split}}：</strong>用于 Steam。游戏不包含补丁内容（即使是锁定状态也没有），补丁则是单独的 .zip，内容已打包、没有可读代码，并附有说明。</li>
    <li><strong>{{build_patch_full}}：</strong>所有内容都在同一个游戏里，适用于你的网站或 itch.io。</li>
    <li><strong>{{build_patch_base}}：</strong>补丁没有变化时，用来上传更新。</li>
  </ul>
  <p>构建前，编辑器会检查游戏中没有任何内容依赖补丁：例如某张补丁图像也用在普通场景里，或跳转到只存在于补丁中的场景。</p>
  <h3>给玩家</h3>
  <p>安装补丁就是把 .zip 解压到游戏文件夹（可执行文件所在的位置）。游戏会自动识别。在 Mac 上，游戏文件夹位于应用内部；如果你发布 Mac 版，请在说明中解释这一点。</p>
  <div class="man-note"><strong>商店规则：</strong>在 Steam 或其他商店发布前，请查看其关于在商店之外添加内容的规定。</div>
</section>

<section id="settings">
  <h2>编辑器{{settings}}</h2>
  <ul>
    <li><strong>{{theme}}：</strong><em>{{theme_dark}}、{{theme_light}}、{{theme_oled}}</em>或<em>{{theme_custom}}</em>。选择自定义时，<em>{{custom_theme_edit}}</em>会打开一个编辑器，让你选择界面和代码的颜色，修改会立即生效。<em>{{custom_theme_reset}}</em>恢复初始颜色，<em>{{cancel}}</em>放弃修改。</li>
    <li><strong>我的主题：</strong>在颜色编辑器中输入名称并点击<em>保存主题</em>，即可保存当前颜色。你的主题会显示在设置中的主题下方：点击即可立即切换。在颜色编辑器中点 X 可删除。</li>
    <li><strong>{{language}}：</strong>西班牙语、英语、德语、法语、意大利语、葡萄牙语、俄语、简体中文、繁体中文和日语。</li>
    <li><strong>{{spellcheck}}：</strong>用于检查故事文本的语言。</li>
    <li><strong>Ren'Py：</strong>当前使用的安装，以及更换或另装一个的按钮。</li>
    <li><strong>{{projects_dir}}：</strong>新项目的创建位置。</li>
    <li><strong>{{claude_connection}}：</strong>参见下一节。</li>
    <li><strong>{{update_title}}：</strong>编辑器的版本和“{{update_check}}”按钮。已安装的编辑器会自动查找更新、在后台下载，并在就绪时提醒你：点击“{{update_restart}}”或下次关闭编辑器时即会安装。</li>
  </ul>
</section>

<section id="claude">
  <h2>{{claude_connection}}</h2>
  <p>如果你使用 <strong>Claude Code</strong> 或 <strong>Claude Desktop</strong>，可以把它连接到编辑器，用自己的话询问关于小说的问题：「第二天有哪些选项？」「给我看看这个场景开头的样子」「在这个选项里加一个新选择」……它使用你自己的 Claude 账号，在编辑器打开时工作。</p>
  <h3>编辑器内的聊天</h3>
  <p>最方便的方式：点击侧边栏的<strong>与 Claude 聊天</strong>，像对人说话一样给它写消息。它会作为一个面板打开，你可以把它放在任何位置或让它浮动。无需开启任何设置或复制命令：聊天会自动连接到你的小说。</p>
  <ul>
    <li>它通过 <strong>Claude Code</strong> 使用你自己的 Claude 账号，无需密钥或额外付费。如果尚未安装，面板会提供用官方安装程序安装，然后<em>登录</em>（会打开浏览器）。</li>
    <li>它回答时，你能看到它正在查看什么（“阅读场景 start…”）。点停止按钮可以中止。</li>
    <li>出于安全考虑，聊天中的 Claude 只能使用编辑器的工具：不会自行运行程序或编辑文件。它做的任何修改都可以在 <em>Claude 的更改</em> 中撤销。</li>
    <li>每个项目都会保存自己的对话，并从上次的地方继续；<em>新对话</em>会开始另一段对话。</li>
    <li><strong>对话</strong>会列出此项目以前的对话及日期：点击即可打开并从上次的地方继续（Claude 记得之前说过的内容），也可以用垃圾桶删除。<em>新对话</em>会把当前对话保留在列表中并开始另一段。</li>
    <li><strong>打开的场景：</strong>输入框下方的<em>附带场景</em>会同时发送你打开的场景，让 Claude 能直接看到。点击可移除或添加。</li>
  <li><strong>修改前询问：</strong>勾选后，Claude 在每次修改小说前都会在聊天中询问你，并显示将要写入的内容。点击<em>允许</em>或<em>拒绝</em>。读取不需要许可。</li>
  <li><strong>对小说的修改：</strong>每个修改了内容的回复之后，都会出现一张列出修改的卡片。<em>查看修改</em>显示修改前后（绿色为新增，红色为删除），<em>撤销</em>可恢复原样。</li>
  <li><strong>编辑、复制和重试：</strong>将鼠标移到你的消息上并点击铅笔，即可修改后重新发送；对话会从那里继续。在 Claude 的回复上，复制按钮可复制回复；如果出错，<em>重试</em>会重新发送你的最后一条消息。</li>
    <li><strong>AI 智能体：</strong>在聊天顶部选择对话对象：<em>Claude</em>（使用你的 Claude 订阅）、<em>Gemini</em>（使用 Google 账户免费）、<em>OpenCode</em>（免费，无需账户，使用其免费模型）或 <em>Codex</em>（使用你的 ChatGPT 订阅）。每段对话都会继续使用开始时的智能体。如需安装或登录，聊天会显示相应按钮；Gemini、OpenCode 和 Codex 需要 Node.js 才能安装。</li>
  <li>无论使用哪个智能体，小说都只能通过编辑器的工具修改：智能体不会自行执行命令或写入文件，所有修改都可以撤销。</li>
    <li><strong>图片：</strong>在输入框中粘贴图片（Ctrl+V）、把图片拖进聊天，或点击图片按钮，即可随消息发送，例如游戏截图或草图。每条消息最多 6 张；过大的图片会自动缩小。Claude 总能看到图片；Gemini、OpenCode 和 Codex 则要看助手是否支持图片（不支持时会提示你）。</li>
  </ul>
  <h3>开启</h3>
  <ol>
    <li>在<strong>{{settings}} → {{claude_connection}}</strong>中勾选「{{claude_enable}}」。默认是关闭的。</li>
    <li><strong>Claude Code：</strong>点击<em>{{claude_copy_command}}</em>，在终端中运行一次。</li>
    <li><strong>Claude Desktop：</strong>点击<em>{{claude_desktop_add}}</em>（编辑器会先备份它的配置），然后重启 Claude Desktop。</li>
  </ol>
  <p>状态会显示 Claude 是否已连接以及发出了多少次请求。连接只接受你电脑上持有密钥的程序。<em>{{claude_new_key}}</em>会使旧密钥失效（需要重新运行 Claude Code 的命令）；如果有其他程序占用同一端口，可以在「{{claude_port}}」中更改。</p>
  <h3>Claude 能做什么</h3>
  <ul>
    <li><strong>查询：</strong>项目、故事地图、任意 label 或文件的代码、角色、图像和音频、变量、界面设置，以及问题检查（跳转到不存在的 label、缺少的图像或音频……）。</li>
    <li><strong>修改：</strong>编写或编辑 label 和文件，添加角色、背景、插图和变量，修改界面或游戏的名称和版本。</li>
    <li><strong>查看与展示：</strong>获取场景中任意时刻的画面，在编辑器或地图中打开 label，以及启动游戏。</li>
  </ul>
  <h3>Claude 的修改与撤销</h3>
  <p>每次修改前，编辑器都会备份受影响的文件，并记录在<strong>{{claude_changes}}</strong>中（在同一个设置区域）。你可以在那里<strong>撤销</strong>任意修改；如果文件之后又被修改过，会先提醒你。Claude 每次修改都会出现通知；如果它修改的是你正在打开的 label，编辑器会重新加载（如果你有未保存的修改，则会询问要保留哪个版本）。</p>
</section>

<section id="git">
  <h2>Git 与 GitHub</h2>
  <p>通过侧边栏中的 <strong>Git 与 GitHub</strong>，你可以保存小说的各个版本并把它放到 GitHub 上，就像使用 GitHub Desktop 一样。它使用你电脑上安装的 Git；第一次推送时，Git 会打开一个窗口让你登录 GitHub。编辑器从不会看到你的密码。</p>
  <ul>
    <li><strong>更改：</strong>自上次提交以来更改过的文件。点击文件可查看更改内容（绿色为新增，红色为删除；图片会显示前后对比）。勾选要保存的文件，填写摘要并点击<em>提交</em>。右键点击文件可放弃其更改。</li>
    <li><strong>历史：</strong>所有提交及每次提交的更改。最后一次提交在推送到 GitHub 之前可以<em>撤销</em>：其更改会回到列表中。</li>
    <li><strong>分支：</strong>点击当前分支即可切换到其他分支、新建分支（输入名称并点击<em>新分支</em>）、把另一个分支 merge 到当前分支或删除它。切换分支时如果有更改，可以选择带过去，或暂存在原来的分支里。</li>
    <li><strong>同步：</strong>分支旁的按钮会做需要的事：<em>发布</em>、<em>Push</em> 你的提交、<em>Pull</em> GitHub 上的提交，或 <em>Fetch</em> 查看是否有新提交。Pull、Push、Merge 和 Fetch 在所有语言中都沿用 GitHub 的叫法。</li>
    <li><strong>冲突：</strong>如果 merge 时某个文件在两个分支中都被修改，选择保留的版本并点击<em>完成 Merge</em>。</li>
    <li><strong>Merge：</strong>点击面板栏中的 merge 按钮（或分支菜单中的<em>将其他分支 Merge 到…</em>），选择要把其提交加入当前分支的分支，包括只在 GitHub 上的分支。</li>
    <li><strong>.gitignore：</strong>创建仓库时，编辑器会询问你是否需要为 Ren'Py 创建 <code>.gitignore</code>（避免推送 Ren'Py 自动生成的文件、存档、日志和构建），或者你已有一个或会自己写。如果你的 <code>.gitignore</code> 缺少规则，或被排除的文件仍保存在 Git 中（如 <code>.rpyc</code>），面板会提示你并一键修复。</li>
  </ul>
  <h3>第一次把小说放到 GitHub</h3>
  <ol>
    <li>如果项目还没有使用 Git，点击<em>创建仓库</em>，然后进行第一次提交。</li>
    <li>点击<em>在 GitHub 上创建仓库</em>，创建一个空仓库并复制它的地址。</li>
    <li>把地址粘贴到面板中，点击<em>连接并推送</em>。</li>
  </ol>
  <p>你也可以从 GitHub <em>克隆</em>仓库：它会被下载并在编辑器中打开。切换分支或拉取更改时，编辑器会重新读取文件；如果打开的场景有未保存的更改，会先提醒你。</p>
</section>

<section id="files">
  <h2>编辑器创建的文件</h2>
  <table>
    <tr><th>文件或文件夹</th><th>用途</th></tr>
    <tr><td><code>characters.rpy</code>、<code>backgrounds.rpy</code>、<code>scenes.rpy</code>、<code>expressions.rpy</code></td><td>角色和图像的声明</td></tr>
    <tr><td><code>animations.rpy</code>、<code>positions.rpy</code>、<code>audio.rpy</code></td><td>动画、位置和音频</td></tr>
    <tr><td><code>gui/main_menu_custom/</code> 及其 <code>.rpy</code></td><td>自定义主菜单</td></tr>
    <tr><td><code>gui/editor_backup/</code></td><td>修改前界面的原始图片</td></tr>
    <tr><td><code>fonts/</code></td><td>添加的字体及其许可证</td></tr>
    <tr><td><code>patch_support.rpy</code>、<code>patch/</code>、<code>images/patch/</code></td><td>补丁（开启时）</td></tr>
    <tr><td><code>.renpy-editor/</code>（与 <code>game</code> 同级）</td><td>补丁设置（建议保存在 Git 中）。不会包含在游戏中。Claude 修改的备份另外保存在你电脑上 NovelBlocks 的数据文件夹中。</td></tr>
  </table>
</section>

<section id="report">
  <h2>{{report_title}}</h2>
  <p>如果某些功能无法使用，或你觉得缺少什么，请点击侧边栏中的<strong>{{report_button}}</strong>。你的消息会直接发送给编辑器的作者。</p>
  <ul>
    <li>选择「{{report_kind_bug}}」或「{{report_kind_idea}}」，填写标题并详细描述。如果是问题，说明你当时在做什么、期望发生什么、实际发生了什么，会非常有帮助。</li>
    <li><strong>{{report_email}}</strong>：仅用于回复你。</li>
    <li><strong>{{report_tech}}</strong>会附上编辑器版本、系统和语言。发送前你可以看到具体包含的内容；你的小说和文件永远不会被发送。</li>
    <li><strong>{{report_via}}</strong>「{{report_via_email}}」会直接发给作者，不需要账号。如果你更喜欢 GitHub，请选择「{{report_via_github}}」：浏览器中会打开一个已填好的公开 issue，用你的账号发布即可。</li>
  </ul>
  <p>如果没有网络连接，可以使用<em>{{report_copy}}</em>，通过其他方式发送。</p>
</section>

<section id="troubleshooting">
  <h2>常见问题</h2>
  <dl>
    <dt>「{{renpy_required_title}}」或游戏无法启动</dt>
    <dd>在{{settings}} → Ren'Py 中检查路径是否指向你的 <code>renpy.exe</code>，或使用<em>{{renpy_change_or_install}}</em>。</dd>
    <dt>选择器中没有某个角色或背景</dt>
    <dd>它必须在<a href="#declarations">{{declarations}}</a>窗口中声明（或写在编辑器的声明文件中）。</dd>
    <dt>预览中出现写着图像名称的方框</dt>
    <dd>该图像未声明或文件不存在。地图和 Claude 的检查也能帮你找到这类情况。</dd>
    <dt>找不到已安装的字体</dt>
    <dd>只显示许可证允许自由使用的字体，因为字体会被复制到游戏中。可以在 Google Fonts 中找一款相似的。</dd>
    <dt>某个 label 的修改丢失了</dt>
    <dd>{{save_to_file}}会替换目标 label 的内容。如果修改是 Claude 做的，可以在<em>{{claude_changes}}</em>中撤销。</dd>
  </dl>
</section>
`
};
