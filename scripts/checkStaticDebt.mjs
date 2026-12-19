// Existing exceptions are explicit. --prune may only remove resolved findings.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [tool, option] = process.argv.slice(2);
if (!['format', 'knip'].includes(tool) || (option && option !== '--prune')) {
  throw new Error('Expected format or knip, optionally followed by --prune');
}
const baselinePath = 'static-baseline.json';
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));

function run(binary, args) {
  const result = spawnSync(process.execPath, [resolve('node_modules', binary), ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  if (result.error) throw result.error;
  if (![0, 1].includes(result.status) || (result.status === 1 && !result.stdout.trim())) {
    throw new Error(`${binary} failed (exit ${result.status})`);
  }
  return result.stdout;
}

function formatting() {
  const output = run('prettier/bin/prettier.cjs', [
    '--list-different',
    'src/**/*.{ts,tsx,js,jsx,css}',
    'scripts/**/*.{ts,mts,js,mjs,cjs}',
    'public/sw.js',
    'vite.config.ts',
    'eslint.config.mjs',
    '.dependency-cruiser.cjs',
    'knip.json',
    '.prettierrc.json',
  ]);
  return output
    .split(/\r?\n/)
    .filter(Boolean)
    .map((file) => {
      const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
      return `${file.replaceAll('\\', '/')}: ${createHash('sha256').update(source).digest('hex')}`;
    });
}

function unused() {
  const report = JSON.parse(run('knip/bin/knip.js', ['--reporter', 'json']));
  const keys = report.files.map((file) => `files: ${file}`);
  for (const { file, ...issues } of report.issues) {
    for (const [type, items] of Object.entries(issues)) {
      // Line and column changes do not create new unused symbols.
      if (Array.isArray(items)) {
        for (const item of items) {
          const names = [item]
            .flat()
            .map((symbol) => symbol.name)
            .sort();
          keys.push(`${type}: ${file}#${names.join(',')}`);
        }
      } else {
        for (const [parent, members] of Object.entries(items)) {
          for (const member of members) keys.push(`${type}: ${file}#${parent}.${member.name}`);
        }
      }
    }
  }
  return keys.map((key) => key.replaceAll('\\', '/'));
}

const current = (tool === 'knip' ? unused() : formatting()).sort();
const known = new Set(baseline[tool]);
const added = current.filter((key) => !known.has(key));
const resolved = baseline[tool].filter((key) => !current.includes(key));
if (added.length) {
  console.error(tool === 'format' ? 'Run npm run format -- <file> for these files:' : 'New Knip findings:');
  for (const key of added) console.error(tool === 'format' ? key.slice(0, -66) : key);
  process.exitCode = 1;
} else if (resolved.length && option === '--prune') {
  baseline[tool] = current;
  writeFileSync(baselinePath, JSON.stringify(baseline, null, 2) + '\n');
} else if (resolved.length) {
  console.error(`Remove ${resolved.length} resolved entries with node scripts/checkStaticDebt.mjs ${tool} --prune`);
  process.exitCode = 1;
} else {
  console.log(`${tool}: no new findings (${current.length} existing exceptions)`);
}
