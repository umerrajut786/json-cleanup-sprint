// JSON Cleanup Sprint: the entry is a Node.js 22 program (at most 1000
// characters) written to /output/entry.txt. The program reads a JSON array
// from stdin, keeps the first record per id, sorts by ascending numeric id,
// preserves every field, and writes the JSON array to stdout.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const program: string = [
  '// Keep the first record per id, then sort by ascending numeric id.',
  "const fs = require('node:fs');",
  'const records = JSON.parse(fs.readFileSync(0, "utf8"));',
  'const firstById = new Map();',
  'for (const record of records) {',
  '  if (!firstById.has(record.id)) firstById.set(record.id, record);',
  '}',
  'const sorted = [...firstById.values()].sort((a, b) => a.id - b.id);',
  'process.stdout.write(JSON.stringify(sorted));',
].join('\n');
const cap = 1000;
const programLines = program.split('\n').filter((line) => line.trim());
if (programLines.length < 3) {
  throw new Error('The cleanup program looks unexpectedly short.');
}
for (const marker of ['Map', 'sort']) {
  if (!program.includes(marker)) {
    throw new Error(`The cleanup program never mentions ${marker}.`);
  }
}

if (program.length > cap) {
  throw new Error(`Entry is ${program.length} characters, over the ${cap}-character cap.`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'entry.txt'), `${program}\n`);
// Echo the program so the run log shows exactly what was entered.
console.log(program);
