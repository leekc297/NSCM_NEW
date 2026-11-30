// 개선안 20261127134521_SELF 검증 v2: tools/E2E 에서 VERIFY_ID=SSP0023 npx playwright test _verify.spec.ts --list
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const out = process.argv[2] || path.join(__dirname, 'tmp_list.txt');
const r = spawnSync('npx', ['playwright', 'test', '_verify.spec.ts', '--list'], {
  cwd: path.join(__dirname, '..', 'tools', 'E2E'), env: { ...process.env, VERIFY_ID: 'SSP0023' },
  shell: true, encoding: 'utf8', timeout: 170000,
});
const txt = (r.stdout || '') + (r.stderr || '');
fs.writeFileSync(out, txt);
const lines = txt.split(/\r?\n/).filter(Boolean);
process.stdout.write(`exit=${r.status} lines=${lines.length}\n${lines.slice(-4).join('\n')}\n`);
