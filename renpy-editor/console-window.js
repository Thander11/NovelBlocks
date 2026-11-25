// ═══════════════════════════════════════════════════════════
// NovelBlocks — A console window the user follows (installers, sign-ins
// of the chat's agents), on Windows, Linux and macOS, and the folders
// where command-line programs usually are.
// ═══════════════════════════════════════════════════════════

const { spawn, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const home = os.homedir();

// Where npm, installers and version managers leave programs on Linux and macOS:
// an app opened from the desktop menu often has a short PATH without them
function extraProgramDirs() {
  if (process.platform === 'win32') return [path.join(process.env.APPDATA || '', 'npm')];
  const dirs = [
    path.join(home, '.local', 'bin'), path.join(home, '.npm-global', 'bin'), path.join(home, 'bin'),
    path.join(home, '.volta', 'bin'), path.join(home, '.bun', 'bin'), path.join(home, '.opencode', 'bin'),
    '/usr/local/bin', '/usr/bin', '/opt/homebrew/bin', '/snap/bin',
  ];
  // nvm / fnm: every installed Node's bin folder, newest first
  for (const root of [path.join(home, '.nvm', 'versions', 'node'), path.join(home, '.local', 'share', 'fnm', 'node-versions')]) {
    try {
      const versions = fs.readdirSync(root).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      for (const v of versions) dirs.push(path.join(root, v, 'bin'), path.join(root, v, 'installation', 'bin'));
    } catch (e) { /* not installed */ }
  }
  return dirs;
}

// The PATH for programs the editor starts: the usual one plus those folders
function programPath(...first) {
  return [...first, ...(process.env.PATH || '').split(path.delimiter), ...extraProgramDirs()].filter(Boolean).join(path.delimiter);
}

// A program by name, in those folders or on the PATH
function findProgram(names, extra = []) {
  const exts = process.platform === 'win32' ? ['.cmd', '.exe'] : [''];
  for (const dir of [...extra, ...programPath().split(path.delimiter)]) {
    for (const name of names) {
      for (const ext of exts) {
        const fp = path.join(dir, name + ext);
        try { if (fs.statSync(fp).isFile()) return fp; } catch (e) { /* not here */ }
      }
    }
  }
  return '';
}

const which = (cmd) => spawnSync('which', [cmd], { encoding: 'utf8' }).status === 0;

// command: { win: PowerShell command, sh: shell command }. Returns false when no
// terminal could be opened (the caller then shows the command or a web page)
function openConsole(command) {
  const done = 'NovelBlocks: ya puedes cerrar esta ventana / you can close this window.';
  if (process.platform === 'win32') {
    spawn('cmd.exe', ['/c', 'start', '""', 'powershell.exe', '-NoExit', '-ExecutionPolicy', 'Bypass', '-Command',
      `${command.win}; Write-Host ''; Write-Host '${done}'`], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    return true;
  }
  const script = `export PATH="${programPath()}"; ${command.sh}; echo; echo '${done}'; exec "${process.env.SHELL || 'bash'}"`;
  if (process.platform === 'darwin') {
    const osa = `tell application "Terminal" to do script ${JSON.stringify(script)}`;
    spawn('osascript', ['-e', osa, '-e', 'tell application "Terminal" to activate'], { detached: true, stdio: 'ignore' }).unref();
    return true;
  }
  // Linux: the desktop's own terminal, or the first one installed
  const terminals = [
    ['x-terminal-emulator', ['-e', 'bash', '-c', script]],
    ['gnome-terminal', ['--', 'bash', '-c', script]],
    ['konsole', ['-e', 'bash', '-c', script]],
    ['xfce4-terminal', ['-x', 'bash', '-c', script]],
    ['kitty', ['bash', '-c', script]],
    ['alacritty', ['-e', 'bash', '-c', script]],
    ['tilix', ['-e', 'bash', '-c', script]],
    ['xterm', ['-e', 'bash', '-c', script]],
  ];
  for (const [cmd, args] of terminals) {
    if (!which(cmd)) continue;
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
    return true;
  }
  return false;
}

// Quoting a path for each shell
const quotePs = (s) => `'${String(s).replace(/'/g, "''")}'`;
const quoteSh = (s) => `'${String(s).replace(/'/g, "'\\''")}'`;

module.exports = { openConsole, findProgram, programPath, quotePs, quoteSh };
