import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));

function enteredProgram() {
  const outputDir = mkdtempSync(join(tmpdir(), 'entry-'));
  const run = spawnSync(process.execPath, [join(root, 'main.ts')], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: outputDir }, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const program = readFileSync(join(outputDir, 'entry.txt'), 'utf8');
  assert.ok(program.trim().length >= 1 && program.trim().length <= 1000, `${program.trim().length} chars`);
  const file = join(outputDir, 'solution.cjs');
  writeFileSync(file, program);
  return file;
}
function solve(file, input) {
  const run = spawnSync(process.execPath, [file], { input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}
test('keeps first per id, sorts numerically, preserves fields', () => {
  const file = enteredProgram();
  assert.deepEqual(solve(file, []), []);
  assert.deepEqual(
    solve(file, [
      { id: 3, name: 'c', extra: [1] },
      { id: -2, name: 'neg' },
      { id: 3, name: 'duplicate must drop' },
      { id: 10, name: 'ten' },
      { id: 2, name: 'two', nested: { ok: true } },
      { id: -2, name: 'later duplicate must drop' },
    ]),
    [
      { id: -2, name: 'neg' },
      { id: 2, name: 'two', nested: { ok: true } },
      { id: 3, name: 'c', extra: [1] },
      { id: 10, name: 'ten' },
    ],
  );
});
