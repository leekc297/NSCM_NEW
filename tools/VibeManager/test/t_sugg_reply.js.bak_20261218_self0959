// 2026-12-04 사용자 지시 '점검 쿼리를 생성한 후 다음 추천 프롬프트 = "점검 결과 회신합니다." 다음 스텝 추천은 작업 순서 무시'(VMA, VMU 공통 화면 글)
//   ① 결론에 클라우드, 점검 쿼리 회신 대기 = '점검 결과 회신합니다.' · ② 검증 쿼리만 = '검증 결과 회신합니다.' · ③ 회신 대기 없음 = 추천 안 함(종전 흐름)
//   ④ 남은 항목, AI 추천보다 먼저 봄 · ⑤ AI 추천 지시문에도 같은 규칙
//   사용: node test/t_sugg_reply.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const kit = require(path.join(dir, 'webview-kit.js')); const rw = kit.suggReply; // 개선안 20261212203205_SELF: 회신 대기 판정 = webview-kit.js suggReply
const L1 = ['남은 항목', '- 상세 점검 쿼리 클라우드 실행 결과 회신 대기. 받으면 오래 걸린 회차와 시간이 몰린 문장, 원문 줄을 표로 정리합니다.', '- 그다음 사내 측정, 개선안, 사내 적용, 클라우드 패키지 순서로 진행할지 결정이 필요합니다.']; // 16:14 실제 결론(PR_SCP_XLS_PSI_GLOBAL)
chk('① 점검 쿼리 회신 대기 = 점검 결과 회신합니다.', !!rw && rw(L1) === '점검 결과 회신합니다.', rw && rw(L1));
chk('② 검증 쿼리 회신 대기 = 검증 결과 회신합니다.', !!rw && rw(['- SSP0045 검증 쿼리를 클라우드에서 실행한 뒤 결과를 회신 주시면 원인을 정리합니다.']) === '검증 결과 회신합니다.');
chk('③ 회신 대기 없음, 회신 대기 0건 = 추천 안 함', !!rw && rw(['- 남은 항목 없음', '점검 쿼리 결과를 표로 정리함']) === '' && rw(['클라우드 회신 대기 없음']) === '');
chk('④ 남은 항목, AI 추천보다 먼저(suggFromRun 맨 앞)', src.includes("const L=remainLines(f);const rw=suggReply(L);if(rw&&!suggEcho([rw],'')){suggSet([rw],'','추천: ');return;}let it=remainItems(L);"));
const np = require(path.join(dir, 'next-prompt'));
chk('⑤ AI 추천 지시문 = 회신 대기면 점검 결과 회신합니다.', np.PROMPT.includes("회신을 기다리면 다음 단계 대신 '점검 결과 회신합니다.' 만 쓴다"));
chk('⑥ AI 추천 지시문 = 제안해 주세요도 금지 예시(R450)', np.PROMPT.includes("'제안해 주세요'"));
chk('⑦ AI 추천 정리 = 사용자 제외 주제 낱말 든 글 버림(R464)', np.clean('파워빌더 소스 분석을 이어서 해 주세요', ['파워빌더']) === null && np.clean('점검 결과 회신합니다.', ['파워빌더']) === '점검 결과 회신합니다.');
// R407: 사용자가 할 일(클라우드 적용, 실행, 회신 준비)은 남은 항목, 추가 조치 추천에서 뺌. 웹뷰 템플릿 문자열 안이라 \\ 를 \ 로 바꿔 평가
const uo = src.match(/function userOwn\(s\)\{[^\n]*\}/); let own = null; try { own = new Function(uo[0].replace(/\\\\/g, '\\') + ';return userOwn;')(); } catch (e) { console.log(e && e.message); }
chk('⑧ 사용자 몫 판정(R407)', !!own && own('SSP0045 패키지 클라우드에 적용') && own('클라우드에서 실행 (사용자)') && own('결과 회신 준비') && own('이 쿼리를 적용할까요') && !own('SCP0027 힌트 보완판 작성') && !own('점검 결과 회신합니다.'));
chk('⑨ remainItems, addItems 가 사용자 몫을 거름(R407)', /function remainItems\(lines\)\{[^\n]*!userOwn\(x\)[^\n]*\);\}/.test(src) && /function addItems\(lines\)\{[^\n]*!userOwn\(x\)[^\n]*\);\}/.test(src));
// R571: '다시 로드' 와 '확인' 이 같이 든 항목은 남은 항목, 추가 조치, 미확인 추천에서 뺌
const rc = src.match(/function reloadChk\(s\)\{[^\n]*\}/); let rel = null; try { rel = new Function(rc[0].replace(/\\\\/g, '\\') + ';return reloadChk;')(); } catch (e) { console.log(e && e.message); }
chk('⑩ 창 다시 로드 뒤 확인 판정(R571)', !!rel && rel('VS Code 창 다시 로드 뒤 VMA 창 확인') && rel('리로드 후 화면 확인') && rel('Reload 뒤 확인') && !rel('SCP0027 힌트 보완판 작성') && !rel('화면 다시 조회해 확인') && !rel('창 다시 로드'));
chk('⑪ remainItems, addItems, suggRec 가 다시 로드 확인을 거름(R571)', /function remainItems\(lines\)\{[^\n]*!reloadChk\(x\)\);\}/.test(src) && /function addItems\(lines\)\{[^\n]*!reloadChk\(x\)\);\}/.test(src) && /function suggRec\(lines\)\{const un=suggUn\(lines,l=>exHit\(l\)\|\|reloadChk\(l\)\)/.test(src));
// 동작: 남은 항목이 다시 로드 확인뿐이면 0건, 다른 항목은 남음
let fx = null;
try { const body = [kit.script(['sugg']), src.match(/function exHit\(s\)\{[^\n]*\}/)[0], uo[0], rc[0], src.match(/function remainItems\(lines\)\{[^\n]*\}/)[0]].join('\n').replace(/\\\\/g, '\\'); fx = new Function('SUGG_EX', body + ';return remainItems;')([]); } catch (e) { console.log(e && e.message); }
chk('⑫ 남은 항목이 다시 로드 확인뿐이면 0건, 다른 항목은 유지', !!fx && fx(['남은 항목', '- VS Code 창 다시 로드 뒤 VMA 창 확인']).length === 0 && JSON.stringify(fx(['남은 항목', '- VS Code 창 다시 로드 뒤 확인', '- SCP0027 힌트 보완'])) === '["SCP0027 힌트 보완"]');
// 개선안 20261217122939_SELF(R571 남은 부분): VMO 창 추천(orchestra.js sgPick)과 AI 추천(next-prompt.js)도 창 다시 로드 뒤 확인을 거름
const osrc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
let pick = null;
try { const s0 = osrc.indexOf('function sgPick(L)'), s1 = osrc.indexOf('\nfunction sgSet', s0); const orc = osrc.match(/function sgReload\(s\)\{[^\n]*\}/);
  const body = [kit.script(['sugg']), orc[0], osrc.slice(s0, s1)].join('\n').replace(/\\\\/g, '\\'); pick = new Function(body + ';return sgPick;')(); } catch (e) { console.log(e && e.message); }
const p1 = pick && pick(['남은 항목', '- VS Code 창 다시 로드 뒤 VMO 창 확인']), p2 = pick && pick(['남은 항목', '- VS Code 창 다시 로드 뒤 확인', '- SCP0027 힌트 보완']), p3 = pick && pick(['미확인: 창 다시 로드 뒤 VMO 창 확인']);
chk('⑬ VMO 창 추천(sgPick)이 다시 로드 확인을 거름(R571)', !!pick && p1.rec === true && !/다시 ?로드/.test(p1.text) && /SCP0027 힌트 보완/.test(p2.text) && !/다시 ?로드/.test(p2.text) && p3.rec === true && !/다시 ?로드/.test(p3.text), { p1, p2, p3 });
chk('⑭ AI 추천(next-prompt.js) 지시문, 정리가 다시 로드 확인을 거름(R571)', np.PROMPT.includes('창 다시 로드 뒤 확인') && np.clean('VS Code 창 다시 로드 뒤 VMA 창 확인해 주세요') === null && np.clean('리로드 후 화면 확인해 주세요') === null && np.clean('SCP0027 힌트 보완판을 작성해 주세요') === 'SCP0027 힌트 보완판을 작성해 주세요');
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
