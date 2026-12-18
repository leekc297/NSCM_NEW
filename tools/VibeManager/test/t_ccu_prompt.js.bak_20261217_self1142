// 2026-12-10 사용자 지시: Console 프롬프트 상자 = 3줄 넘으면 3줄 + Show more(펼침), 입력하지 않은 VM 머리말은 보이지 않음(VMA, VMU 공통 workbench.js)
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x).slice(0, 300)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const line = (src.split('\n').find(l => l.startsWith('function bareQ(')) || '');
const bareQ = new Function(line.replace(/\\\\/g, '\\') + '; return bareQ;')(); // 웹뷰 글(템플릿 안 \\) → 실제 식
const H = '[화면 ID 없음 · VMA] 대상 = VM(tools/VibeManager) · 룰: tools/VibeManager/rules/10_RULES_KEEP.md — 참고 후: ';
chk('VMA 머리말 = 사람 글만', bareQ(H + '고쳐 주세요') === '고쳐 주세요', bareQ(H + '고쳐 주세요'));
chk('첨부 파일 줄 + VMA 머리말 = @줄과 사람 글만(12-10 실례)', bareQ('@C:/a/b.png\n' + H + '첨부 확인') === '@C:/a/b.png\n첨부 확인', bareQ('@C:/a/b.png\n' + H + '첨부 확인'));
chk('화면 ID 있는 머리말', bareQ('[화면 SCP0001] 분석서 · x — 참고 후: 조회 오류') === '조회 오류');
chk('링크 안내로 시작하는 머리말(화면 ID 없음 종전 경로)', bareQ('답변에서 파일은 링크로 · 백그라운드 안내 — 참고 후: 질문') === '질문');
chk('사람 글 안의 같은 구분자는 남김(첫 구분자만 걷어냄)', bareQ(H + 'A — 참고 후: B') === 'A — 참고 후: B');
chk('머리말 없는 글은 그대로', bareQ('그냥 질문\n둘째 줄') === '그냥 질문\n둘째 줄');
chk('3줄 접기 양식(.ccut 3줄 높이)', /\.ccu \.ccut\{display:block;max-height:calc\(1\.45em \* 3\)/.test(src));
const fn = (src.split('\n').findIndex(l => l.startsWith('function ccUserBox(')));
const body = src.split('\n').slice(fn, fn + 6).join('\n');
chk('넘칠 때만 Show more 단추, 누르면 Show less', /scrollHeight<=u\.clientHeight\+2/.test(body) && /'Show more'/.test(body) && /'Show less'/.test(body), body.slice(0, 200));
chk('넘치지 않는 상자는 눌러도 펼침 없음', /if\(!d\.querySelector\('\.ccux'\)\)return;/.test(body));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
