#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a .js/.cjs/.mjs file, run the
// project's own ESLint on that file. On lint errors, exit 2 so Claude sees them
// and fixes them. Never blocks when ESLint is missing or the file is not JS.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function findProjectRoot(startDir) {
  let dir = startDir;
  for (;;) {
    if (fs.existsSync(path.join(dir, 'package.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

let payload = {};
try {
  payload = JSON.parse(readStdin() || '{}');
} catch {
  process.exit(0);
}

const input = payload.tool_input || {};
const filePath = input.file_path;
if (!filePath || !/\.(c|m)?js$/.test(filePath) || !fs.existsSync(filePath)) process.exit(0);
if (filePath.split(path.sep).includes('node_modules')) process.exit(0);

const root = findProjectRoot(path.dirname(path.resolve(filePath)));
if (!root) process.exit(0);

const eslintBin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'eslint.cmd' : 'eslint');
if (!fs.existsSync(eslintBin)) process.exit(0); // ESLint not installed here: nothing to check.

const result = spawnSync(eslintBin, ['--no-warn-ignored', path.relative(root, path.resolve(filePath))], {
  cwd: root,
  encoding: 'utf8',
  shell: process.platform === 'win32',
});

if (result.status === 1) {
  process.stderr.write(
    `ESLint a trouvé des erreurs dans ${filePath} — corrige-les :\n${result.stdout || ''}${result.stderr || ''}`,
  );
  process.exit(2);
}
process.exit(0);
