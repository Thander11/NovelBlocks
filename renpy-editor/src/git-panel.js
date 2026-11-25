// ═══════════════════════════════════════════════════════════
// NovelBlocks — The Git panel, like GitHub Desktop: the branch and
// its sync with GitHub at the top, "Changes" (choose files, write a
// summary, commit) and "History" on one side, and what changed in
// the chosen file on the other (both images, for a picture).
// The work is done by git.js in main, with the computer's own Git.
// ═══════════════════════════════════════════════════════════

let gitState = null;            // status from main
let gitTab = 'changes';         // 'changes' | 'history'
let gitSelected = null;         // the file shown: { path, kind, ... }
let gitChecked = new Set();     // files that go in the next commit
let gitKnown = new Set();       // files seen before (new ones start checked)
let gitHistory = null;          // { commits, hasUpstream }
let gitCommit = null;           // the commit open in History: { hash, files, file }
let gitDiff = null;             // the diff shown
let gitBusy = '';               // what is running: 'fetch', 'push', 'commit'…
let gitProgress = null;
let gitBranchMenu = false;
let gitMergeMode = false;       // the branch menu, choosing a branch to merge into the current one
let gitBranchFilter = '';
let gitBranchList = null;
let gitLoading = false;

const gitEl = () => document.getElementById('git-panel');

// ── Talking to main ──

async function gitRefresh({ keepDiff = false } = {}) {
  // One running already (the timer's): this one waits for it and reads again, so
  // what an action just did is never missed
  while (gitLoading) await new Promise(r => setTimeout(r, 50));
  gitLoading = true;
  try {
    gitState = await window.api.git('status');
  } finally { gitLoading = false; }
  if (gitState && gitState.files) {
    const paths = new Set(gitState.files.map(f => f.path));
    for (const f of gitState.files) if (!gitKnown.has(f.path)) { gitKnown.add(f.path); gitChecked.add(f.path); }
    for (const p of [...gitChecked]) if (!paths.has(p)) gitChecked.delete(p);
    for (const p of [...gitKnown]) if (!paths.has(p)) gitKnown.delete(p);
    if (gitSelected && gitTab === 'changes' && !paths.has(gitSelected.path)) { gitSelected = null; gitDiff = null; }
    if (gitSelected && gitTab === 'changes' && !keepDiff) showGitFile(gitState.files.find(f => f.path === gitSelected.path), true);
  }
  if (gitTab === 'history') await loadGitHistory();
  renderGit();
}

// Something that rewrites files (switching branch, pulling…): unsaved blocks would be lost
async function gitGuardUnsaved() {
  if (typeof hasUnsavedBlocks !== 'function' || !hasUnsavedBlocks()) return true;
  return showConfirm(t('git_unsaved_scene'), { type: 'warning', okText: t('git_continue_anyway') });
}

// Errors in the user's words
function gitError(r) {
  if (!r || r.ok) return;
  const key = 'git_error_' + String(r.error || 'failed').replace(/-/g, '_');
  const text = t(key) !== key ? t(key) : t('git_error_failed');
  showDialog({ title: t('git_title'), message: text, detail: r.message || '', type: 'warning', buttons: [t('dialog_ok')] });
}

// ── Drawing ──

const gitKindLetter = { added: 'A', modified: 'M', deleted: 'D', renamed: 'R', untracked: 'U', conflict: '!' };

function gitTimeAgo(ms) {
  const s = (ms - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(currentLang, { numeric: 'auto' });
  const steps = [[60, 'second'], [3600, 'minute'], [86400, 'hour'], [604800, 'day'], [2629800, 'week'], [31557600, 'month'], [Infinity, 'year']];
  const div = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600 };
  for (const [limit, unit] of steps) if (Math.abs(s) < limit) return rtf.format(Math.round(s / div[unit]), unit);
  return '';
}

function renderGit() {
  const el = gitEl();
  if (!el) return;
  const s = gitState;
  if (!s) { el.innerHTML = `<div class="git-empty">…</div>`; return; }
  if (!s.project) {
    el.innerHTML = `<div class="git-empty">${icon('git-branch', 28)}<p>${escHtml(t('git_no_project'))}</p>${gitCloneForm()}</div>`;
    return;
  }
  if (!s.installed) {
    el.innerHTML = `<div class="git-empty">${icon('git-branch', 28)}
      <div class="git-empty-title">${escHtml(t('git_missing_title'))}</div>
      <p>${escHtml(t(/Windows/i.test(navigator.userAgent) ? 'git_missing' : 'git_missing_linux'))}</p>
      <div class="git-empty-actions">
        <button class="btn btn-primary btn-sm" onclick="window.api.git('open-download')">${escHtml(t('git_download'))}</button>
        <button class="btn btn-secondary btn-sm" onclick="gitRefresh()">${escHtml(t('chat_check_again'))}</button>
      </div></div>`;
    return;
  }
  if (!s.repo) {
    el.innerHTML = `<div class="git-empty">${icon('git-branch', 28)}
      <div class="git-empty-title">${escHtml(t('git_no_repo_title'))}</div>
      <p>${escHtml(t('git_no_repo', s.name))}</p>
      <div class="git-empty-actions"><button class="btn btn-primary btn-sm" onclick="gitInit()">${escHtml(t('git_init'))}</button></div>
      <div class="git-or">${escHtml(t('git_or'))}</div>${gitCloneForm()}</div>`;
    return;
  }
  const scroll = el.querySelector('.git-files, .git-commits')?.scrollTop || 0;
  const diffScroll = el.querySelector('.git-main')?.scrollTop || 0;
  el.innerHTML = `
    ${gitBarHtml()}
    ${gitBannersHtml()}
    <div class="git-body">
      <div class="git-side">
        <div class="git-tabs" role="tablist">
          <button role="tab" class="git-tab${gitTab === 'changes' ? ' on' : ''}" aria-selected="${gitTab === 'changes'}" onclick="setGitTab('changes')">${escHtml(t('git_changes'))}${s.files.length ? `<span class="git-count">${s.files.length + s.more}</span>` : ''}</button>
          <button role="tab" class="git-tab${gitTab === 'history' ? ' on' : ''}" aria-selected="${gitTab === 'history'}" onclick="setGitTab('history')">${escHtml(t('git_history'))}</button>
        </div>
        ${gitTab === 'changes' ? gitChangesHtml() : gitHistoryHtml()}
      </div>
      <div class="git-main">${gitMainHtml()}</div>
    </div>
    ${gitBranchMenu ? gitBranchMenuHtml() : ''}`;
  const list = el.querySelector('.git-files, .git-commits');
  if (list) list.scrollTop = scroll;
  const main = el.querySelector('.git-main');
  if (main) main.scrollTop = diffScroll;
  const filter = document.getElementById('git-branch-filter');
  if (filter && gitBranchMenu) { filter.focus(); filter.setSelectionRange(filter.value.length, filter.value.length); }
}

function gitCloneForm() {
  return `<form class="git-clone" onsubmit="event.preventDefault(); gitClone()">
      <label for="git-clone-url">${escHtml(t('git_clone_label'))}</label>
      <div class="git-inline"><input class="form-input" id="git-clone-url" placeholder="https://github.com/usuario/novela.git" spellcheck="false">
      <button class="btn btn-secondary btn-sm" type="submit">${escHtml(t('git_clone'))}</button></div>
      ${gitBusy === 'clone' ? gitProgressHtml() : ''}
    </form>`;
}

function gitProgressHtml() {
  const p = gitProgress;
  return `<div class="git-progress"><div class="git-progress-bar${p && p.percent ? '' : ' indeterminate'}"><i style="width:${p && p.percent || 0}%"></i></div>
    <span>${escHtml(p && p.step ? `${p.step} ${p.percent}%` : t('git_working'))}</span></div>`;
}

// The branch, and the one button that syncs with GitHub (as GitHub Desktop does)
function gitBarHtml() {
  const s = gitState;
  let sync;
  if (!s.remote) sync = { act: 'publish', icon: 'export', label: t('git_publish_repo'), hint: t('git_publish_repo_hint') };
  else if (!s.upstream) sync = { act: 'push', icon: 'export', label: t('git_publish_branch'), hint: t('git_publish_branch_hint') };
  else if (s.behind) sync = { act: 'pull', icon: 'arrow-down', label: t('git_pull', s.behind), hint: t('git_pull_hint') };
  else if (s.ahead) sync = { act: 'push', icon: 'arrow-up', label: t('git_push', s.ahead), hint: t('git_push_hint') };
  else sync = { act: 'fetch', icon: 'sync', label: t('git_fetch'), hint: t('git_fetch_hint') };
  const busy = gitBusy && gitBusy !== 'clone';
  return `<div class="git-bar">
      <button class="git-bar-btn git-branch-btn" onclick="toggleGitBranchMenu()" aria-haspopup="true" aria-expanded="${gitBranchMenu}" title="${escHtml(t('git_branch_hint'))}">
        ${icon('git-branch', 15)}<span class="git-bar-text"><small>${escHtml(t('git_current_branch'))}</small><b>${escHtml(s.detached ? t('git_detached') : s.branch || '—')}</b></span>${icon('chevron-down', 13)}
      </button>
      <button class="git-bar-btn git-sync-btn" onclick="gitSyncAction('${sync.act}')" ${busy ? 'disabled' : ''} title="${escHtml(sync.hint)}">
        ${busy ? `<span class="git-spin">${icon('sync', 15)}</span>` : icon(sync.icon, 15)}
        <span class="git-bar-text"><small>${escHtml(busy ? t('git_working') : s.remote ? 'GitHub' : t('git_not_published'))}</small><b>${escHtml(sync.label)}</b></span>
      </button>
      ${s.github ? `<button class="git-icon-btn" onclick="window.api.git('open-url', ${escHtml(JSON.stringify(s.github))})" title="${escHtml(t('git_open_github'))}" aria-label="${escHtml(t('git_open_github'))}">${icon('external', 15)}</button>` : ''}
      <button class="git-icon-btn" onclick="toggleGitBranchMenu(true, true)" ${s.merging || s.detached ? 'disabled' : ''} title="${escHtml(t('git_merge_open', s.branch))}" aria-label="${escHtml(t('git_merge_open', s.branch))}">${icon('git-merge', 15)}</button>
      <button class="git-icon-btn" onclick="gitRefresh()" title="${escHtml(t('git_refresh'))}" aria-label="${escHtml(t('git_refresh'))}">${icon('sync', 15)}</button>
    </div>
    ${busy && gitProgress ? gitProgressHtml() : ''}`;
}

function gitBannersHtml() {
  const s = gitState;
  const out = [];
  if (!s.identity) out.push(`<form class="git-banner" onsubmit="event.preventDefault(); gitSaveIdentity()">
      <div><b>${escHtml(t('git_identity_title'))}</b> ${escHtml(t('git_identity'))}</div>
      <div class="git-inline"><input class="form-input" id="git-id-name" placeholder="${escHtml(t('git_identity_name'))}" aria-label="${escHtml(t('git_identity_name'))}">
      <input class="form-input" id="git-id-email" type="email" placeholder="${escHtml(t('git_identity_email'))}" aria-label="${escHtml(t('git_identity_email'))}">
      <button class="btn btn-primary btn-sm" type="submit">${escHtml(t('save'))}</button></div></form>`);
  if (s.merging) {
    const conflicts = s.files.filter(f => f.kind === 'conflict').length;
    out.push(`<div class="git-banner warn"><div>${icon('alert', 14)} <b>${escHtml(t('git_merging_title'))}</b> ${escHtml(conflicts ? t('git_merging_conflicts', conflicts) : t('git_merging_ready'))}</div>
      <div class="git-inline"><button class="btn btn-secondary btn-sm" onclick="gitMergeAbort()">${escHtml(t('git_merge_abort'))}</button></div></div>`);
  }
  if (s.stash) out.push(`<div class="git-banner"><div>${icon('history', 14)} ${escHtml(t('git_stash_here', s.branch))}</div>
      <div class="git-inline"><button class="btn btn-primary btn-sm" onclick="gitStashPop()">${escHtml(t('git_stash_restore'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="gitStashDrop()">${escHtml(t('git_stash_drop'))}</button></div></div>`);
  const ig = s.ignore;
  if (ig && ig.missing.length && !gitSkipped('rules')) out.push(`<div class="git-banner">
      <div>${icon('info', 14)} ${escHtml(t(ig.exists ? 'git_ignore_banner_missing' : 'git_ignore_banner_none', ig.missing.length))}</div>
      <div class="git-inline"><button class="btn btn-primary btn-sm" onclick="gitWriteGitignore()">${escHtml(t(ig.exists ? 'git_ignore_add' : 'git_ignore_create'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="gitShowIgnoreRules()">${escHtml(t('git_ignore_see'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="gitSkip('rules')">${escHtml(t('git_ignore_no_thanks'))}</button></div></div>`);
  if (ig && ig.tracked && !gitSkipped('tracked') && !s.merging) out.push(`<div class="git-banner">
      <div>${icon('info', 14)} ${escHtml(t('git_ignore_tracked', ig.tracked, ig.trackedSample[0] || ''))}</div>
      <div class="git-inline"><button class="btn btn-primary btn-sm" onclick="gitUntrackIgnored()">${escHtml(t('git_ignore_untrack'))}</button>
      <button class="btn btn-secondary btn-sm" onclick="gitSkip('tracked')">${escHtml(t('git_ignore_no_thanks'))}</button></div></div>`);
  if (!s.remote) out.push(`<form class="git-banner" onsubmit="event.preventDefault(); gitConnectRemote()">
      <div>${escHtml(t('git_remote_hint'))}</div>
      <div class="git-inline"><button type="button" class="btn btn-secondary btn-sm" onclick="window.api.git('open-new-repo', ${escHtml(JSON.stringify(s.name))})">${icon('external', 13)}${escHtml(t('git_create_on_github'))}</button></div>
      <div class="git-inline"><input class="form-input" id="git-remote-url" placeholder="https://github.com/usuario/${escHtml(s.name)}.git" spellcheck="false" aria-label="${escHtml(t('git_remote_url'))}">
      <button class="btn btn-primary btn-sm" type="submit">${escHtml(t('git_connect'))}</button></div></form>`);
  return out.join('');
}

function gitChangesHtml() {
  const s = gitState;
  if (!s.files.length) return `<div class="git-files git-none">${icon('check', 20)}<p>${escHtml(t('git_no_changes'))}</p></div>${gitCommitBoxHtml()}`;
  const all = s.files.every(f => gitChecked.has(f.path));
  return `<label class="git-files-head"><input type="checkbox" ${all ? 'checked' : ''} ${s.merging ? 'disabled' : ''} onchange="toggleAllGitFiles(this.checked)">
      <span>${escHtml(s.files.length + s.more === 1 ? t('git_file_changed_one') : t('git_files_changed', s.files.length + s.more))}</span></label>
    <ul class="git-files">${s.files.map((f, i) => `
      <li class="git-file${gitSelected && gitSelected.path === f.path ? ' on' : ''} ${f.kind}">
        <input type="checkbox" ${gitChecked.has(f.path) || s.merging ? 'checked' : ''} ${s.merging ? 'disabled' : ''} onchange="toggleGitFile(${i}, this.checked)" aria-label="${escHtml(f.path)}">
        <button class="git-file-name" onclick="showGitFileAt(${i})" oncontextmenu="event.preventDefault(); gitFileMenu(${i})" title="${escHtml(f.orig ? f.orig + ' → ' + f.path : f.path)}">
          <span class="git-file-dir">${escHtml(f.path.includes('/') ? f.path.slice(0, f.path.lastIndexOf('/') + 1) : '')}</span><span>${escHtml(f.path.slice(f.path.lastIndexOf('/') + 1))}</span>
        </button>
        <span class="git-kind ${f.kind}" title="${escHtml(t('git_kind_' + f.kind))}">${gitKindLetter[f.kind] || '?'}</span>
      </li>`).join('')}${s.more ? `<li class="git-more">${escHtml(t('git_more_files', s.more))}</li>` : ''}</ul>
    ${gitCommitBoxHtml()}`;
}

function gitCommitBoxHtml() {
  const s = gitState;
  const n = s.merging ? s.files.length : s.files.filter(f => gitChecked.has(f.path)).length;
  const blocked = s.merging && s.files.some(f => f.kind === 'conflict');
  const summary = document.getElementById('git-summary')?.value ?? gitDraft.summary;
  const description = document.getElementById('git-description')?.value ?? gitDraft.description;
  return `<form class="git-commit-box" onsubmit="event.preventDefault(); gitDoCommit()">
      <input class="form-input" id="git-summary" maxlength="200" placeholder="${escHtml(t(s.merging ? 'git_merge_summary' : 'git_summary'))}" value="${escHtml(summary)}" aria-label="${escHtml(t('git_summary'))}" oninput="gitDraft.summary = this.value">
      <textarea class="form-input" id="git-description" rows="2" placeholder="${escHtml(t('git_description'))}" aria-label="${escHtml(t('git_description'))}" oninput="gitDraft.description = this.value">${escHtml(description)}</textarea>
      <button class="btn btn-primary" type="submit" ${(!n && !s.merging) || blocked || gitBusy ? 'disabled' : ''}>${escHtml(s.merging ? t('git_finish_merge') : t('git_commit_to', s.branch || 'main'))}</button>
    </form>`;
}
const gitDraft = { summary: '', description: '' };

function gitHistoryHtml() {
  if (!gitHistory) return `<div class="git-commits git-none">…</div>`;
  if (!gitHistory.commits.length) return `<div class="git-commits git-none"><p>${escHtml(t('git_no_commits'))}</p></div>`;
  const first = gitHistory.commits[0];
  return `<ul class="git-commits">${gitHistory.commits.map((c, i) => `
      <li class="git-commit${gitCommit && gitCommit.hash === c.hash ? ' on' : ''}">
        <button onclick="openGitCommit(${i})">
          <span class="git-commit-subject">${escHtml(c.subject)}</span>
          <span class="git-commit-meta">${escHtml(c.author)} · ${escHtml(gitTimeAgo(c.time))}${!c.pushed && gitState.remote ? ` · <span class="git-unpushed" title="${escHtml(t('git_unpushed'))}">${icon('arrow-up', 11)}</span>` : ''}</span>
        </button>
        ${i === 0 && !first.pushed && !first.merge ? `<button class="git-undo" onclick="gitUndoCommit()" title="${escHtml(t('git_undo_commit_hint'))}">${icon('undo', 12)}${escHtml(t('git_undo_commit'))}</button>` : ''}
      </li>`).join('')}</ul>`;
}

function gitMainHtml() {
  if (gitTab === 'history') {
    if (!gitCommit) return `<div class="git-placeholder">${escHtml(t('git_pick_commit'))}</div>`;
    const c = gitCommit.info;
    return `<div class="git-commit-head"><b>${escHtml(c.subject)}</b>${c.body ? `<p>${escHtml(c.body)}</p>` : ''}
        <span class="git-commit-meta">${escHtml(c.author)} · ${escHtml(new Date(c.time).toLocaleString(currentLang))} · <code>${escHtml(c.short)}</code></span></div>
      <ul class="git-commit-files">${gitCommit.files.map((f, i) => `<li><button class="${gitSelected && gitSelected.path === f.path ? 'on' : ''}" onclick="showGitCommitFile(${i})">
        <span class="git-kind ${f.kind}">${gitKindLetter[f.kind] || '?'}</span>${escHtml(f.path)}</button></li>`).join('')}</ul>
      ${gitSelected ? gitDiffHtml() : ''}`;
  }
  if (!gitSelected) return `<div class="git-placeholder">${escHtml(t(gitState.files.length ? 'git_pick_file' : 'git_all_saved'))}</div>`;
  const f = gitSelected;
  const conflict = f.kind === 'conflict' ? `<div class="git-conflict">${icon('alert', 14)}<span>${escHtml(t('git_conflict_file'))}</span>
      <button class="btn btn-secondary btn-sm" onclick="gitResolve(${escHtml(JSON.stringify(f.path))}, 'ours')">${escHtml(t('git_use_mine', gitState.branch))}</button>
      <button class="btn btn-secondary btn-sm" onclick="gitResolve(${escHtml(JSON.stringify(f.path))}, 'theirs')">${escHtml(t('git_use_theirs'))}</button></div>` : '';
  return `<div class="git-diff-head"><b>${escHtml(f.path)}</b><span class="git-kind ${f.kind}">${escHtml(t('git_kind_' + f.kind))}</span>
      ${f.kind !== 'conflict' ? `<button class="btn btn-secondary btn-sm" onclick="gitDiscard([${escHtml(JSON.stringify(f.path))}])">${icon('undo', 12)}${escHtml(t('git_discard'))}</button>` : ''}</div>
    ${conflict}${gitDiffHtml()}`;
}

// The diff, with line numbers, or both images side by side
function gitDiffHtml() {
  const d = gitDiff;
  if (!d) return `<div class="git-placeholder">…</div>`;
  if (d.image) return `<div class="git-images">
      <figure><figcaption>${escHtml(t('git_before'))}</figcaption>${d.before ? `<img src="${d.before}" alt="">` : `<div class="git-noimg">${escHtml(t('git_no_image'))}</div>`}</figure>
      <figure><figcaption>${escHtml(t('git_after'))}</figcaption>${d.after ? `<img src="${d.after}" alt="">` : `<div class="git-noimg">${escHtml(t('git_no_image'))}</div>`}</figure></div>`;
  if (d.binary) return `<div class="git-placeholder">${escHtml(t('git_binary'))}</div>`;
  if (!d.diff || !d.diff.trim()) return `<div class="git-placeholder">${escHtml(t('git_no_diff'))}</div>`;
  let a = 0, b = 0;
  const rows = [];
  for (const line of d.diff.split('\n')) {
    const h = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)/.exec(line);
    if (h) { a = +h[1]; b = +h[2]; rows.push(`<tr class="hunk"><td></td><td></td><td>${escHtml(h[3].trim() || '⋯')}</td></tr>`); continue; }
    if (/^(diff --git|index |--- |\+\+\+ |new file|deleted file|similarity|rename |old mode|new mode|\\ No newline)/.test(line)) continue;
    if (line.startsWith('+')) rows.push(`<tr class="add"><td></td><td>${b++}</td><td>${escHtml(line.slice(1)) || ' '}</td></tr>`);
    else if (line.startsWith('-')) rows.push(`<tr class="del"><td>${a++}</td><td></td><td>${escHtml(line.slice(1)) || ' '}</td></tr>`);
    else if (line.startsWith(' ')) rows.push(`<tr><td>${a++}</td><td>${b++}</td><td>${escHtml(line.slice(1)) || ' '}</td></tr>`);
  }
  return `<table class="git-diff">${rows.join('')}</table>${d.cut ? `<p class="git-cut">${escHtml(t('chat_diff_cut'))}</p>` : ''}`;
}

function gitBranchMenuHtml() {
  const s = gitState;
  const list = gitBranchList || { local: [], remote: [] };
  const q = gitBranchFilter.trim().toLowerCase();
  const match = (b) => !q || b.name.toLowerCase().includes(q);
  const row = (b, remote) => `<li class="git-branch${b.name === s.branch ? ' current' : ''}">
      <button class="git-branch-main" onclick="gitSwitch(${escHtml(JSON.stringify(b.name))})" ${b.name === s.branch ? 'disabled' : ''}>
        ${b.name === s.branch ? icon('check', 13) : icon('git-branch', 13)}<span>${escHtml(b.name)}</span>
        ${remote ? `<small>GitHub</small>` : `<small>${escHtml(gitTimeAgo(b.time))}</small>`}</button>
      ${!remote && b.name !== s.branch ? `<button class="git-branch-act" onclick="gitMerge(${escHtml(JSON.stringify(b.name))})" title="${escHtml(t('git_merge_into', b.name, s.branch))}">${icon('git-merge', 13)}</button>
        <button class="git-branch-act" onclick="gitDeleteBranch(${escHtml(JSON.stringify(b.name))})" title="${escHtml(t('git_delete_branch', b.name))}">${icon('trash', 13)}</button>` : ''}
    </li>`;
  const local = list.local.filter(match), remote = list.remote.filter(match);
  // Merging: which branch comes into the current one (GitHub Desktop's "Merge into…")
  if (gitMergeMode) {
    const pick = (b, full) => `<li class="git-branch"><button class="git-branch-main" onclick="gitMerge(${escHtml(JSON.stringify(full || b.name))})">
        ${icon('git-merge', 13)}<span>${escHtml(b.name)}</span><small>${full ? 'GitHub' : escHtml(gitTimeAgo(b.time))}</small></button></li>`;
    const others = local.filter(b => b.name !== s.branch);
    return `<div class="git-branch-menu" role="dialog" aria-label="${escHtml(t('git_merge_pick_title', s.branch))}">
        <div class="git-merge-head"><button class="git-branch-act" onclick="gitMergeMode = false; renderGit()" title="${escHtml(t('git_back'))}" aria-label="${escHtml(t('git_back'))}">${icon('arrow-left', 14)}</button>
          <b>${escHtml(t('git_merge_pick_title', s.branch))}</b></div>
        <p class="git-merge-hint">${escHtml(t('git_merge_pick_hint', s.branch))}</p>
        <input class="form-input" id="git-branch-filter" placeholder="${escHtml(t('git_branch_search'))}" value="${escHtml(gitBranchFilter)}" oninput="gitBranchFilter = this.value; renderGit()" onkeydown="if (event.key === 'Escape') toggleGitBranchMenu(false)">
        <div class="git-branch-group">${escHtml(t('git_branches_local'))}</div>
        <ul>${others.map(b => pick(b)).join('') || `<li class="git-branch-none">—</li>`}</ul>
        ${remote.length ? `<div class="git-branch-group">${escHtml(t('git_branches_remote'))}</div><ul>${remote.map(b => pick(b, b.full)).join('')}</ul>` : ''}
      </div>`;
  }
  return `<div class="git-branch-menu" role="dialog" aria-label="${escHtml(t('git_branches'))}">
      <button class="btn btn-secondary btn-sm git-merge-open" onclick="gitMergeMode = true; gitBranchFilter = ''; renderGit()" ${s.merging ? 'disabled' : ''}>${icon('git-merge', 14)}${escHtml(t('git_merge_open', s.branch))}</button>
      <form class="git-inline" onsubmit="event.preventDefault(); gitNewBranch()">
        <input class="form-input" id="git-branch-filter" placeholder="${escHtml(t('git_branch_filter'))}" value="${escHtml(gitBranchFilter)}" oninput="gitBranchFilter = this.value; renderGit()" onkeydown="if (event.key === 'Escape') toggleGitBranchMenu(false)">
        <button class="btn btn-primary btn-sm" type="submit" title="${escHtml(t('git_new_branch_hint'))}">${icon('plus', 13)}${escHtml(t('git_new_branch'))}</button>
      </form>
      <div class="git-branch-group">${escHtml(t('git_branches_local'))}</div>
      <ul>${local.map(b => row(b, false)).join('') || `<li class="git-branch-none">—</li>`}</ul>
      ${remote.length ? `<div class="git-branch-group">${escHtml(t('git_branches_remote'))}</div><ul>${remote.map(b => row(b, true)).join('')}</ul>` : ''}
    </div>`;
}

// ── Actions ──

function setGitTab(tab) {
  gitTab = tab;
  gitSelected = null; gitDiff = null; gitCommit = null;
  if (tab === 'history') loadGitHistory().then(renderGit);
  renderGit();
}

async function loadGitHistory() { gitHistory = await window.api.git('log', { limit: 200 }); }

function toggleGitFile(i, on) {
  const f = gitState.files[i];
  if (on) gitChecked.add(f.path); else gitChecked.delete(f.path);
  renderGit();
}
function toggleAllGitFiles(on) {
  for (const f of gitState.files) if (on) gitChecked.add(f.path); else gitChecked.delete(f.path);
  renderGit();
}

const showGitFileAt = (i) => showGitFile(gitState.files[i]);
async function showGitFile(file, quiet) {
  if (!file) return;
  gitSelected = file;
  if (!quiet) { gitDiff = null; renderGit(); }
  gitDiff = await window.api.git('diff', file);
  renderGit();
}

async function openGitCommit(i) {
  const c = gitHistory.commits[i];
  gitCommit = { hash: c.hash, info: c, files: [] };
  gitSelected = null; gitDiff = null;
  renderGit();
  gitCommit.files = await window.api.git('commit-files', c.hash);
  if (gitCommit.files.length) await showGitCommitFile(0);
  else renderGit();
}
async function showGitCommitFile(i) {
  const f = gitCommit.files[i];
  gitSelected = f; gitDiff = null;
  renderGit();
  gitDiff = await window.api.git('diff', f, gitCommit.hash);
  renderGit();
}

async function gitDoCommit() {
  const s = gitState;
  const summary = document.getElementById('git-summary').value.trim();
  const description = document.getElementById('git-description').value;
  if (!summary && !s.merging) { document.getElementById('git-summary').focus(); notify(t('git_need_summary'), 'err'); return; }
  gitBusy = 'commit';
  const r = await window.api.git('commit', {
    paths: s.files.filter(f => gitChecked.has(f.path)).map(f => f.path),
    summary: summary || 'Merge', description
  });
  gitBusy = '';
  if (!r.ok) { gitError(r); renderGit(); return; }
  gitDraft.summary = ''; gitDraft.description = '';
  const sum = document.getElementById('git-summary'); if (sum) sum.value = '';
  const desc = document.getElementById('git-description'); if (desc) desc.value = '';
  notify(t('git_committed', summary || 'Merge'), 'ok');
  gitSelected = null; gitDiff = null;
  await gitRefresh();
}

async function gitUndoCommit() {
  if (!await showConfirm(t('git_undo_commit_confirm'))) return;
  const r = await window.api.git('undo-commit');
  if (!r.ok) { gitError(r); return; }
  // The message comes back to the box, to commit again
  gitDraft.summary = r.summary; gitDraft.description = r.description;
  gitTab = 'changes'; gitCommit = null; gitSelected = null; gitDiff = null;
  notify(t('git_commit_undone'), 'ok');
  await gitRefresh();
}

async function gitDiscard(paths) {
  const files = gitState.files.filter(f => paths.includes(f.path));
  if (!files.length) return;
  if (!await showConfirm(t(files.length === 1 ? 'git_discard_confirm_one' : 'git_discard_confirm', files.length === 1 ? files[0].path : files.length), { danger: true, okText: t('git_discard') })) return;
  if (!await gitGuardUnsaved()) return;
  const r = await window.api.git('discard', files);
  if (!r.ok) gitError(r);
  gitSelected = null; gitDiff = null;
  await gitRefresh();
}

// Right click on a file: throw its changes away, or every checked one
async function gitFileMenu(i) {
  const f = gitState.files[i];
  if (f.kind === 'conflict') return;
  const checked = gitState.files.filter(x => gitChecked.has(x.path)).map(x => x.path);
  const choice = await showDialog({ title: f.path, message: t('git_file_actions'), type: 'question',
    buttons: [t('cancel'), t('git_discard'), ...(checked.length > 1 ? [t('git_discard_checked', checked.length)] : [])], defaultId: 0, cancelId: 0 });
  if (choice === 1) gitDiscard([f.path]);
  else if (choice === 2) gitDiscard(checked);
}

async function gitSyncAction(act) {
  if (act === 'publish') { document.getElementById('git-remote-url')?.focus(); return; }
  if (act === 'pull' && !await gitGuardUnsaved()) return;
  gitBusy = act; gitProgress = null;
  renderGit();
  // After a fetch, the button itself offers "Pull" if GitHub has new commits
  const r = await window.api.git('sync', act);
  gitBusy = ''; gitProgress = null;
  if (!r.ok) {
    gitError(r);
  } else notify(t('git_sync_done_' + act), 'ok');
  await gitRefresh();
}

async function toggleGitBranchMenu(show = !gitBranchMenu, merge = false) {
  gitBranchMenu = show;
  gitMergeMode = merge;
  gitBranchFilter = '';
  if (show) { gitBranchList = null; renderGit(); gitBranchList = await window.api.git('branches'); }
  renderGit();
}

// Switching with changes: they go along, or stay on this branch (GitHub Desktop asks the same)
async function gitSwitch(name, create) {
  const s = gitState;
  let changes = 'bring';
  if (s.files.length) {
    const choice = await showDialog({ title: t('git_switch_title', name), message: t('git_switch_changes', s.files.length, s.branch),
      type: 'question', buttons: [t('cancel'), t('git_leave_changes', s.branch), t('git_bring_changes', name)], defaultId: 2, cancelId: 0 });
    if (!choice) return;
    changes = choice === 1 ? 'leave' : 'bring';
  }
  if (!await gitGuardUnsaved()) return;
  gitBranchMenu = false;
  const r = await window.api.git('checkout', { name, create: !!create, changes });
  if (!r.ok) gitError(r); else notify(t(create ? 'git_branch_created' : 'git_switched', name), 'ok');
  gitTab = 'changes'; gitSelected = null; gitDiff = null; gitCommit = null;
  await gitRefresh();
}

async function gitNewBranch() {
  const name = gitBranchFilter.trim().replace(/\s+/g, '-');
  if (!name) { document.getElementById('git-branch-filter')?.focus(); notify(t('git_branch_need_name'), 'err'); return; }
  if ((gitBranchList?.local || []).some(b => b.name === name)) { gitSwitch(name); return; }
  gitSwitch(name, true);
}

async function gitMerge(name) {
  if (!await showConfirm(t('git_merge_confirm', name, gitState.branch))) return;
  if (!await gitGuardUnsaved()) return;
  gitBranchMenu = false; gitMergeMode = false;
  const r = await window.api.git('merge', name);
  if (!r.ok && r.error !== 'conflict') gitError(r);
  else if (!r.ok) notify(t('git_merge_conflicts'), 'err');
  else notify(t('git_merged', name), 'ok');
  await gitRefresh();
}

async function gitDeleteBranch(name) {
  if (!await showConfirm(t('git_delete_branch_confirm', name), { danger: true })) return;
  let r = await window.api.git('delete-branch', name, false);
  if (!r.ok && r.error === 'not-merged') {
    if (!await showConfirm(t('git_delete_unmerged', name), { danger: true })) return;
    r = await window.api.git('delete-branch', name, true);
  }
  if (!r.ok) gitError(r); else notify(t('git_branch_deleted', name), 'ok');
  gitBranchList = await window.api.git('branches');
  renderGit();
}

async function gitMergeAbort() {
  if (!await showConfirm(t('git_merge_abort_confirm'), { type: 'warning' })) return;
  if (!await gitGuardUnsaved()) return;
  const r = await window.api.git('merge-abort');
  if (!r.ok) gitError(r);
  await gitRefresh();
}

async function gitResolve(file, side) {
  if (!await gitGuardUnsaved()) return;
  const r = await window.api.git('resolve', file, side);
  if (!r.ok) gitError(r);
  await gitRefresh();
}

async function gitStashPop() {
  if (!await gitGuardUnsaved()) return;
  const r = await window.api.git('stash-pop', gitState.stash);
  if (!r.ok) gitError(r); else notify(t('git_stash_restored'), 'ok');
  await gitRefresh();
}
async function gitStashDrop() {
  if (!await showConfirm(t('git_stash_drop_confirm'), { danger: true })) return;
  const r = await window.api.git('stash-drop', gitState.stash);
  if (!r.ok) gitError(r);
  await gitRefresh();
}

async function gitInit() {
  const r = await window.api.git('init');
  if (!r.ok) { gitError(r); return; }
  notify(t('git_repo_created'), 'ok');
  await gitRefresh();
  // Right away: a .gitignore for Ren'Py, or not (the user may have one or want to write it)
  await gitOfferGitignore();
}

// ── The .gitignore ──

const GIT_IGNORE_GROUPS = ['renpy', 'saves', 'logs', 'builds', 'novelblocks', 'system'];
const gitIgnoreComments = () => Object.fromEntries(GIT_IGNORE_GROUPS.map(g => [g, t('git_ignore_group_' + g)]));
const gitSkipKey = (kind) => `nbGitIgnoreSkip:${gitState && gitState.root}:${kind}`;
const gitSkipped = (kind) => { try { return localStorage.getItem(gitSkipKey(kind)) === '1'; } catch (e) { return false; } };
function gitSkip(kind) {
  try { localStorage.setItem(gitSkipKey(kind), '1'); } catch (e) { /* only a preference */ }
  renderGit();
}

// The missing rules, each group with what it is for
async function gitIgnoreDetail(missing) {
  const groups = await window.api.git('gitignore-rules');
  return groups.map(g => {
    const mine = g.rules.filter(r => missing.includes(r));
    return mine.length ? `# ${t('git_ignore_group_' + g.group)}\n${mine.join('\n')}` : '';
  }).filter(Boolean).join('\n\n');
}

// Asks whether to create the .gitignore (or add what it lacks); "no" isn't asked again here
async function gitOfferGitignore() {
  const ig = gitState && gitState.ignore;
  if (!ig || !ig.missing.length) return;
  const choice = await showDialog({
    title: '.gitignore',
    message: t(ig.exists ? 'git_ignore_ask_add' : 'git_ignore_ask_new', ig.missing.length),
    detail: await gitIgnoreDetail(ig.missing),
    type: 'question',
    buttons: [t(ig.exists ? 'git_ignore_keep' : 'git_ignore_no_new'), t(ig.exists ? 'git_ignore_add' : 'git_ignore_create')],
    defaultId: 1, cancelId: 0
  });
  if (choice !== 1) { gitSkip('rules'); return; }
  await gitWriteGitignore();
}

async function gitWriteGitignore() {
  const r = await window.api.git('gitignore', gitIgnoreComments(), t('git_ignore_added_by'));
  if (!r.ok) { gitError(r); return; }
  notify(t('git_ignore_done', r.added), 'ok');
  await gitRefresh();
}

async function gitShowIgnoreRules() {
  const ig = gitState.ignore;
  const choice = await showDialog({ title: '.gitignore', message: t('git_ignore_rules_title'), detail: await gitIgnoreDetail(ig.missing),
    type: 'info', buttons: [t('cancel'), t(ig.exists ? 'git_ignore_add' : 'git_ignore_create')], defaultId: 1, cancelId: 0 });
  if (choice === 1) gitWriteGitignore();
}

// Files the .gitignore excludes but Git still keeps (committed before the rule)
async function gitUntrackIgnored() {
  const ig = gitState.ignore;
  if (!await showConfirm(t('git_ignore_untrack_confirm', ig.tracked), { detail: ig.trackedSample.join('\n') + (ig.tracked > ig.trackedSample.length ? '\n…' : '') })) return;
  const r = await window.api.git('untrack-ignored');
  if (!r.ok) { gitError(r); return; }
  notify(t('git_ignore_untracked', r.count), 'ok');
  gitTab = 'changes';
  await gitRefresh();
}

async function gitConnectRemote() {
  const url = document.getElementById('git-remote-url').value.trim();
  const r = await window.api.git('set-remote', url);
  if (!r.ok) { gitError(r); return; }
  notify(t('git_remote_connected'), 'ok');
  await gitRefresh();
  // The branch goes up right away, as "Publish" does in GitHub Desktop
  if (gitState.files.length && gitState.empty) return;
  gitSyncAction('push');
}

async function gitSaveIdentity() {
  const r = await window.api.git('set-identity', document.getElementById('git-id-name').value, document.getElementById('git-id-email').value);
  if (!r.ok) { gitError(r); return; }
  await gitRefresh();
}

async function gitClone() {
  const url = document.getElementById('git-clone-url').value.trim();
  if (!url) return;
  gitBusy = 'clone'; gitProgress = null;
  renderGit();
  const r = await window.api.git('clone', url);
  gitBusy = ''; gitProgress = null;
  if (!r.ok) { if (r.error !== 'cancelled') gitError(r); renderGit(); return; }
  notify(t('git_cloned'), 'ok');
  // The cloned novel opens in the editor
  const opened = await window.api.openProjectPath(r.game || r.path);
  if (opened) {
    gamePath = opened;
    await loadProjectData();
    renderAssetBrowser(); renderBlocks(); updateCodePreview();
    setStatus(gamePath, 'ok');
  }
  await gitRefresh();
}

// ── After Git rewrote files: the project, and the open scene, as they are now ──
async function reloadAfterGit() {
  if (!gamePath) return;
  await loadProjectData();
  renderAssetBrowser();
  const sel = document.getElementById('target-label');
  const label = sel?.value;
  if (label) {
    const text = await getScriptText();
    const content = text ? extractLabelContent(text, label) : null;
    blocks = content === null || content === undefined ? [] : await attachPatchContent(parseLabelContentToBlocks(content), label);
    if (content === null || content === undefined) sel.value = '';
    resetBlockHistory();
    labelLoadedCode = blocksSnapshot();
  }
  renderBlocks();
  updateCodePreview();
}

// ── The panel ──

function openGitPanel() {
  if (typeof showDockPanel === 'function' && dock) showDockPanel('git', 'right');
  gitRefresh();
}

window.api.onGitProgress((p) => {
  if (p.done) { gitProgress = null; return; }
  gitProgress = p;
  const bar = document.querySelector('.git-progress');
  if (bar) bar.outerHTML = gitProgressHtml(); else renderGit();
});
window.api.onGitFilesChanged(() => { reloadAfterGit().catch(() => {}); });

// Closing the branch menu from outside it
document.addEventListener('mousedown', (e) => {
  if (gitBranchMenu && !e.target.closest('.git-branch-menu') && !e.target.closest('.git-branch-btn') && !e.target.closest('.git-icon-btn')) toggleGitBranchMenu(false);
});

// The panel keeps up with the project: on opening it, on another project, and every few seconds while visible
let gitProject = null;
setInterval(() => {
  const el = gitEl();
  if (!el || !el.offsetParent) return;
  if (typeof gamePath !== 'undefined' && gamePath !== gitProject) {
    gitProject = gamePath;
    gitKnown.clear(); gitChecked.clear(); gitSelected = null; gitDiff = null; gitHistory = null; gitCommit = null;
    gitRefresh();
    return;
  }
  // Typing in the panel isn't interrupted
  if (gitBusy || gitBranchMenu || el.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  gitRefresh({ keepDiff: true });
}, 4000);
