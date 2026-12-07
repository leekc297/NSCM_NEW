// 2026-12-04 사용자 지시 '우선 이라고 앞에 붙이면 현재 작업에 우선해서 먼저 작업이 진행되도록'(VMA, VMU 공통)
//   + '클라우드 이관 파일을 완성해놓고 링크를 제공하지 않고 계속 다른 일을 진행하면 사용자는 계속 기다리기만 함'
//   ① 맨 앞 '우선 ' 판정(우선순위, 우선적 제외) · ② 실행 중이면 우선 지시와 함께 넣음, 입력 닫힘 = 대기열 맨 앞 · ③ 우선 지시 글
//   ④ [우선 결과], [산출물 완성] 도구 출력 = 링크 카드 · ⑤ 이관 링크 실행 중 즉시 카드, 끝난 뒤 중복 알림 없음 · ⑥ 카드 글 · ⑦ 실행 룰 15)
//   사용: node test/t_wb_priority.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const fn = name => { const m = src.match(new RegExp(`function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`)); return m ? m[0] : ''; };
const one = src.match(/function priorityOf\(text\) \{[^\n]*\}/); let pri = null; try { pri = new Function(one[0] + ';return priorityOf;')(); } catch (e) { console.log(e.message); }
chk('① 우선 + 띄어쓰기 = 우선 요청, 접두어 뺌', !!pri && pri('우선 클라우드 이관 링크 먼저 주세요') === '클라우드 이관 링크 먼저 주세요', pri && pri('우선 클라우드 이관 링크 먼저 주세요'));
chk('① 우선: , 우선) 도 같음', !!pri && pri('우선: SSP0045 확인') === 'SSP0045 확인' && pri('  우선) 링크') === '링크');
chk('① 우선순위, 우선적, 중간의 우선 = 해당 없음', !!pri && pri('우선순위를 정리해 주세요') === '' && pri('우선적으로 봐 주세요') === '' && pri('이것을 우선 해 주세요') === '');
chk('② 실행 중일 때만 판정(busyNow)', src.includes("const pri = busyNow ? priorityOf(m.text) : '';"));
chk('② 응답 중 = 우선 지시와 함께 넣음(VMA, VMU 공통 분기 앞)', /else if \(pri && wb\.claudeProc && wb\.claudeInject && wb\.claudeInject\(ptxt, \{ pre: PRI_PRE \}\)\)[^\n]*\n\s*else if \(pri\) wb\.enqueuePrompt\(ptxt, prun, \{ front: true/.test(src));
const iPri = src.indexOf('else if (pri && wb.claudeProc'); const iMerge = src.indexOf('wb.claudeInject(ptxt, { pre: FREE_MERGE_PRE })');
chk('② 우선 분기가 합침(VMA)과 안건 판정(VMU)보다 앞', iPri > 0 && iMerge > iPri);
const pre = (src.match(/const PRI_PRE = `([^`]*)`/) || [])[1] || '';
chk('③ 우선 지시 = 하던 작업 멈춤, 결과와 링크 먼저, 보류 작업 이어 감', /가장 먼저 처리/.test(pre) && /\$\{PRI_MARK\}/.test(pre) && /파일 링크/.test(pre) && /보류한 작업을 이어서/.test(pre));
chk('④ [우선 결과], [산출물 완성] 도구 출력 = assistant 카드(마크다운 링크 눌림)', /startsWith\(PRI_MARK\) \|\| t\.trimStart\(\)\.startsWith\(OUT_MARK\)\)\) this\.post\(\{ type: 'chat', role: 'assistant'/.test(src));
chk('⑤ 이관 링크 = 실행 중 즉시 카드 + 탐색기', src.includes("const nl = aiLinks.filter(x => !x.ann && cloudReadmeOf(p, [x])); if (nl.length) { nl.forEach(x => { x.ann = true; }); this.post({ type: 'chat', role: 'assistant', text: cloudLinkCard(p, nl) }); revealCloudReadme(p, nl, this.quiet)"));
chk('⑤ 끝난 뒤 이미 알린 링크는 다시 알리지 않음', src.includes('if (code === 0 && aiLinks.some(x => !x.ann)) { const lk = aiLinks.filter(x => !x.ann);'));
// ⑥ 카드 글: 실제 폴더로 cloudReadmeOf, cloudLinkCard 실행
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmpri-')); const pk = path.join(tmp, '_artifacts', '_deploy_packages', 'SCP_XLS_PERF_CLOUD_20261204'); fs.mkdirSync(pk, { recursive: true });
const f1 = path.join(pk, '01_PKG (body).sql'); fs.writeFileSync(f1, '-- x');
let card = ''; try { card = new Function('fs', 'path', fn('cloudReadmeOf') + '\n' + fn('cloudLinkCard') + ';return cloudLinkCard;')(fs, path)({ root: tmp }, [{ label: '📄 이관 1. [PKG]', file: f1 }]); } catch (e) { console.log(e.message); }
chk('⑥ 카드 = 패키지 폴더 + 눌리는 링크(괄호, 공백 인코딩)', card.startsWith('📦 클라우드 이관 파일 완성 (_artifacts/_deploy_packages/SCP_XLS_PERF_CLOUD_20261204)') && card.includes('- [📄 이관 1. PKG](_artifacts/_deploy_packages/SCP_XLS_PERF_CLOUD_20261204/01_PKG%20%28body%29.sql)'), card);
fs.rmSync(tmp, { recursive: true, force: true });
const note = require(path.join(dir, 'run-rule')).NOTE;
chk('⑦ 실행 룰 15) 산출물 완성 즉시 링크', /15\) 사용자가 받아 쓰거나 실행할 산출물[^']*\[산출물 완성\]/.test(note));
const keep = fs.readFileSync(path.join(dir, 'rules', '10_RULES_KEEP.md'), 'utf8');
chk('⑦ 정본 A-13 15, 16 항', keep.includes('    15. 사용자가 받아 쓰거나 실행할 산출물') && keep.includes('    16. 맨 앞에 `우선 ` 을 붙인 추가 요청'));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
