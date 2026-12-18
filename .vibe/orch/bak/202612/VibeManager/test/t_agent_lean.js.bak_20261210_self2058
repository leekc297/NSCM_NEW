// 2026-12-08 VMO 호출 시작 맥락 줄임(orch-agent.js --tools) 시험. 파일 읽기와 순수 함수만 씀
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const A = require(path.join(dir, 'orch-agent'));
const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
try {
  const t = A.leanTools(A.ALLOWED_TOOLS);
  chk('leanTools: 허용 도구 이름(괄호 범위 뺌)', ['Skill', 'Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash'].every(x => t.includes(x)) && !t.some(x => /\(/.test(x)), t.join(','));
  chk('leanTools: 7일 실사용 도구 PowerShell, ToolSearch, TaskStop, Monitor 포함', ['PowerShell', 'ToolSearch', 'TaskStop', 'Monitor'].every(x => t.includes(x)));
  chk('leanTools: 중복 없음', new Set(t).size === t.length);
  const e = A.leanTools('Read,Bash(git *)', 'Agent, WebFetch');
  chk('leanTools: opts.allowedTools, orch.agentLeanTools 더함', e.includes('Agent') && e.includes('WebFetch') && e.includes('Read') && e.includes('Bash') && !e.includes('Edit'), e.join(','));
  chk('leanTools: mcp__ 이름은 넣지 않음', !A.leanTools('Read,mcp__x__y').some(x => /mcp__/.test(x)));
  chk('runClaude: --tools 를 lean 조건 안에서 넣음', /opts\.lean !== false && cfg\.agentLean !== false\)[\s\S]{0,200}args\.push\('--tools'/.test(src));
  chk('runClaude: 자동 메모리 끄지 않음(사용자 지시 12-08)', !/autoMemoryEnabled/.test(src) && !/agent_settings\.json/.test(src) && !/args\.push\('--settings'/.test(src));
  chk('runClaude: MCP 끔 유지', /args\.push\('--strict-mcp-config'\)/.test(src));
} catch (err) { chk('예외 없음', false, err && err.stack); }
process.exit(ok ? 0 : 1);
