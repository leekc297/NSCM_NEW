// 창 다시 로드 뒤 병렬로 돌던 안 같이 다시 시작(orch-selfcheck recoverStale → resumeWave → autoApplyNext, 2026-12-03 사용자 지시)
//   실례 2026-12-03 09:18 3건 병렬 → 09:20 창 다시 로드 → 09:25 1건만 시작. 소스 검사(autoApplyNext 는 개선안·에이전트·게이트가 엮여 이 파일에서 실행하지 않음)
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
let ok = true; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const body = name => { const i = src.indexOf(`function ${name}(`); if (i < 0) return ''; let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); } } return ''; };
const rs = body('recoverStale'), ap = body('autoApplyNext');
chk('recoverStale: 다시 대기로 돌린 안을 모음(back)', /back\.push\(p\.id\)/.test(rs));
chk('recoverStale: 2건 이상이면 같은 표시 resumeWave(대기 상태만)', /if \(back\.length >= 2\) \{ const key = `R\$\{Date\.now\(\)\}`;[^}]*c\.status === 'pending'\) \{ c\.resumeWave = key;/.test(rs));
chk('autoApplyNext: 병렬 설정(par 2 이상)일 때 resumeWave 안 2건 이상이면 묶음으로 고름', /bt\.par\(\) >= 2 && imp\.approveWave/.test(ap) && /p\.resumeWave && p\.status === 'pending' && !preBlocked\.has\(p\.id\)/.test(ap) && /rsm = rg\.slice\(0, bt\.par\(\)\); pick = rsm\[0\];/.test(ap));
chk('autoApplyNext: 다시 시작 묶음은 여유 메모리만 봄(memOk), 나머지 병렬은 종전 loadOk', /rg\.length >= 2 && memOk\(\)/.test(ap) && /imp\.approveWave && \(rsm \|\| loadOk\(\)\)\) \{/.test(ap));
chk('autoApplyNext: 묶음 = rsm 우선, 없으면 bt.wave', /const wv = rsm \? rsm : bt && bt\.wave \?/.test(ap));
chk('autoApplyNext: 시작하면 resumeWave 지움(묶음, 1건 모두), 자리를 못 잡으면 되돌림 대상(prevs, prev)', /resumeWave: cur\.resumeWave \}; Object\.assign\(cur, \{[^}]*\}\); delete cur\.resumeWave;/.test(ap) && /resumeWave: cur\.resumeWave \}; delete cur\.resumeWave; cur\.auto = true;/.test(ap));
chk('autoApplyNext: 병렬 설정인데 1건만 시작하면 사유 기록(selfcheck.solo)', /orchEv\.emit\('selfcheck\.solo', \{ id: pick\.id, par: bt\.par\(\), why \}\)/.test(ap));
chk('memOk 정의 = 여유 메모리 >= jobLoadMemFreeMinMB(기본 3072)', /function memOk\(\) \{[^\n]*st\.load\(\)\.memFreeMB >= memMin/.test(src));
let perr = ''; try { require(path.join(dir, 'orch-selfcheck.js')); } catch (e) { perr = e.message; } chk('orch-selfcheck.js 불러오기', !perr);
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
