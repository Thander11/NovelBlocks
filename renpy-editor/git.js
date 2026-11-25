// ═══════════════════════════════════════════════════════════
// NovelBlocks — Git and GitHub, like GitHub Desktop: changes, commits,
// history, branches, merges and syncing with GitHub, for the open
// project. It runs the Git installed on the computer; signing in to
// GitHub is Git's own credential manager's job (a browser window the
// first time), so the editor never sees passwords or tokens.
// ═══════════════════════════════════════════════════════════

const { ipcMain, shell, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { findProgram, programPath } = require('./console-window');

const GIT_URL = 'https://git-scm.com/downloads';
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|bmp|avif)$/i;
const MAX_DIFF = 400 * 1024;
const MAX_FILES = 3000;
const STASH_TAG = 'novelblocks-changes';

// What a Ren'Py project shouldn't keep in Git, in groups. Each rule has a path
// it must ignore: Git itself says whether the user's .gitignore already covers it
// (written their way or not)
const GITIGNORE_RULES = [
  { group: 'renpy', rules: [['*.rpyc', 'game/script.rpyc'], ['*.rpymc', 'game/screens.rpymc'], ['*.rpyb', 'game/cache/bytecode.rpyb'], ['game/cache/', 'game/cache/shaders.txt']] },
  { group: 'saves', rules: [['game/saves/', 'game/saves/1-1-LT1.save']] },
  { group: 'logs', rules: [['log.txt', 'log.txt'], ['traceback.txt', 'traceback.txt'], ['errors.txt', 'errors.txt'], ['files.txt', 'files.txt'], ['lint.txt', 'lint.txt']] },
  { group: 'builds', rules: [['*-dists/', 'novela-1.0-dists/novela-1.0-pc.zip'], ['tmp/', 'tmp/build.txt']] },
  { group: 'novelblocks', rules: [['game/_novelblocks/', 'game/_novelblocks/warp.rpy'], ['.renpy-editor/', '.renpy-editor/changes.json']] },
  { group: 'system', rules: [['.DS_Store', '.DS_Store'], ['Thumbs.db', 'game/images/Thumbs.db'], ['desktop.ini', 'desktop.ini']] },
];

// The text of a .gitignore with these rules; comments: { group: 'text' } in the user's language
function gitignoreText(rules, comments) {
  return GITIGNORE_RULES.map(g => {
    const mine = g.rules.filter(([p]) => rules.includes(p)).map(([p]) => p);
    return mine.length ? `# ${(comments && comments[g.group]) || g.group}\n${mine.join('\n')}\n` : '';
  }).filter(Boolean).join('\n');
}

function setupGit({ getWindow, getProjectRoot, onFilesChanged }) {
  const send = (channel, data) => { const w = getWindow(); if (w && !w.isDestroyed()) w.webContents.send(channel, data); };

  function findGit() {
    const extra = process.platform === 'win32'
      ? [path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Git', 'cmd'), path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Git', 'cmd')]
      : [];
    return findProgram(['git'], extra);
  }

  // One git command in the project. Never waits for a typed password (GIT_TERMINAL_PROMPT=0):
  // signing in goes through the credential manager's own window
  function git(args, { cwd, input, timeout = 120000, onProgress } = {}) {
    return new Promise((resolve) => {
      const exe = findGit();
      if (!exe) return resolve({ code: -1, stdout: '', stderr: 'git-missing' });
      const child = spawn(exe, ['-c', 'core.quotepath=off', '-c', 'color.ui=false', ...args], {
        cwd: cwd || getProjectRoot(), windowsHide: true,
        env: { ...process.env, PATH: programPath(path.dirname(exe)), GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' }
      });
      const out = [], err = [];
      child.stdout.on('data', d => out.push(d));
      child.stderr.on('data', d => {
        err.push(d);
        if (onProgress) onProgress(d.toString('utf8'));
      });
      const timer = setTimeout(() => { try { child.kill(); } catch (e) { /* gone */ } }, timeout);
      child.on('error', e => { clearTimeout(timer); resolve({ code: -1, stdout: '', stderr: e.message }); });
      child.on('close', code => {
        clearTimeout(timer);
        resolve({ code, stdout: Buffer.concat(out).toString('utf8'), stderr: Buffer.concat(err).toString('utf8').trim() });
      });
      if (input !== undefined) child.stdin.end(input); else child.stdin.end();
    });
  }

  const ok = (r) => r.code === 0;
  // A short reason the interface can explain, from git's message
  function reason(r) {
    const e = r.stderr || r.stdout || '';
    if (e === 'git-missing') return 'git-missing';
    if (/Please tell me who you are|empty ident|user\.email/i.test(e)) return 'identity';
    if (/Authentication failed|could not read Username|terminal prompts disabled|403|Permission denied/i.test(e)) return 'auth';
    if (/Could not resolve host|unable to access|Failed to connect|timed out/i.test(e)) return 'network';
    if (/\[rejected\]|non-fast-forward|fetch first|failed to push some refs/i.test(e)) return 'behind';
    if (/would be overwritten|Please commit your changes or stash them/i.test(e)) return 'dirty';
    if (/CONFLICT|Merge conflict|unmerged|fix conflicts/i.test(e)) return 'conflict';
    if (/not fully merged/i.test(e)) return 'not-merged';
    if (/already exists/i.test(e)) return 'exists';
    if (/does not appear to be a git repository|No such remote|No configured push destination/i.test(e)) return 'no-remote';
    return 'failed';
  }
  const fail = (r) => ({ ok: false, error: reason(r), message: (r.stderr || r.stdout || '').split('\n').filter(Boolean).slice(-4).join('\n') });

  // The repository the project is in (the project folder or one above it)
  async function repoRoot() {
    const root = getProjectRoot();
    if (!root) return null;
    const r = await git(['rev-parse', '--show-toplevel'], { cwd: root });
    return ok(r) ? path.resolve(r.stdout.trim()) : null;
  }
  const inRepo = async (args, opts = {}) => {
    const cwd = await repoRoot();
    if (!cwd) return { code: 128, stdout: '', stderr: 'not a git repository' };
    return git(args, { ...opts, cwd });
  };
  const gitPath = async (name) => {
    const r = await inRepo(['rev-parse', '--git-path', name]);
    if (!ok(r)) return '';
    const p = r.stdout.trim();
    return path.isAbsolute(p) ? p : path.join(await repoRoot(), p);
  };

  // ── Status: branch, its sync with GitHub and the changed files ──
  async function status() {
    if (!getProjectRoot()) return { project: false };
    if (!findGit()) return { project: true, installed: false };
    const root = await repoRoot();
    if (!root) return { project: true, installed: true, repo: false, name: path.basename(getProjectRoot()) };
    const r = await git(['status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all'], { cwd: root });
    if (!ok(r)) return { project: true, installed: true, repo: true, error: fail(r) };
    const st = { project: true, installed: true, repo: true, root, name: path.basename(root), branch: '', upstream: '', ahead: 0, behind: 0, files: [], more: 0 };
    const parts = r.stdout.split('\0');
    for (let i = 0; i < parts.length; i++) {
      const line = parts[i];
      if (!line) continue;
      if (line.startsWith('# branch.head ')) st.branch = line.slice(14);
      else if (line.startsWith('# branch.upstream ')) st.upstream = line.slice(18);
      else if (line.startsWith('# branch.ab ')) { const m = /\+(\d+) -(\d+)/.exec(line); if (m) { st.ahead = +m[1]; st.behind = +m[2]; } }
      else if (line[0] === '1' || line[0] === '2' || line[0] === 'u' || line[0] === '?') {
        let file;
        if (line[0] === '?') file = { path: line.slice(2), kind: 'untracked' };
        else {
          const f = line.split(' ');
          const xy = f[1];
          const p = f.slice(line[0] === '1' ? 8 : line[0] === '2' ? 9 : 10).join(' ');
          file = { path: p, xy };
          if (line[0] === 'u') file.kind = 'conflict';
          else if (line[0] === '2') { file.kind = 'renamed'; file.orig = parts[++i]; }
          else file.kind = xy.includes('D') ? 'deleted' : xy.includes('A') ? 'added' : 'modified';
        }
        if (st.files.length < MAX_FILES) st.files.push(file); else st.more++;
      }
    }
    if (st.branch === '(detached)') st.detached = true;
    const merge = await gitPath('MERGE_HEAD');
    st.merging = !!merge && fs.existsSync(merge);
    const head = await git(['rev-parse', '--verify', '-q', 'HEAD'], { cwd: root });
    st.empty = !ok(head);
    const remote = await git(['remote', 'get-url', 'origin'], { cwd: root });
    st.remote = ok(remote) ? remote.stdout.trim() : '';
    st.github = /github\.com[:/]([^/]+)\/(.+?)(\.git)?$/.exec(st.remote) ? st.remote.replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '') : '';
    // Changes left aside on this branch when switching (GitHub Desktop's "stash")
    const stash = await git(['stash', 'list', '--format=%gd%x00%s'], { cwd: root });
    st.stash = ok(stash) ? stash.stdout.split('\n').filter(Boolean).map(l => l.split('\0'))
      .filter(([, s]) => s.endsWith(`${STASH_TAG}:${st.branch}`)).map(([ref]) => ref)[0] || '' : '';
    const ident = await git(['config', 'user.email'], { cwd: root });
    st.identity = ok(ident) && !!ident.stdout.trim();
    st.ignore = await gitignoreState(root);
    return st;
  }

  // The .gitignore: is there one, which recommended rules it lacks, and how many files
  // it excludes are still kept in Git (committed before the rule was there)
  async function gitignoreState(root) {
    const file = path.join(root, '.gitignore');
    const exists = fs.existsSync(file);
    const all = GITIGNORE_RULES.flatMap(g => g.rules);
    const check = await git(['check-ignore', '--no-index', '--stdin'], { cwd: root, input: all.map(([, sample]) => sample).join('\n') + '\n' });
    const covered = new Set(check.stdout.split(/\r?\n/).map(l => l.trim()).filter(Boolean));
    const missing = all.filter(([, sample]) => !covered.has(sample)).map(([p]) => p);
    const tracked = await git(['ls-files', '-ci', '--exclude-standard', '-z'], { cwd: root });
    const trackedFiles = ok(tracked) ? tracked.stdout.split('\0').filter(Boolean) : [];
    return { exists, missing, tracked: trackedFiles.length, trackedSample: trackedFiles.slice(0, 8) };
  }

  // ── What changed in a file: the diff, or both images for a picture ──
  async function fileDiff(file, commit) {
    const root = await repoRoot();
    if (!root) return null;
    const out = { path: file.path };
    if (IMAGE_EXT.test(file.path)) {
      // Images: read as bytes, not text
      const blob = (rev) => new Promise((resolve) => {
        const exe = findGit();
        const child = spawn(exe, ['show', `${rev}:${file.path}`], { cwd: root, windowsHide: true });
        const chunks = [];
        child.stdout.on('data', d => chunks.push(d));
        child.on('close', code => resolve(code === 0 ? Buffer.concat(chunks) : null));
        child.on('error', () => resolve(null));
      });
      const mime = 'image/' + (path.extname(file.path).slice(1).toLowerCase().replace('jpg', 'jpeg'));
      const dataUrl = (buf) => buf && buf.length < 12 * 1024 * 1024 ? `data:${mime};base64,${buf.toString('base64')}` : '';
      if (commit) {
        out.before = dataUrl(await blob(`${commit}^`));
        out.after = dataUrl(await blob(commit));
      } else {
        out.before = file.kind === 'untracked' || file.kind === 'added' ? '' : dataUrl(await blob('HEAD'));
        let now = null;
        try { now = fs.readFileSync(path.join(root, file.path)); } catch (e) { /* deleted */ }
        out.after = dataUrl(now);
      }
      out.image = true;
      return out;
    }
    let r;
    if (commit) r = await git(['show', '--format=', '--first-parent', '-m', commit, '--', file.path], { cwd: root });
    else if (file.kind === 'untracked') {
      let text = '';
      try { text = fs.readFileSync(path.join(root, file.path), 'utf8'); } catch (e) { /* gone */ }
      if (text.includes('\0')) return { ...out, binary: true };
      const lines = text.split(/\r?\n/);
      return { ...out, diff: `@@ -0,0 +1,${lines.length} @@\n` + lines.map(l => '+' + l).join('\n') };
    } else {
      const empty = !ok(await git(['rev-parse', '--verify', '-q', 'HEAD'], { cwd: root }));
      r = await git(empty ? ['diff', '--cached', '--', file.path] : ['diff', 'HEAD', '--', file.path], { cwd: root });
      if (empty && !r.stdout) r = await git(['diff', '--', file.path], { cwd: root });
    }
    if (/^Binary files/m.test(r.stdout)) return { ...out, binary: true };
    out.diff = r.stdout.length > MAX_DIFF ? r.stdout.slice(0, MAX_DIFF) : r.stdout;
    out.cut = r.stdout.length > MAX_DIFF;
    return out;
  }

  // ── Commit the chosen files ──
  async function commit({ paths, summary, description }) {
    const root = await repoRoot();
    if (!root) return { ok: false, error: 'no-repo' };
    if (!summary || !summary.trim()) return { ok: false, error: 'no-summary' };
    const msgFile = path.join(os.tmpdir(), `novelblocks-commit-${Date.now()}.txt`);
    fs.writeFileSync(msgFile, summary.trim() + (description && description.trim() ? '\n\n' + description.trim() : '') + '\n');
    try {
      const merging = fs.existsSync(await gitPath('MERGE_HEAD'));
      if (merging) {
        // A merge is committed whole
        const add = await git(['add', '-A'], { cwd: root });
        if (!ok(add)) return fail(add);
        const r = await git(['commit', '-F', msgFile], { cwd: root });
        return ok(r) ? { ok: true } : fail(r);
      }
      if (!paths || !paths.length) return { ok: false, error: 'no-files' };
      // The index gets exactly the chosen files, then a plain commit: files the user
      // stopped tracking stay removed (adding them again would fail: they're ignored now)
      const st = await status();
      const chosen = new Set(paths);
      const files = st.files || [];
      const nul = (list) => list.join('\0') + '\0';
      const stagedOut = files.filter(f => !chosen.has(f.path) && f.xy && f.xy[0] !== '.').map(f => f.path);
      if (stagedOut.length) {
        const out = st.empty
          ? await git(['rm', '--cached', '-q', '--ignore-unmatch', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: nul(stagedOut) })
          : await git(['restore', '--staged', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: nul(stagedOut) });
        if (!ok(out)) return fail(out);
      }
      const toAdd = files.filter(f => chosen.has(f.path) && !(f.xy && f.xy[0] === 'D'))
        .flatMap(f => f.kind === 'renamed' && f.orig ? [f.path, f.orig] : [f.path]);
      if (toAdd.length) {
        const add = await git(['add', '-A', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: nul(toAdd) });
        if (!ok(add)) return fail(add);
      }
      const r = await git(['commit', '-F', msgFile], { cwd: root });
      return ok(r) ? { ok: true } : fail(r);
    } finally {
      fs.rm(msgFile, { force: true }, () => {});
    }
  }

  // ── History ──
  async function log({ skip = 0, limit = 100 } = {}) {
    const root = await repoRoot();
    if (!root) return { commits: [] };
    const r = await git(['log', `--skip=${skip}`, `-n${limit}`, '--format=%H%x00%h%x00%an%x00%at%x00%P%x00%s%x00%b%x1e'], { cwd: root });
    if (!ok(r)) return { commits: [] };
    const unpushed = new Set();
    const ahead = await git(['rev-list', '@{u}..HEAD'], { cwd: root });
    if (ok(ahead)) ahead.stdout.split('\n').filter(Boolean).forEach(h => unpushed.add(h));
    const hasUpstream = ok(ahead);
    const commits = r.stdout.split('\x1e').map(s => s.replace(/^\n/, '')).filter(Boolean).map(s => {
      const [hash, short, author, time, parents, subject, body] = s.split('\0');
      return { hash, short, author, time: +time * 1000, merge: parents.trim().split(' ').length > 1, subject, body: (body || '').trim(),
        pushed: hasUpstream ? !unpushed.has(hash) : false };
    });
    return { commits, hasUpstream };
  }

  async function commitFiles(hash) {
    const r = await inRepo(['show', '--format=', '--name-status', '--first-parent', '-m', '-z', hash]);
    if (!ok(r)) return [];
    const p = r.stdout.split('\0').filter(s => s !== '');
    const files = [];
    for (let i = 0; i < p.length; i++) {
      const code = p[i];
      if (/^[RC]/.test(code)) { files.push({ kind: 'renamed', orig: p[i + 1], path: p[i + 2] }); i += 2; }
      else { files.push({ kind: { A: 'added', D: 'deleted' }[code[0]] || 'modified', path: p[i + 1] }); i += 1; }
    }
    return files;
  }

  // ── Branches ──
  async function branches() {
    const r = await inRepo(['for-each-ref', '--format=%(refname)%00%(refname:short)%00%(upstream:short)%00%(committerdate:unix)', 'refs/heads', 'refs/remotes']);
    if (!ok(r)) return { local: [], remote: [] };
    const local = [], remote = [];
    for (const line of r.stdout.split('\n').filter(Boolean)) {
      const [ref, name, upstream, time] = line.split('\0');
      if (ref.startsWith('refs/heads/')) local.push({ name, upstream, time: +time * 1000 });
      else if (!ref.endsWith('/HEAD')) remote.push({ name: name.replace(/^[^/]+\//, ''), full: name, time: +time * 1000 });
    }
    const mine = new Set(local.map(b => b.name));
    return { local, remote: remote.filter(b => !mine.has(b.name)) };
  }

  // Switch branch. changes: 'bring' (they go along) or 'leave' (kept aside on this branch)
  async function checkout({ name, create, from, changes }) {
    const root = await repoRoot();
    if (!root) return { ok: false, error: 'no-repo' };
    const st = await status();
    if (changes === 'leave' && st.files.length) {
      const s = await git(['stash', 'push', '-u', '-m', `${STASH_TAG}:${st.branch}`], { cwd: root });
      if (!ok(s)) return fail(s);
    }
    const args = create ? ['switch', '-c', name, ...(from ? [from] : [])] : ['switch', name];
    const r = await git(args, { cwd: root });
    if (!ok(r)) return fail(r);
    onFilesChanged();
    return { ok: true };
  }

  const validBranch = async (name) => ok(await git(['check-ref-format', '--branch', name], { cwd: getProjectRoot() }));

  // ── Syncing with GitHub ──
  function progress(kind) {
    return (text) => {
      const m = /(\w[\w ]+):\s+(\d+)%/.exec(text.split('\r').pop());
      if (m) send('git-progress', { kind, step: m[1], percent: +m[2] });
    };
  }
  async function sync(kind) {
    const root = await repoRoot();
    if (!root) return { ok: false, error: 'no-repo' };
    const st = await status();
    let r;
    if (kind === 'fetch') r = await git(['fetch', '--prune', '--progress', 'origin'], { cwd: root, timeout: 600000, onProgress: progress(kind) });
    else if (kind === 'pull') {
      r = await git(['pull', '--no-rebase', '--progress', ...(st.upstream ? [] : ['origin', st.branch])], { cwd: root, timeout: 600000, onProgress: progress(kind) });
      onFilesChanged();
    } else if (kind === 'push') {
      r = await git(['push', '--progress', ...(st.upstream ? [] : ['-u', 'origin', 'HEAD'])], { cwd: root, timeout: 1800000, onProgress: progress(kind) });
    }
    send('git-progress', { kind, done: true });
    return ok(r) ? { ok: true } : fail(r);
  }

  // ── Clone a repository into a folder chosen by the user ──
  async function clone(url) {
    const pick = await dialog.showOpenDialog(getWindow(), { properties: ['openDirectory', 'createDirectory'] });
    if (pick.canceled || !pick.filePaths.length) return { ok: false, error: 'cancelled' };
    const name = (/([^/\\:]+?)(\.git)?\/?$/.exec(url.trim()) || [])[1] || 'novel';
    const dest = path.join(pick.filePaths[0], name);
    if (fs.existsSync(dest) && fs.readdirSync(dest).length) return { ok: false, error: 'exists', message: dest };
    const r = await git(['clone', '--progress', url.trim(), dest], { cwd: pick.filePaths[0], timeout: 3600000, onProgress: progress('clone') });
    send('git-progress', { kind: 'clone', done: true });
    if (!ok(r)) return fail(r);
    const game = path.join(dest, 'game');
    return { ok: true, path: dest, game: fs.existsSync(game) ? game : '' };
  }

  const handlers = {
    'git-status': () => status(),
    'git-diff': (_, file, commit) => fileDiff(file, commit),
    'git-commit': (_, opts) => commit(opts || {}),
    'git-log': (_, opts) => log(opts),
    'git-commit-files': (_, hash) => commitFiles(hash),
    'git-branches': () => branches(),
    'git-checkout': async (_, opts) => {
      if (opts.create && !await validBranch(opts.name)) return { ok: false, error: 'bad-name' };
      return checkout(opts);
    },
    'git-delete-branch': async (_, name, force) => {
      const r = await inRepo(['branch', force ? '-D' : '-d', name]);
      return ok(r) ? { ok: true } : fail(r);
    },
    'git-merge': async (_, name) => {
      const r = await inRepo(['merge', '--no-edit', name]);
      onFilesChanged();
      return ok(r) ? { ok: true } : fail(r);
    },
    'git-merge-abort': async () => {
      const r = await inRepo(['merge', '--abort']);
      onFilesChanged();
      return ok(r) ? { ok: true } : fail(r);
    },
    // A conflicted file keeps one side whole: 'ours' (this branch) or 'theirs' (the other one)
    'git-resolve': async (_, file, side) => {
      const r = await inRepo(['checkout', `--${side === 'ours' ? 'ours' : 'theirs'}`, '--', file]);
      if (!ok(r)) return fail(r);
      const a = await inRepo(['add', '--', file]);
      onFilesChanged();
      return ok(a) ? { ok: true } : fail(a);
    },
    'git-sync': (_, kind) => sync(kind),
    // The last commit goes back to being changes (only while it isn't on GitHub)
    'git-undo-commit': async () => {
      const root = await repoRoot();
      const parent = await git(['rev-parse', '--verify', '-q', 'HEAD~1'], { cwd: root });
      const msg = await git(['log', '-1', '--format=%s%x00%b'], { cwd: root });
      const r = ok(parent) ? await git(['reset', '--soft', 'HEAD~1'], { cwd: root }) : await git(['update-ref', '-d', 'HEAD'], { cwd: root });
      if (!ok(r)) return fail(r);
      const [summary, description] = msg.stdout.split('\0');
      return { ok: true, summary: (summary || '').trim(), description: (description || '').trim() };
    },
    // Changes thrown away: tracked files go back to the last commit, new ones go to the bin
    'git-discard': async (_, files) => {
      const root = await repoRoot();
      const tracked = files.filter(f => f.kind !== 'untracked').map(f => f.path);
      const fresh = files.filter(f => f.kind === 'untracked');
      if (tracked.length) {
        const r = await git(['restore', '--source=HEAD', '--staged', '--worktree', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: tracked.join('\0') + '\0' });
        if (!ok(r)) {
          // Files added but never committed: out of the index, left on disk for the bin
          const rm = await git(['rm', '--cached', '-q', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: tracked.join('\0') + '\0' });
          if (!ok(rm)) return fail(r);
          for (const p of tracked) fresh.push({ path: p });
        }
      }
      for (const f of fresh) { try { await shell.trashItem(path.join(root, f.path)); } catch (e) { /* already gone */ } }
      onFilesChanged();
      return { ok: true };
    },
    'git-stash-pop': async (_, ref) => {
      const r = await inRepo(['stash', 'pop', ref]);
      onFilesChanged();
      return ok(r) ? { ok: true } : fail(r);
    },
    'git-stash-drop': async (_, ref) => {
      const r = await inRepo(['stash', 'drop', ref]);
      return ok(r) ? { ok: true } : fail(r);
    },
    // A new repository in the project folder, with a .gitignore for Ren'Py
    'git-init': async () => {
      const root = getProjectRoot();
      if (!root) return { ok: false, error: 'no-project' };
      let r = await git(['init', '-b', 'main'], { cwd: root });
      if (!ok(r)) r = await git(['init'], { cwd: root });
      if (!ok(r)) return fail(r);
      return { ok: true };
    },
    // The recommended rules: a new .gitignore, or the missing ones added at the end of the user's
    'git-gitignore': async (_, comments, intro) => {
      const root = (await repoRoot()) || getProjectRoot();
      if (!root) return { ok: false, error: 'no-project' };
      const file = path.join(root, '.gitignore');
      const st = await gitignoreState(root);
      if (!st.missing.length) return { ok: true, added: 0 };
      const block = gitignoreText(st.missing, comments);
      if (!fs.existsSync(file)) fs.writeFileSync(file, block);
      else {
        const old = fs.readFileSync(file, 'utf8');
        const eol = old.includes('\r\n') ? '\r\n' : '\n';
        const text = (old.length && !/\n$/.test(old) ? eol : '') + eol + (intro ? `# ${intro}` + eol : '') + block.replace(/\n/g, eol);
        fs.appendFileSync(file, text);
      }
      return { ok: true, added: st.missing.length };
    },
    // Files the .gitignore excludes stop being kept in Git; they stay on disk
    'git-untrack-ignored': async () => {
      const root = await repoRoot();
      if (!root) return { ok: false, error: 'no-repo' };
      const list = await git(['ls-files', '-ci', '--exclude-standard', '-z'], { cwd: root });
      if (!ok(list)) return fail(list);
      const files = list.stdout.split('\0').filter(Boolean);
      if (!files.length) return { ok: true, count: 0 };
      const r = await git(['rm', '--cached', '-q', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: root, input: files.join('\0') + '\0' });
      return ok(r) ? { ok: true, count: files.length } : fail(r);
    },
    'git-gitignore-rules': () => GITIGNORE_RULES.map(g => ({ group: g.group, rules: g.rules.map(([p]) => p) })),
    'git-set-remote': async (_, url) => {
      const u = String(url || '').trim();
      if (!/^(https:\/\/|git@|ssh:\/\/)\S+$/.test(u)) return { ok: false, error: 'bad-url' };
      const has = ok(await inRepo(['remote', 'get-url', 'origin']));
      const r = await inRepo(['remote', has ? 'set-url' : 'add', 'origin', u]);
      return ok(r) ? { ok: true } : fail(r);
    },
    // Name and email for commits (Git's own setting for this computer)
    'git-set-identity': async (_, name, email) => {
      if (!String(name || '').trim() || !/^\S+@\S+$/.test(String(email || '').trim())) return { ok: false, error: 'bad-identity' };
      const a = await git(['config', '--global', 'user.name', name.trim()], { cwd: getProjectRoot() || os.homedir() });
      const b = await git(['config', '--global', 'user.email', email.trim()], { cwd: getProjectRoot() || os.homedir() });
      return ok(a) && ok(b) ? { ok: true } : fail(ok(a) ? b : a);
    },
    'git-clone': (_, url) => clone(url),
    'git-open-download': () => shell.openExternal(GIT_URL),
    // A new repository on GitHub, named after the project (the user creates it in the browser)
    'git-open-new-repo': (_, name) => shell.openExternal(`https://github.com/new?name=${encodeURIComponent(name || '')}&visibility=private`),
    'git-open-url': (_, url) => { if (/^https:\/\/github\.com\//.test(url)) shell.openExternal(url); },
  };
  for (const [channel, fn] of Object.entries(handlers)) ipcMain.handle(channel, fn);
}

module.exports = { setupGit, GITIGNORE_RULES };
