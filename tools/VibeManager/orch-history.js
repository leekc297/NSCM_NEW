// 2026-11-19 VMO 자가진단 Q2: 작업 이력 취합 — Claude Code · Claude 로 VM 을 보완하고 작업한 기록을 원천 8종에서 모아 작업 단위 원장으로 만든다.
//   원천: H1 CHANGELOG.md 절 · H2 Claude Code 세션 기록(~/.claude/projects/<프로젝트>/*.jsonl) · H3 .vibe/history/*/*/meta.json · H4 .vibe/logs/*claude*.log 머리
//         H5 VMO 사건·개선안 · H6 백업 파일(.bak_<날짜>_<태그>) · H7 Claude 메모리 frontmatter · H8 검사기 결함 문서 · 룰 변경 이력
//   산출: .vibe/orch/history/worklog.jsonl(한 줄 1건) · stats.json(집계) · sessions.json(세션별 읽은 위치와 요약) · tools/VibeManager/WORKLOG.md(정리본)
//   세션 기록은 읽은 위치(pos)를 두고 늘어난 부분만 읽는다. 나머지 원천은 크기가 작아 매번 다시 읽는다.
//   계정 id · 토큰 · 메일 주소는 원장에 옮기지 않는다(redact). 세션의 session-owner 줄은 읽지 않는다.
//   Claude 호출은 summarize(주제별 정리)에서만 한다. 수집(collect)은 코드만 쓴다.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

let getPaths = null; let opts = {}; let busy = false; let prog = null;
const listeners = new Set(); // fn({type:'history', kind:'progress'|'done'|'error', ...})

const P = () => getPaths();
// 검증 폴더(개선안 20261217230659_SELF_2). paths.verifyDir, 없으면 vibe-ctx 기본값과 같은 root/Doc/verify. 문구에는 root 상대 경로
const verifyDir = () => P().verifyDir || path.join(P().root, 'Doc/verify');
const verifyRel = () => path.relative(P().root, verifyDir()).replace(/\\/g, '/');
const histDir = () => path.join(P().vibeDir, 'orch', 'history');
const vmDir = () => path.join(P().root, 'tools', 'VibeManager');
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return d; } };
function replaceFile(tmp, f) { for (let i = 0; i < 3; i++) { try { fs.renameSync(tmp, f); return; } catch (e) { if (i === 2 || !/EPERM|EBUSY|EACCES/.test(e.code || '')) { fs.copyFileSync(tmp, f); try { fs.unlinkSync(tmp); } catch { } return; } const t = Date.now() + 40 * (i + 1); while (Date.now() < t) { /* 짧게 기다림 */ } } } } // Windows 에서 다른 프로세스가 대상 파일을 잠깐 쥐면 rename 이 EPERM(2026-11-19 21:27 실측) → 재시도 뒤 복사
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', JSON.stringify(v), 'utf8'); replaceFile(f + '.t', f); return true; } catch (e) { errlog.note('orch-history', 'writeJson', e); return false; } };
const readText = f => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch { return ''; } };
const lsDir = d => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };
const localDT = ms => { const d = new Date(ms); return { date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, time: `${two(d.getHours())}:${two(d.getMinutes())}` }; };
const say = (kind, o) => { const m = Object.assign({ type: 'history', kind }, o || {}); for (const fn of listeners) { try { fn(m); } catch (e) { errlog.note('orch-history', 'listener', e); } } };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };

/** 원장에 옮기기 전 비밀값 가리기: 메일 주소 · 토큰 형태 · 비밀번호 대입 */
let acctRe = null; let acctAt = 0;
function accountRe() { // 시험 계정 명부(tools/E2E/users.json)의 계정 id 를 찾는 정규식. 10분마다 다시 읽는다
  if (acctRe !== null && Date.now() - acctAt < 600000) return acctRe;
  acctAt = Date.now(); acctRe = false;
  try {
    const ids = new Set(); const walk = v => { if (typeof v === 'string') { if (/^[a-z][a-z0-9_.]{3,24}$/.test(v) && !/^(?:default|none|true|false|single|admin|planner)$/.test(v)) ids.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (k[0] !== '_' && !/note|doc|extracted|updated|appliesTo/i.test(k)) walk(v[k]); } };
    walk(readJson(path.join(P().root, 'tools', 'E2E', 'users.json'), {}));
    if (ids.size) acctRe = new RegExp(`\\b(?:${[...ids].map(x => x.replace(/[.]/g, '\\.')).join('|')})\\b`, 'g');
  } catch { }
  return acctRe;
}
function redact(s) {
  const re = getPaths ? accountRe() : null;
  return (re ? String(s || '').replace(re, '<계정>') : String(s || ''))
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '<메일>')
    .replace(/\b(?:sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_-]{16,}\b/g, '<토큰>')
    .replace(/\b[A-Za-z0-9+/_-]{48,}={0,2}/g, '<긴 문자열>')
    .replace(/((?:password|passwd|pwd|비밀번호|token|secret|api[_-]?key)\s*[:=]\s*)\S+/gi, '$1<가림>');
}

// ── 영역 분류(코드 · 파일명과 키워드) ──
const AREAS = [
  ['VMO', /orch-|orchestra|VMO|오케스트라|자가진단|개선안|사건 탭/i],
  ['업무 작업창', /jobs\.js|job-runner|업무 작업/],
  ['서버', /server-service|server_guard|BE ?Log|FE ?Log|서버 기동|재기동|bootRun|vite/i],
  ['Git', /Source (?:Backup|Download|Upload|Update)|git[-_ ]|공통소스|CommonSync/i],
  ['CheckList 엔진', /CheckList|run_verify|미검증|검사기|판정|unverified|llm_/i],
  ['문서 생성', /설계서|분석서|TestResultList|문서 생성|xlsx/i],
  ['룰·hook', /hook|룰셋|rules[\\/]|CLAUDE\.md|문장 규칙/i],
  ['체인·메뉴', /quick\.json|steps\.json|체인|메뉴|사이드바|menu-view/i],
  ['VMU', /workbench|VMU|Console|Task Log|탭|프롬프트|History|FLOW|flow-panel/i],
];
function areaOf(title, body) {
  for (const src of [title, body]) { if (!src) continue; for (const [name, re] of AREAS) if (re.test(src)) return name; }
  return 'VM 기타';
}
const SCREEN_RE = /\b(?:DMF|SCP|SSP|SCM|FP|COM)\d{4,5}[A-Z]?\b/g;
const screensOf = s => [...new Set(String(s || '').match(SCREEN_RE) || [])].slice(0, 20);

// 미확인 문장 판별(2026-11-19 SELF_2): 낱말이 기능 이름이나 동작 설명에 쓰인 자리는 세지 않는다.
//   제외 자리 = 낱말 바로 뒤가 '원장', '이면', 가운뎃점, 쉼표 / 낱말 바로 앞이 가운뎃점. 예: '미확인 원장', '확인·미확인·되돌리기', '검증 미실행이면'
//   한 문장에 낱말이 여러 번 나오면 제외 자리가 아닌 것이 1개라도 있을 때 미확인 문장이다.
// 2026-11-30 S-Z 31차: 세 낱말을 쉼표로 이어 적은 이름 나열('미실행, 미측정, 미확인')도 지움
// 2026-11-29 개선안 20261129070312_SELF(R279): 설명 속 건수 변화('미확인 4건으로', '미확인 6건 → 3건', '미확인 788 → 774'), '미확인으로 ', '미확인 문구', '미확인 줄' 은 낱말 판정 앞에서 지움(improve_discover.py RX_DESC 에 남김 예외를 더한 식). '미확인 3건 남음', '미확인으로 남김' 은 그대로 셈
// 2026-12-04 개선안 20261202154632_SELF_2: desc, selftest, cases, rule 식은 tools/Harness/rules/open_text_rules.json 한 곳(improve_discover.py 도 같은 파일을 읽음). 아래 식은 파일이 없거나 읽기, 컴파일 실패 때 쓰는 종전 식
//   읽는 때 = 모듈 로드(이 파일 기준 ../Harness/rules) · init(프로젝트 루트 기준, 파일이 있을 때만 바꿈)
let RX_DESC = /(?:미확인|미실행|미측정)(?:\s*,\s*(?:미확인|미실행|미측정)){2,}|미확인\s*\d+\s*건?\s*(?:으로(?!\s*남(?:김|음|아|았|습))|→)|미확인으로\s+(?!남(?:김|음|아|았|습))|미확인\s*(?:문구|줄)/g;
// 2026-11-30 개선안 20261130112707_SELF_2: 남은 일이 아닌 자리만 지움. 같은 조각에 다른 미확인 낱말이 있으면 그대로 셈
//   RX_SELFTEST = engine_selfcheck.py 결과 수치 '(selftest JS 40, PY 84 실행, DB 필요 3개 미실행)' / RX_CASES = 통과한 시험 사례 이름 '사례 5건(…, 변경 감지 미실행 = 대상만 복사, …) ALL PASS' / RX_RULE = 더한 규칙의 판정 값 '규칙(… = 미확인 실측 대기, …)을 더함'
let RX_SELFTEST = /(selftest JS \d+, PY \d+ 실행), DB 필요 \d+개 미실행(?=\))/g;
let RX_CASES = /사례 \d+건\((?:[^()]|\([^()]*\))*\)(?=\s*(?:ALL )?PASS)/g;
let RX_RULE = /규칙\((?:[^()]|\([^()]*\))*\)(?=을 (?:더함|추가))/g;
const openRules = { file: '', src: { desc: 'code', selftest: 'code', cases: 'code', rule: 'code' }, samples: [] };
function loadOpenRules(f) { // 파일이 없거나 읽기 실패 = false(종전 식 유지). 키별로 컴파일 실패면 그 키만 종전 식
  let v; try { v = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return false; }
  if (!v || typeof v !== 'object') return false;
  const mk = k => { if (typeof v[k] !== 'string' || !v[k]) return null; try { return new RegExp(v[k], 'g'); } catch { return null; } };
  const d = mk('desc'), s = mk('selftest'), c = mk('cases'), r = mk('rule');
  if (d) RX_DESC = d; if (s) RX_SELFTEST = s; if (c) RX_CASES = c; if (r) RX_RULE = r;
  openRules.file = f; openRules.src = { desc: d ? 'file' : 'code', selftest: s ? 'file' : 'code', cases: c ? 'file' : 'code', rule: r ? 'file' : 'code' };
  openRules.samples = Array.isArray(v.samples) ? v.samples.filter(x => x && typeof x.text === 'string') : [];
  return true;
}
loadOpenRules(path.join(__dirname, '..', 'Harness', 'rules', 'open_text_rules.json'));
const RX_AFTER_EMPTY = /^반영 뒤 확인 \d+건\s*:\s*(?:미실행|미측정|미확인)[\s.]*$/; // 확인할 내용이 없는 묶음
// 개선안 20261201022120_SELF: 반영 전 값은 반영 뒤에 다시 잴 수 없어 남은 일이 아님. 반영 전 값 표기만 지우고 낱말 판정
//   (가) 괄호 '(반영 전 … 미측정)' = 괄호 앞에 글이 있고 괄호 안에 '반영 뒤', 미확인, 미실행이 없을 때 지움
//   (나) 괄호 밖 '반영 전[ 값][:] 미측정' = 같은 조각 뒤쪽에 '반영 뒤' 가 있을 때만 지움('반영 뒤 미측정' 은 그대로 셈)
const stripBeforeVal = seg => String(seg || '')
  .replace(/\((반영 전[^()]*)\)/g, (m, inner, off, str) => (str.slice(0, off).trim() && /미측정/.test(inner) && !/반영 뒤|미확인|미실행/.test(inner)) ? ' ' : m)
  .replace(/반영 전(?:\s*값)?\s*:?\s*미측정/g, (m, off, str) => /반영 뒤/.test(str.slice(off + m.length)) ? ' ' : m);
function isUnverifiedSentence(seg) {
  if (RX_AFTER_EMPTY.test(String(seg || '').trim())) return false;
  const s = stripBeforeVal(seg).replace(RX_DESC, ' ').replace(RX_SELFTEST, '$1')
    .replace(RX_CASES, x => x.replace(/(?:미확인|미실행|미측정)\s*=/g, ' =')).replace(RX_RULE, x => x.replace(/=\s*(?:미확인|미실행|미측정)/g, '= '));
  for (const m of s.matchAll(/미확인|미실행|미측정/g)) {
    if (/^\s*(?:원장|이면|[·,])/.test(s.slice(m.index + m[0].length)) || /·\s*$/.test(s.slice(0, m.index))) continue;
    return true;
  }
  return false;
}

// 2026-11-30 S-Z 31차: 미확인 줄 나누기 = 마침표 뒤 공백, ' · '. 괄호 안에서는 나누지 않음(실측 '8화면(SCP0041 · SCP0096 · …) 재측정' 1건이 8건이 됨). 닫히지 않은 괄호(길이 제한으로 잘린 줄)는 괄호로 보지 않음
function splitUnv(s) {
  const t = String(s || ''); const inside = new Uint8Array(t.length); const open = [];
  for (let i = 0; i < t.length; i++) { if (t[i] === '(') open.push(i); else if (t[i] === ')' && open.length) inside.fill(1, open.pop(), i); }
  const out = []; let from = 0;
  for (const m of t.matchAll(/(?<=[.。])\s+|\s+·\s+/g)) if (!inside[m.index]) { out.push(t.slice(from, m.index)); from = m.index + m[0].length; }
  out.push(t.slice(from)); return out;
}
// 개선안 20261202154632_SELF_2: CHANGELOG 설명 줄 1개의 남은 일 여부(parseChangelog 의 인용 지움, 나누기, 문장 판별과 같은 순서). 공용 표본 대조에 씀
const openLine = line => splitUnv(String(line || '').replace(/^\s*- /, '').replace(/'[^']*'|"[^"]*"|‘[^’]*’|“[^”]*”/g, ' ')).some(isUnverifiedSentence);
// 2026-11-30 S-Z 31차: 반영 뒤 게이트(run_all, test/ 의 t_*.js 포함)가 실패 0 으로 통과한 절에서 run_all.js, t_webview_syntax.js 실행만 남았다고 적은 조각은 세지 않음. 다른 할 일이 섞이면 그대로 셈
const RX_GATE_OK = /시험 (\d+)\/\1개 파일 통과\(PASS \d+, FAIL 0\)/;
const onlyRunAll = seg => /run_all\.js|t_webview_syntax\.js/.test(seg) && !/[A-Za-z0-9가-힣]/.test(String(seg)
  .replace(/(?:node\s+)?(?:tools\/VibeManager\/)?(?:test\/)?(?:run_all|t_webview_syntax)\.js/g, ' ').replace(/반영 뒤 확인 \d+건\s*:|개선안 확인\s*:|웹뷰 파일이면|반영 전|반영 뒤/g, ' ')
  .replace(/미실행|미측정|권한 차단|출력 파일 쓰기 승인 필요/g, ' ').replace(/\d{4}-\d{2}-\d{2}|\d{1,2}:\d{2}(?::\d{2})?|이후/g, ' '));

// 변경 절 종류(개선안 20261122000646_SELF_2): 반복 수정 집계(S9)와 L3 올림은 결함 수정 절만 셈
//   style  = S11 근거 절(본문에 'S11|<파일>' 근거 키, 또는 제목이 고정 문구, 알림 문구 정리, 문구에서 줄표)
//   defect = 제목에 결함, 오판, 사고, 오류 / 본문에 '- 원인' 줄 / 승인한 개선안 id 가 INC, SELF('개선안 <id> 승인')
//   request = 나머지(사용자 지시 인용만 있고 원인 줄이 없는 절)
//   본문에 지나가며 적힌 개선안 id 는 근거로 보지 않음(CHANGELOG.md 2026-11-19 'VMO 자동 반영 기준을 출처에서 대상으로' 절의 확인 줄 INC id 가 오분류된 실측)
//   제목의 '원인' 은 세지 않음('같은 원인 묶음' 처럼 기능 이름에 쓰임). 원인은 '- 원인' 줄로만 셈
//   propagate = 사용자 지시를 같은 방식으로 다른 곳에 반영한 절(개선안 20261127095034_SELF, L4 원장 20261126001528_VISION 단계 1).
//     제목 '사용자 지시 R<번호> 같은 문제' 또는 본문 'S13|R<번호>|' 근거 키. '- 원인' 줄이 있으면 defect. 반복 수정 L3, L4 올림은 defect 만 셈
//   dup = 다른 개선안과 같은 변경을 담은 절(개선안 20261211160454_SELF). 제목에 '<개선안 id> 와 같음' 이 있거나 승인한 안의 결과에 resolved_by id 가 있음. '- 원인' 줄이 있으면 dup 으로 보지 않음. 표시만 하고 반복 수정 L3 올림에 세지 않음
const FIX_KINDS = ['defect', 'request', 'style', 'propagate', 'dup'];
const RX_SAME_ID = /\d{14}_[A-Z]+(?:_\d+)?\s*(?:와|과)\s*같음/;
/** 다른 안과 같은 변경을 담은 개선안인가: 제목의 '<id> 와 같음', 또는 결과 JSON resolved_by 의 개선안 id(글, 목록 둘 다 읽음) */
function isDupProposal(p) { return !!p && (RX_SAME_ID.test(String(p.title || '')) || /\d{14}_[A-Z]+/.test(JSON.stringify((p.result && p.result.resolved_by) || ''))); }
function fixKindOf(title, bodyLines) {
  const body = (bodyLines || []).join('\n'); const t = String(title || '');
  if (RX_SAME_ID.test(t) && !/^\s*- 원인\s*[:：(]/m.test(body)) return 'dup';
  if (/S11\|/.test(body) || /고정 문구|알림 문구 정리|문구에서 줄표/.test(t)) return 'style';
  if (/사용자 지시 R\d+ 같은 문제/.test(t) && !/^\s*- 원인\s*[:：(]/m.test(body)) return 'propagate';
  // 2026-11-26 개선안 20261126164321_SELF, 20261126164550_SELF, 20261126164030_SELF: S13 사용자 지시 규칙을 다른 파일에 적용한 절('S13|R<번호>|' 근거 키)은 결함 수정이 아니라 요청 반영. 제목에 결함, 오판, 사고, 오류가 있거나 '- 원인' 줄이 있으면 종전대로 defect
  if (/S13\|R\d+\|/.test(body) && !/결함|오판|사고|오류/.test(t) && !/^\s*- 원인\s*[:：(]/m.test(body)) return 'propagate';
  // 2026-11-26 개선안 20261126183040_SELF: 사용자 지적 감지기 추가 절 = 요청(감시 시작점). 감지기 '추가' 표시(제목 '사용자 지적 감지기 추가' 또는 '- 변경: DETECTORS 에 <이름> 없음 → 추가')가 있고
  //   '- 변경: … 파일 <목록>.' 이 없거나 감지기 파일(orch-usercheck.js, user_checks.json, test/)뿐이면 승인 문구보다 먼저 request. 제목은 사용자 지적 문구('… 오류 발생')를 담으므로 결함 낱말은 보지 않고 '- 원인' 줄만 봄.
  //   파일 목록만으로는 판정하지 않음(감지기 판정 로직을 고친 결함 절 'U3 조치 없는 열린 사건 판정에서 …' 까지 요청이 됨)
  if ((/사용자 지적 감지기 추가/.test(t) || /DETECTORS 에 \S+ 없음 → 추가/.test(body)) && !/^\s*- 원인\s*[:：(]/m.test(body)) {
    const mk = (bodyLines || []).map(l => /^\s*- 변경\s*:/.test(l) ? /^.*\.\s파일(.+?)\.(?:\s대상 밖 변경|\s*$)/.exec(l) : null).filter(Boolean).pop();
    const fl = mk && mk[1].trim() !== '없음' ? mk[1].split(/,\s*/).map(x => x.trim().replace(/\\/g, '/')).filter(Boolean) : [];
    const detFile = f => /(^|\/)orch-usercheck\.js$/.test(f) || /(^|\/)user_checks\.json$/.test(f) || /(^|\/)test\//.test(f);
    if (!fl.length || fl.every(detFile)) return 'request';
  }
  if (newOnlyOf(t, bodyLines)) return 'request';
  if (/결함|오판|사고|오류/.test(t) || /^\s*- 원인\s*[:：(]/m.test(body) || /개선안 \d{14}_(?:INC|SELF)(?:_\d+)? 승인/.test(body)) return 'defect';
  return 'request';
}
// 개선안 20261205141504_SELF: 새 파일만 만드는 자가 보완 절 = request. '- 원인' 줄이 없고 제목에 결함, 오판, 사고, 오류가 없고
//   '- 변경' 줄이 '<무엇> 없음 →' 으로 시작하면 새로 만든 것(CHANGELOG.md 2026-12-05 'tobe-db mssql 팩' 절 '- 변경: tobeDb mssql 팩 없음 → …')
const RX_NEW_ONLY = /^(?:[^.→\n]{0,40}?\s)?없음\s*→/;
const RX_DEFECT_TITLE = /결함|오판|사고|오류/;
const RX_REVERT_TITLE = /자가 보완 되돌림:/; // 개선안 20261205141154_SELF: VMO 되돌림 절 제목(orch-improve.js changelogSelf reverted). 기록(cl_records reverted:true)이 없는 옛 절 판정용
function newOnlyOf(title, bodyLines) {
  const L = bodyLines || []; if (RX_DEFECT_TITLE.test(String(title || '')) || L.some(l => /^\s*- 원인\s*[:：(]/.test(l))) return false;
  // 감지기 추가 절('DETECTORS 에 <이름> 없음 → 추가')은 기존 감지기 파일에 함수를 더하므로 위 감지기 규칙과 개선안 서명(applyProposalKind)으로만 정함
  const ch = L.find(l => /^\s*- 변경\s*:/.test(l)); const tx = ch ? ch.replace(/^\s*- 변경\s*:\s*/, '') : '';
  return !!ch && RX_NEW_ONLY.test(tx) && !/DETECTORS 에 \S+ 없음 → 추가/.test(tx);
}
const normPath = x => String(x || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
/** 고친 파일 목록 files 전부가 새 파일 목록 newFiles 에 있으면 true. 경로가 짧게 적힌 쪽은 뒤쪽 경로 일치로 봄 */
function coveredByNew(files, newFiles) {
  const nf = (newFiles || []).map(normPath).filter(Boolean); const fl = (files || []).map(normPath).filter(Boolean);
  if (!nf.length || !fl.length) return false;
  return fl.every(f => nf.some(n => n === f || n.endsWith('/' + f) || f.endsWith('/' + n)));
}

// 개선안 20261130090916_SELF: 승인 줄 '개선안 <id> 승인' 의 안이 사용자 지적 감지기 추가(sig sn|newdet)이고 절에 '- 원인' 줄이 없으면 defect → request.
//   fixKindOf 는 절의 파일 목록에 감지기 밖 파일(등록부 등)이 있으면 defect 로 둠(2026-11-20 U13, U14, U15, U16, U18, U19, U21, U22 8절). 기록이 없거나 읽지 못하면 fixKindOf 값 그대로. 감지기 판정 수정 안도 종류가 detector 라 proposalKind 는 쓰지 않음
function applyProposalKind(changes, readProposal) {
  for (const c of changes || []) { if (!c || c.fix !== 'defect' || !c.approveId || c.hasCause) continue; let p = null; try { p = readProposal(c.approveId); } catch { p = null; } if (p && /^sn\|newdet(\||$)/.test(String(p.sig || ''))) c.fix = 'request'; }
  // 개선안 20261205141504_SELF: 개선안 기록의 newFiles = 새로 만든 파일. 전부 덮으면 request, 일부면 newFiles 를 남겨 buildStats 가 기존 파일만 defect 로 셈
  //   승인 줄 '사용자(2026-12-05 10:15): 개선안 <id> 승인' 은 시각의 ':' 때문에 approveId 가 비므로 _src.pid(시각 허용)로 읽음
  for (const c of changes || []) {
    const id = c && (c.approveId || (c._src && c._src.pid)); if (!id || c.fix !== 'defect' || c.hasCause || RX_DEFECT_TITLE.test(String(c.title || ''))) continue;
    let p = null; try { p = readProposal(id); } catch { p = null; }
    if (!p || !Array.isArray(p.newFiles) || !p.newFiles.length) continue;
    c.newFiles = p.newFiles.map(normPath).filter(Boolean).slice(0, 40); if (coveredByNew(c.files, c.newFiles)) c.fix = 'request';
  }
  for (const c of changes || []) useChangeKind(c, c && (c.approveId || (c._src && c._src.pid)), readProposal);
  return changes;
}
// 개선안 20261204193557_SELF: 승인한 개선안에 changeKind 칸이 있으면 절 종류 = 그 값. '- 원인' 줄이 있는 절, 칸이 없는 옛 안은 그대로 둠
function useChangeKind(c, id, readProposal) {
  if (!c || !id || c.hasCause) return; let p = null; try { p = readProposal(id); } catch { p = null; }
  if (isDupProposal(p)) { c.fix = 'dup'; return; }
  if (c.fix === 'dup') return; // 절 제목으로 정한 중복은 안의 changeKind 로 바꾸지 않음
  if (p && FIX_KINDS.includes(p.changeKind)) c.fix = p.changeKind;
}

// 개선안 20261130115502_SELF: VMO 자동 변경 절의 종류, 고친 파일, 남은 일 = 기록 파일(.vibe/orch/history/cl_records.jsonl, orch-improve.js changelogSelf 가 한 줄씩 붙임) 값. 글 해석보다 먼저 봄. 기록 없는 절(옛 절, 사람이 쓴 절)은 종전 해석 그대로
const recordsFile = () => path.join(histDir(), 'cl_records.jsonl');
// 개선안 20261210040501_SELF: 읽을 때는 원 파일 + 최근 REC_DAYS 일 날짜 파일 cl_records_<yyyymmdd>.jsonl. CHANGELOG 옛 절의 종류도 이 기록으로 정하므로 1년을 봄. 옛 proc-registry 가 실려 있으면 원 파일만 읽음
const REC_DAYS = 365;
function recordsText() {
  const pr = require('./proc-registry'); const fl = typeof pr.ledgerFiles === 'function' ? pr.ledgerFiles(histDir(), 'cl_records', Date.now() - REC_DAYS * 86400000) : [recordsFile()];
  return fl.map(readText).join('\n');
}
// 개선안 20261210002153_SELF: BATCH JOB 요청 항목(selfKey 'BQ|<요청 id>', orch-batch.js 요청 접수)과 거기서 이어진 후속 항목('FU|<부모 안 id>', orch-batch.js takeFollowups)은 요청.
//   부모 사슬 = FU 부모, repairOf(반영 실패 뒤 다시 세운 안). 20단까지 따라가 'BQ|' 에 닿으면 BQ 줄기. 읽지 못한 부모에서 멈춤(줄기 아님)
const RX_PID = /^\d{14}_[A-Z]+(?:_\d+)?$/;
const readProposalDefault = id => { if (!RX_PID.test(String(id || ''))) return null; try { return readJson(path.join(P().vibeDir, 'orch', 'proposals', `${id}.json`), null); } catch { return null; } };
function bqStemOf(pr, readProposal) {
  const rd = typeof readProposal === 'function' ? readProposal : readProposalDefault; const seen = new Set(); let p = pr;
  for (let i = 0; p && i <= 20; i++) {
    const key = String(p.selfKey || ''); if (/^BQ\|/.test(key)) return true;
    if (p.id) { if (seen.has(p.id)) return false; seen.add(p.id); }
    const fu = /^FU\|(\d{14}_[A-Z]+(?:_\d+)?)/.exec(key); const up = fu ? fu[1] : String(p.repairOf || ''); if (!up) return false;
    let q = null; try { q = rd(up); } catch { q = null; } p = q;
  }
  return false;
}
/** 개선안 20261204193557_SELF: 등록 때 정하는 변경 종류(changeKind). orch-improve.js add 가 개선안에 저장함. 위에서부터 먼저 맞는 값
 *  BQ(BATCH JOB 접수) = request, FU(후속 항목) = 부모 안 changeKind(없으면 request). BQ, FU 도 제목에 결함 낱말이 있으면 defect
 *  S11 근거 = style · S13|R<번호>| = propagate · sig sn|newdet = request · 새 파일만 만드는 안 = request · 사건(incident) 출처, S 점검 키 = defect
 *  그 밖 = 제목이나 근거에 결함 낱말, 사건 id, events 줄 인용이 있으면 defect, 없으면 request */
function changeKindOf(pr, readProposal) {
  const p = pr || {}; const key = String(p.selfKey || ''); const bad = RX_DEFECT_TITLE.test(String(p.title || ''));
  if (/^BQ\|/.test(key)) return bad ? 'defect' : 'request';
  const fu = /^FU\|(\d{14}_[A-Z]+(?:_\d+)?)/.exec(key);
  if (fu) { if (bad) return 'defect'; let q = null; try { q = (typeof readProposal === 'function' ? readProposal : readProposalDefault)(fu[1]); } catch { q = null; } return q && FIX_KINDS.includes(q.changeKind) ? q.changeKind : 'request'; }
  if (/S11\|/.test(`${key}\n${p.evidence || ''}`)) return 'style';
  if (/^S13\|R\d+\|/.test(key)) return 'propagate';
  if (/^sn\|newdet(\||$)/.test(String(p.sig || ''))) return 'request';
  if (!bad && (RX_NEW_ONLY.test(String(p.before_after || '').trim()) || coveredByNew(p.targets, p.newFiles))) return 'request';
  if (p.source === 'incident' || /^S\d+\|/.test(key)) return 'defect';
  const ev = String(p.evidence || '').replace(/\(반영 실패한 \d{14}_[\s\S]*$/, ''); // 실패 뒤 다시 세운 안에 붙는 꼬리 글(orch-selfcheck.js)은 근거로 보지 않음
  return bad || RX_DEFECT_TITLE.test(ev) || /\d{8}_\d{6}_R\d+_|events(?:_\d{8})?\.jsonl|events\s*\d+\s*줄/.test(ev) ? 'defect' : 'request';
}
/** 개선안으로 정하는 절 종류: changeKind 칸이 있으면 그 값. 없는 옛 안은 S11 근거 = style, selfKey S13|R<번호>| = propagate, sig sn|newdet = request, BQ 줄기(제목에 결함 낱말 없음) = request, 그 밖의 FU = 등록 때와 같은 changeKindOf 값, id 종류 INC, SELF = defect, 그 밖 = request. readProposal 없으면 .vibe/orch/proposals 를 읽음 */
function fixKindOfProposal(pr, readProposal) {
  const p = pr || {}; const key = String(p.selfKey || '');
  if (isDupProposal(p)) return 'dup';
  if (FIX_KINDS.includes(p.changeKind)) return p.changeKind;
  if (/S11\|/.test(`${key}\n${p.evidence || ''}`)) return 'style';
  if (/^S13\|R\d+\|/.test(key)) return 'propagate';
  if (/^sn\|newdet(\||$)/.test(String(p.sig || ''))) return 'request';
  if (!RX_DEFECT_TITLE.test(String(p.title || '')) && /^(?:BQ|FU)\|/.test(key) && bqStemOf(p, readProposal)) return 'request';
  if (/^FU\|/.test(key)) return changeKindOf(p, readProposal); // 개선안 20261214160357_SELF_2: 칸 없는 옛 후속 항목 안 = 제목에 결함 낱말이 있으면 defect, 부모 안의 칸, 없으면 request
  // 개선안 20261205141504_SELF: 제목에 결함 낱말이 없고 before_after 가 '<무엇> 없음 →' 으로 시작하거나 newFiles 가 targets 전부를 덮으면 새로 만든 것 = request
  if (!RX_DEFECT_TITLE.test(String(p.title || '')) && (RX_NEW_ONLY.test(String(p.before_after || '').trim()) || coveredByNew(p.targets, p.newFiles))) return 'request';
  return /^\d{14}_(?:INC|SELF)(?:_|$)/.test(String(p.id || '')) ? 'defect' : 'request';
}
function readRecords() { const out = []; for (const ln of recordsText().split(/\r?\n/)) { if (!ln.trim()) continue; try { const r = JSON.parse(ln); if (r && r.head) out.push(r); } catch (e) { errlog.note('orch-history', 'readRecords', e); } } return out; }
const normFiles = L => [...new Set(L.map(x => String(x || '').trim().replace(/\\/g, '/').replace(/^\.\//, '')).filter(x => /\.[A-Za-z0-9]+$/.test(x)))];
/** 제목 글이 같은 기록의 값으로 fix, files, unverified('- 확인' 줄 몫은 남김), ask 를 바꿈. 승인 줄 id 가 있으면 id 도 같아야 함. 같은 제목이 여럿이면 뒤에 쓴 기록. readProposal 없으면 .vibe/orch/proposals 를 읽음 */
function applyRecords(changes, records, readProposal) {
  const by = new Map(); for (const r of records || []) { if (!r || !r.head) continue; const k = String(r.head).trim(); if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  if (!by.size) return changes;
  for (const c of changes || []) {
    const src = c && c._src; if (!src) continue;
    const r = (by.get(src.head) || []).filter(x => !c.approveId || !x.id || x.id === c.approveId).pop(); if (!r) continue;
    if (FIX_KINDS.includes(r.kind) && c.fix !== 'dup') c.fix = r.kind; // 2026-12-13 전 기록은 중복 절도 kind defect 로 씀
    if (r.reverted) c.reverted = true; // 개선안 20261205141154_SELF: 되돌림 절은 buildStats 가 결함 수에서 뺌
    if (Array.isArray(r.files)) { c.files = normFiles(r.files).slice(0, 40); c.mentioned = (c.mentioned || []).filter(f => !c.files.includes(f)); }
    // 개선안 20261205141504_SELF: 2026-12-09 전 기록은 새 파일 절도 kind defect 로 씀. 절 글이 새로 만든 것('- 변경: <무엇> 없음 →')이거나 newFiles 가 고친 파일 전부를 덮으면 request
    if (c.fix === 'defect' && !c.hasCause && (src.newOnly || coveredByNew(c.files, c.newFiles))) c.fix = 'request';
    // 개선안 20261210002153_SELF: 2026-12-10 전 기록은 BQ 줄기 안도 kind defect 로 씀. 기록 id 의 개선안이 BQ 줄기이고 '- 원인' 줄, 절 제목과 안 제목의 결함 낱말이 없으면 request
    if (c.fix === 'defect' && !c.hasCause && r.id && !RX_DEFECT_TITLE.test(String(c.title || ''))) {
      const rd = typeof readProposal === 'function' ? readProposal : readProposalDefault; let p = null; try { p = rd(r.id); } catch { p = null; }
      if (p && fixKindOfProposal(p, rd) === 'request' && /^(?:BQ|FU)\|/.test(String(p.selfKey || ''))) c.fix = 'request';
    }
    useChangeKind(c, r.id || c.approveId, typeof readProposal === 'function' ? readProposal : readProposalDefault);
    if (Array.isArray(r.open)) c.unverified = [...src.confirmOpen, ...r.open.map(x => String(x || '').trim()).filter(t => t && !RX_AFTER_EMPTY.test(t) && !(src.gateOk && onlyRunAll(t))).map(t => t.slice(0, 240))];
    c.ask = [];
  }
  return changes;
}

// ── H1: CHANGELOG.md ──
const USER_HEAD = /^사용자(?:\([^)\n]*\))?[^:\n]*:\s*/; // 사용자 줄 머리. 괄호 안 ':' 허용, 줄을 넘지 않음
function parseChangelog(text) {
  const out = []; const lines = String(text || '').split(/\r?\n/); let cur = null;
  const flush = () => { if (cur) out.push(finishSection(cur)); cur = null; };
  lines.forEach((ln, i) => { if (/^## /.test(ln)) { flush(); cur = { head: ln.slice(3).trim(), line: i + 1, body: [] }; } else if (cur) cur.body.push(ln); });
  flush(); return out;
}
function finishSection(c) {
  const head = c.head; const body = c.body.join('\n');
  const dm = /(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:[\dx]{2}))?/.exec(head) || /(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:[\dx]{2}))?/.exec(body) || [];
  const ver = (/^(\d+\.\d+\.\d+)/.exec(head) || [])[1] || '';
  let scope = ''; let title = head;
  const pm = /^\(판 번호 없음\s*[,·]?\s*([^)]*)\)\s*/.exec(head); if (pm) { scope = pm[1].trim(); title = head.slice(pm[0].length); }
  title = title.replace(/\s*\((?:\d{4}-\d{2}-\d{2})[^)]*\)\s*$/, '').replace(/^\d+\.\d+\.\d+\s*(?:—|-)?\s*/, '').replace(/^\(\d{4}-\d{2}-\d{2}\)\s*/, '').trim() || (ver ? `판 ${ver}` : head);
  const bullets = c.body.filter(l => /^\s*- /.test(l)).map(l => l.replace(/^\s*- /, ''));
  if (/^판 \d/.test(title) && bullets.length) title = bullets[0].replace(/\s+/g, ' ').slice(0, 90); // 판 번호만 있는 절 = 첫 항목을 제목으로
  // 2026-11-26 개선안 20261126234153_SELF: VMO 승인, 되돌리기 기록 줄('사용자(…): 개선안 <id> 승인(…). 근거 = …')의 인용은 규칙 문구라 사용자 지시로 세지 않고 ruleAsk 에 따로 둠
  // 개선안 20261201055141_SELF_2: 승인 줄 '사용자(2026-12-01 05:47): 개선안 …' 의 시각 ':' 에서 끊기지 않게 줄 머리(USER_HEAD)는 '사용자' 다음 괄호 1개를 먼저 읽음
  const RULE_LOG = new RegExp(USER_HEAD.source + '개선안 \\S+ (?:승인|되돌리기 실행)'); const ruleAsk = [];
  for (const b of bullets) if (RULE_LOG.test(b)) { const q = b.match(/"([^"]{2,})"/g) || b.match(/“([^”]{2,})”/g); if (q) for (const x of q) ruleAsk.push(x.slice(1, -1)); }
  const asks = []; for (const b of bullets) if (/^사용자/.test(b) && !RULE_LOG.test(b)) { const q = b.match(/"([^"]{2,})"/g) || b.match(/“([^”]{2,})”/g); if (q) for (const x of q) asks.push(x.slice(1, -1)); else asks.push(b.replace(USER_HEAD, '').slice(0, 300)); }
  const confirmed = bullets.filter(b => /^확인/.test(b)).map(b => b.slice(0, 400));
  const unverified = []; const confirmOpen = []; let inConfirm = false; const gateOk = confirmed.some(b => RX_GATE_OK.test(b)); const addU = seg => { const t = seg.trim(); if (t && !RX_AFTER_EMPTY.test(t) && !(gateOk && onlyRunAll(t))) { unverified.push(t.slice(0, 240)); if (inConfirm) confirmOpen.push(t.slice(0, 240)); } };
  // 2026-11-30 S-Y: VMO 자동 절(orch-improve.js changelogSelf)의 승인 줄 = 개선안 evidence, '- 변경' 줄 = before_after 를 옮긴 글(반영 전 상태와 계획)이라 남은 일로 세지 않음. 남은 일은 '- 미확인' 줄에 있음. 사람이 쓴 절은 종전대로 셈
  const AUTO_LOG = /^사용자\([^)]*\):\s*개선안 \S+ 승인\(VM 자가진단 .*?\)\. 근거 = /;
  const autoSec = /^VMO 자가 보완/.test(title) && bullets.some(b => AUTO_LOG.test(b));
  for (const b of bullets) {
    if (!/미확인|미실행|미측정/.test(b)) continue;
    inConfirm = /^확인/.test(b);
    if (autoSec && (AUTO_LOG.test(b) || /^변경\s*:/.test(b))) continue;
    if (/^미확인\s*:/.test(b)) { // 2026-11-19 SELF_2: 마침표 뒤 공백으로도 나눔(한 줄에 문장 5개 = 5건)
      // 2026-11-29 개선안 20261129062848_SELF: '반영 뒤 확인 N건:' 부터 줄 끝까지는 orch-improve 가 ' / ' 로 이어 쓴 묶음이라 나누지 않고 1건
      const rest = b.replace(/^미확인\s*:\s*/, ''); const bi = rest.search(/반영 뒤 확인 \d+건\s*:/);
      for (const seg of splitUnv(bi >= 0 ? rest.slice(0, bi) : rest)) addU(seg);
      if (bi >= 0) addU(rest.slice(bi));
      continue;
    }
    // 2026-11-21 20261121225944_SELF_3: 따옴표 구간('…', "…", ‘…’, “…”)은 원문 인용이라 지운 뒤 나눠 판정함
    const unq = b.replace(/'[^']*'|"[^"]*"|‘[^’]*’|“[^”]*”/g, ' ');
    for (const seg of splitUnv(unq)) if (isUnverifiedSentence(seg)) addU(seg);
  }
  const baks = [...new Set((body.match(/\.bak_\d{8}(?:_[A-Za-z0-9]+)?/g) || []).map(x => x.slice(5)))];
  // 2026-11-20 20261120182700_SELF: 확인·사용자·되돌리기·미확인·시험·node 명령 줄과 줄 가운데 '· 확인:' 뒤 부분은 변경 파일 집계에서 뺌
  const fileBody = c.body.filter(l => !/^\s*- (?:확인|사용자|되돌리기|미확인|시험|node )/.test(l)).map(l => l.replace(/\s*·\s*확인\s*:.*$/, '')).join('\n');
  // 2026-11-26 개선안 20261126164033_SELF: VMO 자가 보완 절은 '- 변경: … 파일 <목록>.' 표시가 있음. 있으면 그 목록만 고친 파일(설명 문장 속 파일 이름, '대상 밖 변경 N개' 는 뺌). 표시가 없는 옛 절은 종전 방식
  // 2026-11-30 개선안 20261130063647_SELF: 설명 문장 속 '. 파일 ' 을 피하려고 줄의 마지막 '. 파일 ' 부터 목록으로 봄
  const mark = c.body.map(l => /^\s*- 변경\s*:/.test(l) ? /^.*\.\s파일(.+?)\.(?:\s대상 밖 변경|\s*$)/.exec(l) : null).filter(Boolean).pop();
  const markFiles = mark ? (mark[1].trim() === '없음' ? [] : mark[1].split(/,\s*/).map(x => x.trim().replace(/\\/g, '/').replace(/^\.\//, '')).filter(x => /\.[A-Za-z0-9]+$/.test(x))) : null;
  const fixKind = fixKindOf(title, c.body);
  const FILE_RE = /[A-Za-z0-9_./\\-]+\.(?:js|json|py|ps1|md|svg|cmd|ts|tsx|csv|sql)\b/g;
  const namesIn = s => [...new Set((String(s).replace(/\S*\.bak_\S*/g, ' ').match(FILE_RE) || []).map(x => x.replace(/\\/g, '/').replace(/^\.\//, '')))];
  // 개선안 20261127095034_SELF(L4 원장 20261126001528_VISION 단계 1): 표시 없는 절은 '- 변경', '- 원인' 줄의 파일만 고친 파일. 두 줄이 없으면 종전대로 본문 전체에서 뽑되
  //   '<파일> 63 → 25' 처럼 이름 바로 뒤에 수치 변화가 붙은 것은 집계 인용이라 뺌. 나머지 이름 = mentioned(표시만, 집계 안 함)
  //   옛 절의 '- workbench.js: …', '- test/t_x.js …' 처럼 파일 이름으로 시작하는 줄도 변경 줄로 봄(CHANGELOG.md 2026-11-18~11-23 절 6개 실측)
  const fixLines = c.body.filter(l => /^\s*- (?:변경|원인)[^:：(\n]{0,12}[:：(]/.test(l) || /^\s*- [A-Za-z0-9_./\\-]+\.(?:js|json|py|ps1|md|svg|cmd|ts|tsx|csv|sql)\b/.test(l)).map(l => l.replace(/\s*·\s*확인\s*:.*$/, '')).join('\n');
  const allNames = namesIn(fileBody);
  let files;
  if (markFiles) files = [...new Set(markFiles)];
  else if (fixKind === 'defect' && c.body.some(l => /^\s*- 변경[^:：(\n]{0,12}[:：(]/.test(l)) && namesIn(fixLines).length) files = namesIn(fixLines); // 결함 절이고 '- 변경' 줄이 있을 때만(L3, L4 올림 재료). 옛 절은 '- 체인 실행기(workbench.js): …' 처럼 줄 머리가 제각각이고, 문구 절은 고친 파일을 '- 근거' 줄에 적어 종전 방식(CHANGELOG.md 2026-11-26 17:34 절)
  else files = namesIn(fileBody.replace(/[A-Za-z0-9_./\\-]+\.(?:js|json|py|ps1|md|svg|cmd|ts|tsx|csv|sql)\s+\d+\s*→\s*\d+/g, ' ')); // 같은 이름이 수치 없이 다른 곳에도 나오면 남음
  files = files.slice(0, 40);
  const mentioned = allNames.filter(f => !files.includes(f)).slice(0, 40);
  const proposal = (/(\d{14}_(?:REVIEW|INC|SELF)(?:_\d+)?)/.exec(body) || [])[1] || '';
  const needsReload = /창 다시 로드|재시작 필요|Reload/i.test(head + body);
  const approveId = (new RegExp('^\\s*- ' + USER_HEAD.source.slice(1) + '개선안 (\\d{14}_[A-Z]+(?:_\\d+)?) 승인', 'm').exec(body) || [])[1] || ''; const hasCause = /^\s*- 원인\s*[:：(]/m.test(body);
  const ent = { id: `CL:${dm[1] || 'nodate'}:${hash(head)}`, kind: 'change', fix: fixKind, date: dm[1] || '', time: (dm[2] || '').replace(/x/g, '0'), timeRaw: dm[2] || '', area: areaOf(title, scope + ' ' + body.slice(0, 1500)), title, ver, scope, ask: asks.map(redact), ruleAsk: ruleAsk.map(redact), files, mentioned, screens: screensOf(head + ' ' + body), confirmed, unverified, baks, proposal, approveId, hasCause, needsReload, reverted: RX_REVERT_TITLE.test(title), sources: [{ src: 'CHANGELOG.md', line: c.line }] };
  Object.defineProperty(ent, '_src', { value: { head, confirmOpen, gateOk, newOnly: newOnlyOf(title, c.body), pid: (/^\s*- 사용자[^\n]*?:\s*개선안 (\d{14}_[A-Z]+(?:_\d+)?) 승인/m.exec(body) || [])[1] || '' } }); // applyRecords 재료. 열거 대상이 아니라 worklog.jsonl 에 쓰이지 않음
  return ent;
}

// ── H2: Claude Code 세션 기록(늘어난 부분만) ──
function encodeProject(root) { return String(root).replace(/[^A-Za-z0-9]/g, '-'); }
function sessionDirs() {
  if (opts.sessionDirs) return opts.sessionDirs;
  const base = path.join(os.homedir(), '.claude', 'projects'); const enc = encodeProject(P().root).toLowerCase();
  return lsDir(base).filter(e => e.isDirectory() && e.name.toLowerCase().startsWith(enc)).map(e => path.join(base, e.name));
}
const SKIP_USER = /^(?:This session is being continued|\[Request interrupted|Caveat:|\[SYSTEM NOTIFICATION|Base directory for this skill)/;
const VM_PATH = /vibe-?manager/i;
function userText(content) {
  let t = ''; if (typeof content === 'string') t = content; else if (Array.isArray(content)) t = content.filter(b => b && b.type === 'text').map(b => b.text || '').join('\n');
  t = t.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').replace(/<pasted_content[\s\S]*?<\/pasted_content[^>]*>/g, '<붙여넣은 내용>').trim();
  if (!t || t[0] === '<' || SKIP_USER.test(t)) return '';
  return t;
}
function newSessionRec(file) { return { id: path.basename(file, '.jsonl'), custom: '', ai: '', start: '', end: '', askCount: 0, asks: [], vmEdits: {}, vmEditCount: 0, vmCmds: 0, screens: {} }; }
function sessionLine(rec, s) {
  const ti = s.lastIndexOf('"timestamp":"'); if (ti >= 0) { const ts = s.substr(ti + 13, 24); if (/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(ts)) { if (!rec.start || ts < rec.start) rec.start = ts; if (ts > rec.end) rec.end = ts; } }
  if (s.includes('"type":"session-owner"')) return;
  if (s.includes('"type":"custom-title"') || s.includes('"type":"ai-title"')) { try { const j = JSON.parse(s); if (j.customTitle) rec.custom = String(j.customTitle).slice(0, 120); if (j.aiTitle) rec.ai = String(j.aiTitle).slice(0, 120); } catch { } return; }
  if (s.includes('"type":"user"')) {
    if (s.includes('"isSidechain":true')) return;
    let j; try { j = JSON.parse(s); } catch { return; }
    if (j.type !== 'user' || j.isMeta || !j.message) return;
    const t = userText(j.message.content); if (!t) return;
    rec.askCount++; const at = j.timestamp || '';
    for (const id of screensOf(t)) rec.screens[id] = (rec.screens[id] || 0) + 1;
    if (rec.asks.length < 120) rec.asks.push({ at, text: redact(t.replace(/\s+/g, ' ').slice(0, 400)) });
    return;
  }
  if (s.includes('"type":"assistant"') && s.includes('"tool_use"') && VM_PATH.test(s)) {
    if (s.includes('"isSidechain":true')) return;
    let j; try { j = JSON.parse(s); } catch { return; }
    const blocks = (j.message && Array.isArray(j.message.content)) ? j.message.content : []; const day = j.timestamp ? localDT(Date.parse(j.timestamp)).date : '';
    for (const b of blocks) {
      if (!b || b.type !== 'tool_use' || !b.input) continue;
      const fp = b.input.file_path || b.input.notebook_path || '';
      if (/^(?:Edit|Write|MultiEdit|NotebookEdit)$/.test(b.name) && VM_PATH.test(fp) && !/\.bak_/.test(fp)) { const k = `${day}|${path.basename(String(fp).replace(/\\/g, '/'))}`; rec.vmEdits[k] = (rec.vmEdits[k] || 0) + 1; rec.vmEditCount++; }
      else if (/^(?:Bash|PowerShell)$/.test(b.name) && VM_PATH.test(String(b.input.command || ''))) rec.vmCmds++;
    }
  }
}
function readGrowth(file, from, onLine) { // from 바이트부터 끝까지 읽어 줄마다 onLine. 반환 = 온전한 줄까지 읽은 위치
  return new Promise(resolve => {
    let pos = from; let rest = null;
    const rs = fs.createReadStream(file, { start: from, highWaterMark: 1 << 20 });
    rs.on('data', chunk => {
      let buf = rest ? Buffer.concat([rest, chunk]) : chunk; let i;
      while ((i = buf.indexOf(10)) >= 0) { const line = buf.slice(0, i); pos += i + 1; buf = buf.slice(i + 1); if (line.length > 2) { try { onLine(line.toString('utf8')); } catch (e) { errlog.note('orch-history', 'sessionLine', e); } } }
      rest = buf.length ? buf : null;
    });
    rs.on('error', e => { errlog.note('orch-history', 'readGrowth', e); resolve(pos); });
    rs.on('end', () => resolve(pos));
  });
}
async function collectSessions(st) {
  const cacheF = path.join(histDir(), 'sessions.json'); const cache = readJson(cacheF, {}); const files = [];
  for (const d of sessionDirs()) for (const e of lsDir(d)) if (e.isFile() && e.name.endsWith('.jsonl')) files.push(path.join(d, e.name));
  let n = 0; st.sessionFiles = files.length; st.sessionBytesRead = 0; st.sessionBytesTotal = 0;
  const seen = new Set(); let lastSave = Date.now();
  for (const f of files) {
    n++; seen.add(f); let s; try { s = fs.statSync(f); } catch { continue; }
    st.sessionBytesTotal += s.size;
    let c = cache[f]; if (!c || c.pos > s.size) c = cache[f] = { pos: 0, rec: newSessionRec(f) };
    if (c.pos < s.size) {
      prog = { step: '세션 기록', n, total: files.length, file: path.basename(f) }; say('progress', prog);
      const before = c.pos; c.pos = await readGrowth(f, c.pos, line => sessionLine(c.rec, line)); st.sessionBytesRead += c.pos - before;
      c.size = s.size; c.mtimeMs = s.mtimeMs;
      if (Date.now() - lastSave >= 5000) { writeJson(cacheF, cache); lastSave = Date.now(); } // 2026-12-03: 5개마다 쓰던 것(2.6MB, 12-03 22:41 변경 파일 398개면 79회) → 5초마다. 중간 저장 목적(끊겨도 읽은 위치 유지)은 같음
    }
  }
  for (const k of Object.keys(cache)) if (!seen.has(k)) delete cache[k];
  writeJson(cacheF, cache);
  return Object.values(cache).map(c => c.rec);
}
function sessionEntry(rec, memBySession) {
  if (!rec.start) return null;
  const a = localDT(Date.parse(rec.start)); const b = localDT(Date.parse(rec.end || rec.start)); const title = rec.custom || rec.ai || (rec.asks[0] ? rec.asks[0].text.slice(0, 60) : '(제목 없음)');
  const files = {}; const pairs = [];
  for (const [k, v] of Object.entries(rec.vmEdits)) { const [day, name] = k.split('|'); files[name] = (files[name] || 0) + v; pairs.push({ d: day, f: name, n: v }); }
  const vm = rec.vmEditCount > 0 || rec.vmCmds > 0 || /\bVM\b|Vibe|VMO|오케스트라/i.test(title);
  const screens = Object.entries(rec.screens).sort((x, y) => y[1] - x[1]).slice(0, 12).map(x => x[0]);
  return { id: `S:${rec.id}`, kind: 'session', date: a.date, time: a.time, endDate: b.date, endTime: b.time, area: vm ? areaOf(title, Object.keys(files).join(' ')) : '화면 작업', vm, title, session: rec.id,
    askCount: rec.askCount, ask: vm ? rec.asks.map(x => x.text).slice(0, 60) : rec.asks.slice(0, 3).map(x => x.text.slice(0, 160)), files: Object.keys(files), fileEdits: files, editPairs: pairs, vmEditCount: rec.vmEditCount, vmCmds: rec.vmCmds, screens,
    memories: (memBySession[rec.id] || []).slice(0, 30), sources: [{ src: 'session', id: rec.id }] };
}

// ── H3: VM 실행 이력 ──
function collectRuns() {
  const out = []; const base = path.join(P().vibeDir, 'history');
  for (const s of lsDir(base)) { if (!s.isDirectory()) continue;
    for (const r of lsDir(path.join(base, s.name))) { if (!r.isDirectory()) continue;
      const m = readJson(path.join(base, s.name, r.name, 'meta.json'), null); if (!m) continue;
      const t = Date.parse(m.start || ''); const dt = Number.isFinite(t) ? localDT(t) : { date: (/^(\d{4})(\d\d)(\d\d)/.exec(r.name) || []).slice(1, 4).join('-'), time: '' };
      const label = String(m.label || m.note || m.task || '').slice(0, 120);
      out.push({ id: `RUN:${s.name}/${r.name}`, kind: 'run', date: dt.date, time: dt.time, area: /^_|공통/.test(s.name) ? areaOf(label, m.task || '') : '화면 작업', title: label, task: m.task || '', source: m.source || '', screens: /^_/.test(s.name) ? [] : [s.name], ask: m.text ? [redact(String(m.text).replace(/\s+/g, ' ').slice(0, 400))] : [], exit: m.exit, files: (m.changed || []).slice(0, 30).map(x => (typeof x === 'string' ? x : (x && (x.rel || x.file || x.path)) || '')).filter(Boolean), sources: [{ src: '.vibe/history', id: `${s.name}/${r.name}` }] });
    } }
  return out;
}
// ── H4: Claude 호출 로그 머리 ──
function collectClaudeLogs() {
  const out = []; const d = path.join(P().vibeDir, 'logs');
  for (const e of lsDir(d)) {
    if (!e.isFile() || !/claude.*\.log$/i.test(e.name)) continue; const f = path.join(d, e.name);
    try {
      const st = fs.statSync(f); const fd = fs.openSync(f, 'r'); const n = Math.min(st.size, 8192); const hb = Buffer.alloc(n); const tn = Math.min(st.size, 400); const tb = Buffer.alloc(tn);
      try { fs.readSync(fd, hb, 0, n, 0); fs.readSync(fd, tb, 0, tn, st.size - tn); } finally { fs.closeSync(fd); }
      const head = hb.toString('utf8'); const pi = head.indexOf('--- prompt ---'); const oi = head.indexOf('--- output ---');
      const prompt = pi >= 0 ? head.slice(pi + 14, oi > pi ? oi : undefined).trim() : ''; const exit = (/--- exit (-?\d+) ---/.exec(tb.toString('utf8')) || [])[1];
      const m = /^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)_claude_(\w+)\.log$/.exec(e.name) || []; const who = m[5] || '';
      out.push({ id: `CLG:${e.name}`, kind: 'claude', date: m[1] || localDT(st.mtimeMs).date, time: m[2] ? `${m[2]}:${m[3]}` : localDT(st.mtimeMs).time, area: who === 'orch' ? 'VMO' : areaOf(prompt.slice(0, 300), ''), title: (who === 'orch' ? 'VMO 에이전트 호출' : `VMU Claude 호출(${who})`), who, ask: prompt ? [redact(prompt.replace(/\s+/g, ' ').slice(0, 500))] : [], screens: screensOf(prompt.slice(0, 2000)), exit: exit == null ? null : Number(exit), bytes: st.size, files: [], sources: [{ src: '.vibe/logs', id: e.name }] });
    } catch (ex) { errlog.note('orch-history', 'claudeLog', ex); }
  }
  return out;
}
// ── H5: VMO 사건 · 개선안 ──
function collectVmo() {
  const out = []; const od = path.join(P().vibeDir, 'orch');
  for (const e of lsDir(path.join(od, 'incidents'))) { if (!e.name.endsWith('.json')) continue; const j = readJson(path.join(od, 'incidents', e.name), null); if (!j) continue;
    const dt = localDT(j.ms || Date.parse(j.at) || 0);
    out.push({ id: `INC:${j.id}`, kind: 'incident', date: dt.date, time: dt.time, area: 'VMO', title: `사건 ${j.rule} ${j.title || ''}`.slice(0, 200), rule: j.rule, status: j.status, count: j.count || 1, screens: j.screen ? [j.screen] : [], actions: (j.actions || []).map(a => String(a.what || '').slice(0, 200)).slice(0, 10), proposal: j.proposal || '', files: [], ask: [], sources: [{ src: '.vibe/orch/incidents', id: e.name }] }); }
  for (const e of lsDir(path.join(od, 'proposals'))) { if (!e.name.endsWith('.json')) continue; const j = readJson(path.join(od, 'proposals', e.name), null); if (!j) continue;
    const t = Date.parse(j.at); const dt = Number.isFinite(t) ? localDT(t) : { date: '', time: '' };
    out.push({ id: `PROP:${j.id}`, kind: 'proposal', date: dt.date, time: dt.time, area: 'VMO', title: `개선안 ${j.title || ''}`.slice(0, 200), status: j.status, source: j.source, files: (j.targets || []).slice(0, 20), screens: j.screen ? [j.screen] : [], ask: [], history: (j.history || []).map(h => `${h.at || ''} ${h.what || h.status || ''}`.trim().slice(0, 160)).slice(0, 12), sources: [{ src: '.vibe/orch/proposals', id: e.name }] }); }
  return out;
}
// ── H6: 백업 파일 ──
function collectBaks() {
  const out = []; const dirs = [[vmDir(), 'repo']]; const p = P(); if (p.extDir && path.resolve(p.extDir) !== path.resolve(vmDir())) dirs.push([p.extDir, 'installed']);
  const walk = (d, where, rel, depth) => { for (const e of lsDir(d)) { if (e.isDirectory()) { if (depth < 2 && e.name !== 'node_modules' && e.name[0] !== '.') walk(path.join(d, e.name), where, rel ? `${rel}/${e.name}` : e.name, depth + 1); continue; }
    const m = /^(.+)\.bak_(\d{8})(?:_([A-Za-z0-9]+))?$/.exec(e.name); if (m) out.push({ where, file: rel ? `${rel}/${m[1]}` : m[1], day: m[2], tag: m[3] ? `${m[2]}_${m[3]}` : m[2] }); } };
  for (const [d, where] of dirs) walk(d, where, '', 0);
  return out;
}
// ── H7: Claude 메모리 frontmatter ──
function collectMemories() {
  const out = [];
  for (const d of sessionDirs()) { const md = path.join(d, 'memory');
    for (const e of lsDir(md)) { if (!e.isFile() || !e.name.endsWith('.md') || /^MEMORY\.md$|^_index/.test(e.name)) continue;
      let head = ''; try { const fd = fs.openSync(path.join(md, e.name), 'r'); const b = Buffer.alloc(1500); try { const n = fs.readSync(fd, b, 0, 1500, 0); head = b.slice(0, n).toString('utf8'); } finally { fs.closeSync(fd); } } catch { continue; }
      const fm = (/^---\r?\n([\s\S]*?)\r?\n---/.exec(head) || [])[1] || ''; const g = k => ((new RegExp(`^\\s*${k}:\\s*(.+)$`, 'm').exec(fm) || [])[1] || '').trim();
      out.push({ file: e.name, name: g('name'), type: g('type'), description: redact(g('description')).slice(0, 240), session: g('originSessionId'), day: (/(\d{4})(\d{2})(\d{2})/.exec(e.name) || []).slice(1, 4).join('-') }); } }
  return out;
}
// ── H8: 검사기 결함 문서 · 룰 변경 이력 ──
function collectDocs() {
  const out = []; const root = P().root;
  const f1 = path.join(verifyDir(), '_checker_defects.md'); const t1 = readText(f1);
  if (t1) { let yr = '2026'; try { yr = String(new Date(fs.statSync(f1).mtimeMs).getFullYear()); } catch { }
    t1.split(/\r?\n/).forEach((ln, i) => { const m = /^## (T\d+(?:~T\d+)?)\s*\(([^)]*)\)\s*(.*)$/.exec(ln); if (!m) return; const d = /(?:(\d{4})-)?(\d{2})-(\d{2})(?:\s+(\d{1,2}:[\dx]{2}))?/.exec(m[2]) || [];
      out.push({ id: `DEF:${m[1]}`, kind: 'defect', date: d[2] ? `${d[1] || yr}-${d[2]}-${d[3]}` : '', time: (d[4] || '').replace(/x/g, '0'), area: 'CheckList 엔진', title: `검사기 결함 ${m[1]} ${m[3] || m[2]}`.slice(0, 200), screens: screensOf(ln), files: [], ask: [], sources: [{ src: `${verifyRel()}/_checker_defects.md`, line: i + 1 }] }); }); }
  for (const e of lsDir(path.join(root, 'Doc', '_archive'))) { if (!/^CLAUDE_changelog_.*\.md$/.test(e.name)) continue;
    readText(path.join(root, 'Doc', '_archive', e.name)).split(/\r?\n/).forEach((ln, i) => { const m = /^(?:- |### )(\d{4}-\d{2}-\d{2})\s*(.*)$/.exec(ln); if (!m || !m[2]) return;
      out.push({ id: `RULE:${e.name}:${i + 1}`, kind: 'rule', date: m[1], time: '', area: '룰·hook', title: redact(m[2]).slice(0, 200), screens: [], files: [], ask: [], sources: [{ src: `Doc/_archive/${e.name}`, line: i + 1 }] }); }); }
  return out;
}
function runsLogByDay() { const by = {}; for (const ln of require('./runs-log').readSince(P().vibeDir, 0).split(/\r?\n/)) { /* 2026-12-04 개선안 20261204152707_SELF: 옛 runs.log + 날짜 파일 이어 읽음 */ const c = ln.split('\t'); if (c.length < 3 || !/^\d{4}-\d\d-\d\d/.test(c[0]) || c[2] !== 'start') continue; const d = c[0].slice(0, 10); by[d] = (by[d] || 0) + 1; } return by; }

// ── 묶기 · 집계 ──
function link(entries, baks) {
  const sessions = entries.filter(e => e.kind === 'session'); const bakByTag = {}; for (const b of baks) (bakByTag[b.tag] = bakByTag[b.tag] || []).push(b);
  for (const e of entries) {
    if (e.kind !== 'change') continue;
    const names = new Set(e.files.map(f => path.basename(f)));
    e.sessions = sessions.filter(s => (s.editPairs || []).some(p => p.d === e.date && names.has(p.f))).map(s => s.session);
    e.bakFiles = e.baks.reduce((n, t) => n + ((bakByTag[t] || []).length), 0);
    if (!e.sessions.length) e.sessionNote = e.date && e.date < (sessions.reduce((m, s) => (s.date < m ? s.date : m), '9999')) ? '세션 기록 없음(보관 기간 이전)' : '';
  }
}
/** 반복 수정 집계의 파일 역할. measure = 측정 산출물(Doc/verify/, Doc/e2e/results/), test = test/ 아래, readme = README.md, ledger = 탐지기 예외 원장(*_ignore.csv. tools/Harness/rules/ 아래 또는 경로 없는 이름), 나머지 source */
function fileRole(f) {
  const s = String(f || '').replace(/\\/g, '/');
  if (/^(?:\.\/)?Doc\/(?:verify|e2e\/results)\//i.test(s)) return 'measure';
  if (/(^|\/)test\//.test(s)) return 'test';
  if (path.basename(s) === 'README.md') return 'readme';
  if (/_ignore\.csv$/.test(s) && (!s.includes('/') || /(^|\/)tools\/Harness\/rules\//.test(s))) return 'ledger';
  return 'source';
}
function buildStats(entries, baks, mems, st) {
  const cnt = (arr, key) => { const o = {}; for (const e of arr) { const k = typeof key === 'function' ? key(e) : e[key]; if (k) o[k] = (o[k] || 0) + 1; } return o; };
  const changes = entries.filter(e => e.kind === 'change'); const sessions = entries.filter(e => e.kind === 'session');
  const byDate = {}; for (const e of entries) { if (!e.date) continue; const d = byDate[e.date] = byDate[e.date] || {}; d[e.kind] = (d[e.kind] || 0) + 1; }
  // 개선안 20261122000646_SELF_2: 절마다 종류(defect, request, style)를 따로 셈. 한 절에 같은 파일 이름이 경로만 달리 여러 번 나와도 1건
  const newFile = () => ({ changes: 0, edits: 0, withSrc: 0, reverted: 0, reapplied: 0, days: {}, kinds: { defect: 0, request: 0, style: 0, propagate: 0, dup: 0 }, kindDays: { defect: {}, request: {}, style: {}, propagate: {}, dup: {} } });
  // 파일 역할별 집계(fileRole, 개선안 20261130150444_SELF). measure = 집계에서 뺌, 나머지는 withSrc 만 올리고 세지 않는 조건이 역할마다 다름
  //   test(개선안 20261126183313_SELF): 같은 절에 test 가 아닌 파일이 있으면 세지 않음. 시험 파일만 고친 절은 셈
  //   readme(개선안 20261130063642_SELF): 같은 절에 test, readme 가 아닌 파일이 있으면 세지 않음. README.md 만 고친 절은 셈
  //   ledger: 예외 행 등록이라 함께 고친 원본이 없어도 세지 않음
  // 개선안 20261205141154_SELF: VMO 되돌림 절(c.reverted 또는 제목 '자가 보완 되돌림:')은 종류별 건수에 넣지 않고 reverted 만 올림
  //   결함 절에 approveId 가 있으면 (파일, approveId) 쌍을 7일 안에서 1번만 셈. 처음 나온 날짜만 kindDays 에 올리고 같은 안의 재반영은 reapplied 만 올림. 날짜 오름차순으로 봄
  const firstPair = {}; const asc = changes.slice().sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
  // 개선안 20261205141503_SELF: 집계 구간의 변경 절 파일에서 이름별 경로 집합을 먼저 만듦. 경로가 1개인 이름 = 종전 이름 키, 2개 이상 = 저장소 기준 경로 키
  //   설치 폴더 경로(marisoft.vibe-manager-*/)는 tools/VibeManager/ 로 읽고, 다른 경로의 끝부분인 경로(VibeManager/quick.json)는 긴 경로와 같은 파일로 봄
  //   경로 없이 이름만 적힌 절과 세션 수정(이름 키)은 경로가 2개 이상인 이름이면 byNameAmbig 에 따로 두고 결함 건수에 넣지 않음
  const normP = f => String(f || '').replace(/\\/g, '/').replace(/^(?:\.\/|\/)+/, '').replace(/^(?:.*\/)?marisoft\.vibe-manager-[^/]+\//, 'tools/VibeManager/');
  const pathsOf = {}; for (const c0 of changes) for (const f of c0.files || []) { const s = normP(f); if (s.includes('/') && fileRole(s) !== 'measure') (pathsOf[path.basename(s)] = pathsOf[path.basename(s)] || new Set()).add(s); }
  // 개선안 20261210075354_SELF: .vibe/ 아래 실행 사본이 1절에만 나온 이름은 다른 경로가 남을 때 그 사본을 경로 집합에서 뺌(.vibe/quick.json 1절 때문에 quick.json 이 경로 키로 나뉘지 않게 함)
  const inVibe = s => s.startsWith('.vibe/'); const vibeSecs = {}; for (const c0 of changes) for (const n of new Set((c0.files || []).map(normP).filter(inVibe).map(s => path.basename(s)))) vibeSecs[n] = (vibeSecs[n] || 0) + 1;
  for (const n of Object.keys(vibeSecs)) { const rest = [...(pathsOf[n] || [])].filter(p => !inVibe(p)); if (vibeSecs[n] === 1 && rest.length) pathsOf[n] = new Set(rest); }
  const canon = {}; for (const n of Object.keys(pathsOf)) { const reps = []; for (const p of [...pathsOf[n]].sort((a, b) => b.length - a.length || a.localeCompare(b))) { const r = reps.find(x => x.endsWith('/' + p)); if (!r) reps.push(p); canon[p] = r || p; } pathsOf[n] = reps; }
  const multi = n => (pathsOf[n] || []).length >= 2;
  const keyOf = f => { const s = normP(f); const n = path.basename(s); if (!multi(n)) return n; return s.includes('/') ? (canon[s] || s) : null; };
  const byNameAmbig = {}; const ambig = n => (byNameAmbig[n] = byNameAmbig[n] || { paths: pathsOf[n].slice(), withSrc: 0, edits: 0 });
  const byFile = {}; for (const c0 of asc) {
    const c = Object.assign({}, c0, { files: (c0.files || []).filter(f => fileRole(f) !== 'measure') }); const k = FIX_KINDS.includes(c.fix) ? c.fix : 'request';
    const isRev = !!c.reverted || RX_REVERT_TITLE.test(String(c.title || ''));
    // 개선안 20261205141155_SELF: 이름만 적힌 파일은 같은 절의 경로 파일 폴더에 그 이름 경로가 있으면 그 경로 키. 없으면 종전대로 byNameAmbig
    const dirsHere = [...new Set(c.files.map(normP).filter(s => s.includes('/')).map(s => path.posix.dirname(s)))];
    const sibOf = f => { const n = path.basename(normP(f)); const hit = [...new Set(dirsHere.map(d => `${d}/${n}`).filter(p => canon[p]).map(p => canon[p]))]; return hit.length === 1 ? hit[0] : null; };
    const rolesOf = {}; const ambigHere = new Set(); for (const f0 of c.files) { let n = keyOf(f0); const f = n === null && sibOf(f0) ? sibOf(f0) : f0; if (n === null && f !== f0) n = f; if (n === null) { ambigHere.add(path.basename(normP(f))); continue; } (rolesOf[n] = rolesOf[n] || new Set()).add(fileRole(f)); } // 같은 키가 여러 번 나오면 역할이 하나일 때만 그 역할
    for (const n of ambigHere) ambig(n).withSrc++;
    const only = (n, role) => rolesOf[n].size === 1 && rolesOf[n].has(role);
    const hasSrc = c.files.some(f => fileRole(f) !== 'test'); const hasNonReadme = c.files.some(f => !['test', 'readme'].includes(fileRole(f)));
    const newNames = new Set((c.newFiles || []).map(f => keyOf(String(f))).filter(Boolean)); // 개선안 20261205141504_SELF: 기존 파일과 함께 새로 만든 파일은 defect 절이라도 request 로 셈
    for (const n of Object.keys(rolesOf)) { const v = byFile[n] = byFile[n] || newFile();
      if (isRev) { v.reverted++; continue; }
      if (only(n, 'ledger') || (hasSrc && only(n, 'test')) || (hasNonReadme && fileRole(n) === 'readme')) { v.withSrc++; continue; }
      const kn = k === 'defect' && newNames.has(n) ? 'request' : k;
      const aid = c.approveId || (c0._src && c0._src.pid) || ''; // 개선안 20261210002410_SELF: 승인 줄 시각의 ':' 로 approveId 가 비면 _src.pid 로 같은 안을 가림
      if (kn === 'defect' && aid) { const pk = `${n}|${aid}`; const t = Date.parse(c.date); const t0 = firstPair[pk];
        if (t0 !== undefined && t >= t0 && t - t0 < 7 * 86400000) { v.reapplied++; continue; }
        firstPair[pk] = t; }
      v.changes++; v.days[c.date] = (v.days[c.date] || 0) + 1; v.kinds[kn]++; v.kindDays[kn][c.date] = (v.kindDays[kn][c.date] || 0) + 1; } }
  for (const s of sessions) for (const [f, n] of Object.entries(s.fileEdits || {})) { if (multi(f)) { ambig(f).edits += n; continue; } (byFile[f] = byFile[f] || newFile()); byFile[f].edits += n; }
  // S9 재료: 같은 파일이 7일 안 결함 수정 절에 5회 이상 나온 지점 · 같은 지시가 2회 이상 나온 지점
  //   개선안 20261130090551_SELF: count, defect = 집계 시각 기준 최근 7일(기준 일자와 그 앞 6일) 결함 절 수, from = 구간 시작일 · request, style, propagate, all = 같은 구간의 건수(표시만)
  //   peak, peakFrom = 전체 기간에서 가장 큰 7일 결함 절 수와 시작일(종전 count, from. 표시만). 기준 시각 = st.refMs(시험용), 없으면 지금
  const win = dm => { const days = Object.keys(dm).sort(); let best = 0, from = ''; for (const d0 of days) { const t0 = Date.parse(d0); let n = 0; for (const d1 of days) { const t1 = Date.parse(d1); if (t1 >= t0 && t1 - t0 < 7 * 86400000) n += dm[d1]; } if (n > best) { best = n; from = d0; } } return { best, from }; };
  const refD = new Date(Number(st.refMs) || Date.now()); const dayOf = back => { const x = new Date(refD.getFullYear(), refD.getMonth(), refD.getDate() - back); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const last7 = [0, 1, 2, 3, 4, 5, 6].map(dayOf); const recent = dm => last7.reduce((n, d) => n + (Number(dm[d]) || 0), 0);
  const repeatFiles = [];
  for (const [f, v] of Object.entries(byFile)) { const n = recent(v.kindDays.defect); if (n < 5) continue; const d = win(v.kindDays.defect);
    repeatFiles.push({ file: f, count: n, from: last7[6], defect: n, request: recent(v.kindDays.request), style: recent(v.kindDays.style), propagate: recent(v.kindDays.propagate), dup: recent(v.kindDays.dup), all: recent(v.days), peak: d.best, peakFrom: d.from, total: v.changes, kinds: v.kinds, edits: v.edits, withSrc: v.withSrc, reverted: v.reverted, reapplied: v.reapplied }); }
  repeatFiles.sort((a, b) => b.count - a.count);
  const askMap = {}; for (const c of changes) for (const a of c.ask) { const k = a.replace(/[\s.,·…"'~!?]/g, '').slice(0, 40); if (k.length < 8) continue; (askMap[k] = askMap[k] || { text: a.slice(0, 160), ids: [] }).ids.push(c.id); }
  const repeatAsks = Object.values(askMap).filter(x => new Set(x.ids).size >= 2).map(x => ({ text: x.text, count: new Set(x.ids).size, ids: [...new Set(x.ids)].slice(0, 10) })).sort((a, b) => b.count - a.count);
  const unverified = changes.reduce((n, c) => n + c.unverified.length, 0);
  return Object.assign(st, { at: nowLocal(), ms: Date.now(), total: entries.length, byKind: cnt(entries, 'kind'), byArea: cnt(entries.filter(e => e.kind === 'change' || (e.kind === 'session' && e.vm)), 'area'), byDate, byFile, byNameAmbig, repeatFiles: repeatFiles.slice(0, 40), repeatAsks: repeatAsks.slice(0, 40),
    changes: changes.length, sessions: sessions.length, vmSessions: sessions.filter(s => s.vm).length, vmEdits: sessions.reduce((n, s) => n + (s.vmEditCount || 0), 0), unverified, baks: baks.length, bakRepo: baks.filter(b => b.where === 'repo').length, bakInstalled: baks.filter(b => b.where === 'installed').length,
    memories: mems.length, vmMemories: mems.filter(m => /VM|Vibe|VMO|vibe|오케스트라|VMU|Workbench/i.test(`${m.name} ${m.description}`)).length, runsLog: runsLogByDay(),
    firstDate: entries.reduce((m, e) => (e.date && e.date < m ? e.date : m), '9999-99-99'), lastDate: entries.reduce((m, e) => (e.date > m ? e.date : m), '') });
}

// ── 정리본(WORKLOG.md) ──
const KIND_KO = { change: '변경', session: '세션', run: 'VM 실행', claude: 'Claude 호출', incident: '사건', proposal: '개선안', defect: '검사기 결함', rule: '룰 변경' };
function renderMd(entries, st) {
  const L = []; const q = s => String(s || '').replace(/\s+/g, ' ').replace(/\|/g, '/');
  L.push('# VibeManager 작업 이력', '', `생성 ${st.at} (orch-history.js 가 만든 파일. 직접 고치지 않음)`, '');
  L.push('## 건수', '', '| 구분 | 건수 |', '|---|---|');
  for (const k of Object.keys(KIND_KO)) L.push(`| ${KIND_KO[k]} | ${st.byKind[k] || 0} |`);
  L.push(`| 세션 중 VM 관련 | ${st.vmSessions} |`, `| 세션의 VM 파일 수정(Edit, Write) | ${st.vmEdits} |`, `| 변경 기록의 미확인 항목 | ${st.unverified} |`, `| 백업 파일(저장소 / 설치 폴더) | ${st.bakRepo} / ${st.bakInstalled} |`, `| 기간 | ${st.firstDate} ~ ${st.lastDate} |`, '');
  L.push('## 영역별(변경, VM 세션)', '', '| 영역 | 건수 |', '|---|---|'); for (const [a, n] of Object.entries(st.byArea).sort((x, y) => y[1] - x[1])) L.push(`| ${a} | ${n} |`); L.push('');
  if (st.repeatFiles.length) { L.push('## 최근 7일 결함 수정 절에 5회 이상 나온 파일', '', '| 파일 | 7일 안 결함 | 7일 안 요청 | 7일 안 문구 | 시작일 | 최대(시작일) | 전체 횟수 | 세션 수정 수 | 7일 안 중복 |', '|---|---|---|---|---|---|---|---|---|'); for (const r of st.repeatFiles.slice(0, 20)) L.push(`| ${r.file} | ${r.count} | ${r.request || 0} | ${r.style || 0} | ${r.from} | ${r.peak || 0}(${r.peakFrom || '-'}) | ${r.total} | ${r.edits} | ${r.dup || 0} |`); L.push(''); }
  if (st.repeatAsks.length) { L.push('## 변경 기록 2건 이상에 나온 같은 지시', '', '| 지시 | 건수 |', '|---|---|'); for (const r of st.repeatAsks.slice(0, 20)) L.push(`| "${q(r.text)}" | ${r.count} |`); L.push(''); }
  const days = [...new Set(entries.map(e => e.date).filter(Boolean))].sort().reverse();
  for (const d of days) {
    const es = entries.filter(e => e.date === d); const by = k => es.filter(e => e.kind === k);
    L.push(`## ${d}`, '', Object.keys(KIND_KO).filter(k => by(k).length).map(k => `${KIND_KO[k]} ${by(k).length}`).join(', '), '');
    for (const c of by('change').sort((a, b) => (b.time || '').localeCompare(a.time || ''))) {
      L.push(`- ${c.timeRaw || '시각 없음'} [${c.area}] ${q(c.title)}${c.ver ? ` (판 ${c.ver})` : ''}`);
      if (c.ask.length) L.push(`  - 지시: ${c.ask.slice(0, 3).map(a => `"${q(a).slice(0, 200)}"`).join(' / ')}`);
      if (c.files.length) L.push(`  - 파일 ${c.files.length}개: ${c.files.slice(0, 8).join(', ')}${c.files.length > 8 ? ' 외' : ''}`);
      if (c.unverified.length) L.push(`  - 미확인 ${c.unverified.length}건: ${c.unverified.slice(0, 3).map(q).join(' / ')}`);
      if (c.baks.length) L.push(`  - 되돌리기 태그: ${c.baks.join(', ')}`);
      if (c.sessions && c.sessions.length) L.push(`  - 세션: ${c.sessions.map(s => s.slice(0, 8)).join(', ')}`);
    }
    for (const s of by('session').sort((a, b) => a.time.localeCompare(b.time))) L.push(`- 세션 ${s.session.slice(0, 8)} "${q(s.title)}" ${s.time}~${s.endDate !== s.date ? `${s.endDate} ` : ''}${s.endTime}, 지시 ${s.askCount}건${s.vmEditCount ? `, VM 파일 수정 ${s.vmEditCount}건(${Object.entries(s.fileEdits).sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => `${x[0]} ${x[1]}`).join(', ')})` : ''}${s.screens.length ? `, 화면 ${s.screens.slice(0, 6).join(', ')}` : ''}`);
    const runs = by('run'); if (runs.length) { const t = {}; for (const r of runs) { const k = `${r.screens[0] || '공통'} ${r.task}`; t[k] = (t[k] || 0) + 1; } L.push(`- VM 실행 ${runs.length}건: ${Object.entries(t).sort((x, y) => y[1] - x[1]).slice(0, 10).map(x => `${x[0]} ${x[1]}`).join(', ')}`); }
    for (const k of ['incident', 'proposal', 'defect', 'rule']) for (const e of by(k)) L.push(`- ${KIND_KO[k]}: ${q(e.title)}${e.status ? ` (${e.status})` : ''}`);
    L.push('');
  }
  return L.join('\n');
}

// ── 수집 실행 ──
// 2026-12-03 사용자 지시(Extension Host 멈춤 해소): 확장(offthread 켜짐)에서는 수집 전체를 worker 에서 돌림. 12-03 22:41:10~22:43:28 수집 138.2초 동안 VS Code 응답 없음 반복,
//   끝난 시각 22:43:28 과 응답 회복 22:43:28.886 이 맞음. 세션 기록 1,867개 statSync, sessions.json(2.6MB) 5개마다 쓰기, 줄 JSON.parse 가 메인 스레드에서 돌았음.
//   진행 표시는 worker 의 say 를 받아 같은 구독자에게 넘김. 시험(node)은 종전처럼 같은 스레드(collectHere)
// 개선안 20261205150557_VISION 단계 3: VMO 엔진(vmo-engine.js)이 켜져 있으면 수집 전체를 엔진 프로세스에서 돌림. 진행 표시는 엔진에서 넘어오지 않아 시작, 끝만 구독자에게 냄.
//   엔진 호출이 실패하면 종전 경로(worker 또는 같은 스레드)로 다시 돌고 결과 engineFail 에 사유를 남김
async function collectEngine(eng) {
  if (busy) return { busy: true };
  busy = true; say('progress', prog = { step: 'VMO 엔진에서 취합', n: 0, total: 0 });
  try {
    const st = await eng.call({ module: 'orch-history.js', fn: 'collectHere', args: [], init: { paths: JSON.parse(JSON.stringify(P() || {})), opts: { timer: false, inEngine: true, writeMd: opts.writeMd, refMs: opts.refMs } } }, { timeoutMs: 1800000 });
    cacheEntries = null; say('done', { stats: st, proc: 'engine' }); return st;
  } finally { busy = false; prog = null; }
}
async function collect() {
  if (!opts.inEngine && !opts.inWorker && !opts.sessionDirs) {
    let eng = null; try { eng = require('./vmo-engine'); } catch { eng = null; }
    // 개선안 20261214234822_SELF: 호출 중 엔진이 꺼짐(창 종료) = 기록, collectLocal 없이 끝냄
    if (eng && eng.enabled()) { try { return await collectEngine(eng); } catch (e) { if (!eng.enabled()) return { closing: true, why: String(e.message || e).slice(0, 200) }; if (!(e && e.code === 'ENGINE_STOPPED')) errlog.note('orch-history', 'collect engine', e); /* 개선안 20261215235709_INC: stop() 거절은 기록 안 함 */ const st = await collectLocal(); if (st && typeof st === 'object') st.engineFail = String(e.message || e).slice(0, 200); return st; } }
  }
  return collectLocal();
}
async function collectLocal() {
  let ot = null; try { ot = require('./offthread'); } catch { ot = null; }
  if (!ot || !ot.enabled() || (opts.sessionDirs && opts.workerInTest !== true) || opts.inWorker) return collectHere(); // workerInTest = test/t_offthread.js
  if (busy) return { busy: true };
  busy = true; const pv = ot.plain(P()); let lagId = 0; try { lagId = require('./host-lag').begin('작업 이력 취합(worker 결과 받기)'); } catch { lagId = 0; }
  try {
    const st = await ot.call('history', { module: 'orch-history.js', fn: 'collectHere', args: [], events: true, init: { paths: pv, opts: Object.assign({ timer: false, inWorker: true, writeMd: opts.writeMd, refMs: opts.refMs }, opts.sessionDirs ? { sessionDirs: opts.sessionDirs } : {}) } }, {
      timeoutMs: 1800000,
      onEvent: m => { if (!m || m.type !== 'history') return; if (m.kind === 'progress') prog = { step: m.step, n: m.n, total: m.total, file: m.file }; if (m.kind === 'done') cacheEntries = null; for (const fn of listeners) { try { fn(m); } catch (e) { errlog.note('orch-history', 'listener', e); } } },
    });
    cacheEntries = null; return st;
  } catch (e) { errlog.note('orch-history', 'collect worker', e); say('error', { text: e.message }); return { error: e.message }; }
  finally { busy = false; prog = null; if (lagId) { try { require('./host-lag').end(lagId); } catch { /* 기록 모듈 없음 */ } } }
}
async function collectHere() {
  if (busy) return { busy: true };
  busy = true; const t0 = Date.now(); const st = { sources: {} }; if (opts.refMs) st.refMs = opts.refMs; // refMs = 최근 7일 집계 기준 시각(시험용)
  try {
    fs.mkdirSync(histDir(), { recursive: true });
    say('progress', prog = { step: '변경 기록', n: 0, total: 0 });
    const prs = new Map(); const rdPr = id => { if (!prs.has(id)) prs.set(id, readProposalDefault(id)); return prs.get(id); }; // 개선안 파일은 수집 1회에 1번만 읽음
    const cl = applyRecords(applyProposalKind(parseChangelog(readText(path.join(vmDir(), 'CHANGELOG.md'))), rdPr), readRecords(), rdPr);
    const mems = collectMemories(); const memBySession = {}; for (const m of mems) if (m.session) (memBySession[m.session] = memBySession[m.session] || []).push(m.name || m.file);
    const sessions = (await collectSessions(st)).map(r => sessionEntry(r, memBySession)).filter(Boolean);
    say('progress', prog = { step: 'VM 실행 이력', n: 0, total: 0 });
    const runs = collectRuns(); const clogs = collectClaudeLogs(); const vmo = collectVmo(); const baks = collectBaks(); const docs = collectDocs();
    const entries = [...cl, ...sessions, ...runs, ...clogs, ...vmo, ...docs];
    link(entries, baks);
    entries.sort((a, b) => `${b.date} ${b.time || ''}`.localeCompare(`${a.date} ${a.time || ''}`));
    st.sources = { changelog: cl.length, sessions: sessions.length, runs: runs.length, claudeLogs: clogs.length, vmo: vmo.length, baks: baks.length, memories: mems.length, docs: docs.length };
    buildStats(entries, baks, mems, st); st.sec = Math.round((Date.now() - t0) / 100) / 10;
    const f = path.join(histDir(), 'worklog.jsonl'); require('./fs-retry').writeFileSyncRetry(f + '.t', entries.map(e => JSON.stringify(e)).join('\n') + '\n', 'utf8'); replaceFile(f + '.t', f);
    writeJson(path.join(histDir(), 'stats.json'), st);
    if (opts.writeMd !== false && fs.existsSync(vmDir())) { try { const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(path.join(vmDir(), 'WORKLOG.md'), renderMd(entries, st), 'utf8'); /* 2026-11-26 WORKLOG.md 쓰기 UNKNOWN 6건/24시간 → 재시도 · 2026-12-04 개선안 20261204012035_SELF: 임시 파일 쓰고 바꾸기 */ st.md = 'tools/VibeManager/WORKLOG.md'; } catch (e) { errlog.note('orch-history', 'writeMd', e); } }
    cacheEntries = entries; cacheMs = Date.now();
    if (orchEv) { try { orchEv.init(P().vibeDir); orchEv.emit('history.collect', { total: entries.length, sec: st.sec, bytesRead: st.sessionBytesRead, sources: st.sources }); } catch { } }
    say('done', { stats: st }); return st;
  } catch (e) { errlog.note('orch-history', 'collect', e); say('error', { text: e.message }); return { error: e.message }; }
  finally { busy = false; prog = null; }
}

// ── 조회 ──
let cacheEntries = null; let cacheMs = 0;
function load() {
  const f = path.join(histDir(), 'worklog.jsonl'); let m = 0; try { m = fs.statSync(f).mtimeMs; } catch { return []; }
  if (cacheEntries && cacheMs >= m) return cacheEntries;
  const out = []; for (const ln of readText(f).split('\n')) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { } }
  cacheEntries = out; cacheMs = Date.now(); return out;
}
/** f = { from, to, area, kind, screen, q, vmOnly, limit } */
function list(f) {
  f = f || {}; const q = String(f.q || '').toLowerCase(); const kinds = f.kind ? String(f.kind).split(',') : null;
  const out = load().filter(e => (!f.from || e.date >= f.from) && (!f.to || e.date <= f.to) && (!f.area || e.area === f.area) && (!kinds || kinds.includes(e.kind)) && (!f.screen || (e.screens || []).includes(String(f.screen).toUpperCase()))
    && (!f.vmOnly || e.kind !== 'session' || e.vm) && (!q || `${e.title} ${(e.ask || []).join(' ')} ${(e.files || []).join(' ')}`.toLowerCase().includes(q)));
  return { total: out.length, items: out.slice(0, f.limit || 400) };
}
function get(id) { return load().find(e => e.id === id) || null; }
function stats() { return readJson(path.join(histDir(), 'stats.json'), null); }
function status() { return { busy, progress: prog, stats: stats(), auto: autoCfg() }; }

// ── 자동 수집(2026-11-20 사용자 지시: 이력 탭 '지금 수집' 옆 체크) — 값 = harness.json orch.historyAuto · 주기 orch.historyAutoMin(분, 기본 60, 최소 5) ──
const harnessFile = () => require('./vibe-ctx').harnessFileOf(P());
function autoCfg() { let o = {}; try { o = (readJson(harnessFile(), {}) || {}).orch || {}; } catch { o = {}; } return { on: o.historyAuto === true, min: Math.max(5, Number(o.historyAutoMin) || 60) }; }
/** harness.json orch 절의 historyAuto 값만 바꾼다(다른 줄은 그대로). 반환 { ok, on } 또는 { ok:false, why } */
function setAuto(on) {
  const f = harnessFile(); let s; try { s = fs.readFileSync(f, 'utf8'); } catch (e) { return { ok: false, why: e.message }; }
  const v = on ? 'true' : 'false'; const m = /"orch"\s*:\s*\{/.exec(s); if (!m) return { ok: false, why: 'harness.json 에 orch 절 없음' };
  const end = s.indexOf('}', m.index); const block = s.slice(m.index, end); let t;
  if (/"historyAuto"\s*:\s*(true|false)/.test(block)) t = s.slice(0, m.index) + block.replace(/("historyAuto"\s*:\s*)(true|false)/, `$1${v}`) + s.slice(end);
  else { const nl = s.includes('\r\n') ? '\r\n' : '\n'; t = s.slice(0, m.index + m[0].length) + `${nl}    "historyAuto": ${v},` + s.slice(m.index + m[0].length); }
  try { JSON.parse(t.replace(/^\uFEFF/, '')); require('./fs-retry').writeFileSyncRetry(f + '.tmp_hist', t, 'utf8'); replaceFile(f + '.tmp_hist', f); } catch (e) { try { fs.unlinkSync(f + '.tmp_hist'); } catch { /* 임시 파일 없음 */ } errlog.note('orch-history', 'setAuto', e); return { ok: false, why: e.message }; }
  return { ok: true, on: !!on };
}
let autoTimer = null;
/** 자동 수집이 켜져 있고 마지막 수집 뒤 주기가 지났으면 수집한다. 반환 = 수집 Promise 또는 null(끔 · 수집 중 · 주기 안) */
function autoTick() {
  try {
    if (!getPaths || busy) return null; const a = autoCfg(); if (!a.on) return null;
    const s = stats(); const last = (s && s.ms) || 0; if (last && Date.now() - last < a.min * 60000) return null;
    return collect().catch(e => { errlog.note('orch-history', 'autoCollect', e); return null; });
  } catch (e) { errlog.note('orch-history', 'autoTick', e); return null; }
}

// ── 주제별 정리(Claude · 읽기 전용) — 주(월요일 시작) 단위. 끝난 주는 결과 파일이 있으면 다시 부르지 않는다 ──
function weekOf(date) { const d = new Date(`${date}T00:00:00`); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; }
function weeks() {
  const by = {}; for (const e of load()) { if (!e.date || !(e.kind === 'change' || (e.kind === 'session' && e.vm) || e.kind === 'proposal')) continue; const w = weekOf(e.date); by[w] = (by[w] || 0) + 1; }
  const thisWeek = weekOf(localDT(Date.now()).date);
  return Object.keys(by).sort().reverse().map(w => { const s = readJson(path.join(histDir(), `summary_${w}.json`), null); return { week: w, count: by[w], done: !!s, at: s ? s.at : '', closed: w < thisWeek }; });
}
function summary(week) { return readJson(path.join(histDir(), `summary_${week}.json`), null); }
async function summarize(week, force) {
  const agent = require('./orch-agent'); const thisWeek = weekOf(localDT(Date.now()).date);
  const prev = summary(week); if (prev && !force && week < thisWeek) return { cached: true, summary: prev };
  const to = (() => { const d = new Date(`${week}T00:00:00`); d.setDate(d.getDate() + 6); return localDT(d.getTime()).date; })();
  const items = load().filter(e => e.date >= week && e.date <= to && (e.kind === 'change' || (e.kind === 'session' && e.vm) || e.kind === 'proposal' || e.kind === 'incident'));
  if (!items.length) return { empty: true };
  const brief = items.map(e => ({ id: e.id, kind: e.kind, date: e.date, time: e.time, area: e.area, title: e.title, ask: (e.ask || []).slice(0, e.kind === 'session' ? 25 : 3).map(a => a.slice(0, 220)), files: (e.files || []).slice(0, 10), unverified: (e.unverified || []).slice(0, 4), status: e.status }));
  const inF = path.join(histDir(), `summary_${week}.in.json`); writeJson(inF, brief);
  const rel = path.relative(P().root, inF).replace(/\\/g, '/');
  const prompt = [
    `VibeManager(VM) 작업 이력 ${week} ~ ${to} 주간 ${items.length}건을 주제별로 정리한다. 파일을 고치지 않는다(읽기 전용).`,
    `입력 파일: ${rel} (항목 = id, kind, date, area, title, ask(사용자 지시 원문), files, unverified).`,
    '할 일: ① 같은 목적의 항목을 주제로 묶는다 ② 주제마다 무엇을 왜 바꿨는지 2~3문장 ③ 같은 지시가 되풀이된 지점과 같은 곳을 여러 번 고친 지점을 찾는다 ④ 확인이 안 끝난 항목을 모은다.',
    '근거는 입력 파일의 id 만 쓴다. 입력에 없는 사실, 추측, 평가 문구를 쓰지 않는다. 문장은 개조식(~함, ~임)으로 쓰고 수식어를 넣지 않는다.',
    '마지막에 아래 JSON 1개만 ```json 블록으로 낸다.',
    '{"week":"<주 시작일>","topics":[{"title":"","summary":"","ids":["CL:..."],"files":[""]}],"repeats":[{"what":"","count":0,"ids":[""]}],"open":[{"what":"","id":""}]}',
  ].join('\n');
  const r = await agent.withLock(`history:${week}`, () => agent.runClaude(prompt, { permissionMode: 'default', allowedTools: 'Read,Glob,Grep', label: `이력 주제별 정리 ${week}` }));
  if (!r || r.busy) return { busy: true };
  const j = agent.lastJsonBlock(r.text || (r.result && r.result.result) || '');
  if (!j || !Array.isArray(j.topics)) { errlog.note('orch-history', 'summarize', `결과 JSON 없음 (exit ${r.code})`); return { error: `결과 JSON 없음 (exit ${r.code})`, log: r.log }; }
  const known = new Set(items.map(e => e.id)); for (const t of j.topics) t.ids = (t.ids || []).filter(id => known.has(id)); // 입력에 없는 id 는 버린다
  const out = { week, to, at: nowLocal(), items: items.length, costUsd: r.costUsd, sec: Math.round((r.ms || 0) / 1000), log: r.log, topics: j.topics.filter(t => t.ids.length), repeats: (j.repeats || []).slice(0, 30), open: (j.open || []).slice(0, 60) };
  writeJson(path.join(histDir(), `summary_${week}.json`), out); say('done', { summary: week }); return { summary: out };
}

function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
/** o = { paths: () => p, sessionDirs?: [폴더], writeMd?: false } */
function init(o) { getPaths = o.paths; opts = o || {}; cacheEntries = null; try { const p = P(); const rd = (p && p.rulesDir) || path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'rules'); const f = path.join(rd, 'open_text_rules.json'); if (fs.existsSync(f)) loadOpenRules(f); } catch { }if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } if (opts.timer !== false) { autoTimer = setInterval(autoTick, 60000); if (autoTimer.unref) autoTimer.unref(); } return true; }

module.exports = { _buildStats: buildStats, runsLogByDay,autoCfg, setAuto, autoTick, init, collect, collectHere, list, get, stats, status, weeks, summary, summarize, on, parseChangelog, applyProposalKind, fixKindOfProposal, changeKindOf, bqStemOf, applyRecords, readRecords, isUnverifiedSentence, openLine, openRules, loadOpenRules, fixKindOf, FIX_KINDS, redact, areaOf, weekOf, renderMd, KIND_KO };
