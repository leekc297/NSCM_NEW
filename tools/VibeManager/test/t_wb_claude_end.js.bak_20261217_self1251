// workbench.js claude.end 기록에 hasResult, lastType, turns, timedOut 4개가 있는지(개선안 20261202100408_REVIEW)
//   orch-agent.js 끝 기록과 같은 필드라야 orch-watch.js R7 분류, orch-improve.js noResult 가 체인, 프롬프트 호출도 센다
//   사용: node test/t_wb_claude_end.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const lines = src.split(/\r?\n/).filter(l => l.includes("evt(p, 'claude.end'"));
chk("evt(p, 'claude.end' 줄 1개", lines.length === 1, String(lines.length));
const ln = lines[0] || '';
const keys = ['hasResult', 'lastType', 'turns', 'timedOut'];
const has = keys.filter(k => new RegExp(`[{,]\\s*${k}\\b`).test(ln));
for (const k of keys) chk(`claude.end 필드 ${k}`, has.includes(k));
console.log(`필드 ${has.length}/${keys.length}`);
// 값 출처: 결과 줄에서 hasResult, turns 를 채우고 stream 줄마다 lastType 을 갱신함
chk('결과 줄에서 hasResult = true', /j\.type === 'result'\)\s*\{[^\n]*hasResult = true/.test(src));
chk('결과 줄 num_turns 로 turns', /turns = j\.num_turns \|\| 0/.test(src));
chk('stream 줄마다 lastType 갱신(80자)', /lastType = String\(j\.type[^\n]*\)\.slice\(0, 80\)/.test(src));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
