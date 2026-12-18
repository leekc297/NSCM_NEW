// 2026-11-19 VMO 자가진단 Q4~Q6: VM 자신의 보완 필요 지점을 찾는다 — 점검 항목 S1~S12(코드) → 사건 R12 → Claude 진단(읽기 전용) → 개선안(승인 뒤 반영).
//   S1 구문(VM JS) · S2 시험(test/run_all.js) · S3 저장소↔설치 폴더 내용 차이 · S4 정의 파일 정합(quick.json · steps.json · package.json · require)
//   S5 실행 오류(.vibe/orch/vm_errors.jsonl) · S6 변경 기록의 미확인 항목 원장 · S7 VMO 자기 상태 · S8 반영한 개선안의 재발
//   S9 반복 수정 지점(이력 원장) · S10 용량 · S11 고정 문구(doc_style.py) · S12 설정 정합 · S13 사용자 지적(user_checks.json · orch-usercheck.js, 2026-11-20)
//   주기: 가벼운 항목(S3 S5 S6 S7 S8 S9) = selfLightMin(10)분 · 무거운 항목(S1 S2 S4 S11 S12) = VM 파일이 바뀌고 selfSettleSec(120)초 조용할 때와 selfHeavyHours(24)시간마다 · S10 = 하루 1회
//   결과: .vibe/orch/selfcheck/result.json(최신) · history.jsonl(회차별) · unverified.json(미확인 원장 상태) · sync_log.jsonl(설치 폴더 동기화 기록)
//   상태 fail = 사건 R12 로 올린다(같은 항목은 풀릴 때까지 1건). warn = 자가진단 탭 표시만.
//   설치 폴더 동기화는 S1 · S2 · S4 가 지금 파일 상태로 통과했을 때만 자동으로 한다(selfAutoSync). 기록 문서(README.md, CHANGELOG.md, CONCEPT.md)는 조건 없이 바로 복사한다(2026-11-21). VM 코드 수정은 개선안 승인 뒤에만 한다.
'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
const propState = require('./orch-propstate'); // 새 반영 실패 판정(repairFailedNext)
const pt = require('./orch-proptarget'); // 개선안 20261130114449_SELF: 대상 경로 정리, 새 파일과 삭제 판정
const fs = require('fs');
const path = require('path');
const cp = require('./proc-registry').cp('orch-selfcheck');
const crypto = require('crypto');
const vm = require('vm');
const Module = require('module');
let errlog = { note() { return null; }, stats() { return []; } }; try { errlog = require('./orch-errlog'); } catch { }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { selfEnabled: true, selfLightMin: 10, selfIdleMin: 60, selfHeavyHours: 24, selfSettleSec: 120, selfErrRepeat: 3, selfErrWindowMin: 60, selfAutoSync: true, selfDiagEveryHours: 24, selfDiagOnFail: true, selfDiagGapMin: 60, selfLogBigGB: 1, selfLogGrowGBh: 2, selfUndefCheck: false, selfTestTimeoutSec: 900, selfStaleIncidentHours: 24, selfRepeatWatchHours: 24, proposalMaxPerDiag: 5, selfAutoApply: true, coreAutoApply: false, selfAutoApplyMaxPerDay: 0, selfAutoRetryMax: 2, selfDeleteMinDays: 7, selfRepairEnabled: true, selfRepairMaxDepth: 3, hotReload: true, autoRegistry: true, selfReloadRemindHours: 12, gatePropIdMaxHours: 6, gateFreeze: true, gateFpPoll: true, gateFpPollSec: 10, gateQuietSec: 20, gateQuietMaxSec: 300, s2BusyHold: true, s2BusyHoldMaxMin: 120 };
const NAMES = { S1: '구문', S2: '시험', S3: '설치본 차이', S4: '정의 정합', S5: '실행 오류', S6: '미확인 추적', S7: 'VMO 자기 상태', S8: '개선안 효과', S9: '반복 수정', S10: '용량', S11: '고정 문구', S12: '설정 정합', S13: '사용자 지적', S14: '개입 정확도', S15: '진단 사다리', S16: '검사기 판정 결함', S17: '토큰 낭비' };
const LIGHT = ['S3', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S13', 'S14', 'S15', 'S16', 'S17']; const HEAVY = ['S1', 'S2', 'S4', 'S11', 'S12']; const DAILY = ['S10']; // 2026-11-26 S10 도 가벼운 주기에 돎(하루 1회라 21:01 결과 32GB, 21:27 실제 50.9GB)
const BUNDLE_FILES = ['package.json', 'quick.json', 'steps.json', 'README.md', 'CHANGELOG.md', 'CONCEPT.md'];
const DOC_FILES = ['README.md', 'CHANGELOG.md', 'CONCEPT.md']; // 기록 문서. S3 차이는 S1, S2, S4 조건 없이 바로 설치 폴더로 복사(2026-11-21 REVIEW_3)
const READ_TOOLS = 'Skill,Read,Glob,Grep,Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(git status*),Bash(git diff*),Bash(git log*)'; // 주의: 허용 도구 문구에 '--' 로 시작하는 낱말을 넣지 않는다. 셸이 공백으로 나눠 claude CLI 가 옵션으로 읽는다(2026-11-19 21:47 실측: unknown option '--check' exit 1)

let lastBatchBook = 0; // 2026-12-10 실행 단계 BATCH JOB 점검(AI 없음) 마지막 시각
let getPaths = null; let opts = {}; let started = false; let timer = null; let running = null; let notifier = null; let reloadGate = null;
// 개선안 20261122130655_REVIEW_2: 반영 뒤 바로 다시 읽는 모듈. 2026-11-23 소스 확인 기준 = 모듈 안 상태(타이머, 구독자, init 으로 받은 값)가 없거나,
//   orch-ladder 처럼 상태가 getPaths 1개이고 호출하는 곳(orch-selfcheck.js ladderM, orch-vision.js ladderSummary, workbench.js orch:ladder)이 ready() 가 false 면 다시 init 하는 모듈만.
//   orch-improve, orch-vision, orch-history 는 타이머와 구독자를 쥐어 제외. recheck.js 는 extension.js 7줄이 함수를 꺼내 쥐어 제외. 나머지 .js 는 창 다시 로드 대상
// 개선안 20261217110857_SELF: 손 목록 대신 모듈 소스 첫 30줄의 '// vm-hot: plain'(상태 없음), '// vm-hot: reinit'(init 인자만 쥠) 표시로 정함.
//   12-17 vm_errors 970줄 = orch-usercheck.js 만 다시 읽고 표시 대상인 의존 orch-evkind.js 는 목록 밖이라 옛 판으로 남음
const HOT_MARK = /^\s*\/\/\s*vm-hot:\s*(plain|reinit)\b/m;
/** 소스 첫 30줄의 다시 읽기 표시. 반환 = 'plain' | 'reinit' | '' */
function hotKind(src) { const m = HOT_MARK.exec(String(src || '').split('\n').slice(0, 30).join('\n')); return m ? m[1] : ''; }
// 개선안 20261217111730_INC: 표시 없이 이름으로 다시 읽는 모듈. webview-kit.js 는 require 없음, 최상위 값은 상수(MD_BT, PARTS, OK_COLOR, GLASS_VARS, GLASS_REDUCE)뿐이라 상태 없음.
//   12-17 vm_errors 996줄 = 옛 kit script() 에 새 orchestra.js 가 부르는 kitDp 가 없어 'kitDp is not defined'
const HOT_NAMED = { 'webview-kit.js': 'plain' };
/** 표시 또는 이름 목록으로 정한 다시 읽기 종류 */
function hotKindOf(f, src) { return hotKind(src) || (src && HOT_NAMED[path.basename(String(f || ''))]) || ''; }
function hotKindFile(dir, f) { try { return hotKindOf(f, readText(path.join(dir, f))); } catch { return ''; } }
function hotScan(dir) {
  const out = { plain: [], reinit: [] }; let names = []; try { names = fs.readdirSync(dir).filter(n => /\.js$/i.test(n)).sort(); } catch { names = []; }
  for (const n of names) { let head = ''; try { const fd = fs.openSync(path.join(dir, n), 'r'); try { const b = Buffer.alloc(8192); head = b.toString('utf8', 0, fs.readSync(fd, b, 0, 8192, 0)); } finally { fs.closeSync(fd); } } catch { head = ''; } const k = hotKindOf(n, head); if (k) out[k].push(n); }
  return out;
}
const HOT_SCAN = hotScan(__dirname); // 설치본이 표시 붙기 전 판이면(표시 0개) 종전 손 목록을 씀
const HOT_MODULES = HOT_SCAN.plain.length || HOT_SCAN.reinit.length ? HOT_SCAN.plain : ['orch-ladder.js', 'orch-verify.js', 'orch-undo.js', 'orch-dict.js', 'prompt-relate.js', 'run-rule.js', 'orch-applyprompt.js', 'webview-kit.js']; // 개선안 20261217043756_INC: 반영 지시문 줄 모듈(표시 '// vm-hot: plain' 으로도 들어감)
// 개선안 20261126162524_SELF(L4 단계 원장 20261124000718_VISION 단계 6): 모듈 안 상태가 init 인자뿐인 점검 모듈은 다시 읽은 뒤 같은 인자로 다시 init 한다(효력 시각 = 반영 시각).
//   orch-usercheck.js 는 S13(이 파일 s13), orch-ladder.js, orch-vision.js, workbench.js 가 ready() 확인 없이 불러 HOT_MODULES 로는 못 넣었음. 타이머, 구독자 없음(2026-11-26 소스 확인).
//   이전 인자 = 옛 모듈 _initOpts(), 없으면 ready() 일 때 { paths: 이 파일 getPaths }. 옛 모듈 busy() 가 참이면(학습 중) 다시 읽지 않고 창 로드 대상
const HOT_REINIT = HOT_SCAN.plain.length || HOT_SCAN.reinit.length ? HOT_SCAN.reinit : ['orch-usercheck.js', 'orch-worklist.js'];
const hotAt = {};
// S-Z 10차(2026-11-26): 세션이 설치 폴더에 직접 복사한 분석 모듈은 syncInstalled 를 거치지 않아 다시 읽지 않았다(호스트 18:20 시작, orch-ladder.js 19:09 변경, 22:48 까지 옛 코드로 tick).
//   정기 점검 시작 때 HOT_MODULES, HOT_REINIT 중 이미 불러 둔 모듈의 파일 수정 시각이 이 모듈 로드 시각과 마지막 다시 읽은 시각보다 뒤면 다시 읽는다. 끄기 = orch.hotReloadStale false
const LOADED_MS = Date.now();
// 개선안 20261203065708_INC: 다시 읽을 소스가 부르는 './<이름>' 중 HOT 목록 밖 파일(창 다시 로드 전까지 옛 판). 12-03 03:00:05 orch-ladder.js 등 3개가 새 vibe-ctx.js 함수를 불러 같은 오류 75건
const isHot = f => HOT_MODULES.includes(f) || HOT_REINIT.includes(f);
/** 소스가 부르는 './<이름>' 파일 이름(.js) */
function depsOf(src) { const out = new Set(); const re = /require\(\s*['"]\.\/([\w.-]+?)(?:\.js)?['"]\s*\)/g; let m; while ((m = re.exec(String(src || '')))) out.add(`${m[1]}.js`); return [...out]; }
function coldDeps(src) { return depsOf(src).filter(n => !isHot(n)); }
// 개선안 20261213160613_INC: 부르는 모듈에 그 이름이 있는지 확인. 12-13 orch-usercheck.js 만 복사돼 설치본 orch-propstate.js 에 없는 isParked 를 부름(S13 오류)
/** 주석, 문자열, 정규식, 템플릿 글을 빈칸으로 바꾼 소스(길이 같음, 템플릿 ${} 안 코드는 남김) */
function maskCode(src) {
  const t = String(src || ''); const out = t.split(''); const n = t.length; const tpl = []; let depth = 0; let i = 0; let prev = ''; let word = '';
  const blank = (a, b) => { for (let k = a; k < b && k < n; k++) if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' '; };
  const inTpl = a => { let k = a; while (k < n && t[k] !== '`') { if (t[k] === '\\') { k += 2; continue; } if (t[k] === '$' && t[k + 1] === '{') { blank(a, k); tpl.push(depth); depth++; prev = '{'; word = ''; return k + 2; } k++; } blank(a, k); prev = '`'; word = ''; return k + 1; };
  while (i < n) {
    const c = t[i];
    if (c === '/' && t[i + 1] === '/') { let k = i; while (k < n && t[k] !== '\n') k++; blank(i, k); i = k; continue; }
    if (c === '/' && t[i + 1] === '*') { const e = t.indexOf('*/', i + 2); const k = e < 0 ? n : e + 2; blank(i, k); i = k; continue; }
    if (c === "'" || c === '"') { let k = i + 1; while (k < n && t[k] !== c && t[k] !== '\n') k += t[k] === '\\' ? 2 : 1; blank(i + 1, k); i = k + 1; prev = c; word = ''; continue; }
    if (c === '`') { i = inTpl(i + 1); continue; }
    if (c === '/' && (!prev || '(,=:[!&|?{;+-*%~^<>'.includes(prev) || /^(?:return|typeof|case|in|of|delete|void|throw|else|do|await|yield)$/.test(word))) {
      let k = i + 1; let cls = false; while (k < n && t[k] !== '\n' && (cls || t[k] !== '/')) { if (t[k] === '\\') k++; else if (t[k] === '[') cls = true; else if (t[k] === ']') cls = false; k++; }
      if (t[k] === '/') { blank(i + 1, k); i = k + 1; prev = ')'; word = ''; continue; }
    }
    if (c === '{') depth++;
    if (c === '}') { depth--; if (tpl.length && tpl[tpl.length - 1] === depth) { tpl.pop(); i = inTpl(i + 1); continue; } }
    if (/[\w$]/.test(c)) { word = i && /[\w$]/.test(t[i - 1]) ? word + c : c; prev = c; } else if (/\S/.test(c)) { word = ''; prev = c; }
    i++;
  }
  return out.join('');
}
/** 소스의 module.exports 이름(Set). 객체 글이 아니거나 펼침, 계산 이름이 있어 정적으로 못 읽으면 null */
function exportNames(src) {
  const t = String(src || ''); const m = maskCode(t); const names = new Set(); let x;
  if (/Object\.assign\(\s*(?:module\.)?exports\b/.test(m)) return null;
  const one = /(?<![\w$.])(?:module\.)?exports\.([A-Za-z_$][\w$]*)\s*=(?!=)/g; while ((x = one.exec(m))) names.add(x[1]);
  const all = [...m.matchAll(/(?<![\w$.])module\.exports\s*=(?!=)\s*/g)]; if (!all.length) return names.size ? names : null;
  const last = all[all.length - 1]; let i = last.index + last[0].length; if (m[i] !== '{') return null;
  const key = /\s*(?:(?:async\s+|get\s+|set\s+)(?=[\w$'"]))?\*?\s*(?:([A-Za-z_$][\w$]*)|(['"])\s*\2)/y; i++;
  for (;;) {
    while (i < m.length && /[\s,]/.test(m[i])) i++;
    if (i >= m.length) return null; if (m[i] === '}') break;
    key.lastIndex = i; x = key.exec(m); if (!x) return null;
    names.add(x[1] || t.slice(i, key.lastIndex).replace(/^[^'"]*['"]|['"]\s*$/g, '')); i = key.lastIndex;
    let d = 0; while (i < m.length) { const c = m[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) break; d--; } else if (c === ',' && !d) break; i++; }
  }
  return /^\s*(?:;|$|[\r\n])/.test(m.slice(i + 1, i + 200)) || !m.slice(i + 1).trim() ? names : null;
}
/** 소스가 부르는 './<모듈>' 의 이름. 반환 = Map(<모듈>.js → Set). const X = require 뒤 X.이름, require().이름, const { 이름 } = require */
function depCalls(src) {
  const t = String(src || ''); const m = maskCode(t); const out = new Map(); const re = /require\(\s*['"]\.\/([\w.-]+?)(?:\.js)?['"]\s*\)/g; let x;
  while ((x = re.exec(t))) {
    if (m[x.index] !== 'r') continue; // 주석, 문자열 안
    const f = `${x[1]}.js`; if (!out.has(f)) out.set(f, new Set()); const set = out.get(f);
    const dot = /^\s*\??\.\s*([A-Za-z_$][\w$]*)/.exec(m.slice(re.lastIndex, re.lastIndex + 200)); if (dot) { set.add(dot[1]); continue; }
    const head = m.slice(Math.max(0, x.index - 2000), x.index);
    const des = /\{([^{}]*)\}\s*=\s*$/.exec(head); if (des) { for (const p of des[1].split(',')) { const k = /^\s*([A-Za-z_$][\w$]*)/.exec(p); if (k) set.add(k[1]); } continue; }
    const v = /(?<![\w$.])([A-Za-z_$][\w$]*)\s*=\s*$/.exec(head); if (!v) continue;
    for (const y of m.matchAll(new RegExp(`(?<![\\w$.])${v[1].replace(/\$/g, '\\$&')}\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)`, 'g'))) set.add(y[1]);
  }
  return out;
}
/** src 가 부르는 이름 중 새 판(ref)에는 있고 쓰일 판(have)에는 없는 것. ref(f), have(f) = Set, null(정적으로 못 읽음), undefined(볼 필요 없음).
 *  지역 변수가 같은 이름을 가리는 오탐을 막으려고 새 판에도 없는 이름은 세지 않음. 반환 = { missing: [{ file, names }], unknown: [파일] } */
function missingCalls(src, ref, have) {
  const missing = [], unknown = [];
  for (const [f, calls] of depCalls(src)) {
    if (!calls.size) continue; const h = have(f); if (h === undefined) continue; const r = ref(f); if (r === undefined) continue;
    if (!h || !r) { unknown.push(f); continue; }
    const names = [...calls].filter(k => r.has(k) && !h.has(k)); if (names.length) missing.push({ file: f, names });
  }
  return { missing, unknown };
}
/** 실행 중 모듈(require.cache) 기준 missingCalls. HOT 목록 밖이고 이미 불러 둔 모듈만 봄. 새 판 = 실행 폴더 파일과 저장소 파일의 이름 합 */
function missingLive(src, dir) {
  const ref = f => { let repo = ''; try { repo = readText(path.join(vmDir(), f)); } catch { repo = ''; } const xs = [readText(path.join(dir, f)), repo].filter(Boolean).map(exportNames).filter(Boolean); return xs.length ? new Set(xs.flatMap(x => [...x])) : null; };
  const have = f => { if (isHot(f)) return undefined; let c = null; try { c = require.cache[require.resolve(path.join(dir, f))]; } catch { c = null; } if (!c) return undefined; const ex = c.exports; return ex && /^(?:object|function)$/.test(typeof ex) ? { has: k => k in ex } : null; };
  return missingCalls(src, ref, have);
}
const missWhy = (f, x) => `${f}: ${x.file}.${x.names.join(', ')} 없음, 창 로드 대기`;
const waitAsked = new Set(); // staleHot 이 미룬 파일의 창 로드 알림 요청을 한 번만
/** 반환 = 다시 읽을 파일 이름. o = { dir, since, wait }. wait 배열을 주면 부르는 함수가 없어 미룬 파일을 { file, why } 로 더함 */
function staleHot(o) {
  const dir = (o && o.dir) || __dirname; const since = (o && Number.isFinite(o.since)) ? o.since : LOADED_MS; const out = [];
  for (const f of [...HOT_MODULES, ...HOT_REINIT]) {
    const full = path.join(dir, f); let key = full; try { key = require.resolve(full); } catch { continue; }
    if (!require.cache[key]) continue;
    let mt = 0; try { mt = fs.statSync(full).mtimeMs; } catch { continue; }
    if (!(mt > Math.max(since, hotAt[f] || 0))) continue;
    const miss = missingLive(readText(full), dir).missing[0]; if (miss) { if (o && Array.isArray(o.wait)) o.wait.push({ file: f, why: missWhy(f, miss) }); continue; }
    // 부르는 HOT 목록 밖 파일이 since 뒤에 바뀌었으면 창 다시 로드 전까지 옛 판이라 같이 제외
    if (coldDeps(readText(full)).some(d => { try { return fs.statSync(path.join(dir, d)).mtimeMs > since; } catch { return false; } })) continue;
    out.push(f);
  }
  return out;
}
let lastFp = ''; let fpChangedAt = 0; let fpChecked = ''; let lastDiagMs = 0;
const listeners = new Set();

const P = () => getPaths();
const vmDir = () => opts.vmDir || path.join(P().root, 'tools', 'VibeManager');
const extDir = () => opts.extDir || P().extDir || '';
const selfDir = () => path.join(P().vibeDir, 'orch', 'selfcheck');
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const dayTag = () => { const d = new Date(); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`; };
const hmTag = () => { const d = new Date(); return `${two(d.getHours())}${two(d.getMinutes())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
function replaceFile(tmp, f) { for (let i = 0; i < 3; i++) { try { fs.renameSync(tmp, f); return; } catch (e) { if (i === 2 || !/EPERM|EBUSY|EACCES/.test(e.code || '')) { fs.copyFileSync(tmp, f); try { fs.unlinkSync(tmp); } catch { } return; } const t = Date.now() + 40 * (i + 1); while (Date.now() < t) { /* 짧게 기다림 */ } } } } // Windows 에서 다른 프로세스가 대상 파일을 잠깐 쥐면 rename 이 EPERM(2026-11-19 21:27 실측) → 재시도 뒤 복사
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', JSON.stringify(v, null, 1), 'utf8'); replaceFile(f + '.t', f); return true; } catch (e) { errlog.note('orch-selfcheck', 'writeJson', e); return false; } };
const readText = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const lsDir = d => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };
const sha = f => { try { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); } catch { return ''; } };
const hash = s => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 10);
const say = (kind, o) => { const m = Object.assign({ type: 'selfcheck', kind }, o || {}); for (const fn of listeners) { try { fn(m); } catch (e) { errlog.note('orch-selfcheck', 'listener', e); } } };
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); }
// 개선안 20261217032331_SELF: 아직 불러오지 않은 파일이 이미 불러 둔 옛 판 의존 모듈에 없는 함수를 부르면 불러오지 않음(12-16 23:48~12-17 03:19 orch-usercheck.js:531 오류 4건).
//   반환 = '' 또는 '창 로드 대기: <파일>: <의존>.<이름> 없음'. 이미 불러 둔 파일, 못 찾는 파일은 ''
function coldLoadWait(n, dir) {
  const d = dir || __dirname; let key = ''; try { key = require.resolve(path.join(d, path.basename(String(n || '')))); } catch { return ''; }
  if (require.cache[key]) return '';
  const miss = missingLive(readText(key), path.dirname(key)).missing[0];
  return miss ? `창 로드 대기: ${path.basename(key)}: ${miss.file}.${miss.names.join(', ')} 없음` : '';
}
/** 모듈 불러오기. 창 로드 대기면 null(errlog 1회, 창 다시 로드 알림 요청 1회). dir = 시험용 폴더 */
const modWait = {};
const mod = (n, dir) => {
  const why = coldLoadWait(n, dir);
  if (why) {
    modWait[n] = why;
    if (!waitAsked.has(why)) { waitAsked.add(why); errlog.note('orch-selfcheck', `require ${n}`, new Error(why)); if (reloadGate) { try { reloadGate.request([path.basename(why.split(': ')[1] || n)]); } catch (e) { errlog.note('orch-selfcheck', 'reloadGate', e); } } }
    return null;
  }
  delete modWait[n];
  try { return dir ? require(path.join(dir, n)) : require(`./${n}`); } catch (e) { errlog.note('orch-selfcheck', `require ${n}`, e); return null; }
};
function sh(cmd, args, o) {
  return new Promise(resolve => {
    let out = ''; let done = false; let poll = null; let stopped = ''; const fin = (code, extra) => { if (done) return; done = true; clearTimeout(t); clearInterval(poll); resolve(Object.assign({ code, out: out + (extra || '') }, stopped ? { stopped } : {})); };
    let child; try { child = cp.spawn(cmd, args, Object.assign({ cwd: P().root, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }) }, (o && o.spawn) || {})); } catch (e) { return resolve({ code: -1, out: e.message }); }
    const t = setTimeout(() => { try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }); } catch { } fin(-2, '\n[시간 초과]'); }, ((o && o.timeoutSec) || 120) * 1000);
    // o.stopIf() 가 사유를 돌려주면 프로세스 트리를 멈추고 stopped 에 사유를 남김(o.stopEverySec 초마다 봄). 5초 안에 끝나지 않으면 기다리지 않고 돌려줌
    if (o && o.stopIf) poll = setInterval(() => {
      let why = ''; try { why = o.stopIf(); } catch (e) { errlog.note('orch-selfcheck', 'stopIf', e); } if (!why || done) return;
      stopped = String(why); clearInterval(poll); setTimeout(() => fin(-3), 5000);
      try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }).on('error', e => errlog.note('orch-selfcheck', 'stopIf taskkill', e)); } catch (e) { errlog.note('orch-selfcheck', 'stopIf taskkill', e); }
    }, (o.stopEverySec || 10) * 1000);
    child.stdout.on('data', d => { out += d.toString('utf8'); if (out.length > 4e6) out = out.slice(-2e6); }); child.stderr.on('data', d => { out += d.toString('utf8'); });
    child.on('error', e => fin(-1, e.message)); child.on('close', code => fin(code));
    if ((lowPri || (o && o.low)) && child.pid) { try { require('os').setPriority(child.pid, require('os').constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { errlog.note('orch-selfcheck', 'lowPri', e); } } // 반영 게이트 = 백그라운드(아래 gateBg). Windows 는 손자 프로세스(시험 파일)도 같은 우선순위로 뜸
  });
}
const vmJsFiles = () => lsDir(vmDir()).filter(e => e.isFile() && /\.js$/.test(e.name)).map(e => e.name).sort();
const R = (id, items, info, skip) => ({ id, name: NAMES[id], status: skip ? 'skip' : items.some(x => x.level !== 'warn') ? 'fail' : items.length ? 'warn' : 'ok', count: items.length, items: items.slice(0, 60), info: info || {}, note: skip || '' });
const F = (what, detail, key, extra) => Object.assign({ level: 'fail', what, detail: String(detail || '').slice(0, 600), key: key || what }, extra || {});
const W = (what, detail, key, extra) => Object.assign(F(what, detail, key, extra), { level: 'warn' });

let hostLag = null; try { hostLag = require('./host-lag'); } catch { hostLag = null; } // 2026-12-03 멈춤 기록(host-lag.js): 이 작업 이름을 멈춘 구간 기록에 남김
const lag = (n, fn) => (hostLag ? hostLag.wrap(n, fn) : fn());
// ── S1 구문 ──
// 2026-12-03 사용자 지시(Extension Host 멈춤 해소): 검사 본체를 selfcheck-s1.js 로 옮김(내용 같음). 확장(offthread 켜짐)에서는 worker 가 돌리고 시험은 같은 스레드에서 돌림
// 개선안 20261209044359_INC: 반영 게이트 회차(o.undef true)는 설정과 상관없이 정의 안 된 이름 검사를 켬(12-08 workbench.js 주석에 묻힌 const cwd 가 게이트를 지나 12-09 04:27 자가진단에서야 잡힘)
async function s1(o) {
  const a = { vmDir: vmDir(), root: P().root, undef: (o && o.undef) || (opts.undefCheck != null ? !!opts.undefCheck : cfg().selfUndefCheck === true) };
  const ot = mod('offthread'); let r;
  if (ot && ot.enabled()) r = await ot.call('selfcheck', { module: 'selfcheck-s1.js', fn: 'scan', args: [a] }, { timeoutMs: 300000 });
  else r = require('./selfcheck-s1').scan(a);
  return R('S1', r.items.map(i => F(i.what, i.detail, i.key, { file: i.file })), { files: r.files, undef: r.undef, thread: ot && ot.enabled() ? 'worker' : '같은 스레드' });
}
// ── S2 시험 ──
// 개선안 20261210164625_INC: w = { fp, ext, sec } 이면 시험 도중 지문을 sec 초마다 비교하고, 바뀌면 시험을 멈춤(상태 skip, info.stopped = 바뀐 이유)
// 개선안 20261210170823_INC: 시험 도중 VM .js 나 시험 파일이 바뀌고 실패가 있으면 실패한 시험만 바뀐 소스로 1번 다시 돌린 결과로 판정. 바뀐 파일, 수정 시각, 재실행 결과 = info.editedDuringRun
// 개선안 20261212213649_SELF: fz = vm-freeze.js make() 결과. 있으면 사본 폴더의 시험을 돌림(사본 안 소스는 바뀌지 않아 지문 감시와 바뀐 소스 재실행을 하지 않음)
const s2Dir = fz => (fz && fz.dir) || vmDir();
/** 사본에서 돌 때 시험 소요 기록(오래 걸린 시험 먼저 시작)은 저장소 폴더 이름으로 이어 쓰고, 현재 폴더와 VIBE_PROJECT(있을 때)는 사본 루트로 넘김(vibe-ctx 가 이 둘에서 프로젝트 루트를 찾음) */
const s2Env = fz => (fz ? { spawn: { cwd: fz.root, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', VM_TEST_MS_DIR: path.resolve(vmDir()) }, process.env.VIBE_PROJECT ? { VIBE_PROJECT: fz.root } : {}) } } : {});
async function s2(w, fz) {
  const runner = path.join(s2Dir(fz), 'test', 'run_all.js'); if (!fs.existsSync(runner)) return R('S2', [], {}, 'test/run_all.js 없음');
  const js0 = fz ? null : jsMap();
  // 개선안 20261216020630_INC: 읽기 표(s2_ext_deps.json)가 없거나 지금 VM 지문과 다르면 이번 전체 실행에 --trace 를 붙여 표를 다시 만듦
  const fpS = fingerprint(); const dp = readJson(depsFile(), null); const tOut = cfg().s2ExtDeps !== false && !(dp && dp.fp === fpS) ? path.join(selfDir(), 's2_ext_deps.tmp.json') : null;
  const r = await sh(process.env.VIBE_NODE || 'node', [runner, s2Dir(fz), '--json', ...(tOut ? ['--trace', tOut] : [])], Object.assign({ timeoutSec: cfg().selfTestTimeoutSec }, s2Env(fz), w ?{ stopEverySec: w.sec, stopIf: () => s2StopWhy(w) } : {}));
  if (tOut) { try { const tb = !r.stopped ? readJson(tOut, null) : null; if (tb && tb.tests && Object.keys(tb.tests).length && fingerprint() === fpS) writeJson(depsFile(), Object.assign(tb, { fp: fpS })); fs.rmSync(tOut, { force: true }); } catch (e) { errlog.note('orch-selfcheck', 's2ExtDeps', e); } }
  if (r.stopped) return R('S2', [], { stopped: r.stopped }, `시험 도중 멈춤(${r.stopped})`);
  const ln = r.out.split(/\r?\n/).reverse().find(l => l.startsWith('RESULT ')); let j = null; try { j = ln ? JSON.parse(ln.slice(7)) : null; } catch { }
  if (!j) return R('S2', [F('시험 실행기 결과 없음', `exit ${r.code} · ${r.out.slice(-400)}`, 'S2|runner')], {});
  const edited = fz ? null : await s2Recheck(j, js0);
  const items = j.files.filter(x => !x.ok).map(x => F(`${x.file} 실패`, x.again || `exit ${x.code} · PASS ${x.pass} · FAIL ${x.fail} · ${x.failLines.join(' / ') || x.last}`, `S2|${x.file}`, { file: x.file }));
  // 2026-11-26 20:34 개선안 반영 게이트 S1·S2·S4 4021초(평소 S2 280초): 파일별 시간이 남지 않아 원인 미확인. 오래 걸린 시험 5개와 120초 넘은 시험을 남김
  const slow = j.files.filter(x => x.ms != null).sort((a, b) => b.ms - a.ms).slice(0, 5).map(x => ({ file: x.file, sec: Math.round(x.ms / 100) / 10 }));
  for (const x of slow) if (x.sec > 120) items.push(W(`${x.file} ${x.sec}초`, `시험 1개가 120초 넘음 · 전체 ${j.sec}초`, `S2|slow|${x.file}`, { file: x.file }));
  // 개선안 20261209072450_SELF: 동시 실행에서만 실패한 시험(parRerun)을 원장에 쌓고 7일 안 2번 이상이면 진단 항목(W). 판정(ok, 게이트)은 그대로
  flakyNote((j.parRerun || []).map(p => ({ file: p.file, first: ((p.first && p.first.failLines) || [])[0] || `종료 코드 ${p.first && p.first.code}`, src: 's2' })));
  items.push(...flakyItems());
  return R('S2', items, { ...(edited ? { editedDuringRun: edited } : {}), files: j.files.length, ok: j.files.filter(x => x.ok).length, pass: j.pass, fail: j.fail, sec: j.sec, parRerun: (j.parRerun || []).map(p => p.file), skipped: j.skipped, slow });
}
/** VM 폴더 .js 와 test/*.js 의 크기:수정 시각 표. 최대 수정 시각 1개로 보면 옛 수정 시각을 유지하는 사본 복원을 놓쳐 파일마다 비교함 */
const jsMap = () => Object.fromEntries(Object.entries(fpMap()).filter(([f]) => /\.js$/.test(f)));
/** j = run_all.js 결과, js0 = 시험 시작 때 jsMap(). 도중에 바뀐 파일과 실패가 같이 있으면 실패한 시험을 다시 돌려 j 를 고침(통과 = ok, 실패 = again 에 다시 잰 내용).
 *  재실행 결과를 못 얻으면 j 는 그대로. 반환 = [{ file, at, rerun }], 다시 돌리지 않았으면 null */
async function s2Recheck(j, js0) {
  const bad = j.files.filter(x => !x.ok); if (!bad.length) return null;
  const moved = extDiff(js0, jsMap(), 20); if (!moved.length) return null;
  const at = f => { try { return nowLocal(fs.statSync(path.join(vmDir(), f)).mtimeMs); } catch { return '삭제됨'; } }; const rows = moved.map(f => ({ file: f, at: at(f) }));
  const rr = await rerunTests(bad.map(x => x.file), { live: true }); let rerun = '결과 없음';
  if (rr) {
    rerun = {};
    for (const x of bad) {
      const i = rr.failed.indexOf(x.file); rerun[x.file] = i < 0 ? '통과' : '실패';
      if (i < 0) { x.ok = true; j.fail -= x.fail || 0; } else x.again = rr.keyText[i].replace(`S2 ${x.file} 실패: `, '');
    }
  }
  return rows.map(x => Object.assign(x, { rerun }));
}
// 흔들리는 시험 원장(.vibe/orch/selfcheck/flaky_tests.jsonl). 줄 = { at, ms, file, first, src: 's2'|'gate', id }. 쓸 때 30일 지난 줄을 지움
const FLAKY_KEEP_DAYS = 30; const FLAKY_WIN_DAYS = 7; const FLAKY_MIN = 2;
const flakyFile = () => path.join(selfDir(), 'flaky_tests.jsonl');
function flakyRead() { return readText(flakyFile()).split(/\r?\n/).map(l => { try { return l.trim() ? JSON.parse(l) : null; } catch { return null; } }).filter(x => x && x.file); }
/** rows = [{ file, first, src, id }]. 반환 = 쓴 줄 수(새 줄). now = 시험용 시각(ms) */
function flakyNote(rows, now) {
  const t = Number.isFinite(now) ? now : Date.now(); const add = (rows || []).filter(r => r && /^t_[\w.-]+\.js$/.test(String(r.file || '')));
  const old = flakyRead(); const keep = old.filter(x => Number(x.ms) >= t - FLAKY_KEEP_DAYS * 86400000);
  if (!add.length && keep.length === old.length) return 0;
  const lines = [...keep, ...add.map(r => ({ at: nowLocal(t), ms: t, file: r.file, first: String(r.first || '').slice(0, 300), src: r.src || 's2', id: r.id ? String(r.id).slice(0, 200) : undefined }))];
  try { fs.mkdirSync(selfDir(), { recursive: true }); const f = flakyFile(); require('./fs-retry').writeFileSyncRetry(f + '.t', lines.map(x => JSON.stringify(x)).join('\n') + (lines.length ? '\n' : ''), 'utf8'); replaceFile(f + '.t', f); } catch (e) { errlog.note('orch-selfcheck', 'flakyNote', e); return 0; }
  return add.length;
}
/** 7일 안 같은 시험 파일이 2번 이상 흔들렸으면 W 항목(키 S2|flaky|<파일>) */
function flakyItems(now) {
  const t = Number.isFinite(now) ? now : Date.now(); const by = new Map();
  for (const x of flakyRead()) { if (!(Number(x.ms) >= t - FLAKY_WIN_DAYS * 86400000)) continue; if (!by.has(x.file)) by.set(x.file, []); by.get(x.file).push(x); }
  const out = [];
  for (const [file, xs] of by) {
    if (xs.length < FLAKY_MIN) continue; xs.sort((a, b) => a.ms - b.ms);
    const firsts = [...new Set(xs.map(x => x.first).filter(Boolean))].slice(0, 2);
    out.push(W(`S2 ${file} 동시 실행에서 흔들림 ${xs.length}회`, `${FLAKY_WIN_DAYS}일 안 ${xs.length}회(${[...new Set(xs.map(x => x.src))].join(', ')}) · 첫 실패 ${firsts.join(' / ') || '미기록'} · 마지막 ${xs[xs.length - 1].at}`, `S2|flaky|${file}`, { file, flaky: true }));
  }
  return out;
}
/** S2 결과가 통과이거나 경고가 흔들리는 시험 원장 항목뿐이면 참(재사용, 설치 폴더 동기화 조건이 원장 항목 때문에 바뀌지 않게) */
const s2Pass = s => !!s && (s.status === 'ok' || (s.status === 'warn' && (s.items || []).every(x => x.flaky)));
// 개선안 20261201160652_VISION_2: 반영 뒤 게이트에서 시험만 실패했을 때 실패한 시험 파일만 다시 실행(12-01 전체 게이트 다시 실행 4회 합계 1501초).
//   같은 실행기(run_all.js --only), 같은 제한 시간. 항목 이름과 키는 s2() 와 같음(S2 <파일> 실패, S2|<파일>). 결과를 못 얻거나 요청한 파일이 결과에 없으면 null(호출 쪽이 전체 게이트를 다시 실행)
/** 고정 사본을 만듦. 끔(orch.gateFreeze false)이거나 시험 실행기가 없거나 만들지 못하면 null(종전 방식). 못 만든 사유는 이벤트 selfcheck.livemove 에 남김 */
async function freezeMake(propId) {
  if (cfg().gateFreeze === false || !fs.existsSync(path.join(vmDir(), 'test', 'run_all.js'))) return null; const m = mod('vm-freeze'); let r;
  try { r = m ? await m.make({ root: P().root, vmDir: vmDir(), fpMap, waitQuiet, base: opts.freezeBase }) : { ok: false, why: 'vm-freeze.js 없음' }; } catch (e) { errlog.note('orch-selfcheck', 'freezeMake', e); r = { ok: false, why: e.message }; }
  if (r.ok) return r; liveMove([], propId, `사본 못 만듦, 저장소 폴더에서 잼: ${r.why}`); return null;
}
async function freezeDrop(fz) { if (!fz) return; try { const r = await mod('vm-freeze').remove(fz); if (!r.ok) errlog.note('orch-selfcheck', 'freezeDrop', new Error(r.why)); } catch (e) { errlog.note('orch-selfcheck', 'freezeDrop', e); } }
function liveMove(files, propId, why) { if (!orchEv) return; try { orchEv.init(P().vibeDir); orchEv.emit('selfcheck.livemove', { files, propId: String(propId || ''), why: String(why || '').slice(0, 300) }); } catch (e) { errlog.note('orch-selfcheck', 'liveMove', e); } }
/** o.live = 사본을 만들지 않고 저장소 폴더에서 돌림(사본을 못 만든 회차의 재실행) */
async function rerunTests(files, o) {
  const list = [...new Set((files || []).filter(f => /^t_[\w.-]+\.js$/.test(f)))]; if (!list.length) return null;
  if (!fs.existsSync(path.join(vmDir(), 'test', 'run_all.js'))) return null;
  const t0 = Date.now(); const fz = o && o.live ? null : await freezeMake(''); const runner = path.join(s2Dir(fz), 'test', 'run_all.js');
  let r = null; try { r = await sh(process.env.VIBE_NODE || 'node', [runner, s2Dir(fz), '--json', '--only', list.map(f => f.replace(/\.js$/, '')).join(',')], Object.assign({ low: gateBg('개선안 반영 게이트'), timeoutSec: cfg().selfTestTimeoutSec }, s2Env(fz))); } catch { return null; } finally { await freezeDrop(fz); }
  const ln = String((r && r.out) || '').split(/\r?\n/).reverse().find(l => l.startsWith('RESULT ')); let j = null; try { j = ln ? JSON.parse(ln.slice(7)) : null; } catch { }
  if (!j || !Array.isArray(j.files) || list.some(f => !j.files.some(x => x.file === f))) return null;
  const fails = j.files.filter(x => !x.ok && !x.removed);
  const keyText = fails.map(x => `S2 ${x.file} 실패: exit ${x.code} · PASS ${x.pass} · FAIL ${x.fail} · ${x.failLines.join(' / ') || x.last}`.slice(0, 300));
  return { ok: !fails.length, files: list, failed: fails.map(x => x.file), detailKeys: fails.map(x => `S2|${x.file}`), keyText, sec: Math.round((Date.now() - t0) / 100) / 10 };
}
// 개선안 20261216020630_INC: 게이트 시험이 VM 밖 파일 변경으로만 무효가 되면 그 파일을 읽는 시험만 다시 실행.
//   종전 = VM 밖 파일 1개만 바뀌어도 시험 전체를 다시 실행(events.jsonl 7522 23초 + 대기 35.8초, 7526 175초 + 대기 20.5초). 표 = run_all.js --trace 가 남긴 시험별 읽은 파일
function depsFile() { return path.join(selfDir(), 's2_ext_deps.json'); }
/** extFp 표 항목 이름 → 저장소 기준 경로. dir = 폴더 항목(아래 파일을 읽은 시험이 대상). 모르는 항목 = null(전체 다시 실행) */
function extKeyPath(k) {
  if (k === 'cl') return { p: 'tools/VibeManager/CHANGELOG.md' };
  if (k === 'fx') return { p: 'tools/VibeManager/test/fixtures', dir: true };
  if (k.startsWith('fx/')) return { p: `tools/VibeManager/test/fixtures/${k.slice(3)}` };
  if (k.startsWith('vm/')) return { p: `tools/VibeManager/${k.slice(3)}` };
  if (k.startsWith('pkg/')) return { p: `_artifacts/_deploy_packages/${k.slice(4)}`, dir: true };
  { let ef = EXT_FILES, ed = EXT_DIRS; try { ef = projRoots(EXT_FILES); ed = projRoots(EXT_DIRS); } catch { /* 목록 그대로 */ } if (ef.includes(k) || ed.some(d => k.startsWith(`${d}/`))) return { p: k }; }
  return null;
}
/** a, b = extFp 표(앞, 지금). deps = 읽기 표, fp = 시험을 잰 VM 지문. 반환 { full: 사유 } 또는 { tests: [다시 실행할 시험], keys: [바뀐 항목] } */
function extRerunPlan(a, b, deps, fp) {
  if (!a || !b) return { full: '비교 자료 없음' };
  if (!deps || !deps.tests || !Object.keys(deps.tests).length) return { full: '시험별 VM 밖 읽기 표 없음' };
  if (fp != null && deps.fp !== fp) return { full: '읽기 표 낡음(VM 파일 지문 다름)' };
  const L = s => String(s).toLowerCase(); const keys = extDiff(a, b, Infinity); const tests = new Set();
  const T = Object.entries(deps.tests).map(([t, d]) => [t, (d.files || []).map(L), (d.dirs || []).map(L)]);
  for (const k of keys) {
    const kp = extKeyPath(k); if (!kp) return { full: `표에 없는 항목 ${k}`, keys };
    const p = L(kp.p); const parent = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''; const addDel = !(k in a) || !(k in b);
    for (const [t, fs1, ds] of T) {
      if (addDel && ds.includes(parent)) return { full: `폴더 목록을 읽는 시험 ${t} 의 폴더 안 파일 추가 또는 삭제(${k})`, keys };
      const hit = kp.dir ? fs1.some(f => f === p || f.startsWith(`${p}/`)) || ds.some(d => d === p || d.startsWith(`${p}/`)) : fs1.includes(p);
      if (hit) tests.add(t);
    }
  }
  return { tests: [...tests].sort(), keys };
}
/** 시험 도중 멈춤 판정. VM 파일 변경은 종전대로 멈춤. VM 밖 변경은 읽기 표로 고를 수 없을 때만 멈춤(고를 수 있으면 끝난 뒤 s2ExtPatch 가 그 시험만 다시 실행) */
function s2StopWhy(w) {
  const m = fpMap(); if (w.fp !== fpOf(m)) return w.map ? vmWhy(w.map, m) : 'VM 파일 변경';
  if (!w.ext) return ''; const e = extFp({ map: true }); if (!e.fp || e.fp === w.ext) return '';
  if (!w.extMap || cfg().s2ExtDeps === false) return 'VM 밖 파일 변경';
  return extRerunPlan(w.extMap, e.map, readJson(depsFile(), null), w.fp).full ? 'VM 밖 파일 변경' : '';
}
/** s = 저장된 S2 결과, a = 그 S2 시작 때 extFp 표, now = extFp({ map: true }), fp = S2 를 잰 VM 지문.
 *  바뀐 VM 밖 파일을 읽는 시험만 다시 실행해 그 시험 항목만 바꾼 S2 를 돌려줌(extFp = now.fp). 전체 다시 실행이 필요하면 null */
async function s2ExtPatch(s, a, now, fp) {
  if (cfg().s2ExtDeps === false || !s || !now || !now.map || !now.fp || s.status === 'skip' || (s.info && s.info.stopped)) return null;
  const plan = extRerunPlan(a, now.map, readJson(depsFile(), null), fp); if (plan.full) return null;
  const t0 = Date.now(); let rr = null;
  if (plan.tests.length) { rr = await rerunTests(plan.tests); if (!rr) return null; }
  if (fingerprint() !== fp || extFp() !== now.fp) return null; // 다시 실행 도중 또 바뀜
  const set = new Set(plan.tests.map(t => `S2|${t}`)); const items = (s.items || []).filter(x => !set.has(x.key));
  if (rr) rr.failed.forEach((f, i) => items.push(F(`${f} 실패`, rr.keyText[i].replace(`S2 ${f} 실패: `, ''), `S2|${f}`, { file: f })));
  const bad = new Set(items.filter(x => x.level !== 'warn' && x.file).map(x => x.file));
  const info = Object.assign({}, s.info, { extRerun: { at: nowLocal(), keys: plan.keys.slice(0, 20), tests: plan.tests, failed: rr ? rr.failed : [], sec: Math.round((Date.now() - t0) / 100) / 10 } });
  if (Number.isFinite(info.files)) info.ok = info.files - bad.size;
  return Object.assign(R('S2', items, info), { at: s.at, ms: s.ms, fp: s.fp, extFp: now.fp });
}
// ── S3 저장소 ↔ 설치 폴더 ──
function bundleList() { const out = [...vmJsFiles(), ...BUNDLE_FILES.filter(f => fs.existsSync(path.join(vmDir(), f)))]; for (const e of lsDir(path.join(vmDir(), 'media'))) if (e.isFile() && !/\.bak_/.test(e.name)) out.push(`media/${e.name}`); return out; }
function diffInstalled() {
  const ed = extDir(); if (!ed || !fs.existsSync(ed)) return { skip: '설치 폴더 없음' }; if (path.resolve(ed).toLowerCase() === path.resolve(vmDir()).toLowerCase()) return { skip: '저장소 폴더에서 실행 중(개발 모드)' };
  const diff = [], missing = []; const list = bundleList();
  for (const f of list) { const a = sha(path.join(vmDir(), f)); const b = sha(path.join(ed, f)); if (!b) missing.push(f); else if (a !== b) diff.push(f); }
  return { diff, missing, total: list.length };
}
function s3() {
  const d = diffInstalled(); if (d.skip) return R('S3', [], {}, d.skip);
  const st = f => { try { const s = fs.statSync(f); return `${s.size}바이트 ${dfmt.fmtDT(s.mtimeMs)}`; } catch { return '없음'; } };
  const items = [...d.diff.map(f => F(`${f} 내용 다름`, `저장소 ${st(path.join(vmDir(), f))} / 설치본 ${st(path.join(extDir(), f))}`, `S3|${f}`, { file: f })), ...d.missing.map(f => F(`${f} 설치본에 없음`, `저장소 ${st(path.join(vmDir(), f))}`, `S3|${f}`, { file: f }))];
  return R('S3', items, { compared: d.total, diff: d.diff.length, missing: d.missing.length });
}
/** 복사 순서와 함께 복사할 모듈(개선안 20261213160613_INC). want 의 파일이 부르는 이름이 설치본 모듈에 없으면 그 모듈을 앞에 더함(더한 파일도 되풀이).
 *  diff = 저장소와 다른 파일 전체. 반환 = { order, deps: [{ file, names, by }], unknown: ['<파일>: <모듈>'], need: Map(파일 → 먼저 복사할 모듈) } */
function syncPlan(want, diff) {
  const can = new Set(diff); const asked = new Set(want); const seen = new Set(); const order = [], deps = [], unknown = []; const need = new Map(); const memo = new Map();
  const names = full => { if (!memo.has(full)) memo.set(full, fs.existsSync(full) ? exportNames(readText(full)) : new Set()); return memo.get(full); };
  const visit = f => {
    if (seen.has(f)) return; seen.add(f);
    if (/^[^/]+\.js$/i.test(f)) {
      const r = missingCalls(readText(path.join(vmDir(), f)), y => names(path.join(vmDir(), y)), y => (can.has(y) ? names(path.join(extDir(), y)) : undefined));
      for (const y of r.unknown) if (!asked.has(y)) unknown.push(`${f}: ${y}`);
      need.set(f, r.missing.map(x => x.file));
      for (const x of r.missing) { if (!asked.has(x.file) && !seen.has(x.file)) { visit(x.file); deps.push({ file: x.file, names: x.names, by: f }); } else visit(x.file); }
    }
    order.push(f);
  };
  want.forEach(visit); return { order, deps, unknown, need };
}
/** 저장소 → 설치 폴더 복사. 설치본의 종전 파일은 <파일>.bak_<yyyymmdd>_<tag> 로 남긴다. files 를 주면 그 파일과, 그 파일이 부르는 함수가 설치본에 없는 모듈(deps)만 */
function syncInstalled(by, tag, files) {
  const d = diffInstalled(); if (d.skip) return { ok: false, why: d.skip };
  const want = [...d.diff, ...d.missing].filter(f => !files || files.includes(f)); const copied = [], fail = []; const t = tag || `sync${hmTag()}`;
  const plan = syncPlan(want, [...d.diff, ...d.missing]); const added = new Set(plan.deps.map(x => x.file)); const bad = new Set();
  for (const f of plan.order) { const from = path.join(vmDir(), f); const to = path.join(extDir(), f);
    const stop = (plan.need.get(f) || []).find(y => bad.has(y)); if (stop) { bad.add(f); fail.push(`${f}: ${stop} 복사 실패라 미룸`); continue; }
    if (added.has(f)) { try { new vm.Script(Module.wrap(readText(from).replace(/^#!.*/, '')), { filename: f }); } catch (e) { bad.add(f); fail.push(`${f}: ${e.message}`); continue; } }
    try { fs.mkdirSync(path.dirname(to), { recursive: true }); if (fs.existsSync(to)) fs.copyFileSync(to, `${to}.bak_${dayTag()}_${t}`); fs.copyFileSync(from, to); copied.push(f); } catch (e) { bad.add(f); fail.push(`${f}: ${e.message}`); errlog.note('orch-selfcheck', 'syncInstalled', e); } }
  const rec = { at: nowLocal(), by: by || 'VMO', tag: `${dayTag()}_${t}`, copied, fail }; if (plan.deps.length) rec.deps = plan.deps; if (plan.unknown.length) rec.depsUnknown = plan.unknown;
  try { fs.mkdirSync(selfDir(), { recursive: true }); fs.appendFileSync(path.join(selfDir(), 'sync_log.jsonl'), JSON.stringify(rec) + '\n', 'utf8'); } catch { }
  if (orchEv && copied.length) { try { orchEv.emit('selfcheck.sync', { copied: copied.length, files: copied.slice(0, 20), by: rec.by }); } catch { } }
  return Object.assign({ ok: !fail.length }, rec);
}
/** 개선안 20261122130655_REVIEW_2: 복사한 파일 중 HOT_MODULES 는 이 프로세스에서 다시 읽는다(o.dir = 실행 중 모듈 폴더, 기본 __dirname).
 *  먼저 불러 둔 exports 객체를 그대로 두고 내용만 새 함수로 바꿔 require 해 둔 참조도 새 함수를 부른다. 구문 오류, 읽기 실패 = 기존 모듈 유지, 창 로드 대상.
 *  반환 = { hot: 다시 읽은 파일, reload: 창 다시 로드가 필요한 .js, fail: 실패 사유 } */
function hotReload(files, o) {
  const dir = (o && o.dir) || __dirname; const hot = [], reload = [], fail = [], unknown = [];
  const given = [...new Set((files || []).map(x => String(x).replace(/\\/g, '/')))];
  // 개선안 20261217110857_SELF: 다시 읽을 파일의 './<이름>' 의존 중 불러 둔 뒤 바뀌었고 표시가 있는 모듈을 같은 묶음에 넣고 의존 먼저 순서로 다시 읽음
  const since = (o && Number.isFinite(o.since)) ? o.since : LOADED_MS;
  const loaded = d => { try { return !!require.cache[require.resolve(path.join(dir, d))]; } catch { return false; } };
  const changed = d => { try { return fs.statSync(path.join(dir, d)).mtimeMs > Math.max(since, hotAt[d] || 0); } catch { return false; } };
  const list = []; const seen = new Set(); const deps = [];
  const visit = f => {
    if (seen.has(f)) return; seen.add(f);
    if (/\.js$/i.test(f) && hotKindFile(dir, f)) {
      for (const d of depsOf(readText(path.join(dir, f)))) {
        if (seen.has(d) || !hotKindFile(dir, d)) continue;
        if (given.includes(d)) visit(d); else if (loaded(d) && changed(d)) { visit(d); deps.push(d); }
      }
    }
    list.push(f);
  };
  for (const f of given) visit(f);
  for (const f of list) {
    if (!/\.js$/i.test(f)) continue;
    const full = path.join(dir, f); const src = readText(full); const kind = hotKindOf(f, src);
    if (!src && isHot(f)) { fail.push(`${f}: 파일 없음`); reload.push(f); continue; }
    if (!kind) { reload.push(f); continue; }
    const reinit = kind === 'reinit';
    try { new vm.Script(Module.wrap(src.replace(/^#!.*/, '')), { filename: f }); } catch (e) { fail.push(`${f}: ${e.message}`); reload.push(f); continue; }
    // 개선안 20261203065708_INC: 같은 묶음에서 창 로드로 미룬 파일(표시 없음, 다시 읽기 실패)을 부르면 새 함수가 옛 판에 없어 오류. 같이 미룸
    const waitDep = depsOf(src).find(d => list.includes(d) && (!hotKindFile(dir, d) || reload.includes(d)));
    if (waitDep) { fail.push(`${f}: ${waitDep} 창 로드 대기라 미룸`); reload.push(f); continue; }
    const live = missingLive(src, dir); if (live.unknown.length) unknown.push(`${f}: ${live.unknown.join(', ')}`);
    if (live.missing.length) { fail.push(missWhy(f, live.missing[0])); reload.push(f); continue; }
    // 표시 없는 의존을 불러 둔 뒤 파일이 바뀌었으면 창 다시 로드 전까지 옛 판이라 같이 미룸(staleHot 과 같은 기준)
    const coldDep = depsOf(src).find(d => !hotKindFile(dir, d) && loaded(d) && changed(d));
    if (coldDep) { fail.push(`${f}: ${coldDep} 바뀜, 창 로드 대기`); reload.push(f); continue; }
    let key = full; try { key = require.resolve(full); } catch { }
    const old = require.cache[key];
    let prior = null; // HOT_REINIT: 다시 init 할 이전 인자
    if (old && reinit) {
      const ox = old.exports || {}; let busyNow = false; try { busyNow = typeof ox.busy === 'function' && !!ox.busy(); } catch { busyNow = false; }
      if (busyNow) { fail.push(`${f}: 작업 중이라 다시 읽지 않음`); reload.push(f); continue; }
      try { prior = typeof ox._initOpts === 'function' ? ox._initOpts() : null; } catch { prior = null; }
      if (!prior) { let rd = false; try { rd = typeof ox.ready === 'function' && !!ox.ready(); } catch { rd = false; } const gp = (o && o.paths) || getPaths; if (rd && gp) prior = { paths: gp }; }
    }
    if (old) {
      delete require.cache[key]; let fresh;
      try { fresh = require(key); } catch (e) { require.cache[key] = old; fail.push(`${f}: ${e.message}`); reload.push(f); errlog.note('orch-selfcheck', 'hotReload', e); continue; }
      if (old.exports && typeof old.exports === 'object' && fresh && typeof fresh === 'object' && old.exports !== fresh) {
        for (const k of Object.keys(old.exports)) if (!(k in fresh)) delete old.exports[k];
        Object.assign(old.exports, fresh); require.cache[key] = old;
      }
      if (prior && typeof old.exports.init === 'function') { try { old.exports.init(prior); } catch (e) { fail.push(`${f}: 다시 init 실패 ${e.message}`); errlog.note('orch-selfcheck', 'hotReinit', e); } }
    }
    hotAt[f] = Date.now(); hot.push(f);
  }
  if (orchEv && hot.length) { try { orchEv.emit('selfcheck.hotreload', Object.assign({ hot, reload, fail: fail.length }, o && o.proc ? { proc: o.proc } : {})); } catch { } }
  return Object.assign({ hot, reload, fail }, unknown.length ? { unknown } : {}, deps.length ? { deps } : {}); // deps = 같은 묶음에 넣은 의존 모듈 · unknown = exports 를 못 읽어 확인하지 못한 모듈(다시 읽기는 함)
}
/** 다시 읽은 모듈별 마지막 시각(ms). orch-improve.js codeInfo 가 '창 로드 전 코드' 판정에서 뺀다 */
function hotLoaded() { return Object.assign({}, hotAt); }
/** 창 다시 로드 알림 게이트. o = { busy(): 실행 중 체인 있음, subscribe(fn): 체인 끝 구독(반환 = 해제 함수), notify(text, files) }.
 *  체인이 있으면 알림을 미루고 대기 파일을 모은다. 체인 0개가 된 때 1회 알린다 */
function makeReloadGate(o) {
  const pending = new Set(); let off = null; let n = 0;
  const unsub = () => { if (off) { try { off(); } catch { } off = null; } };
  const fire = () => {
    if (!pending.size) { unsub(); return; }
    let b = false; try { b = !!o.busy(); } catch (e) { errlog.note('orch-selfcheck', 'reloadGate busy', e); }
    if (b) return;
    const files = [...pending]; pending.clear(); unsub(); n++;
    try { o.notify(`반영한 VM 코드 ${files.length}개 파일(${files.slice(0, 6).join(', ')})은 VS Code 창 다시 로드 뒤 적용. 실행 중 체인 0개`, files); } catch (e) { errlog.note('orch-selfcheck', 'reloadGate notify', e); }
  };
  return {
    request(files) { for (const f of files || []) pending.add(f); if (!pending.size) return; fire(); if (pending.size && !off) { try { off = o.subscribe(fire) || null; } catch (e) { errlog.note('orch-selfcheck', 'reloadGate subscribe', e); } } },
    notified: () => n, pending: () => [...pending], dispose: () => { unsub(); pending.clear(); },
  };
}
/** 설치 폴더로 복사한 파일 적용. orch.hotReload false = 종전 동작(다시 읽지 않고 .js 전부 창 로드 대상, 게이트 알림 없음) */
function applySynced(files) {
  const js = [...new Set((files || []).map(x => String(x).replace(/\\/g, '/')).filter(f => /\.js$/i.test(f)))];
  engineGen(js);
  if (cfg().hotReload === false) return { off: true, hot: [], reload: js, fail: [] };
  const r = hotReload(files); if (r.reload.length && reloadGate) reloadGate.request(r.reload);
  return Object.assign({ off: false }, r);
}
// 개선안 20261217110854_SELF: 엔진 안 부분 다시 읽기(종전 engineHotReload, 20261215034739_SELF) 대신 반영 세대를 올림.
//   vmo-engine.js call 이 시작 세대가 옛 세대인 엔진을 일이 없을 때 끝내고 새로 띄움. 새 엔진은 설치 폴더의 한 판 코드만 읽음.
//   12-17 vm_errors 970줄 'EK.userEnd is not a function' = 엔진이 옛 판 orch-evkind.js 를 쥔 채 새 판 orch-usercheck.js 만 다시 읽은 사례
function engineGen(js) {
  if (!js || !js.length) return null; const eng = engineM(); if (!eng || typeof eng.bumpGen !== 'function') return null;
  try { return eng.bumpGen(js); } catch (e) { errlog.note('orch-selfcheck', 'engineGen', e); return null; }
}
/** 엔진 안 S16, S17 스캔 진행 중인지(vmo-engine.js 가 응답마다 확장에 알림) */
function scanBusy() { return !!(s16Job || s17Job); }
// 2026-12-05 사용자 지시 '다시 로드하지 않으면 작업이 진행되지 않고 대기가 발생할 때는 팝업으로 사용자에게 알려주세요'
//   반영 대기 안(대기, 반영 실패) 중 지금도 반영 코드가 창 로드 뒤 바뀌어 막힌 안(staleApplyCode)이 있으면 o.askReloadBlocked(text, files, info) 로 팝업.
//   12-05 13:28~14:31 #33(20261205132805_SELF) 이 '창 다시 로드 대기'로 63분 멈췄는데 알림이 없었음(대기 표시만).
//   같은 막힘(안 목록 + 바뀐 파일 시각)은 1번 묻고, 답이 '나중에'면 orch.reloadBlockRemindMin(기본 60분)마다 다시 묻는다. 0 = 다시 묻지 않음
const blockAskFile = () => path.join(selfDir(), 'reload_block_ask.json');
const RELOAD_BLOCK_RE = /^창 다시 로드 대기/;
/** 반환 null(막힘 없음, 이미 물음) 또는 { key, ids, files, text } — 물었으면 o.askReloadBlocked 호출 */
function reloadBlockAsk(now) {
  if (typeof opts.askReloadBlocked !== 'function') return null;
  now = now || Date.now(); const imp = mod('orch-improve'); if (!imp || typeof imp.list !== 'function' || typeof imp.staleApplyCode !== 'function') return null;
  const hit = []; const files = new Map();
  for (const p of imp.list()) {
    if (!p || !/^(pending|apply-failed)$/.test(p.status)) continue;
    const marked = RELOAD_BLOCK_RE.test(p.waitNote || '') || RELOAD_BLOCK_RE.test(p.lastBlock || '') || RELOAD_BLOCK_RE.test((p.approvedWait && p.approvedWait.why) || '');
    if (!marked) continue;
    let st = []; try { st = imp.staleApplyCode(p) || []; } catch (e) { errlog.note('orch-selfcheck', 'reloadBlockAsk stale', e); }
    if (!st.length) continue; // 표시만 남고 지금은 막히지 않음(창 로드 뒤 아직 다시 판정 안 함)
    hit.push(p); for (const x of st) files.set(x.file, x.mtime);
  }
  if (!hit.length) return null;
  const ids = hit.map(p => p.id).sort(); const key = `${ids.join(',')}|${[...files].map(([f, m]) => `${f}@${m}`).sort().join(',')}`;
  const st0 = readJson(blockAskFile(), {}); const remind = Number(cfg().reloadBlockRemindMin == null ? 60 : cfg().reloadBlockRemindMin);
  if (st0.key === key && !(remind > 0 && now - (Number(st0.ms) || 0) >= remind * 60000)) return null;
  const head = hit.slice(0, 3).map(p => `${p.id} ${String(p.title || '').slice(0, 40)}`).join(' / ');
  const text = `창을 다시 로드해야 반영이 이어집니다. 개선안 ${hit.length}건이 '창 다시 로드 대기'로 멈춤: ${head}${hit.length > 3 ? ` 외 ${hit.length - 3}건` : ''}. 바뀐 반영 코드 ${[...files].map(([f, m]) => `${f} ${m}`).join(', ')}`;
  writeJson(blockAskFile(), { key, ms: now, at: nowLocal(now), ids, files: [...files.keys()], n: (st0.key === key ? (Number(st0.n) || 0) : 0) + 1 });
  say('auto', { text: `${text}. 다시 로드 확인 팝업 띄움` });
  try { opts.askReloadBlocked(text, [...files.keys()], { ids }); } catch (e) { errlog.note('orch-selfcheck', 'askReloadBlocked', e); }
  return { key, ids, files: [...files.keys()], text };
}
// ── S4 정의 파일 정합 ──
// 개선안 20261127190521_VISION: inventory_check 출력에서 통과 못 한 절과 그 아래 '- ' 줄. 어긋남이 REGISTRY 하나이고 '파일 없음' 0, 미등록 1개 이상일 때만 --write-registry 를 1회 실행(11-27 14:40 S4 warn 미등록 formscen_scan.py 등이 사람이 고칠 때까지 남음)
function invBad(out) { const lines = String(out || '').split(/\r?\n/); const r = []; lines.forEach((l, i) => { const m = /^\[(?!OK\])[^\]]*\]\s*(\w+):\s*(.*)$/.exec(l); if (!m) return; const sub = []; for (let j = i + 1; j < lines.length && /^\s+-/.test(lines[j]); j++) sub.push(lines[j].trim().replace(/^-\s*/, '')); r.push({ sect: m[1], msg: m[2], sub }); }); return r; }
function regOnly(out) { const b = invBad(out); if (b.length !== 1 || b[0].sect !== 'REGISTRY') return null; const sub = b[0].sub; if (sub.some(x => x.startsWith('(파일 없음)')) || !/파일 없는 것 0(?!\d)/.test(b[0].msg)) return null; const added = sub.filter(x => x.startsWith('(미등록) ')).map(x => x.slice('(미등록) '.length).trim()); return added.length ? added : null; }
/** run(args) = inventory_check.py 실행({code,out}). 반환 null(조건 안 맞음) 또는 { at, ok, added, code?, after? } */
async function autoRegistry(out, run) {
  const added = regOnly(out); if (!added) return null; const at = nowLocal();
  const w = await run(['--write-registry']); if (w.code !== 0) return { at, ok: false, added, code: w.code };
  const after = await run([]); return { at, ok: !invBad(after.out).some(x => x.sect === 'REGISTRY'), added, after };
}
async function s4() {
  const items = []; const d = vmDir(); const quick = readJson(path.join(d, 'quick.json'), null); const steps = readJson(path.join(d, 'steps.json'), null); const pkg = readJson(path.join(d, 'package.json'), null);
  const info = {};
  if (quick && steps) {
    const tasks = new Set((steps.steps || []).flatMap(s => (s.tasks || []).map(t => t.id))); const its = (quick.groups || []).flatMap(g => g.items || []); const labels = its.map(i => String(i.label || ''));
    info.tasks = tasks.size; info.menuItems = its.length;
    const need = (id, where) => { if (id && typeof id === 'string' && !tasks.has(id)) items.push(F(`없는 작업 id 참조: ${id}`, where, `S4|task|${id}`)); };
    const lab = (pre, where) => { if (pre && !labels.some(l => l.startsWith(pre))) items.push(F(`없는 메뉴 참조: ${pre}`, where, `S4|label|${pre}`)); };
    for (const it of its) {
      const w = `quick.json 메뉴 '${it.label}'`;
      need(it.task, `${w} task`); for (const k of ['preTask', 'postTask']) for (const x of [].concat(it[k] || [])) need(typeof x === 'string' ? x : x && x.task, `${w} ${k}`);
      for (const x of it.proofTasks || []) need(typeof x === 'string' ? x : x && x.task, `${w} proofTasks`);
      (it.steps || []).forEach((s, n) => { need(s.task, `${w} ${n + 1}단계`); lab(s.claudeOf, `${w} ${n + 1}단계 claudeOf`); if (s.repair) { need(s.repair.rerunTask, `${w} ${n + 1}단계 repair.rerunTask`); lab(s.repair.claudeOf, `${w} ${n + 1}단계 repair.claudeOf`); }
        if (s.verify && s.verify.type === 'fileExists' && !s.verify.file) items.push(F('verify fileExists 에 file 없음', `${w} ${n + 1}단계`, `S4|verify|${it.label}|${n}`)); });
    }
    const ext = readText(path.join(d, 'extension.js'));
    for (const m of ext.matchAll(/\['vibeManager\.q\w+',\s*'([^']+)'\]/g)) lab(m[1], 'extension.js 상단 아이콘 명령');
  } else items.push(F('quick.json 또는 steps.json 을 읽지 못함', d, 'S4|load'));
  if (pkg) {
    const ext = readText(path.join(d, 'extension.js')); const reg = new Set([...ext.matchAll(/registerCommand\(\s*'([^']+)'/g)].map(m => m[1])); for (const m of ext.matchAll(/\['(vibeManager\.\w+)',\s*'/g)) reg.add(m[1]);
    const dec = new Set(((pkg.contributes && pkg.contributes.commands) || []).map(c => c.command)); info.commands = dec.size;
    for (const c of dec) if (!reg.has(c)) items.push(F(`package.json 명령이 등록되지 않음: ${c}`, 'extension.js 에 registerCommand 없음', `S4|cmd|${c}`));
    for (const c of reg) if (!dec.has(c)) items.push(W(`등록한 명령이 package.json 에 없음: ${c}`, '명령 팔레트·메뉴에서 쓸 수 없음', `S4|cmdx|${c}`));
  }
  for (const f of vmJsFiles()) for (const m of readText(path.join(d, f)).matchAll(/require\(\s*'(\.\/[\w./-]+)'\s*\)/g)) { const t = path.join(d, m[1]); if (!fs.existsSync(t) && !fs.existsSync(`${t}.js`) && !fs.existsSync(`${t}.json`)) items.push(F(`없는 모듈 require: ${m[1]}`, f, `S4|req|${f}|${m[1]}`, { file: f })); }
  const inv = path.join(P().root, 'scripts', 'rules', 'inventory_check.py');
  if (fs.existsSync(inv) && opts.inventory !== false) { let r = await sh('python', [inv], { timeoutSec: 180 }); info.inventoryExit = r.code;
    if (cfg().autoRegistry !== false) { try { const a = await autoRegistry(r.out, args => sh('python', [inv, ...args], { timeoutSec: 180 })); if (a) { info.autoRegistry = { at: a.at, ok: a.ok, added: a.added, ...(a.code != null ? { code: a.code } : {}) }; if (a.after) { r = a.after; info.inventoryExit = r.code; } } } catch (e) { errlog.note('orch-selfcheck', 'autoRegistry', e); } }
    // 줄 형식 '[OK] 이름: 내용' · 통과가 아니면 대괄호 안이 OK 가 아니다. VM 정의 파일 절(VM_JSON · CHAIN_FILES)만 fail, 나머지 절은 VM 밖이라 warn
    const lines = r.out.split(/\r?\n/); let hit = 0;
    lines.forEach((l, i) => { const m = /^\[(?!OK\])[^\]]*\]\s*(\w+):\s*(.*)$/.exec(l); if (!m) return; hit++; const more = lines.slice(i + 1, i + 4).filter(x => /^\s+-/.test(x)).map(x => x.trim()).join(' '); (/^(VM_JSON|CHAIN_FILES)$/.test(m[1]) ? items.push(F(`inventory_check ${m[1]}`, `${m[2]} ${more}`, `S4|inv|${m[1]}`)) : items.push(W(`inventory_check ${m[1]}`, `${m[2]} ${more}`, `S4|inv|${m[1]}`))); });
    if (r.code !== 0 && !hit) items.push(F(`inventory_check.py exit ${r.code}`, r.out.slice(-300), 'S4|inventory')); }
  return R('S4', items, info);
}
// ── S5 실행 오류 ──
function s5() {
  const c = cfg(); const seenF = path.join(selfDir(), 'err_seen.json'); const seen = readJson(seenF, {}); const since = Date.now() - c.selfErrWindowMin * 60000; const items = [];
  const all = errlog.stats(Date.now() - 7 * 86400000); const recent = errlog.stats(since);
  for (const g of recent) { const isNew = !seen[g.sig]; if (g.count >= c.selfErrRepeat || isNew) items.push(F(`${g.mod}.${g.fn} 오류 ${g.count}회${isNew ? '(새 서명)' : ''}`, `${g.msg} · ${(g.stack || []).slice(0, 2).join(' < ')} · 마지막 ${g.lastAt}`, `S5|${g.sig}`, { sig: g.sig })); }
  for (const g of all) if (!seen[g.sig]) seen[g.sig] = g.firstAt; writeJson(seenF, seen);
  return R('S5', items, { windowMin: c.selfErrWindowMin, recentSigs: recent.length, recent: recent.reduce((n, g) => n + g.count, 0), week: all.reduce((n, g) => n + g.count, 0), top: all.slice(0, 15).map(g => ({ sig: g.sig, count: g.count, lastAt: g.lastAt, msg: g.msg.slice(0, 200) })) });
}
// ── S6 미확인 추적 ──
/** 창 로드 기록: activations.jsonl 다음에 날짜 파일을 이어 읽음(개선안 20261213140145_SELF) */
function activations() { const out = []; for (const f of require('./proc-registry').ledgerFiles(path.join(P().vibeDir, 'orch'), 'activations')) for (const ln of readText(f).split('\n')) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { } } return out; }
function ledger() {
  const hist = mod('orch-history'); if (!hist || !hist.stats()) return null;
  const stF = path.join(selfDir(), 'unverified.json'); const st = readJson(stF, {}); const acts = activations().map(a => a.ms).sort((a, b) => a - b); const rows = [];
  // 개선안 20261201055141_SELF: '반영 뒤 확인 N건:' 글은 그 절 개선안(approveId, proposal)이 applied 이고 postChecks N건이 전부 closed 면 VMO 확인으로 냄. unverified.json 값이 먼저임
  const propF = new Map(); const propOf = id => { if (!propF.has(id)) propF.set(id, readJson(path.join(P().vibeDir, 'orch', 'proposals', `${id}.json`), null)); return propF.get(id); };
  const pcDone = (e, text) => { const m = /^반영 뒤 확인 (\d+)건\s*:/.exec(text); const id = m && (e.approveId || e.proposal); if (!id || !/^[\w-]+$/.test(id)) return null; const pr = propOf(id); const pc = pr && pr.status === 'applied' && Array.isArray(pr.postChecks) ? pr.postChecks : null;
    if (!pc || pc.length !== Number(m[1]) || !pc.every(x => x && x.status === 'closed')) return null; const last = pc.map(x => String(x.closedAt || '')).sort().pop() || ''; return { status: 'confirmed', by: 'VMO', at: last, note: pc.map(x => x.closedWhy || '').filter(Boolean).join(' / ').slice(0, 300) }; };
  for (const e of hist.list({ kind: 'change', limit: 100000 }).items) for (const text of e.unverified || []) {
    const key = `${e.id}#${hash(text)}`; const s = st[key] || pcDone(e, text) || {}; const t = Date.parse(`${e.date}T${/^\d{1,2}:\d{2}$/.test(e.time || '') ? e.time.padStart(5, '0') : '23:59'}:00`);
    const reload = /창 다시 로드|실화면|VS Code 화면|재시작|Reload/i.test(text); const loadedAt = Number.isFinite(t) ? acts.find(a => a > t) : null;
    rows.push({ key, id: e.id, date: e.date, time: e.timeRaw || e.time || '', title: e.title, text, status: s.status || 'open', by: s.by || '', at: s.at || '', note: s.note || '', reload, loaded: reload && loadedAt ? nowLocal(loadedAt) : '' });
  }
  return rows;
}
/** 미확인 항목 상태 변경. status = confirmed(확인함) | dropped(대상 아님) | open */
function markUnverified(key, status, by, note) { const f = path.join(selfDir(), 'unverified.json'); const st = readJson(f, {}); st[key] = { status, by: by || '사용자', at: nowLocal(), note: String(note || '').slice(0, 300) }; writeJson(f, st); say('ledger', {}); return true; }
// 개선안 20261126180321_VISION: 열린 행을 종류와 경과일로 묶는다(11-26 17:42 open 572, confirmed 0). 상태는 바꾸지 않는다(자동 확인 없음)
//   종류 = 창 로드 뒤 화면 확인만 남음(reload + loaded) · 창 로드 대기(reload) · 실측 미실행 · 사용자 승인 대기 · 그 밖. 앞 조건부터 하나만 셈
const S6_KINDS = [['loaded', '창 로드 뒤 화면 확인만 남음'], ['reload', '창 로드 대기'], ['unrun', '실측 미실행'], ['approval', '사용자 승인 대기'], ['etc', '그 밖']];
const s6Kind = r => r.reload && r.loaded ? 'loaded' : r.reload ? 'reload' : /미실행|실측/.test(r.text || '') ? 'unrun' : /승인 대기|사용자 확인 대기/.test(r.text || '') ? 'approval' : 'etc';
/** 반환 { kinds: {loaded, reload, unrun, approval, etc}, over7: 7일 넘은 건수, line: 요약 1줄 } */
function s6Group(open, nowMs) {
  const kinds = {}; for (const [k] of S6_KINDS) kinds[k] = 0; let over7 = 0; const now = nowMs || Date.now();
  for (const r of open) { kinds[s6Kind(r)]++; const t = Date.parse(`${r.date}T00:00:00`); if (Number.isFinite(t) && now - t > 7 * 86400000) over7++; }
  const parts = S6_KINDS.filter(([k]) => kinds[k]).map(([k, name]) => `${name} ${kinds[k]}건${k === 'loaded' ? '(일괄 확인 단추로 처리)' : ''}`);
  const next = kinds.reload ? `다음 행동 = 창 다시 로드 1회(창 로드 대기 ${kinds.reload}건이 화면 확인만 남음). ` : '';
  return { kinds, over7, line: `${next}${parts.join(', ') || '열린 항목 0건'}. 7일 넘은 항목 ${over7}건` };
}
// 개선안 20261129210411_VISION: 문구와 창 로드 상태가 같은 열린 행을 1줄로 묶음(11-29 20:57 표시 59개 중 28개가 같은 문구). 순서 = 승인 대기, 실측 미실행, 그 밖, 창 로드 대기, 화면 확인만 남음. 원장 상태와 건수는 바꾸지 않음
const S6_ORDER = ['approval', 'unrun', 'etc', 'reload', 'loaded'];
//   max 줄을 넘으면 창 로드 대기, 화면 확인만 남음 종류의 건수 큰 묶음 5줄씩을 먼저 남기고 나머지를 순서대로 채움(11-29 21:28 실측 묶음 394줄 = 앞 59줄에 창 로드 대기 묶음이 안 나옴)
const S6_KEEP = 5;
/** 반환 W 항목 목록(max 줄까지, 없으면 자르지 않음). 1건짜리 문구는 종전 1건 1줄과 같은 모양, 같은 키 */
function s6Items(open, max) {
  const by = new Map();
  for (const r of open) { const k = s6Kind(r); const key = `${k}|${String(r.text || '').replace(/\s+/g, ' ').trim().replace(/[.。]$/, '')}`; if (!by.has(key)) by.set(key, { k, text: key.slice(k.length + 1), rows: [] }); by.get(key).rows.push(r); }
  const gs = [...by.values()].map((g, i) => ({ g, i })).sort((a, b) => S6_ORDER.indexOf(a.g.k) - S6_ORDER.indexOf(b.g.k) || a.i - b.i).map(x => x.g);
  let show = gs;
  if (max > 0 && gs.length > max) {
    const keep = new Set(); for (const k of ['reload', 'loaded']) gs.filter(g => g.k === k).sort((a, b) => b.rows.length - a.rows.length).slice(0, S6_KEEP).forEach(g => { if (keep.size < max) keep.add(g); });
    for (const g of gs) { if (keep.size >= max) break; keep.add(g); }
    show = gs.filter(g => keep.has(g));
  }
  const nameOf = k => (S6_KINDS.find(x => x[0] === k) || ['', ''])[1];
  return show.map(g => {
    if (g.rows.length === 1) { const r = g.rows[0]; return W(`${dfmt.fmtDate(r.date)} ${r.title.slice(0, 60)}`, `${r.text}${r.loaded ? ` · 창 로드 기록 ${dfmt.fmtDT(r.loaded)} 있음(화면 확인은 사용자)` : r.reload ? ' · 그 뒤 창 로드 기록 없음' : ''}`, `S6|${r.key}`); }
    const oldest = g.rows.map(r => String(r.date || '')).filter(Boolean).sort()[0] || '';
    const act = g.k === 'reload' ? ' · 다음 행동 창 다시 로드' : g.k === 'loaded' ? ' · 다음 행동 화면 확인(일괄 확인 단추)' : '';
    return W(`${nameOf(g.k)} ${g.rows.length}건: ${g.text.slice(0, 60)}`, `${g.rows.slice(0, 5).map(r => r.title.slice(0, 60)).join(' / ')}${g.rows.length > 5 ? ` 외 ${g.rows.length - 5}건` : ''} · 가장 오래된 날짜 ${dfmt.fmtDate(oldest)}${act}`, `S6|G|${g.k}|${hash(g.text)}`);
  });
}
// 개선안 20261212192226_VISION: 마지막 CheckList 성공(업무 작업 중 1화면 이상 done) 뒤 쌓인 tools/Harness, tools/E2E 대상 반영 건수를 S6 첫머리 주의 1줄로 냄.
//   12-12 실측 = 마지막 성공 2026-12-02 04:20(J20261201_200901), 12-02 17:26 이후 반영 213건. 반영 20건 이상이고 3일 넘게 성공이 없을 때만. 사건, CheckList 실행 없음
const REALRUN_MIN = 20; const REALRUN_DAYS = 3;
const RUN_TOOL_RE = /^tools[\\/](Harness|E2E)[\\/]/i;
const jobMs = j => { const t = Date.parse(j && (j.endedAt || j.startedAt || j.createdAt) || ''); return Number.isFinite(t) ? t : 0; };
const jobOk = j => Array.isArray(j && j.screens) && j.screens.some(s => s && !s.out && s.status === 'done');
/** 순수 판정. jobs = job.json 목록, props = 개선안 목록. 반환 { lastOk, lastJob, applied, after: {상태: 건수}, show } */
function realRunState(jobs, props, nowMs) {
  const now = nowMs || Date.now(); let lastOk = 0; let lastJob = '';
  for (const j of jobs || []) if (jobOk(j)) { const t = jobMs(j); if (t > lastOk) { lastOk = t; lastJob = j.id || ''; } }
  const after = {}; for (const j of jobs || []) { if (jobOk(j)) continue; const t = jobMs(j); if (t > lastOk) { const k = j.status || 'unknown'; after[k] = (after[k] || 0) + 1; } }
  let applied = 0; for (const p of props || []) { if (!p || p.status !== 'applied' || !(Number(p.appliedMs) > lastOk)) continue; if ((p.targets || []).some(t => RUN_TOOL_RE.test(String(t || '')))) applied++; }
  const show = applied >= REALRUN_MIN && (!lastOk || now - lastOk > REALRUN_DAYS * 86400000);
  return { lastOk, lastJob, applied, after, show };
}
const AFTER_KO = { fail: '실패', paused: '일시 중지', interrupted: '중단', cancel: '취소', cancelled: '취소', done: '끝(성공 화면 없음)' };
function realRunItem(st) {
  if (!st || !st.show) return null;
  const afterTxt = Object.entries(st.after).map(([k, n]) => `${AFTER_KO[k] || k} ${n}건`).join(', ') || '없음';
  const last = st.lastOk ? `마지막 성공 ${dfmt.fmtDT(nowLocal(st.lastOk))}(${st.lastJob})` : '성공 기록 없음';
  return W(`CheckList 실행 없이 하네스, E2E 반영 ${st.applied}건 쌓임`, `${last}. 그 뒤 tools/Harness, tools/E2E 대상 반영 ${st.applied}건. 그 뒤 실패와 중단 ${afterTxt}. 다음 행동 = VMW 에서 화면 1개 CheckList 실행`, 'S6|realrun');
}
function realRunScan() {
  const vd = P().vibeDir; const jd = path.join(vd, 'jobs'); const jobs = [];
  for (const e of lsDir(jd)) if (e.isDirectory() && /^J\d{8}_\d{6}/.test(e.name)) { const j = readJson(path.join(jd, e.name, 'job.json'), null); if (j) jobs.push(Object.assign({ id: e.name }, j)); }
  const st0 = realRunState(jobs, [], Date.now()); const pd = path.join(vd, 'orch', 'proposals'); const props = [];
  for (const e of lsDir(pd)) { if (!e.isFile() || !e.name.endsWith('.json')) continue; const f = path.join(pd, e.name); let mt = 0; try { mt = fs.statSync(f).mtimeMs; } catch { } if (mt <= st0.lastOk) continue; const p = readJson(f, null); if (p) props.push(p); }
  return realRunState(jobs, props, Date.now());
}
// 개선안 20261215033538_SELF(R571): 창 다시 로드 뒤 화면 확인만 남은 행은 남은 일로 세지 않음. '반영 뒤 확인 N건:' 줄은 계속 셈. 원장 상태는 바꾸지 않음
const screenOnly = r => !!(r && r.reload) && /실화면|VS Code 화면/.test(String(r.text || '')) && !/^반영 뒤 확인 \d+건\s*:/.test(String(r.text || ''));
function s6() {
  let rr = null; try { rr = realRunScan(); } catch (e) { errlog.note('orch-selfcheck', 's6.realrun', e); }
  const rrItem = realRunItem(rr);
  const rows = ledger(); if (!rows) return R('S6', rrItem ? [rrItem] : [], rr ? { realRun: rr } : {}, rrItem ? '' : '이력 수집 전(이력 탭의 지금 수집 실행 필요)');
  const open = rows.filter(r => r.status === 'open'); const cnt = open.filter(r => !screenOnly(r)); const nScreen = open.length - cnt.length; const grp = s6Group(cnt);
  const sumLine = `${grp.line}${nScreen ? `. 창 다시 로드 뒤 화면 확인 ${nScreen}건은 세지 않음(R571)` : ''}`;
  const items = (rrItem ? [rrItem] : []).concat(cnt.length ? [W(`묶음 요약 ${cnt.length}건`, sumLine, 'S6|groups')] : []).concat(s6Items(cnt, 59));
  const r = R('S6', items, { realRun: rr, groups: Object.assign({}, grp.kinds, { over7: grp.over7 }), total: rows.length, open: open.length, screenOnly: nScreen, confirmed: rows.filter(x => x.status === 'confirmed').length, dropped: rows.filter(x => x.status === 'dropped').length, reloadOpen: open.filter(x => x.reload).length, reloadLoaded: open.filter(x => x.reload && x.loaded).length });
  r.count = cnt.length; return r;
}
// 사건 · 개선안은 파일에서 직접 읽는다 — 감시기 · 에이전트를 시작하지 않은 곳(명령줄 점검)에서도 같은 값이 나온다(2026-11-19 21:46 실측: 시작 전에는 watch.list() 가 0건이었다)
function dirJson(sub, limit) { const d = path.join(P().vibeDir, 'orch', sub); return lsDir(d).filter(e => e.isFile() && e.name.endsWith('.json')).map(e => e.name).sort().reverse().slice(0, limit || 1000).map(n => readJson(path.join(d, n), null)).filter(Boolean); }
function incList() { return dirJson('incidents', 1000); }
// 2026-12-03 사용자 지적 'BATCH JOB 멈춤': 16:00:26 반영 뒤 16:23 까지 다음 항목 시작 없음. 개선안 파일 1,402개 중 이름순 최신 500개만 읽어
//   BATCH JOB 대기 62건(첫 차례 20261201084318_SELF 포함)이 반영 후보에서 빠지고, 뒤 차례는 그 안을 앞 차례로 기다림. 진행 중인 BATCH JOB 의 ids, order, deferred 는 500개 밖이어도 더함
// 개선안 20261201120857_SELF: 앞 500개 밖 파일 중 끝나지 않은 안(OPEN_ST)도 더함. 2026-12-10 측정 파일 2,275개 중 앞 500개 밖 대기 284건, 반영 중 2건이 빠졌음.
//   앞 500개 밖 파일은 이름, 크기, 수정 시각이 같으면 상태 캐시(propSt)를 써서 다시 읽지 않음(전체 읽기 336ms)
const OPEN_ST = new Set(['pending', 'approved', 'applying', 'apply-failed']); const propSt = new Map();
function propTail(d, names) {
  const out = [];
  for (const n of names) { const f = path.join(d, n); let s = null; try { s = fs.statSync(f); } catch { continue; } const c = propSt.get(n); let e = c && c.mt === s.mtimeMs && c.sz === s.size ? c : null;
    if (!e) { const j = readJson(f, null); if (!j) continue; if (propNow) propNow.set(f, { mt: s.mtimeMs, sz: s.size, j }); e = { mt: s.mtimeMs, sz: s.size, status: String(j.status || ''), id: j.id || n.replace(/\.json$/, ''), title: String(j.title || '').slice(0, 160), reason: String(j.reason || '').slice(0, 300), j: OPEN_ST.has(String(j.status || '')) ? j : null }; propSt.set(n, e); }
    out.push(e); }
  return out;
}
function propNames() { const d = path.join(P().vibeDir, 'orch', 'proposals'); return { d, names: lsDir(d).filter(e => e.isFile() && e.name.endsWith('.json')).map(e => e.name).sort().reverse() }; }
// 개선안 20261216031558_SELF: 최신 500개와 BATCH JOB 목록 파일도 propTail 처럼 경로, 크기, 수정 시각이 같으면 읽은 값을 씀(propFull).
//   부르는 쪽이 고쳐도 다음 목록에 섞이지 않게 사본(structuredClone)을 돌려줌. 이번에 쓰지 않은 경로는 표에서 지움. 반영, 저장 경로(imp.get, imp.save)는 종전처럼 파일을 바로 읽음
//   propNow = propList 1번 안에서 propTail 이 읽은 파일. BATCH JOB 목록이 같은 파일을 다시 읽지 않게 함
const propFull = new Map(); let propSeen = null; let propNow = null;
function propRead(f) {
  let s = null; try { s = fs.statSync(f); } catch { return null; } if (propSeen) propSeen.add(f);
  const c = propFull.get(f); if (c && c.mt === s.mtimeMs && c.sz === s.size) return structuredClone(c.j); // PROP_FULL_CACHE
  const n = propNow && propNow.get(f); const j = n && n.mt === s.mtimeMs && n.sz === s.size ? n.j : readJson(f, null); if (!j) { propFull.delete(f); return null; } propFull.set(f, { mt: s.mtimeMs, sz: s.size, j }); return structuredClone(j);
}
function propList() {
  propSeen = new Set(); propNow = new Map(); try { return propList0(); } finally { for (const k of propFull.keys()) if (!propSeen.has(k)) propFull.delete(k); propSeen = null; propNow = null; }
}
function propList0() {
  const { d, names } = propNames(); const L = names.slice(0, 500).map(n => propRead(path.join(d, n))).filter(Boolean);
  try { const have = new Set(L.map(p => p.id)); for (const e of propTail(d, names.slice(500))) if (OPEN_ST.has(e.status) && !have.has(e.id)) { const j = e.j ? structuredClone(e.j) : null; if (j && OPEN_ST.has(String(j.status || ''))) { L.push(j); have.add(j.id); } } } catch (e) { errlog.note('orch-selfcheck', 'propListTail', e); }
  try { const bt = batchM(); const st = bt ? bt.state() : null; if (st) { const have = new Set(L.map(p => p.id)); const d = path.join(P().vibeDir, 'orch', 'proposals'); for (const id of new Set([...(st.ids || []), ...(st.order || []), ...(st.deferred || [])].map(String))) { if (have.has(id)) continue; const p = propRead(path.join(d, `${id}.json`)); if (p) { L.push(p); have.add(id); } } } } catch (e) { errlog.note('orch-selfcheck', 'propList', e); }
  return L;
}
/** 자가진단 입력 known: 끝나지 않은 안 전부 + 최근 반려, 대체 안 40건(앞 500개 밖 오래된 안 포함). 제목 160자, 사유 300자로 잘라 크기 고정(개선안 20261201120857_SELF) */
function knownList(list) {
  const cut = x => ({ id: x.id, title: String(x.title || '').slice(0, 160), status: x.status, reason: String(x.reason || '').slice(0, 300) });
  const L = list || propList(); const open = L.filter(x => x && OPEN_ST.has(String(x.status || ''))).map(cut);
  const { d, names } = propNames(); const seen = new Set(open.map(x => x.id)); const done = [];
  for (const x of L) if (x && /^(rejected|superseded)$/.test(String(x.status || '')) && !seen.has(x.id)) { seen.add(x.id); done.push(cut(x)); }
  try { for (const e of propTail(d, names.slice(500))) if (/^(rejected|superseded)$/.test(e.status) && !seen.has(e.id)) { seen.add(e.id); done.push(cut(e)); } } catch (e) { errlog.note('orch-selfcheck', 'knownList', e); }
  done.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  return open.concat(done.slice(0, 40));
}
/** 개선안 20261215030344_SELF: 진단 입력 known. BATCH JOB 이 켜져 앞글이 open_proposals.md 를 쓰고 그 파일이 있으면 미완료 안은 빼고 파일 경로와 건수만 적음. 아니면 knownList 그대로 */
function knownInput(list) {
  const all = knownList(list); let f = '';
  try { f = batchM() ? path.join(P().vibeDir, 'orch', 'open_proposals.md') : ''; } catch (e) { errlog.note('orch-selfcheck', 'knownInput', e); f = ''; }
  if (!f || !fs.existsSync(f)) return { known: all };
  const rest = all.filter(x => !OPEN_ST.has(String(x.status || '')));
  return { known: rest, knownOpenFile: { file: '.vibe/orch/open_proposals.md', count: all.length - rest.length } };
}
// ── S7 VMO 자기 상태 ──
function s7() {
  const watch = mod('orch-watch'); const agent = mod('orch-agent'); const c = cfg(); const items = []; const info = {};
  if (watch) {
    const h = watch.health ? watch.health() : null;
    if (h) { info.lastTickAt = h.lastTickMs ? nowLocal(h.lastTickMs) : ''; info.started = h.started; if (h.started && h.lastTickMs && Date.now() - h.lastTickMs > Math.max(120, 4 * (h.tickSec || 30)) * 1000) items.push(F('감시기 tick 멈춤', `마지막 ${dfmt.fmtDT(info.lastTickAt, true)} · 주기 ${h.tickSec}초`, 'S7|tick')); }
    const all = incList(); const cut = Date.now() - 7 * 86400000; const incs = all.filter(x => (x.ms || 0) >= cut); const byRule = {}; for (const k of Object.keys(watch.TITLE)) byRule[k] = 0; for (const x of incs) byRule[x.rule] = (byRule[x.rule] || 0) + (x.count || 1);
    info.incidents7d = incs.length; info.byRule = byRule; info.zeroRules = Object.keys(byRule).filter(k => !byRule[k]);
    const acted = incs.filter(x => (x.actions || []).length); info.acted = acted.length; info.resolved = acted.filter(x => x.status === 'resolved' || x.status === 'closed').length; info.needUser = incs.filter(x => x.status === 'need-user').length;
    // 개선안 20261126103110_SELF(L4 단계 원장 20261124000718_VISION 단계 4): need-user 사건 담당(계약) 건수. 사용자 = 사용자 행동 기록 있음, VMO = 원인 VM 코드 또는 행동 기록 없음(열린 일 장부가 이어 감)
    { const wl = mod('orch-worklist'); if (wl && typeof wl.needUserContract === 'function' && c.needUserContract !== false) { const nu = all.filter(x => x.status === 'need-user'); info.needUserOwner = { user: 0, vmo: 0 }; for (const x of nu) { try { info.needUserOwner[wl.needUserContract(x).owner]++; } catch { /* 건수만 */ } } } }
    const stale = all.filter(x => /^(open|acting|need-user)$/.test(x.status) && Date.now() - (x.ms || 0) > c.selfStaleIncidentHours * 3600000);
    // 개선안 20261215021137_SELF: 사건의 proposal, handler.ref 안이 대기(pending, approved, applying, apply-failed)면 '개선안 대기' 1줄로 묶음. 그 밖의 사건은 오래된 순 10건, 끝에 안 상태
    info.stale = stale.length; const WAIT_ST = /^(pending|approved|applying|apply-failed)$/; const pst = new Map();
    const stOf = id => { if (!pst.has(id)) { const p = readJson(path.join(P().vibeDir, 'orch', 'proposals', `${id}.json`), null); pst.set(id, p && p.status ? String(p.status) : ''); } return pst.get(id); };
    const refsOf = x => [...new Set([x.proposal, x.handler && x.handler.ref].filter(v => typeof v === 'string' && v && /^[\w-]+$/.test(v)))];
    const waiting = [], noWait = []; for (const x of stale) { const rs = refsOf(x).map(id => [id, stOf(id)]); const w = rs.find(([, s]) => WAIT_ST.test(s)); (w ? waiting : noWait).push({ x, w, rs }); }
    const byOld = (a, b) => (a.x.ms || 0) - (b.x.ms || 0); waiting.sort(byOld); noWait.sort(byOld); info.staleWaiting = waiting.length; info.staleNoWait = noWait.length;
    const hrs = x => Math.round((Date.now() - x.ms) / 3600000);
    for (const { x, rs } of noWait.slice(0, 10)) { const ps = rs.filter(([, s]) => s).map(([id, s]) => `${id} ${s}`).join(', ') || '없음'; items.push(W(`미해결 사건 ${hrs(x)}시간째: ${x.id}`, `${x.rule} ${String(x.title).slice(0, 120)} · 상태 ${x.status} · 안 상태 ${ps}`, `S7|stale|${x.id}`)); }
    if (waiting.length) { const o = waiting[0]; items.push(W(`미해결 사건 ${waiting.length}건 개선안 대기`, `가장 오래된 사건 ${o.x.id} ${hrs(o.x)}시간째 · 개선안 ${o.w[0]} ${o.w[1]}`, 'S7|stale|waiting')); }
  }
  if (agent && agent.status) { try { const s = agent.status(); info.agent = { on: s.on, enabled: s.enabled, busy: s.busy, queued: s.queued, askQueued: s.askQueued, perHour: s.perHour, maxPerHour: s.maxPerHour }; } catch { info.agent = null; /* 에이전트를 시작하지 않은 곳에서 돌린 점검 */ } }
  { const im = mod('orch-improve'); const pl = im && im.planLeft ? im.planLeft() : null; if (pl) items.push(W(`반영한 안의 계획 항목 ${pl.items.length}개 남음: ${pl.id}`, `tools/Harness/plan_state.json 남은 항목 ${pl.items.join(', ')}. 남은 동안 CheckList 가 시작되지 않음`, `S7|planLeft|${pl.id}`)); } // 개선안 20261129140130_VISION
  const evF = orchEv && orchEv.file(); if (evF) { try { info.eventsBytes = fs.statSync(evF).size; } catch { } }
  info.engine = engineState(((result().checks || {}).S7 || {}).info); if (info.engine.state === 'block') items.push(engineItem(info.engine));
  try { const hb = hostBlockScan(path.join(P().vibeDir, 'orch', 'host_block.jsonl'), { startMs: initMs || 0, sleeps: hbSleeps() }); if (hb) { info.hostBlock = hb.info; if (hb.item) items.push(hb.item); } } catch (e) { errlog.note('orch-selfcheck', 'hostBlock', e); }
  return R('S7', items, info);
}
// 개선안 20261215030341_SELF: 최근 60분 확장(proc ext) 멈춤 합계. 파일 끝 2MB, 겹친 구간 1번, 절전 구간 뺌. 분모 = 60분, 그 안에 확장이 시작됐으면 시작 뒤 시간.
//   합계 10% 이상이고 20건 이상 = 실패(키 S7|hostBlock), 5% 이상 = 경고. 파일 없음 = null. 멈춤을 줄이는 동작은 없음
const HB_KEY = 'S7|hostBlock';
let initMs = 0;
/** 이벤트 기록(events.jsonl 끝 2MB)의 PC 절전 구간 watch.suspend → [{ from, to }] */
function hbSleeps() { const out = []; try { for (const e of (orchEv && orchEv.tail ? orchEv.tail(2 * 1024 * 1024) : [])) if (e && e.type === 'watch.suspend' && Number(e.to_ms) > Number(e.from_ms)) out.push({ from: Number(e.from_ms), to: Number(e.to_ms) }); } catch (e) { errlog.note('orch-selfcheck', 'hbSleeps', e); } return out; }
function hostBlockScan(file, o) {
  o = o || {}; if (!file || !fs.existsSync(file)) return null;
  const now = o.now || Date.now(); const winMs = 3600000; const from = Math.max(now - winMs, o.startMs || 0); const span = now - from; if (span <= 0) return null;
  const size = fs.statSync(file).size; const len = Math.min(size, 2 * 1024 * 1024); const buf = Buffer.alloc(len);
  const fd = fs.openSync(file, 'r'); try { fs.readSync(fd, buf, 0, len, size - len); } finally { fs.closeSync(fd); }
  let lines = buf.toString('utf8').split(/\r?\n/); if (len < size) lines = lines.slice(1);
  const segs = []; let profile = '';
  for (const s of lines) {
    if (!s.trim()) continue; let j; try { j = JSON.parse(s); } catch { continue; }
    if (!j || j.proc !== 'ext') continue;
    let a = Date.parse(j.from || j.at || ''); let b = Date.parse(j.to || ''); if (!(b > a) && a && j.ms > 0) b = a + j.ms; if (!(b > a)) continue;
    a = Math.max(a, from); b = Math.min(b, now); if (!(b > a)) continue;
    segs.push({ a, b, names: [].concat(j.tasks || []).map(t => String((t && t.name) || '')).filter(Boolean) });
    const pf = [].concat(j.profiles || []).filter(Boolean); if (pf.length) profile = path.basename(String(pf[pf.length - 1]));
  }
  segs.sort((x, y) => x.a - y.a); const merged = [];
  for (const s of segs) { const m = merged[merged.length - 1]; if (m && s.a <= m.b) { m.b = Math.max(m.b, s.b); for (const n of s.names) m.names.add(n); } else merged.push({ a: s.a, b: s.b, names: new Set(s.names) }); }
  const sleeps = [].concat(o.sleeps || []);
  let total = 0, n = 0, max = 0, noName = 0; const byName = {};
  for (const m of merged) {
    const slept = sleeps.reduce((x, z) => { const a = Math.max(m.a, z.from), b = Math.min(m.b, z.to); return b > a ? x + (b - a) : x; }, 0);
    const d = m.b - m.a - slept; if (d <= 0) continue;
    total += d; n++; if (d > max) max = d; if (!m.names.size) noName++; for (const k of m.names) byName[k] = (byName[k] || 0) + 1;
  }
  const pct = Math.round(total / span * 1000) / 10; const sec = Math.round(total / 1000);
  const top = Object.entries(byName).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${v}건`).join(', ') || '없음';
  const info = { sec, n, maxMs: max, pct, spanMin: Math.round(span / 60000), byName, noName, profile };
  const detail = `최근 ${info.spanMin}분 중 멈춤 합계 ${sec}초(${pct}%), ${n}건, 최대 ${max}ms. 작업 이름별 ${top}. 이름 없음 ${noName}건. 최근 프로파일 ${profile || '없음'}`;
  let item = null;
  if (pct >= 10 && n >= 20) item = F(`확장 멈춤 합계 ${pct}%`, detail, HB_KEY);
  else if (pct >= 5) item = W(`확장 멈춤 합계 ${pct}%`, detail, HB_KEY);
  return { info, item };
}
// 개선안 20261130215842_VISION_2: 엔진 점검 결과 파일을 읽기만 함(새로 돌리지 않음). full 결과가 FAIL 이면 S7 항목 1건(키 S7|engine 고정, 사건 1건), full PASS 면 닫힘.
//   quick 결과와 쓰는 중이라 읽지 못한 파일은 앞 판정을 유지. 단 quick PASS 이고 같은 지문의 full 통과 기록이 있으면 통과
const ENGINE_KEY = 'S7|engine';
/** prevInfo = 직전 S7 info. 반환 { state: none|pass|block, at, n, check, cause } */
function engineState(prevInfo) {
  const f = path.join(P().root, 'Doc', 'verify', '_engine_selfcheck.json'); const keep = (prevInfo && prevInfo.engine) || { state: 'none' };
  if (!fs.existsSync(f)) return { state: 'none' };
  const j = readJson(f, null); if (!j || !j.result) return keep;
  if (j.mode !== 'full') return j.result === 'PASS' && j.fingerprint && j.full_pass_fingerprint === j.fingerprint ? { state: 'pass', at: String(j.at || '') } : keep;
  if (j.result !== 'FAIL') return { state: 'pass', at: String(j.at || '') };
  const list = Object.entries(j.new || {}).flatMap(([k, v]) => [].concat(v || []).map(x => ({ k, x: String(x) })));
  return { state: 'block', at: String(j.at || ''), n: list.length, check: list.length ? list[0].k : '', cause: list.length ? list[0].x.slice(0, 200) : '', more: list.slice(1, 4).map(x => `${x.k} ${x.x}`.slice(0, 120)) };
}
function engineItem(e) {
  return F(`CheckList 시작 막힘: 엔진 점검 ${e.check || '검사 이름 없음'} 신규 실패 ${e.n}건`, `${e.cause || '원인 줄 없음'} · 잰 시각 ${e.at}${(e.more || []).length ? ` · 그 밖 ${e.more.join(' | ')}` : ''} · 결과 Doc/verify/_engine_selfcheck.json(다음 엔진 점검 전까지 이 값)`, ENGINE_KEY);
}
/** 상황판 '엔진 점검' 줄 자료. 막힘이 아니면 null(줄 숨김) */
function engineBoard(res) {
  const e = (((res.checks || {}).S7 || {}).info || {}).engine; if (!e || e.state !== 'block') return null;
  const id = readJson(path.join(selfDir(), 'raised.json'), {})[ENGINE_KEY] || ''; const inc = id ? readJson(path.join(P().vibeDir, 'orch', 'incidents', `${id}.json`), null) : null;
  return { at: e.at, n: e.n, check: e.check, cause: e.cause, inc: id, incStatus: inc ? inc.status : '' };
}
// ── S8 반영한 개선안의 재발 ──
// 원래 사건과 재발 사건의 에이전트 원인 분류(agent.cause_class)가 둘 다 있고 서로 다르면 다른 원인으로 보고 재발에서 뺀다. 하나라도 없으면 종전대로 셈(개선안 20261120225006_SELF)
function diffClass(a, b) { const ca = ((a && a.agent) || {}).cause_class; const cb = ((b && b.agent) || {}).cause_class; return !!(ca && cb && ca !== cb); }
// 개선안 20261202165931_INC: R12 사건은 같은 key(S13|U3|stuckProp)가 사유 갈래 3개(맨 앞 정체, 시도 기록 없음, BATCH JOB 단계 초과)를 낸다. detail 첫 ' · ' 앞 문구의 숫자를 # 로 바꿔 둘 다 있고 다르면 다른 원인
function reasonOf(x) { return String((x && x.detail) || '').split(' · ')[0].replace(/\d+/g, '#').trim(); }
function diffReason(a, b) { if (!a || !b || a.rule !== 'R12' || b.rule !== 'R12') return false; const ra = reasonOf(a); const rb = reasonOf(b); return !!(ra && rb && ra !== rb); }
function diffCause(a, b) { return diffClass(a, b) || diffReason(a, b); }
// 개선안 20261216021337_SELF: 재발 판정을 '효력 뒤 근거 + 같은 실패 항목'으로 사건 갈래와 selfKey 갈래가 같이 씀. 사건 20261213_071453_R12_ALL(FAIL U62)을 원 사건 20261212_093708_R12_ALL(FAIL 원장 학습 U99) 재발로 셈,
//   S2|flaky 항목이 7일 창의 반영 전 줄만으로 S8|20261215030342_SELF 를 올림(flaky 줄 마지막 12-16 00:08, 반영 00:32)
/** 글의 'FAIL ' 줄 → [{ key, raw }]. key = 숫자를 # 로 바꾼 앞 30자. 'FAIL 1' 같은 건수 줄은 뺌 */
function failKeys(text) { const out = []; for (const part of String(text || '').split(/ \/ | · /)) { const m = /^\s*FAIL\s+(.+)$/.exec(part); if (!m || /^\d+\s*$/.test(m[1])) continue; const raw = m[1].trim(); out.push({ key: raw.replace(/\d+/g, '#').slice(0, 30), raw }); } return out; }
/** ev = { inc, src } 사건 갈래 | { item } selfKey 갈래(S2|flaky 면 flakyRead() 중 같은 파일, ms > t 줄. ev.flaky 로 줄 목록을 넘길 수 있음).
 *  반환 'same'(재발) | 'none'(효력 뒤 근거 0건, 재발 아님) | 'diff'(고친 키와 근거 키 겹침 0) | null(한쪽 키 없음, 종전 판정) */
function sameCauseAfter(p, ev, t) {
  let evid;
  if (ev && ev.inc) evid = failKeys(ev.inc.detail);
  else if (ev && ev.item && /^S2\|flaky\|/.test(String(ev.item.key || ''))) { const file = String(ev.item.key).split('|')[2]; const rows = (ev.flaky || flakyRead()).filter(x => x && x.file === file && Number(x.ms) > t); if (!rows.length) return 'none'; evid = [].concat(...rows.map(x => failKeys(x.first))); }
  else if (ev && ev.item && /^S2\|/.test(String(ev.item.key || ''))) evid = failKeys(ev.item.detail);
  else return null;
  if (!evid.length) return null;
  const src = ev.src || (p && p.incident ? (ev.incs || incList()).find(x => x.id === p.incident) : null);
  const keys = new Set(failKeys(src && src.detail).map(x => x.key));
  const toks = keys.size ? [] : [...new Set(`${(p && p.title) || ''} ${(p && p.sig) || ''}`.match(/\bU\d+\b|\bt_[\w.-]+\.js\b/g) || [])];
  if (!keys.size && !toks.length) return null;
  const hit = e => keys.has(e.key) || toks.some(k => new RegExp(`(^|[^\\w])${k.replace(/[.]/g, '\\.')}($|[^\\w])`).test(e.raw));
  return evid.some(hit) ? 'same' : 'diff';
}
// 개선안 20261204090329_SELF: 재발 서명(recurSig)이 셀 조건(넓은 조건 R12, R12|S숫자, events incident 밖)을 가지면 서명 건수로만 셈(orch-recursig.js hits, 효력 시각부터 감시 창 끝까지).
//   서명이 없으면 같은 원 사건(incident)의 다른 안이 pending, apply-failed 인 동안 재발로 세지 않고 info.siblingPending 에 그 안 id 를 남김(사건 20261202_000107_R12_ALL: 744, 745 반영 뒤 746 pending 인데 재발 2건)
const SIB_OPEN = /^(pending|apply-failed)$/;
const sigCountable = sg => !!sg && (sg.rules.some(r => !(r === 'R12' || /^R12\|S\d+$/.test(r))) || sg.events.some(e => e && e.type !== 'incident'));
/** events.jsonl 끝 maxBytes 줄(재발 서명에 이벤트 조건이 있을 때만 읽음) */
function eventsTail(maxBytes) { const f = path.join(P().vibeDir, 'orch', 'events.jsonl'); const out = []; try { const st = fs.statSync(f); const n = Math.min(st.size, maxBytes); const fd = fs.openSync(f, 'r'); const buf = Buffer.alloc(n); try { fs.readSync(fd, buf, 0, n, st.size - n); } finally { fs.closeSync(fd); } const lines = buf.toString('utf8').split(/\r?\n/); if (n < st.size) lines.shift(); for (const ln of lines) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { /* 깨진 줄 */ } } } catch { /* 기록 없음 */ } return out; }
function s8() {
  const c = cfg(); const items = []; const all = propList(); const applied = all.filter(p => p.status === 'applied');
  const rsig = mod('orch-recursig'); let evT = null; const evsOf = () => evT || (evT = eventsTail(6 * 1024 * 1024));
  const sibOf = new Map(); for (const q of all) if (q && q.incident && SIB_OPEN.test(String(q.status || ''))) (sibOf.get(q.incident) || sibOf.set(q.incident, []).get(q.incident)).push(q.id);
  const sibSeen = new Set(); let nSig = 0; const incs = incList(); const watch = { get: id => incs.find(x => x.id === id) || null }; const cur = readJson(path.join(selfDir(), 'result.json'), { checks: {} });
  // 개선안 20261123000946_VISION: 재발 감시는 효력 시각(needsReload 면 반영 뒤 첫 창 로드)부터. 효력 전(창 로드 대기)이면 재발로 세지 않고 로드 대기로만 셈
  const imp = mod('orch-improve'); const acts = activations().filter(a => a && !a.kind && Number(a.ms) > 0).map(a => Number(a.ms)).sort((a, b) => a - b); let waiting = 0; const waitList = []; let nDiffReason = 0;
  const effOf = p => (imp && typeof imp.effectiveMsOf === 'function') ? imp.effectiveMsOf(p, acts) : (acts.find(m => m > (Number(p.appliedMs) || 0)) || null);
  for (const p of applied) {
    const h = (p.history || []).filter(x => /반영 완료/.test(x.what || '')).pop(); const t0 = h ? Date.parse(h.at) : NaN; if (!Number.isFinite(t0)) continue;
    let t = t0; if (p.needsReload) { const e = effOf(p); if (e == null) { waiting++; waitList.push({ p, t0 }); continue; } t = Math.max(t0, e); }
    const win = t + c.selfRepeatWatchHours * 3600000;
    const sg = p.incident && rsig && p.recurSig ? rsig.norm(p.recurSig) : null;
    if (p.incident && sigCountable(sg)) { nSig++; const hs = rsig.hits(sg, { incidents: incs, events: sg.events.length ? evsOf() : [], sinceMs: t + 1, untilMs: Math.min(win, Date.now()) });
      // 개선안 20261212213929_INC: 효력 뒤 건수가 효력 전 같은 길이 구간 건수보다 많을 때만(recur) 올림. 감시 창이 안 끝났으면 지금까지만 비교함. 이벤트 기록이 기준 구간보다 늦게 시작하면(baseCut) 경고로 올림
      if (hs.recur) { const cut = !!hs.baseCut && hs.events > 0; const ids = hs.items.filter(x => x.kind === 'incident' && x.id).map(x => x.id); const evN = hs.items.filter(x => x.kind === 'event').length;
        items.push((cut ? W : F)(`개선안 반영 뒤 같은 사건 ${hs.n}건: ${p.title.slice(0, 60)}`, `개선안 ${p.id} 반영 ${dfmt.fmtDT(h.at)} · 효력 뒤 ${hs.n}건, 기준 ${hs.base}건${cut ? '(이벤트 기록 앞부분 없음, 기준 건수 미확인)' : ''} · 재발 ${ids.length ? ids.slice(0, 4).join(', ') : `이벤트 ${evN}건`} · 서명 ${sg.rules.concat(sg.events.map(e => e.type)).join(', ')}`, `S8|${p.id}`, { proposal: p.id })); } }
    else if (p.incident && (sibOf.get(p.incident) || []).some(id => id !== p.id)) { for (const id of sibOf.get(p.incident)) if (id !== p.id) sibSeen.add(id); }
    else if (p.incident) { const src = watch.get(p.incident); if (src) { const cand = incs.filter(x => x.id !== src.id && x.rule === src.rule && x.sig === src.sig && (x.ms || 0) > t && (x.ms || 0) < win); nDiffReason += cand.filter(x => !diffClass(src, x) && diffReason(src, x)).length; const again = cand.filter(x => { if (diffCause(src, x)) return false; const r = sameCauseAfter(p, { inc: x, src }, t); if (r === 'diff') nDiffReason++; return r !== 'diff' && r !== 'none'; }); if (again.length) items.push(F(`개선안 반영 뒤 같은 사건 ${again.length}건: ${p.title.slice(0, 60)}`, `개선안 ${p.id} 반영 ${dfmt.fmtDT(h.at)} · 재발 ${again.map(x => x.id).slice(0, 4).join(', ')}`, `S8|${p.id}`, { proposal: p.id })); } }
    // 있음 · 없음으로 판정되는 항목만 본다. 건수형(S6 · S9 · S10 · S11)은 일부만 고치는 안도 정상이고, S3 는 나중에 그 파일을 다시 고치면 다시 나온다(2026-11-20 00:33 잘못된 R12 4건)
    if (p.selfKey && /^(S1|S2|S4|S5|S12)\|/.test(String(p.selfKey))) { const [sid] = String(p.selfKey).split('|'); const chk = cur.checks && cur.checks[sid]; const names = [...new Set([...(p.targets || []).map(x => String(x).split(/[\\/]/).pop()), ...(String(p.title || '').match(/[\w.-]+\.(?:py|js|ts|json|ps1|md|csv)\b/g) || [])].filter(n => n && n.length > 3))]; const still = chk && Date.parse(chk.at) > t && (chk.items || []).some(x => { if (!(x.key === p.selfKey && (!names.length || names.some(n => `${x.what || ''} ${x.detail || ''}`.includes(n))))) return false; const r = sameCauseAfter(p, { item: x, incs }, t); if (r === 'diff') nDiffReason++; return r !== 'diff' && r !== 'none'; }); /* 2026-11-26 16:1x: 목록형 점검(S4|inv|REGISTRY 등)은 다른 파일 누락도 같은 key 로 나옴. 개선안이 다룬 파일 이름이 지금 항목에 있을 때만 재발(20261126_155834_R12_ALL = form_scen_gen.py, checker_defect_scan.py 미등록을 11-21 set_vmo_rerun.py 안 재발로 셈) */ if (still) items.push(F(`자가 보완 뒤에도 남음: ${p.title.slice(0, 60)}`, `개선안 ${p.id} 반영 ${dfmt.fmtDT(h.at)} · 점검 항목 ${p.selfKey} 가 ${dfmt.fmtDT(chk.at)} 점검에 다시 나옴`, `S8|${p.id}`, { proposal: p.id })); }
  }
  const info = { applied: applied.length, waitingReload: waiting }; if (nDiffReason) info.diffReason = nDiffReason; if (sibSeen.size) info.siblingPending = [...sibSeen]; if (nSig) info.bySig = nSig;
  if (waitList.length) { const rw = reloadWaitItem(waitList, c); info.waitingOldestAt = rw.oldestAt; if (rw.item) items.push(rw.item); if (rw.remind) info.reloadRemind = rw.remind; }
  return R('S8', items, info);
}
// 개선안 20261128203645_SELF: 창 다시 로드 대기가 selfReloadRemindHours(12)시간 넘게 남으면 W 항목과 다시 로드 알림(그 간격에 1회). 11-28 19:57 S8 waitingReload 7, 마지막 창 로드 11-27 12:57:42 인데 숫자만 나오고 makeReloadGate 는 1회 알린 뒤 목록을 비움
const remindFile = () => path.join(selfDir(), 'reload_remind.json');
/** wl = [{ p, t0 }] (반영 완료, 효력 전). 반환 { oldestAt, item?, remind? } */
function reloadWaitItem(wl, c, now) {
  now = now || Date.now(); const hrs = Number(c.selfReloadRemindHours); const z = { oldestAt: '' }; if (!wl.length) return z;
  const s = [...wl].sort((a, b) => a.t0 - b.t0); const oldest = s[0].t0; z.oldestAt = nowLocal(oldest);
  if (!(hrs > 0) || now - oldest <= hrs * 3600000) return z;
  const ids = s.map(x => x.p.id);
  z.item = W(`창 다시 로드 대기 ${wl.length}건, 가장 오래된 반영 ${dfmt.fmtDT(z.oldestAt)}`, `개선안 ${ids.slice(0, 4).join(', ')}${ids.length > 4 ? ` 외 ${ids.length - 4}건` : ''} · 반영한 VM 코드는 VS Code 창 다시 로드 뒤 적용(${Math.floor((now - oldest) / 3600000)}시간째)`, 'S8|reloadWait');
  const st = readJson(remindFile(), {}); const last = Number(st.ms) || 0;
  if (reloadGate && now - last >= hrs * 3600000) {
    const files = [...new Set(s.flatMap(x => pt.targets(x.p)).filter(t => /^tools\/VibeManager\/[^/]+\.js$/i.test(t)).map(t => t.split('/').pop()))];
    reloadGate.request(files.length ? files : ids.slice(0, 6)); writeJson(remindFile(), { ms: now, at: nowLocal(now), n: wl.length, ids: ids.slice(0, 20) }); z.remind = { at: nowLocal(now), files: files.length ? files : ids.slice(0, 6) }; // 실행 중 체인이 있으면 게이트가 체인 끝까지 미룸
  }
  return z;
}
// ── S9 반복 수정 지점 ──
function s9() {
  const hist = mod('orch-history'); const st = hist && hist.stats(); if (!st) return R('S9', [], {}, '이력 수집 전');
  const items = [...(st.repeatFiles || []).slice(0, 12).map(r => W(`${r.file} 7일 안 변경 기록 ${r.count}건`, `${dfmt.fmtDate(r.from)} 부터, 전체 ${r.total}건, 세션 수정 ${r.edits}건`, `S9|file|${r.file}`, { file: r.file })), ...(st.repeatAsks || []).slice(0, 12).map(r => W(`같은 지시 ${r.count}건`, r.text, `S9|ask|${hash(r.text)}`))];
  return R('S9', items, { collectedAt: st.at, repeatFiles: (st.repeatFiles || []).length, repeatAsks: (st.repeatAsks || []).length });
}
// ── S10 용량 ──
const s10Prev = {}; // 파일 -> { bytes, ms } · 증가 속도 계산용(VMO 실행 중 메모리)
const s10Grow = (key, bytes, items, label) => {
  const now = Date.now(); const p = s10Prev[key]; s10Prev[key] = { bytes, ms: now };
  if (!p || now - p.ms < 5 * 60000 || bytes < p.bytes) return null;
  const raw = (bytes - p.bytes) / 1073741824 / ((now - p.ms) / 3600000); const gbh = Math.round(raw * 10) / 10;
  if (raw >= cfg().selfLogGrowGBh) items.push(W(`${label} 시간당 ${gbh}GB 증가`, `${Math.round((now - p.ms) / 60000)}분 동안 ${Math.round((bytes - p.bytes) / 1048576)}MB 늘어남 · 기준 selfLogGrowGBh ${cfg().selfLogGrowGBh}`, `S10|grow|${label}`, { file: label, gbh }));
  return gbh;
};
// 개선안 20261205144958_VISION: 도구 폴더 1층 백업(.bak_) 보관 규칙. 12-05 실측 tools/VibeManager 1층 .bak_ 1807개로 ls 가 120초 제한을 넘음.
//   마지막 수정과 이름의 날짜가 둘 다 selfDeleteMinDays(7)일 지난 것만 .vibe/orch/bak/<yyyymm>/<폴더>/ 로 옮김(삭제 안 함). 원본 파일마다 최근 bakKeepRecent(3)개는 남김.
//   반영 중(applying) 개선안의 백업 태그와 그 id 가 든 이름은 건너뜀. 옮긴 목록 = .vibe/orch/bak/moved.jsonl. 끄기 = harness.json orch.bakKeepEnabled false
//   폴더 기준 = 저장소 루트(P().root)의 tools/VibeManager, tools/Harness(시험은 임시 루트라 실제 폴더를 건드리지 않음)
// 개선안 20261215012538_SELF: 하위 폴더 tools/VibeManager/test, tools/Harness/verify 도 같은 규칙으로 옮김(12-15 실측 test/*.bak_* 31,412개, verify/*.bak_* 953개).
//   1회 이동 수 상한 = o.max(기본 orch.bakKeepMax, 없으면 1000). 상한으로 남긴 수 = 결과 left. 다음 S10 점검이 이어서 옮김
const BAK_DIRS = ['VibeManager', 'Harness', 'VibeManager/test', 'Harness/verify'];
function bakDay(name) { const m = /\.bak_(?:[a-z]+_)?(\d{4})(\d{2})(\d{2})/i.exec(name); if (!m) return 0; const t = new Date(+m[1], +m[2] - 1, +m[3]).getTime(); return Number.isFinite(t) ? t : 0; }
function applyingTags() {
  const imp = mod('orch-improve'); const tags = new Set(), ids = new Set(); if (!imp) return { tags, ids };
  try { for (const p of imp.list()) { if (!p || p.status !== 'applying') continue; ids.add(String(p.id)); if (p.selfTag) tags.add(String(p.selfTag)); if (p.applyStartMs) { const d = new Date(p.applyStartMs); tags.add(`${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_self`); } } } catch (e) { errlog.note('orch-selfcheck', 'applyingTags', e); }
  return { tags, ids };
}
// 개선안 20261209231241_INC: 게이트 기록 propId 기본값 = 반영 시작 뒤 gatePropIdMaxHours(6)시간 안의 반영 중 안만. 12-09 17:18~23:09 게이트 기록 전부에 12-04 11:23 시작한 20261201113001_SELF 가 붙음
function gateApplyingIds(list, now) {
  const hrs = Number(cfg().gatePropIdMaxHours); const maxMs = (Number.isFinite(hrs) && hrs > 0 ? hrs : 6) * 3600000; now = now || Date.now(); const ids = [];
  try { if (!list) { const imp = mod('orch-improve'); list = imp ? imp.list() : []; } for (const p of list || []) { if (!p || p.status !== 'applying') continue; const t = Number(p.applyStartMs) || 0; if (t && now - t <= maxMs) ids.push(String(p.id)); } } catch (e) { errlog.note('orch-selfcheck', 'gateApplyingIds', e); }
  return ids;
}
function bakKeep(o) {
  o = o || {}; const c = cfg(); const out = { moved: 0, bytes: 0, kept: 0, skipped: 0, fail: 0, left: 0 }; if (c.bakKeepEnabled === false || opts.bakKeep === false) return Object.assign(out, { off: true });
  const now = o.now || Date.now(); const minMs = (Number(c.selfDeleteMinDays) || 7) * 86400000; const keepN = Math.max(0, Number.isFinite(Number(c.bakKeepRecent)) ? Number(c.bakKeepRecent) : 3);
  const maxN = [o.max, c.bakKeepMax, 1000].filter(v => v != null && v !== '').map(Number).find(v => Number.isFinite(v) && v >= 0);
  const ap = o.applying || applyingTags(); const dest = path.join(P().vibeDir, 'orch', 'bak'); const lines = [];
  for (const dn of BAK_DIRS) {
    const d = path.join(P().root, 'tools', dn); const groups = {};
    for (const e of lsDir(d)) { if (!e.isFile() || !/\.bak_/.test(e.name)) continue; let st; try { st = fs.statSync(path.join(d, e.name)); } catch { continue; } const base = e.name.split('.bak_')[0]; (groups[base] = groups[base] || []).push({ name: e.name, mtime: st.mtimeMs, size: st.size, day: bakDay(e.name) }); }
    for (const list of Object.values(groups)) {
      list.sort((a, b) => (Math.max(b.day, b.mtime) - Math.max(a.day, a.mtime)) || (b.mtime - a.mtime));
      list.forEach((f, i) => {
        if (i < keepN) { out.kept++; return; }
        const tag = f.name.slice(f.name.indexOf('.bak_') + 5);
        if ([...ap.tags].some(t => tag.startsWith(t)) || [...ap.ids].some(id => tag.includes(id))) { out.skipped++; return; }
        if (now - f.mtime < minMs || (f.day && now - f.day < minMs)) { out.kept++; return; }
        if (out.moved + out.fail >= maxN) { out.left++; return; }
        const ref = new Date(f.day || f.mtime); const to = path.join(dest, `${ref.getFullYear()}${two(ref.getMonth() + 1)}`, dn); let tf = path.join(to, f.name);
        try { fs.mkdirSync(to, { recursive: true }); if (fs.existsSync(tf)) tf = `${tf}.${now}`; fs.renameSync(path.join(d, f.name), tf); out.moved++; out.bytes += f.size; lines.push(JSON.stringify({ at: nowLocal(now), from: `tools/${dn}/${f.name}`, to: path.relative(P().root, tf).replace(/\\/g, '/'), bytes: f.size, mtime: nowLocal(f.mtime) })); }
        catch (e) { out.fail++; errlog.note('orch-selfcheck', 'bakKeep', e); } // 쓰는 프로세스가 쥔 파일 = 다음 점검에서 다시
      });
    }
  }
  if (lines.length) { try { fs.mkdirSync(dest, { recursive: true }); fs.appendFileSync(path.join(dest, 'moved.jsonl'), lines.join('\n') + '\n', 'utf8'); } catch (e) { errlog.note('orch-selfcheck', 'bakKeepLog', e); } }
  return out;
}
function s10() {
  let bk = null; try { bk = bakKeep(); } catch (e) { errlog.note('orch-selfcheck', 'bakKeep', e); }
  const c = cfg(); const items = []; const logs = path.join(P().vibeDir, 'logs'); let total = 0, n = 0; const big = [];
  for (const e of lsDir(logs)) { if (!e.isFile()) continue; try { const s = fs.statSync(path.join(logs, e.name)); total += s.size; n++; s10Grow(`log|${e.name}`, s.size, items, `.vibe/logs/${e.name}`); if (s.size >= c.selfLogBigGB * 1073741824) big.push({ file: e.name, gb: Math.round(s.size / 1073741824 * 10) / 10, bytes: s.size, mtime: dfmt.fmtDT(s.mtimeMs) }); } catch { } }
  // S-Z 19차(2026-11-27): 서버 로그 크기 상한(orch.serverLogMaxMB, 기본 200MB, 0 = 끔)을 넘었는데 logpipe.js 분할 파일(<로그>_partN.log)이 없으면 상한 없이 쓰는 파일.
  //   실례 .vibe/logs/2026-11-23T11-24-48_NSCM_BE.log 57.5GB: 23일 11:24 기동 BE(상한 기능 26일 반영 전) 표준 출력이 27일 12:21 까지 시간당 3.3GB 늘어남
  const capMb = Number(c.serverLogMaxMB); const capB = (Number.isFinite(capMb) && capMb > 0 ? capMb : 200) * 1048576;
  const noCap = f => { if (capMb === 0) return false; try { return require('./logpipe').partsOf(path.join(logs, f)).length === 0; } catch { return false; } };
  for (const b of big.sort((x, y) => y.gb - x.gb)) { const nc = b.bytes > capB && noCap(b.file);
    items.push(W(`.vibe/logs/${b.file} ${b.gb}GB`, `마지막 수정 ${b.mtime}${nc ? ` · 크기 상한 ${Math.round(capB / 1048576)}MB 를 넘었는데 분할 파일(_partN) 없음 = 상한 없이 쓰는 파일(상한 기능 전에 띄운 서버 출력 등). 그 서버를 VM 에서 다시 띄우면 상한 적용(재시작은 사용자 판단)` : ''}`, `S10|log|${b.file}`, { file: `.vibe/logs/${b.file}`, gb: b.gb, ...(nc ? { noCap: true } : {}) })); }
  const cnt = (d, re, depth) => { let k = 0; for (const e of lsDir(d)) { if (e.isDirectory()) { if (depth > 0 && e.name !== 'node_modules') k += cnt(path.join(d, e.name), re, depth - 1); } else if (re.test(e.name)) k++; } return k; };
  const bakRepo = cnt(vmDir(), /\.bak_\d{8}/, 2); const bakInst = extDir() && fs.existsSync(extDir()) && path.resolve(extDir()) !== path.resolve(vmDir()) ? cnt(extDir(), /\.bak_\d{8}/, 2) : 0; const snaps = lsDir(path.join(P().vibeDir, 'orch', 'snap')).filter(e => e.isDirectory()).length;
  // 2026-11-20 사용자 지시 'BE 로그 용량도 용량 점검에': nscm-be/logs(로컬 BE 파일 로그, logback local FILE). 기준 = selfLogBigGB(종전 값 그대로) · 실측 11:38 nscm.log 15GB(오늘 하루치)
  // 개선안 20261204105005_SELF: 경로 = 팩 계약 tobeBe.logDir()(orch-dict.js pack.beLogDir, 없으면 nscm-be/logs)
  const od = mod('orch-dict'); const beRel = (od && od.pack ? od.pack.beLogDir(P().root) : `${pt.projDirs(P().root).be || '.'}/logs`).replace(/\\/g, '/').replace(/\/+$/, '');
  const beDir = path.join(P().root, ...beRel.split('/')); let beTotal = 0, beN = 0; const beBig = [];
  for (const e of lsDir(beDir)) { if (!e.isFile()) continue; try { const s = fs.statSync(path.join(beDir, e.name)); beTotal += s.size; beN++; s10Grow(`be|${e.name}`, s.size, items, `${beRel}/${e.name}`); if (s.size >= c.selfLogBigGB * 1073741824) beBig.push({ file: e.name, bytes: s.size, gb: Math.round(s.size / 1073741824 * 10) / 10, mtime: dfmt.fmtDT(s.mtimeMs) }); } catch { /* 읽기 실패 = 건너뜀 */ } }
  for (const b of beBig.sort((x, y) => y.bytes - x.bytes)) items.push(W(`${beRel}/${b.file} ${b.gb}GB`, `마지막 수정 ${b.mtime} · BE 로컬 파일 로그(logback-spring.xml local FILE, config-local.yml logging.file.path ./logs) · 정리와 로그 수준 조정은 사용자 승인 대상`, `S10|belog|${b.file}`, { file: `${beRel}/${b.file}`, gb: b.gb }));
  let diskFreeGB = null; try { if (fs.statfsSync) { const sf = fs.statfsSync(P().root); diskFreeGB = Math.round(sf.bavail * sf.bsize / 1073741824 * 10) / 10; } } catch { diskFreeGB = null; }
  return R('S10', items, { logsGB: Math.round(total / 1073741824 * 10) / 10, logFiles: n, bigFiles: big.length, bakRepo, bakInstalled: bakInst, snapDirs: snaps, beLogsGB: Math.round(beTotal / 1073741824 * 10) / 10, beLogFiles: beN, beBigFiles: beBig.length, diskFreeGB, ...(bk ? { bakKeep: bk } : {}) });
}
// ── S11 고정 문구 ──
async function s11() {
  const tool = path.join(P().root, 'tools', 'Docs', 'doc_style.py'); if (!fs.existsSync(tool) || opts.docStyle === false) return R('S11', [], {}, 'doc_style.py 없음');
  const out = path.join(selfDir(), 'doc_style'); const files = vmJsFiles().map(f => path.join(vmDir(), f));
  const r = await sh('python', [tool, ...files, '--out', out, '--quiet'], { timeoutSec: 300 });
  if (r.code === 0) return R('S11', [], { files: files.length });
  if (r.code !== 1) return R('S11', [W(`doc_style.py exit ${r.code}`, r.out.slice(-300), 'S11|run')], { files: files.length });
  // 줄 형식 '<파일> | 문장 n | 위반 m | 종류…'
  const per = []; for (const l of r.out.split(/\r?\n/)) { const m = /^\s*(\S+\.js)\s*\|\s*문장\s*(\d+)\s*\|\s*위반\s*(\d+)\s*\|?\s*(.*)$/.exec(l); if (m && Number(m[3])) per.push({ file: m[1], n: Number(m[3]), kinds: m[4].trim() }); }
  per.sort((a, b) => b.n - a.n); const total = per.reduce((n, x) => n + x.n, 0);
  if (!per.length) return R('S11', [W('doc_style.py 위반 보고(줄 형식 미해석)', r.out.slice(-300), 'S11|style')], { files: files.length });
  const x = R('S11', per.map(v => W(`${v.file} 문장 규칙 위반 ${v.n}건`, v.kinds, `S11|${v.file}`, { file: v.file, n: v.n })), { files: files.length, violations: total, report: path.relative(P().root, out).replace(/\\/g, '/') }); x.count = total; return x;
}
// 개선안 20261126132614_SELF(L4 단계 원장 20261125000616_VISION 단계 2): S11 이 기준선보다 늘어난 문장 위반을 L1 정리 개선안(fix, 자동 반영 대상)으로 올린다.
//   기준선 = .vibe/orch/selfcheck/style_base.json per(파일별 위반 수, 처음 = 0건. 1차 반영 20261123000643_VISION 뒤 36개 파일 0건 실측). 위반이 줄면 기준선도 내린다.
//   올린 안이 처리 중(pending, approved, applying)이면 새로 올리지 않는다. 사용자가 반려하면 그 안의 건수를 기준선으로 받아들인다. 끄기 = harness.json orch.styleL1Fix false
const STYLE_OPEN_RE = /^(pending|approved|applying)$/;
function styleLines(f) {
  const t = readText(path.join(selfDir(), 'doc_style', `${f}.style.csv`)).replace(/^﻿/, ''); const out = [];
  for (const l of t.split(/\r?\n/).slice(1)) { const c = l.split(','); if (c.length > 3 && c[c.length - 1] === '문장') out.push(`${c[1]} ${c[2]}`); }
  return out;
}
function styleL1(chk) {
  if (!chk || !/^(ok|warn)$/.test(chk.status) || cfg().styleL1Fix === false || opts.styleL1 === false) return null;
  if ((chk.items || []).some(it => /^S11\|(run|style)$/.test(it.key))) return null; // 측정 실패 = 기준선을 건드리지 않음
  const imp = mod('orch-improve'); if (!imp) return null;
  const bf = path.join(selfDir(), 'style_base.json'); const b = readJson(bf, {}); const base = Object.assign({}, b.per || {}); const raised = Array.isArray(b.raised) ? b.raised : [];
  const cur = {}; for (const it of chk.items || []) if (it.file && Number(it.n) > 0) cur[it.file] = Number(it.n);
  const last = raised[raised.length - 1]; const lastP = last && imp.get ? imp.get(last.id) : null;
  if (last && lastP && lastP.status === 'rejected' && !last.accepted) { for (const [f, n] of Object.entries(last.per || {})) base[f] = Math.max(base[f] || 0, n); last.accepted = nowLocal(); }
  for (const f of Object.keys(base)) base[f] = Math.min(base[f], cur[f] || 0);
  const up = Object.keys(cur).filter(f => cur[f] > (base[f] || 0)).sort();
  const r = { at: nowLocal(), up: up.map(f => `${f} ${base[f] || 0} → ${cur[f]}`) };
  if (up.length && lastP && STYLE_OPEN_RE.test(lastP.status)) r.open = last.id;
  else if (up.length) {
    const per = Object.fromEntries(up.map(f => [f, cur[f]])); const total = up.reduce((n, f) => n + cur[f], 0);
    const where = up.map(f => `${f}: ${styleLines(f).slice(0, 8).join(', ') || '줄 미해석'}`).join(' / ');
    const a = imp.add({
      title: `VM 고정 문구 문장 규칙 위반 정리 ${total}건(${up.join(', ')})`, impact: 'fix', level: 'L1', levelWhy: `S11 기준선보다 늘어난 문장 위반 ${total}건. 문구 수정만`,
      check: 'S11', selfKey: 'S11|L1', evidence: `S11 점검 ${chk.at || nowLocal()} · 기준선 .vibe/orch/selfcheck/style_base.json · 보고 .vibe/orch/selfcheck/doc_style/<파일>.style.csv · ${where}`.slice(0, 1200),
      targets: up.map(f => `tools/VibeManager/${f}`),
      before_after: `문장 규칙 위반 ${up.map(f => `${f} ${cur[f]}건`).join(', ')} → 0건. 보고 csv 의 '고치는 법' 대로 문구만 고침. 줄 머리 상태 표지, 메뉴 이름 인용, 사용자 인용 원문, 코드 식별자는 고치지 않음`,
      verify: `python tools/Docs/doc_style.py ${up.map(f => `tools/VibeManager/${f}`).join(' ')} --quiet 문장 위반 ${total} → 0, exit 0`,
      rollback: '개선안 탭 되돌리기', sig: `S11-L1|${hash(`${dayTag()}|${up.map(f => `${f}:${cur[f]}`).join(',')}`).replace(/\d/g, d => 'ghijklmnop'[d])}`, // orch-improve normSig 가 숫자를 n 으로 바꿔 건수·일자가 다른 안도 같은 안으로 봄 → 글자로 바꾼 지문
    }, 'self');
    if (a.id) { raised.push({ id: a.id, at: nowLocal(), per }); r.added = a.id; } else r.dup = a.dup || '';
  }
  writeJson(bf, { at: nowLocal(), per: base, raised: raised.slice(-20) });
  return r;
}
// ── S12 설정 정합 ──
function s12() {
  const items = []; const h = require('./vibe-ctx').readHarnessOf(P()); const orch = (h && h.orch) || {}; const src = vmJsFiles().map(f => readText(path.join(vmDir(), f))).join('\n');
  // 개선안 20261126190702_SELF: hook 스크립트(.claude/hooks, tools/Harness/hooks 의 .js, .ps1, .py, .sh, .bak_ 제외)가 읽는 orch 키도 '읽는 코드 있음'(실례 auto-improve-on-stop.js:17,20 orch.autoImproveOnStop, autoImproveMaxPerSession)
  const hookSrc = [path.join(P().root, '.claude', 'hooks'), path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'hooks')].flatMap(d => lsDir(d).filter(e => e.isFile() && /\.(js|cjs|mjs|ps1|py|sh)$/i.test(e.name) && !/\.bak_/.test(e.name)).map(e => readText(path.join(d, e.name)))).join('\n');
  const allSrc = `${src}\n${hookSrc}`;
  for (const k of Object.keys(orch)) if (!new RegExp(`\\b${k}\\b`).test(allSrc)) items.push(W(`harness.json orch.${k} 를 읽는 코드 없음`, 'VM 코드(tools/VibeManager/*.js)와 hook 스크립트(.claude/hooks, tools/Harness/hooks)에서 이름을 찾지 못함', `S12|orch|${k}`));
  const pkg = readJson(path.join(vmDir(), 'package.json'), {}); const props = Object.keys((((pkg.contributes || {}).configuration || {}).properties) || {});
  const pkgText = readText(path.join(vmDir(), 'package.json'));
  for (const k of props) { const short = k.replace(/^vibeManager\./, ''); if (pkgText.includes(`config.${k}`)) continue; /* package.json when 절이 쓰는 설정 */ if (!src.includes(`'${short}'`) && !src.includes(`"${short}"`) && !src.includes(`\`${short}\``)) items.push(W(`설정 ${k} 를 읽는 코드 없음`, "get('…') 호출을 찾지 못함", `S12|cfg|${k}`)); }
  return R('S12', items, { orchKeys: Object.keys(orch).length, settings: props.length });
}
// ── S13 사용자 지적(2026-11-20 사용자 지시: 상황을 보고 입력한 지적은 감시가 자가진단하고 보완) · 원장 tools/VibeManager/user_checks.json · 감지기 orch-usercheck.js ──
// 개선안 20261205150557_VISION 단계 3: 감지기 점검(s13Scan)만 엔진에서 돎. 학습(maybeLearn), 규칙 점검(maybeSweep)은 Claude 를 확장 쪽 에이전트 자리(withLock)로 부르므로 확장에서 돎
async function s13Scan() {
  const uc = mod('orch-usercheck'); if (!uc) return modWait['orch-usercheck'] ? { items: [], info: { wait: modWait['orch-usercheck'] } } : null;
  if (!uc.ready()) uc.init({ paths: getPaths, vmDir: vmDir() });
  const r = uc.checkAsync ? await uc.checkAsync() : uc.check(); return { items: r.items || [], info: r.info || {} };
}
async function s13(pre) {
  const uc = mod('orch-usercheck'); if (!uc) { const w = modWait['orch-usercheck']; return w ? R('S13', [], { wait: w }, w) : R('S13', [], {}, 'orch-usercheck.js 없음'); }
  if (!uc.ready()) uc.init({ paths: getPaths, vmDir: vmDir() });
  const r = pre || await s13Scan(); if (r && r.info && r.info.wait) return R('S13', [], r.info, r.info.wait);
  if (r.info && r.info.off) return R('S13', [], r.info, '사용자 지적 점검 꺼짐(userCheckEnabled)'); // 2026-12-03: 세션 기록 스캔은 worker(offthread) 결과를 기다려 씀(메인 스레드 S13 10,048ms 측정 20:18)
  const items = r.items.map(it => (it.level === 'warn' ? W : F)(`${it.uid} ${it.what}`, it.detail, it.key, Object.assign({ uid: it.uid, quote: it.quote }, it.lastMs != null ? { lastMs: it.lastMs } : {})));
  try { r.info.learnStarted = uc.maybeLearn(); } catch (e) { errlog.note('orch-selfcheck', 's13 learn', e); }
  // 2026-11-23 사용자 지시: 프롬프트로 고친 지시를 규칙(user_rules.json)으로 모아, 지정하지 않은 곳의 같은 문제를 자가점검으로 찾아 개선안(orch-userrule.js)
  try { const ur = mod('orch-userrule'); if (ur) { if (!ur.ready()) ur.init({ paths: getPaths, vmDir: vmDir() }); r.info.userRule = ur.status(); r.info.userRuleStarted = ur.maybeSweep(); } } catch (e) { errlog.note('orch-selfcheck', 's13 userrule', e); }
  return R('S13', items, r.info);
}
// S14 개입 정확도(2026-11-20 플랜 J4): VMO 개입 장부(orch-ledger.js)의 사후 검증 결과를 규칙별로 센다. 오판 = fail · 관찰 모드, 미확인 과다, 검증 기한 지남, 사용자 재실행 신호 = warn
function ledgerM() { const lg = mod('orch-ledger'); if (lg && !lg.ready()) lg.init({ paths: getPaths }); return lg; }
function s14() {
  const lg = ledgerM(); if (!lg) return R('S14', [], {}, 'orch-ledger.js 없음');
  const c = cfg(); if (c.ledgerEnabled === false) return R('S14', [], { off: true }, '개입 장부 꺼짐(ledgerEnabled)');
  const st = lg.stats(); const items = []; let ok = 0, fp = 0, unk = 0, noeff = 0, pend = 0, react = 0;
  for (const [rule, b] of Object.entries(st.byRule)) {
    ok += b.ok; fp += b.false; unk += b.unknown; noeff += b.noeffect; pend += b.pending; react += b.react; const judged = b.ok + b.false + b.noeffect + b.unknown;
    if (b.false) items.push(F(`${rule} 개입 오판 ${b.false}건`, `최근 ${st.days}일 개입 ${b.n}건 중 오판 ${b.false} · 맞음 ${b.ok} · 효과 없음 ${b.noeffect} · 미확인 ${b.unknown}. ${st.falses.filter(x => x.rule === rule).slice(-2).map(x => `${dfmt.fmtDT(x.at)} ${x.screen || ''} ${x.why}`).join(' / ').slice(0, 400)}`, `S14|${rule}|false`));
    if (judged >= 4 && b.unknown / judged > 0.5) items.push(W(`${rule} 사후 검증 미확인 ${b.unknown}/${judged}`, '개입 전제를 다시 확인할 원천이 부족함(장부 premise 보강 필요)', `S14|${rule}|unknown`));
    if (b.noeffect >= 2) { const rc = (st.noeffects || []).filter(x => x.rule === rule).slice(-2).map(x => `${dfmt.fmtDT(x.at)} ${x.screen || ''} ${x.why}`).join(' / ').slice(0, 400); items.push(W(`${rule} 개입 효과 없음 ${b.noeffect}건`, `개입 뒤에도 같은 문제가 남음${rc ? `. 최근 사유 ${rc}` : ''}`, `S14|${rule}|noeffect`)); }
    if (b.react && !b.false) items.push(W(`${rule} 개입 뒤 사용자 재실행 ${b.react}건`, `VMO 가 멈춘 화면을 사용자가 ${c.userReactMin || 15}분 안에 다시 실행함. 오판 의심(판정은 맞음 또는 미확인)`, `S14|${rule}|react`));
  }
  for (const [rule, m] of Object.entries(st.observe || {})) if (m && m.mode === 'observe') items.push(W(`${rule} 관찰 모드`, `${dfmt.fmtDT(m.since || '')} 부터 사건만 올리고 개입하지 않음. 사유 ${String(m.why || '').slice(0, 200)}${m.proposal ? ` · 개선안 ${m.proposal} 반영 완료 때 해제` : ''}`, `S14|${rule}|observe`));
  if (st.overdue) items.push(W(`사후 검증 기한 지남 ${st.overdue}건`, '개입 뒤 판정이 나지 않은 채 기한이 지남(orch-ledger tick 확인)', 'S14|overdue'));
  return R('S14', items, { days: st.days, total: st.total, ok, false: fp, noeffect: noeff, unknown: unk, pending: pend, react, undone: st.undone || 0, observe: Object.keys(st.observe || {}).filter(k => st.observe[k] && st.observe[k].mode === 'observe') });
}
// S15 진단 사다리(2026-11-20 플랜 K4): 올림 조건이 참인데 아직 진단이 안 돈 묶음 = 주의 · 개념 재정립(L4) 승인 대기 = 주의
function ladderM() { const l = mod('orch-ladder'); if (l && !l.ready()) l.init({ paths: getPaths }); return l; }
// ── S16 검사기 판정 결함(2026-11-26 사용자 지시 'VMO 가 지금 하고 있는 보완 작업을 자가검진해서 보완 · 자동 승인') · 스캔 tools/Harness/verify/checker_defect_scan.py · 진단 orch-checkerscan.js ──
// 2026-12-02 사용자 지적(BATCH JOB 10/16 에서 14:41~15:24 정지): S16 스캔(검사기 최대 600초, 세션 작업 최대 900초, 작업 영역 탐지기 8개 각 최대 600초)을 순서대로 기다리는 동안
//   run() 이 끝나지 않아 tick 의 자동 반영(autoApplyNext)과 반영 게이트(gate 가 같은 run 을 기다림)가 멈춤. 14:42:27 정기 점검 2344초 실측.
//   스캔은 뒤에서 돌리고 s16WaitSec(기본 30초) 안에 끝나지 않으면 지난 결과를 냄. 끝난 결과는 다음 점검이 씀. 스캔은 한 번에 1개만
let s16Job = null, s16Done = null;
const s16Of = r => (r.skip ? R('S16', [], r.info || {}, r.skip) : R('S16', r.items.map(it => W(it.what, it.detail, it.key, { rows: it.rows })), r.info)); // 전부 warn — 진단·개선안은 orch-checkerscan 이 따로(사건 장부·VM 진단과 겹치지 않게)
async function s16() {
  if (cfg().checkerScanEnabled === false) return R('S16', [], {}, '검사기 판정 결함 점검 꺼짐(checkerScanEnabled)');
  const cs = mod('orch-checkerscan'); if (!cs) return R('S16', [], {}, 'orch-checkerscan.js 없음');
  if (!cs.ready()) cs.init({ paths: getPaths });
  if (!s16Job) { const t0 = Date.now(); s16Job = cs.check().then(r => s16Of(r), e => R('S16', [F('S16 점검 중 오류', e.message, 'S16|error')], {})).then(o => { o.scanMs = Date.now() - t0; o.scanEnd = nowLocal(); s16Done = o; return o; }).finally(() => { s16Job = null; }); s16Job.t0 = t0; }
  const job = s16Job; const waitMs = Math.max(0, Number(cfg().s16WaitSec != null ? cfg().s16WaitSec : 30)) * 1000; let tm = null;
  const out = await Promise.race([job, new Promise(res => { tm = setTimeout(() => res(null), waitMs); })]); clearTimeout(tm);
  if (out) return out;
  const prev = s16Done || (result().checks || {}).S16; const since = nowLocal(job.t0);
  if (!prev) return R('S16', [], { scanning: since }, `스캔 진행 중(${since} 시작), 지난 결과 없음`);
  return Object.assign({}, prev, { info: Object.assign({}, prev.info, { scanning: since, from: prev.scanEnd || prev.at || '' }) });
}
function s15() {
  const l = ladderM(); if (!l) return R('S15', [], {}, 'orch-ladder.js 없음'); const c = cfg(); if (c.ladderEnabled === false) return R('S15', [], { off: true }, '진단 사다리 꺼짐(ladderEnabled)');
  const sm = l.summary(); const imp = (l.improveRef && l.improveRef()) || mod('orch-improve'); const items = []; const recOnly = [];
  for (const b of sm.bundles.filter(x => x.status === 'open')) {
    // 개선안 20261201022120_SELF_2: L2 묶음은 orch-ladder.js 가 원장에만 기록하고 AI 진단을 하지 않음 = 진단 대기 항목으로 내지 않고 info.recordOnly 로 셈
    if (b.level === 'L2' && !b.runs) { recOnly.push(b.key); continue; }
    if (!b.runs) items.push(W(`${b.level} 진단 대기: ${b.title}`, `올림 조건 ${b.why} · ${(c.ladderMaxPerDay || 0) > 0 ? `하루 진단 상한 ${c.ladderMaxPerDay}건 또는 ` : ''}다음 점검 때 진단`, `S15|wait|${b.key}`));
    const pid = b.lastRun && b.lastRun.proposal; let pr = null; try { pr = pid && imp && imp.get ? imp.get(pid) : null; } catch { pr = null; /* 개선안 모듈 준비 전 */ }
    if (b.level === 'L4' && pr && pr.status === 'pending') items.push(W(`개념 재정립 승인 대기: ${String(pr.title).slice(0, 80)}`, `개선안 ${pr.id}${b.lastRun.doc ? ` · 문서 ${b.lastRun.doc}` : ''}`, `S15|l4|${b.key}`));
  }
  return R('S15', items, { L3: sm.open.L3 || 0, L4: sm.open.L4 || 0, dayRuns: sm.dayRuns || 0, total: sm.bundles.length, recordOnly: recOnly.length, recordOnlyKeys: recOnly.slice(0, 10) });
}
let ladderRunning = false;
// ── S17 토큰 낭비(2026-12-07 사용자 지시 'VMO 의 기능에 토큰이 낭비되는지 모니터링 하고 낭비 요소가 있으면 보완') · 스캔 orch-tokwatch.js(worker) ──
//   실패 항목 = 같은 개선안 반복 반영(T1), 다시 읽은 양이 큰 도구 결과 반복(T2), 편집 없이 끝난 반영 세션(T3) → 사건 R12 → 진단 → 개선안. 경고 = 같은 호출 반복(T4), 중간 캐시 끊김(T5)
//   스캔 간격 tokWatchMin(기본 60분), 그 사이는 지난 결과. 스캔은 뒤에서, s17WaitSec(기본 30초) 안에 안 끝나면 지난 결과. 끄기 = orch.tokWatchEnabled false. 기준 키 = orch-tokwatch.js DEF(harness.json orch 같은 이름으로 바꿈)
let s17Job = null, s17Done = null;
function s17Cfg() { const c = cfg(); const o = {}; for (const k of Object.keys(c)) if (/^tok[A-Z]/.test(k)) o[k] = c[k]; return o; }
async function s17() {
  const c = cfg(); if (c.tokWatchEnabled === false) return R('S17', [], {}, '토큰 낭비 점검 꺼짐(tokWatchEnabled)');
  const tw = mod('orch-tokwatch'); if (!tw) return R('S17', [], {}, 'orch-tokwatch.js 없음');
  const gapMs = Math.max(1, Number(c.tokWatchMin != null ? c.tokWatchMin : tw.DEF.tokWatchMin)) * 60000; const prev = s17Done || (result().checks || {}).S17;
  if (!s17Job && prev && prev.scanMsAt && Date.now() - prev.scanMsAt < gapMs) return prev;
  if (!s17Job) { const t0 = Date.now(); s17Job = tw.check({ root: P().root, vibeDir: P().vibeDir, cfg: s17Cfg() }).then(r => R('S17', r.items.map(it => it.level === 'warn' ? W(it.what, it.detail, it.key) : F(it.what, it.detail, it.key)), r.info), e => R('S17', [W('S17 점검 중 오류', e.message, 'S17|error')], {})).then(o => { o.scanMs = Date.now() - t0; o.scanMsAt = Date.now(); o.scanEnd = nowLocal(); s17Done = o; return o; }).finally(() => { s17Job = null; }); s17Job.t0 = t0; }
  const job = s17Job; const waitMs = Math.max(0, Number(c.s17WaitSec != null ? c.s17WaitSec : 30)) * 1000; let tm = null;
  const out = await Promise.race([job, new Promise(res => { tm = setTimeout(() => res(null), waitMs); })]); clearTimeout(tm);
  if (out) return out;
  const since = nowLocal(job.t0); if (!prev) return R('S17', [], { scanning: since }, `스캔 진행 중(${since} 시작), 지난 결과 없음`);
  return Object.assign({}, prev, { info: Object.assign({}, prev.info, { scanning: since, from: prev.scanEnd || prev.at || '' }) });
}
/** S17 스캔 차례인지(간격 tokWatchMin 지남, 스캔 중 아님, 켜짐). AI 한도 멈춤 중 tick 이 씀 */
function c0LimitS17() { return cfg().tokWatchOnAiStop !== false; } // 끄기 = harness orch.tokWatchOnAiStop false
function s17Due() { const c = cfg(); if (c.tokWatchEnabled === false || s17Job) return false; const tw = mod('orch-tokwatch'); if (!tw) return false; const gapMs = Math.max(1, Number(c.tokWatchMin != null ? c.tokWatchMin : tw.DEF.tokWatchMin)) * 60000; const prev = s17Done || (result().checks || {}).S17; return !(prev && prev.scanMsAt && Date.now() - prev.scanMsAt < gapMs); }
const RUN = { S17: s17, S16: s16, S15: s15, S14: s14, S1: s1, S2: s2, S3: s3, S4: s4, S5: s5, S6: s6, S7: s7, S8: s8, S9: s9, S10: s10, S11: s11, S12: s12, S13: s13 };
// 개선안 20261209222154_SELF(개념 단계 2): S1, S2 를 VMO 엔진 프로세스(vmo-engine.js)에서 돌림. 켜기 = 설정 vibeManager.orch.engineProcess(extension.js 가 enable)
//   엔진 결과 info.proc = 'engine'. 엔진 호출 실패(꺼짐 제외) = 같은 프로세스에서 다시 돌고 info.engineFail 에 사유. 엔진 안에서는 enable 하지 않아 같은 프로세스 경로로 돎
// 개선안 20261205150557_VISION 단계 3: 엔진 대상을 S7, S8 을 뺀 15개로 넓힘. S7 = 감시기, 에이전트 메모리 상태(watch.health, agent.status), S8 = 창 다시 로드 알림 게이트(reloadGate)라 확장에서 돎.
//   S13 은 감지기 점검만 엔진(s13Scan), 학습, 규칙 점검은 확장. S16, S17 뒤 스캔 상태(s16Job, s17Job)는 엔진 프로세스 안에 남아 다음 호출이 이어 씀
const ENGINE_CHECKS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17'];
const ENGINE_LOCAL = ['S7', 'S8'];
const engineM = () => mod('vmo-engine');
function engineOn(id) { const e = ENGINE_CHECKS.includes(id) ? engineM() : null; return !!(e && e.enabled()); }
const ENGINE_TMO_SEC = { S2: null, S4: 420, S11: 360, S13: 360 }; // S2 = selfTestTimeoutSec + 60, S4 = inventory_check 2번(각 180초), 나머지 360초
const engineInit = () => { const o = {}; for (const [k, v] of Object.entries(opts || {})) if (v == null || /^(string|number|boolean)$/.test(typeof v)) o[k] = v; return { paths: JSON.parse(JSON.stringify(P() || {})), opts: Object.assign(o, { timer: false, autoSync: false, incidents: false, hotStale: false }) }; };
/** 엔진 안에서 부르는 점검 1개(같은 프로세스 경로) */
async function runLocal(id, o) { if (!RUN[id]) throw new Error(`점검 없음 ${id}`); const was = lowPri; lowPri = !!(o && o.low); try { return await (id === 'S1' ? s1({ undef: !!(o && o.undef) }) : id === 'S2' ? s2(o && o.watch, o && o.freeze) : RUN[id]()); } finally { lowPri = was; } }
// 2026-12-10 사용자 지시 'BATCH JOB 이 개선안을 반영할 때마다 앞뒤로 도는 반영 게이트는 BACKGROUND 에서 돌도록':
//   반영 게이트 회차(why '개선안 반영 게이트…')는 ① 점검이 띄우는 프로세스(시험 실행기와 시험 파일, 문장 검사)를 낮은 우선순위(BELOW_NORMAL)로 띄우고
//   ② 진행, 끝 알림에 gate 표시를 붙여 VMO 화면이 '자가진단 점검 중' 카드, 자가진단 탭 새 결과 표시를 띄우지 않음(BATCH JOB 행 'GATE 판정 중'만). 끄기 = harness.json orch.gateBackground false
const isGateWhy = w => /^개선안 반영 게이트/.test(String(w || ''));
const gateBg = w => isGateWhy(w) && cfg().gateBackground !== false;
let lowPri = false; let runWhy = '';
/** 점검 1개. 엔진이 켜져 있고 S1, S2 면 엔진에서 돌림. o.low = 낮은 우선순위 */
async function runCheck(id, o) {
  if (!engineOn(id)) return runLocal(id, o);
  const eng = engineM(); const tmo = (id === 'S2' ? Number(cfg().selfTestTimeoutSec || 900) + 60 : (ENGINE_TMO_SEC[id] || 360)) * 1000;
  const fn = id === 'S13' ? '_s13Scan' : '_runLocal'; let r;
  try { r = await eng.call({ module: 'orch-selfcheck.js', fn, args: id === 'S13' ? [] : [id, { low: !!(o && o.low), undef: !!(o && o.undef), ...(o && o.watch ? { watch: o.watch } : {}), ...(o && o.freeze ? { freeze: o.freeze } : {}) }], init: engineInit() }, { timeoutMs: tmo }); } catch (e) {
    // 개선안 20261214234822_SELF: 호출 중 엔진이 꺼짐(창 종료 deactivate → enable(false)) = 기록, 확장 안 실행 없이 closing 오류를 던짐(vm_errors engine S 12건 모두 0~47초 뒤 새 창 로드)
    if (!eng.enabled()) { const c = new Error(`창 종료로 엔진 점검 ${id} 끊김`); c.closing = true; throw c; }
    // 개선안 20261215235709_INC: stop() 거절(code ENGINE_STOPPED) = VM 오류로 남기지 않음. 같은 프로세스 재실행은 종전대로(12-15 23:47 engine S16 등 누계 13건)
    if (!(e && e.code === 'ENGINE_STOPPED')) errlog.note('orch-selfcheck', `engine ${id}`, e); const x = await runLocal(id, o); x.info = Object.assign({}, x.info, { engineFail: String(e.message || e).slice(0, 200) }); return x;
  }
  if (id === 'S13') r = r ? await s13(r) : R('S13', [], {}, 'orch-usercheck.js 없음');
  r.info = Object.assign({}, r.info, { proc: 'engine' }); return r;
}

// ── 실행 · 사건 연결 ──
/** 개선안 20261210203212_INC: VM 파일별 크기:수정 시각 표 { 파일: 값 }. 점검 도중 바뀐 파일 이름을 staleWhy 에 적는 데 씀 */
function fpMap() { const map = {}; const tests = lsDir(path.join(vmDir(), 'test')).filter(e => e.isFile() && /\.js$/.test(e.name)).map(e => `test/${e.name}`).sort(); // 시험 파일이 바뀌어도 무거운 점검(S2)을 다시 돌린다(2026-11-19)
  for (const f of [...vmJsFiles(), 'package.json', 'quick.json', 'steps.json', ...tests]) { try { const s = fs.statSync(path.join(vmDir(), f)); map[f] = `${s.size}:${Math.round(s.mtimeMs)}`; } catch { } } return map; }
const fpOf = map => hash(Object.keys(map).map(f => `${f}:${map[f]}`).join('|'));
function fingerprint() { return fpOf(fpMap()); }
/** 'VM 파일 변경: 파일 이름 앞 6개'. a, b = fpMap() 시작, 끝 */
const vmWhy = (a, b) => `VM 파일 변경: ${extDiff(a, b, 6).join(', ')}`;
// 개선안 20261129213255_SELF: 시험(S2)이 읽는 VM 밖 파일의 지문. nscm-fe/node_modules 는 넣지 않음. 목록을 읽다 오류가 나면 ''(재사용 안 함)
const EXT_DIRS = ['tools/Harness', 'tools/Docs', 'tools/CloudPkg', 'tools/Analysis', '.claude/hooks'];
// 개선안 20261216020317_INC: 다른 세션의 plan_state.py set/done 기록마다 S2 를 다시 잼(12-16 01:17~01:22 3건, 묶음 514초). 지문에서 뺌
//   이 파일을 읽는 시험 4개(t_orch_ladder.js, t_plan_release.js, t_plan_release_cli.js, t_orch_usercheck.js)는 임시 루트의 자기 표본만 읽음
const EXT_SKIP = new Set(['tools/Harness/plan_state.json']);
// 개선안 20261216020319_INC: tools/Docs/_once = 다른 세션의 일회성 스크립트. 12-16 08:25 추적 표(s2_ext_deps.json)에서 이 폴더를 읽은 시험은 t_s1_undef.js 1개이고 지문 순회(extFp)가 읽은 것. 앞머리로 뺌
const EXT_SKIP_PRE = ['tools/Docs/_once/'];
const extSkip = k => EXT_SKIP.has(k) || EXT_SKIP_PRE.some(p => `${k}/`.startsWith(p));
// 2026-12-02 사용자 지시 '남은 대기 시험 재사용 조건 점검, 보완': B20261202_110738 반영 전 게이트 6회가 S2(시험)를 다시 돌림(118~138초). 3회는 앞 반영 뒤 게이트와 VM 지문(fp)이 같았음.
//   종전 = VM 밖 파일 지문을 크기:수정 시각으로 잼(같은 내용을 다시 써도 다름). 변경 = 파일은 내용 해시(크기:수정 시각이 같으면 앞서 잰 해시 재사용). 폴더는 종전대로 크기:수정 시각
//   o.map = { fp, map: { 항목: 값 } } 를 돌려줌(재사용 못 한 이유에 바뀐 파일 이름을 적는 데 씀)
const extCache = new Map();
function fileHash(full) { const s = fs.statSync(full); const k = `${s.size}:${Math.round(s.mtimeMs)}`; const c = extCache.get(full); if (c && c.k === k) return c.h; const h = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex').slice(0, 16); extCache.set(full, { k, h }); return h; }
const fhOf = f => { try { return fileHash(f); } catch (ex) { if (ex.code !== 'ENOENT') throw ex; return 'none'; } };
function extFp(o) {
  try {
    const root = P().root; const map = {}; const put = (k, v) => { map[k] = v; };
    const walk = rel => {
      const ents = fs.readdirSync(path.join(root, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      for (const e of ents) {
        if (e.isDirectory()) { if (e.name !== '__pycache__' && !extSkip(`${rel}/${e.name}`)) walk(`${rel}/${e.name}`); continue; }
        if (!/\.(?:py|js|json|csv|ps1)$/i.test(e.name) || e.name.includes('.bak_')) continue;
        if (extSkip(`${rel}/${e.name}`)) continue;
        put(`${rel}/${e.name}`, fileHash(path.join(root, rel, e.name)));
      }
    };
    for (const d of projRoots(EXT_DIRS, root)) walk(d);
    const pk = path.join(root, '_artifacts', '_deploy_packages');
    // 개선안 20261214171937_INC: t_cloud_reveal.js:24~26 과 같은 방법(readdirSync 순서, 00_README.md 있는 폴더)으로 마지막 패키지 1개만 지문에 넣음
    const pkLast = fs.readdirSync(pk).filter(d => fs.existsSync(path.join(pk, d, '00_README.md'))).pop();
    if (pkLast) put(`pkg/${pkLast}`, `${fhOf(path.join(pk, pkLast, '00_README.md'))}:${stOf(path.join(pk, pkLast, 'A_DB'))}`);
    const fx = path.join(vmDir(), 'test', 'fixtures'); put('fx', stOf(fx));
    for (const e of lsDir(fx).filter(x => x.isFile() && !x.name.includes('.bak_'))) put(`fx/${e.name}`, fhOf(path.join(fx, e.name)));
    for (const f of EXT_VM) put(`vm/${f}`, fhOf(path.join(vmDir(), f)));
    for (const f of projRoots(EXT_FILES, root)) put(f, fhOf(path.join(root, f)));
    put('cl', clSample(path.join(vmDir(), 'CHANGELOG.md')));
    const fp = hash(Object.keys(map).map(k => `${k}:${map[k]}`).join('|'));
    return o && o.map ? { fp, map } : fp;
  } catch { return o && o.map ? { fp: '', map: null } : ''; }
}
/** 기준 지문 w = { fp, ext, map } 와 지금 지문이 다르면 바뀐 쪽 이름(map 이 있으면 VM 파일 이름까지), 같으면 ''. VM 밖 지문을 못 읽은 때('')는 비교하지 않음 */
function fpMoved(w) { const m = fpMap(); if (w.fp !== fpOf(m)) return w.map ? vmWhy(w.map, m) : 'VM 파일 변경'; if (!w.ext) return ''; const e = extFp(); return e && e !== w.ext ? 'VM 밖 파일 변경' : ''; }
/** 두 지문 표의 다른 항목 이름(앞 n개) */
function extDiff(a, b, n) { if (!a || !b) return ['비교 자료 없음']; const ks = new Set([...Object.keys(a), ...Object.keys(b)]); return [...ks].filter(k => a[k] !== b[k]).slice(0, n || 8); }
// S-Z 28차: 시험 132개를 추적 실행(node fs, python open)해 찾은 나머지 읽기 파일. fingerprint 에 넣지 않음(지적 원장이 바뀔 때마다 무거운 점검이 다시 돎)
//   넣지 않은 것: t_vm_intro.js 가 건수만 세는 .vibe(events.jsonl, incidents, proposals, jobs), Doc 산출물 폴더, Doc/_rules_v2/hooks(분 단위로 바뀌어 재사용이 없어짐), t_orch_vision.js 지시문 재료로만 들어가는 CHANGELOG.md 최근 절 제목
const EXT_VM = ['user_checks.json', 'user_rules.json'];
const EXT_FILES = ['Doc/_rules_consolidation/TOBE_RULES_DIFF.md', 'Doc/_rules_consolidation/TRIGGER_ROUTER.md', 'tools/DbConn/dbconn.json', '.env.asis'];
const stOf = f => { try { const s = fs.statSync(f); return `${s.isDirectory() ? 'd' : s.size}:${Math.round(s.mtimeMs)}`; } catch (ex) { if (ex.code !== 'ENOENT') throw ex; return 'none'; } };
/** t_orch_history.js, t_orch_history_kind.js 가 표본으로 읽는 절(CL_SAMPLE_TO 이전 일자, 일자 없는 절)만의 지문. 반영마다 맨 위에 붙는 새 절은 넣지 않음 */
const CL_SAMPLE_TO = '2026-11-26';
function clSample(f) {
  let t; try { t = fs.readFileSync(f, 'utf8'); } catch (ex) { if (ex.code !== 'ENOENT') throw ex; return 'none'; }
  return hash(t.split(/^## /m).slice(1).filter(s => { const i = s.indexOf('\n'); const RX = /\d{4}-\d{2}-\d{2}/; const d = RX.exec(i < 0 ? s : s.slice(0, i)) || RX.exec(s); return !d || d[0] <= CL_SAMPLE_TO; }).join('## '));
}
const REUSE_MS = 120 * 60000;
/** 저장된 S2 를 지금 파일 상태의 시험 결과로 쓸 수 있는지. 끄기 = harness.json orch.gateReuse false */
function s2Reusable(o) { return !s2ReuseWhy(o); }
/** S2 재사용 못 하는 이유. 재사용 가능 = '' (2026-12-02 재사용 못 한 회차의 원인 기록)
 *  개선안 20261210003109_INC: o.allowFail = 반영 전 게이트. 지문이 같으면 실패가 있는 S2 도 재사용하고 실패 키를 그대로 넘김(판정 = orch-improve gateNewBad 반영 전·뒤 새 실패 키 비교).
 *  종전 = 12-09 16:46:11, 16:47:52 '앞 S2 결과 fail' 로 거절하고 매번 S2 전체 실행(98~101초). 정기 무거운 점검(heavyRun)은 종전대로 ok 만 재사용 */
function s2ReuseWhy(o) {
  if (cfg().gateReuse === false) return '재사용 꺼짐(gateReuse false)';
  const s = (result().checks || {}).S2; if (!s) return '앞 S2 결과 없음'; if (!s2Pass(s) && !(o && o.allowFail && s.status === 'fail')) return `앞 S2 결과 ${s.status}`; if (s.stale) return `앞 S2 도중 변경(${s.staleWhy || '사유 미기록'})`; if (!s.extFp) return '앞 S2 에 VM 밖 지문 없음';
  const age = Date.now() - Date.parse(s.at); if (!(age >= 0 && age <= REUSE_MS)) return `앞 S2 뒤 ${Math.round(age / 60000)}분 지남(기준 ${REUSE_MS / 60000}분)`;
  if (s.fp !== fingerprint()) return 'VM 파일 변경';
  const now = extFp({ map: true }); if (s.extFp === now.fp) return '';
  const saved = readJson(path.join(selfDir(), 's2_ext.json'), null); return `VM 밖 파일 변경: ${saved && saved.fp === s.extFp ? extDiff(saved.map, now.map, 6).join(', ') : '앞 지문 표 없음'}`;
}
function result() { return readJson(path.join(selfDir(), 'result.json'), { checks: {} }); }
// 개선안 20261210022410_INC: 원인 수정 개선안(inc.proposal, handler.ref)이 pending(park 포함), applying 이면 항목이 잠시 사라져도 닫지 않음(개선안 대기).
//   종전 = 20261210_001942_R12_ALL 이 개선안 20261210002528_INC pending 중 닫히고 01:00:43 같은 서명 새 사건, Claude 다시 호출
// 개선안 20261213134526_INC: 원인 수정이 효력을 낸 사건은 중복안이나 나중에 붙은 담당 안(handler.ref)이 대기여도 닫음.
//   종전 = 20261210_113606_R12_ALL 서명을 recurSig.rules 에 든 20261210125021_VISION 이 12-12 10:58:32 효력을 냈는데 20261210203938_INC(park), 20261212212940_VISION(pending) 때문에 열려 있고 12-13 13:41 Claude 다시 호출
const WAIT_FIX_MS = 24 * 3600000;
/** 개선안 폴더 Map(id → 안). cache 가 있으면 syncIncidents 한 번에 1번만 읽음 */
function propMap(cache) {
  if (cache && cache.props) return cache.props;
  const m = new Map(); const d = path.join(P().vibeDir, 'orch', 'proposals'); let fl = [];
  try { fl = fs.readdirSync(d).filter(f => /\.json$/i.test(f)); } catch { fl = []; }
  for (const f of fl) { const p = readJson(path.join(d, f), null); if (p) m.set(f.slice(0, -5), p); }
  if (cache) cache.props = m; return m;
}
/** 사건이 기다리는 개선안 id. 없으면 ''. cache = 한 번 점검 안 개선안 폴더 재사용 */
function waitProp(inc, cache) {
  if (!inc) return ''; const props = propMap(cache || {}); const now = Date.now();
  const last = Math.max(Number(inc.lastMs) || 0, Number(inc.ms) || Date.parse(inc.at) || 0);
  const live = p => p && /^(pending|applying)$/.test(p.status); const effOf = p => Number(p && p.effectiveMs) || 0;
  // (1) 같은 서명을 고친 안이 효력을 냈고 마지막 발생(또는 효력) 뒤 24시간이 지남 = 대기 아님
  const sig = typeof inc.sig === 'string' ? inc.sig : '';
  if (sig) for (const p of props.values()) {
    const rules = (p && p.recurSig && Array.isArray(p.recurSig.rules)) ? p.recurSig.rules : [];
    if (p.status === 'applied' && effOf(p) > (Number(inc.ms) || 0) && rules.includes(sig) && now - Math.max(last, effOf(p)) >= WAIT_FIX_MS) return '';
  }
  // (2) 자기 안은 superseded 면 supersededBy 를 끝까지 따라감(순환 막음)
  let own = typeof inc.proposal === 'string' && inc.proposal ? inc.proposal : ''; const seen = new Set();
  while (own && !seen.has(own)) { seen.add(own); const p = props.get(own); if (p && p.status === 'superseded' && typeof p.supersededBy === 'string' && p.supersededBy) own = p.supersededBy; else break; }
  const op = own ? props.get(own) : null;
  if (live(op)) return own;
  // (3) 자기 안이 마지막 발생 뒤 효력을 냄 = 담당 안과 상관없이 대기 아님
  if (op && op.status === 'applied' && effOf(op) > last) return '';
  // (4) 종전대로 담당 안
  const ref = inc.handler && typeof inc.handler.ref === 'string' ? inc.handler.ref : '';
  if (ref && ref !== own && live(props.get(ref))) return ref;
  return '';
}
// 개선안 20261215021135_SELF: 담당이 autoapply 인 사건도 담당 안(handler.ref)을 대체 안 끝까지 따라가 applied 면 종전 조건으로 닫음.
//   종전 = 20261204_072239_R12_ALL 등 5건이 안 applied 뒤에도 acting 으로 남음(diag_in.json S7 info.stale 52)
/** 담당 autoapply 사건의 담당 안이 대체 안 끝까지 applied 인가. 안을 읽지 못하면 false(종전대로 건너뜀) */
function autoRefDone(inc, cache) {
  const ref = inc && inc.handler && typeof inc.handler.ref === 'string' ? inc.handler.ref : ''; if (!ref) return false;
  const props = propMap(cache || {}); const p = props.get(ref); if (!p) return false;
  const l = propState.lastOf(p, id => props.get(id) || null, true) || p; return l.status === 'applied';
}
// 개선안 20261215021135_SELF: 최신 400건 밖 사건 중 open, acting 인 R12 사건도 판정 대상에 더함. 이름, 크기, 수정 시각이 같으면 상태 캐시(incSt)를 씀(propTail 과 같은 방식)
//   종전 = watch.list(400) 만 읽어 12-05 뒤 사건 815건에 밀린 12-04 사건이 범위 밖이었음
const incSt = new Map();
/** 최신 skip 건 밖의 open, acting R12 사건(파일에서 다시 읽은 값) */
function incTail(skip) {
  const d = path.join(P().vibeDir, 'orch', 'incidents'); const names = lsDir(d).filter(e => e.isFile() && e.name.endsWith('.json')).map(e => e.name).sort().reverse().slice(skip);
  const out = []; const seen = new Set();
  for (const n of names) { seen.add(n); const f = path.join(d, n); let s = null; try { s = fs.statSync(f); } catch { continue; } const c = incSt.get(n); let e = c && c.mt === s.mtimeMs && c.sz === s.size ? c : null;
    if (!e) { const j = readJson(f, null); if (!j) continue; e = { mt: s.mtimeMs, sz: s.size, hit: j.rule === 'R12' && /^(open|acting)$/.test(String(j.status || '')) }; incSt.set(n, e); }
    if (e.hit) { const j = readJson(f, null); if (j) out.push(j); } }
  for (const n of [...incSt.keys()]) if (!seen.has(n)) incSt.delete(n);
  return out;
}
/** 개선안 대기 사건을 닫지 않고 표시만 함(gone). 같은 표시는 1번만 기록 */
function holdForProp(watch, inc, sid, pid) {
  if (inc.gone) return;
  watch.update(inc.id, { gone: true }, { by: 'VMO', what: `다시 점검한 결과 ${sid} 항목에서 사라졌지만 개선안 ${pid} 대기라 닫지 않음(개선안 대기)`, grade: 'A' });
}
// 개선안 20261203065709_INC: S5 항목은 창(selfErrWindowMin) 안 횟수가 기준 미만이면 빠지므로, 빠졌다고 바로 닫으면 같은 오류가 계속 나도 해결로 남음.
//   종전 = 20261203_041816_R12_ALL_2 가 04:26:16 '항목에서 사라짐'으로 닫혔고 같은 서명 오류가 04:26:16, 06:55:54 에 또 기록됨
/** S5 사건이 마지막으로 본 시각(s5SeenMs, 없으면 사건 시각) 뒤 같은 서명 오류 기록. 없으면 null. cache = 한 번 점검 안 stats 재사용 */
function s5Recur(inc, cache) {
  const ev = (inc && inc.evidence) || {}; if (ev.check !== 'S5' || !/^S5\|/.test(String(ev.key || ''))) return null;
  const seenMs = Number(inc.s5SeenMs) || Number(inc.ms) || Date.parse(inc.at) || 0; if (!seenMs) return null;
  if (!cache.s5) cache.s5 = errlog.stats(Date.now() - 7 * 86400000);
  const g = cache.s5.find(x => x.sig === String(ev.key).slice(3));
  return g && g.lastMs > seenMs ? g : null;
}
/** 같은 오류가 또 기록된 S5 사건은 닫지 않고 본 시각만 옮김. 다음 점검에서 새 기록이 없으면 닫힘 */
function holdForRecur(watch, inc, sid, g) {
  watch.update(inc.id, { s5SeenMs: g.lastMs }, { by: 'VMO', what: `다시 점검한 결과 ${sid} 항목에서 빠졌지만 같은 오류가 ${g.lastAt} 에 또 기록돼 닫지 않음(새 기록이 없는 다음 점검에서 닫음)`, grade: 'A' });
}
// 개선안 20261211115850_INC: S2 실패 글(시험 이름, 실패 줄)에 나온 VM 파일을 다른 작업이 고치는 중(orch-busy 목록)이면 사건을 올리지 않고 보류함.
//   실례 20261209_164752_R12_ALL(msg-guard.js), 20261211_115744_R12_ALL(orch-awake.js) = 고치던 중 시험 실패로 사건, Claude 호출. 파일이 목록에서 빠지면 tick 이 S2 를 다시 재고, 그래도 실패하면 사건을 올림.
//   보류 원장 = selfcheck/s2_hold.json { 항목 키: { ms, at, file, by } }. 보류 상한 orch.s2BusyHoldMaxMin(기본 120분). 끄기 = orch.s2BusyHold false
const s2HoldFile = () => path.join(selfDir(), 's2_hold.json');
const s2HoldMaxMs = () => Math.max(1, Number(cfg().s2BusyHoldMaxMin) || DEF.s2BusyHoldMaxMin) * 60000;
/** orch-busy 목록 중 VM 폴더 파일 Map(파일 이름 소문자 → { file, by }). 세션 기록 읽기는 확장에서 worker 가 맡음. 목록을 못 얻으면 빈 Map(종전대로 사건) */
async function vmBusy() {
  const out = new Map(); const x = { root: P().root, vibeDir: P().vibeDir }; const ot = mod('offthread'); let l = [];
  try { if (ot && ot.enabled()) l = await ot.call('busy', { module: 'orch-busy.js', fn: 'collect', args: ot.plain([x, {}]) }, { timeoutMs: 120000 }); else { const ob = mod('orch-busy'); l = ob ? ob.collect(x, {}) : []; } } catch (e) { errlog.note('orch-selfcheck', 'vmBusy', e); l = []; }
  for (const b of l || []) { const f = String(b.file || '').replace(/\\/g, '/'); if (/^tools\/VibeManager\//i.test(f)) out.set(path.posix.basename(f).toLowerCase(), { file: f, by: b.by }); }
  return out;
}
/** 이번 S2 실패 중 보류할 것 { 항목 키: { ms, at, file, by } }. 보류 시각은 처음 보류한 때 그대로. 원장도 같이 고침 */
async function s2Holds(res, now) {
  const t = now || Date.now(); const prev = readJson(s2HoldFile(), {}); const out = {};
  const bad = cfg().s2BusyHold === false ? [] : ((res.checks.S2 && res.checks.S2.items) || []).filter(i => i.level !== 'warn' && /^S2\|t_/.test(i.key));
  const busy = bad.length ? await vmBusy() : new Map(); const watch = mod('orch-watch'); const raised = readJson(path.join(selfDir(), 'raised.json'), {});
  if (busy.size) for (const it of bad) {
    const w = watch && raised[it.key] ? watch.get(raised[it.key]) : null; if (w && !/^(resolved|closed)$/.test(w.status)) continue; // 이미 열린 사건은 보류 대상 아님
    const n = (`${it.file} ${it.detail}`.match(/[\w.-]+\.(?:js|json)\b/g) || []).find(x => busy.has(x.toLowerCase())); if (!n) continue;
    const ms = Number((prev[it.key] || {}).ms) || t; if (t - ms >= s2HoldMaxMs()) continue;
    out[it.key] = Object.assign({ ms, at: nowLocal(ms) }, busy.get(n.toLowerCase()));
  }
  if (Object.keys(prev).length || Object.keys(out).length) writeJson(s2HoldFile(), out);
  for (const k of Object.keys(out)) if (!prev[k]) { say('auto', { text: `시험 실패 사건 보류: ${k.slice(3)}. ${out[k].by} 작업이 ${out[k].file} 를 고치는 중, 끝난 뒤 다시 시험` }); if (orchEv) { try { orchEv.init(P().vibeDir); orchEv.emit('selfcheck.hold', { key: k, file: out[k].file, by: out[k].by }); } catch (e) { errlog.note('orch-selfcheck', 's2Hold emit', e); } } }
  return out;
}
/** 보류한 시험을 다시 잴 때인지(보류 파일이 하나라도 목록에서 빠짐 또는 상한 지남). 보류가 없으면 목록을 읽지 않음 */
async function s2HoldDue(now) {
  const hs = Object.values(readJson(s2HoldFile(), {})); if (!hs.length) return false; const t = now || Date.now();
  if (cfg().s2BusyHold === false || hs.some(h => t - (Number(h.ms) || 0) >= s2HoldMaxMs())) return true;
  const busy = await vmBusy(); return hs.some(h => !busy.has(path.posix.basename(String(h.file)).toLowerCase()));
}
// 개선안 20261212120631_INC: S13|U<n> 항목은 같은 U<n> 의 열린 R12 사건이 기다리는 개선안(waitProp)의 recurSig.funcs 에 그 지적의 감지기 함수(user_checks.json detector)가 있으면
//   key 가 달라도 새 사건 없이 그 사건 횟수, 새 key, detail 만 기록함. funcs 가 없거나 함수가 다르면 종전대로 새 사건.
//   종전 = U50 key 가 S13|U50|<마지막 안 id>(orch-usercheck.js)라 반려마다 바뀌어 개선안 20261210122129_INC 하나에 U50 사건 6건(2026-12-16 18:3x incidents 폴더 측정)
/** U<n> → 감지기 함수 이름. cache 에 1번만 읽음 */
function ucDetector(uid, cache) {
  if (!cache.det) { cache.det = new Map(); const j = readJson(path.join(vmDir(), 'user_checks.json'), {}); for (const u of (j && Array.isArray(j.items) ? j.items : [])) if (u && u.id && u.detector) cache.det.set(String(u.id), String(u.detector)); }
  return cache.det.get(uid) || '';
}
/** 이번 항목을 이어 붙일 열린 U<n> 사건. 없으면 null */
function detFold(watch, it, cache) {
  const m = /^S13\|(U\d+)\|/.exec(String(it.key || '')); if (!m) return null; const det = ucDetector(m[1], cache); if (!det) return null;
  const props = propMap(cache);
  for (const x of watch.list(400)) {
    const ev = x.evidence || {}; if (x.rule !== 'R12' || /^(resolved|closed)$/.test(x.status) || ev.check !== 'S13' || !String(ev.key || '').startsWith(`S13|${m[1]}|`) || ev.key === it.key) continue;
    const wp = waitProp(x, cache); const p = wp ? props.get(wp) : null; const funcs = p && p.recurSig && Array.isArray(p.recurSig.funcs) ? p.recurSig.funcs : [];
    if (funcs.includes(det)) return { inc: x, pid: wp, det };
  }
  return null;
}
// 개선안 20261211184040_INC: 사용자가 지운(닫은) 사건과 key 가 같은 항목은 새 표본이 그 구간에 더해질 때만 다시 올림.
//   새 표본 = 항목 lastMs 가 지운 사건 evidence.lastMs 보다 큼. lastMs 가 없는 사건이나 항목은 detail 이 달라졌을 때만 새 표본으로 봄.
//   종전 = U51 key S13|U51|1796967080205 를 15:37 사용자가 지웠는데 18:34 같은 구간이 새 사건으로 올라옴(events_20261214_080455.jsonl 40211, 40714행)
// 개선안 20261218063628_SELF: 사용자가 닫은 사건만 보던 userGone 을 sameSampleGone 으로 넓힘. 같은 key 의 resolved(조치자 무관), closed 사건 중 가장 최근 것과 비교함.
//   표본 시각 = 항목 lastMs, 없으면 ms(사건 evidence.sampleMs, 옛 사건은 evidence.lastMs). 건너뜀 = 둘 다 표본 시각이 있고 항목 값 <= 사건 값이며 detail 같음, 또는 표본 시각이 없고 detail 같음.
//   닫은 뒤 orch.sameSampleHoldH(기본 24)시간 안에만 적용. 종전 = VMO 가 resolved 로 닫은 사건은 비교하지 않아 같은 detail 이 새 사건이 됨(12-11 이후 5쌍, 20261217_064707_R12_ALL 등)
const sampleOf = o => (o && o.lastMs != null && Number.isFinite(Number(o.lastMs))) ? Number(o.lastMs) : (o && o.ms != null && Number.isFinite(Number(o.ms))) ? Number(o.ms) : null;
/** 사건을 닫은 시각(ms) = 마지막 조치 시각, 없으면 lastMs, ms */
function closedMs(x) { const a = Array.isArray(x.actions) ? x.actions : []; const l = a[a.length - 1]; const t = l && l.at ? Date.parse(l.at) : NaN; return Number.isFinite(t) ? t : Number(x.lastMs || x.ms) || 0; }
/** 해결, 닫힌 같은 key 사건 중 가장 최근 것이 같은 표본이면 그 사건. 없으면 null. now = 시험용 시각 */
function sameSampleGone(watch, it, rid, now) {
  if (!String(it.key || '').startsWith('S13|')) { // S1~S12(코드 점검) = 종전대로 사용자가 닫은 사건만. 고친 뒤 다시 깨진 코드(t_orch_selfcheck_stale ②)는 새 사건
    const byUser = x => x && x.rule === 'R12' && x.status === 'closed' && (x.evidence || {}).key === it.key && (() => { const a = Array.isArray(x.actions) ? x.actions : []; const l = a[a.length - 1]; return !!(l && l.by === '사용자'); })();
    const r0 = rid ? watch.get(rid) : null; const c = byUser(r0) ? r0 : watch.list(400).find(byUser); if (!c) return null; const ev = c.evidence || {};
    return ((it.lastMs != null && ev.lastMs != null) ? Number(it.lastMs) <= Number(ev.lastMs) : String(it.detail || '') === String(c.detail || '')) ? c : null;
  }
  const t = now || Date.now(); const holdMs = Math.max(0, Number(cfg().sameSampleHoldH != null ? cfg().sameSampleHoldH : 24)) * 3600000;
  const done = x => x && x.rule === 'R12' && /^(resolved|closed)$/.test(x.status) && (x.evidence || {}).key === it.key;
  const cs = watch.list(400).filter(done); const r0 = rid ? watch.get(rid) : null; if (done(r0) && !cs.some(x => x.id === r0.id)) cs.push(r0); if (!cs.length) return null;
  const c = cs.reduce((a, b) => (closedMs(b) > closedMs(a) ? b : a)); if (t - closedMs(c) >= holdMs) return null;
  const ev = c.evidence || {}; const si = sampleOf(it); const se = ev.sampleMs != null ? Number(ev.sampleMs) : (ev.lastMs != null ? Number(ev.lastMs) : null);
  const sameDetail = String(it.detail || '') === String(c.detail || '');
  const same = (si != null && se != null && Number.isFinite(se)) ? (si <= se && sameDetail) : sameDetail; // 한쪽이라도 표본 시각이 없으면 detail 만 비교
  return same ? c : null;
}
/** hold = s2Holds() 결과. 그 항목은 새 사건을 올리지 않음(이미 열린 사건은 그대로) */
function syncIncidents(res, ran, hold) {
  const watch = mod('orch-watch'); if (!watch || opts.incidents === false) return []; const rc = {};
  const f = path.join(selfDir(), 'raised.json'); const raised = readJson(f, {}); const now = new Set(); const fresh = [];
  for (const id of ran) for (const it of (res.checks[id] && res.checks[id].items) || []) {
    if (it.level === 'warn') continue; now.add(it.key);
    if (raised[it.key] && watch.get(raised[it.key]) && !/^(resolved|closed)$/.test(watch.get(raised[it.key]).status)) {
      const w = watch.get(raised[it.key]); // 개선안 대기로 남긴 사건에 같은 항목이 다시 나오면 횟수만 올림
      if (w.gone) watch.update(w.id, { gone: false, count: (w.count || 1) + 1, lastAt: new Date().toISOString(), lastMs: Date.now() }, { by: 'VMO', what: `${id} 항목 다시 나옴. 개선안 ${waitProp(w, rc) || '대기'} 처리 전이라 새 사건 없이 횟수만 올림`, grade: 'A' });
      continue;
    }
    { // 장부에 없는 개선안 대기 사건(gone)도 같은 항목이면 다시 연결하고 횟수만 올림
      const w = watch.list(400).find(x => x.rule === 'R12' && x.gone && !/^(resolved|closed)$/.test(x.status) && (x.evidence || {}).key === it.key && waitProp(x, rc));
      if (w) { watch.update(w.id, { gone: false, count: (w.count || 1) + 1, lastAt: new Date().toISOString(), lastMs: Date.now() }, { by: 'VMO', what: `${id} 항목 다시 나옴. 개선안 ${waitProp(w, rc)} 처리 전이라 새 사건 없이 횟수만 올림`, grade: 'A' }); raised[it.key] = w.id; continue; }
    }
    { const fd = detFold(watch, it, rc); // 감지기 수정 안 대기 중인 같은 지적 번호 = 횟수만
      if (fd) { const ev = fd.inc.evidence || {}; const ks = (Array.isArray(ev.keys) ? ev.keys : [ev.key]).filter(Boolean); if (!ks.includes(it.key)) ks.push(it.key);
        watch.update(fd.inc.id, { gone: false, count: (fd.inc.count || 1) + 1, lastAt: new Date().toISOString(), lastMs: Date.now(), detail: it.detail, evidence: Object.assign({}, ev, { keys: ks.slice(-20), lastKey: it.key }) }, { by: 'VMO', what: `${id} ${it.key} 다시 나옴. 감지기 ${fd.det} 를 고치는 개선안 ${fd.pid} 대기라 새 사건 없이 횟수만 올림`, grade: 'A' });
        raised[it.key] = fd.inc.id; continue; } }
    if (hold && hold[it.key]) continue;
    { const g = sameSampleGone(watch, it, raised[it.key]); // 해결, 닫힌 같은 표본 = 새 사건 없이 횟수만
      if (g) { const la = (Array.isArray(g.actions) ? g.actions : []).slice(-1)[0]; const note = `${id} 항목 같은 표본 다시 나옴. 새 사건 없이 횟수만 올림`;
        watch.update(g.id, { count: (g.count || 1) + 1, lastAt: new Date().toISOString() }, la && la.what === note ? null : { by: 'VMO', what: note, grade: 'A' }); continue; } }
    const sm = sampleOf(it);
    const inc = watch.raise('R12', { screen: '', sig: `R12|${it.key}`, key: id, title: `VM 자가진단 ${id} ${NAMES[id]}: ${it.what}`.slice(0, 200), detail: it.detail, evidence: Object.assign({ check: id, key: it.key, file: it.file || '', result: '.vibe/orch/selfcheck/result.json' }, it.lastMs != null ? { lastMs: it.lastMs } : {}, sm != null ? { sampleMs: sm } : {}) });
    if (inc) { raised[it.key] = inc.id; fresh.push(inc.id); }
  }
  const liveInc = new Set(Object.entries(raised).filter(([k]) => now.has(k)).map(([, v]) => v)); // 이번 점검의 다른 key 가 연결된 사건 = gone 표시 안 함
  for (const [key, incId] of Object.entries(raised)) { const sid = key.split('|')[0]; if (!ran.includes(sid) || now.has(key)) continue; if (liveInc.has(incId)) { delete raised[key]; continue; } const inc = watch.get(incId); const wp = inc && !/^(resolved|closed)$/.test(inc.status) ? waitProp(inc, rc) : ''; if (wp) { holdForProp(watch, inc, sid, wp); continue; } const rg = inc && !/^(resolved|closed)$/.test(inc.status) ? s5Recur(inc, rc) : null; if (rg) { holdForRecur(watch, inc, sid, rg); continue; } if (inc && !/^(resolved|closed)$/.test(inc.status)) watch.update(incId,{ status: 'resolved' }, { by: 'VMO', what: `다시 점검한 결과 ${sid} 항목에서 사라짐`, grade: 'A' }); delete raised[key]; }
  // 개선안 20261201011251_SELF: 닫힌 뒤 다시 열려 장부(raised.json)에 없는 R12 사건도 이번 점검 결과로 닫음. 반영 중, 조치 중, need-user, 점검 오류가 난 항목의 사건은 빼고 봄
  { const held = new Set(Object.values(raised)); let cur = ''; try { const ag = mod('orch-agent'); cur = (ag && ag.status().current) || ''; } catch { cur = ''; } // 에이전트 시작 전 = 조치 중 없음
    let tail = []; try { tail = incTail(400); } catch (e) { errlog.note('orch-selfcheck', 'incTail', e); tail = []; }
    for (const inc of watch.list(400).concat(tail)) {
      const ev = inc.evidence || {};
      if (inc.rule !== 'R12' || !/^(open|acting)$/.test(inc.status) || !ev.key || !ran.includes(ev.check) || now.has(ev.key) || held.has(inc.id)) continue;
      if (inc.id === cur || (inc.handler && inc.handler.by === 'autoapply' && !autoRefDone(inc, rc)) || now.has(`${ev.check}|error`)) continue;
      { const wp = waitProp(inc, rc); if (wp) { holdForProp(watch, inc, ev.check, wp); continue; } }
      { const rg = s5Recur(inc, rc); if (rg) { holdForRecur(watch, inc, ev.check, rg); continue; } }
      watch.update(inc.id, { status: 'resolved' }, { by: 'VMO', what: `다시 점검한 결과 ${ev.check} 항목에서 사라짐`, grade: 'A' });
    } }
  writeJson(f, raised); return fresh;
}
const FP_CHECKS = ['S1', 'S2', 'S3', 'S4']; // 개선안 20261126214604_REVIEW_2: 점검 도중 VM 파일이 바뀌면 이 항목 실패는 사건으로 올리지 않음
/** which = ['S1',…] | 'light' | 'heavy' | 'all'. why = 실행 이유(기록용). o.reuseS2 = 저장된 S2 를 쓰는 반영 전 게이트(끝난 뒤 조건을 다시 봐서 맞으면 res.reused), o.logFp = history.jsonl 에 지문을 남김, o.post = 반영 뒤 게이트(S1, S2, S4 실패가 있으면 사건 연결에서 S1~S4 를 뺌) */
// 개선안 20261209075235_REVIEW: selfcheck 끝 기록에 지문 바뀜(stale), 바뀐 이유(staleWhy 앞 200자), 게이트 다시 잼 순번(restaleNo 0~2), 게이트를 부른 반영 안 id(propId)를 더함
/** 반환 = events.jsonl selfcheck 줄 인자. o = run() 세 번째 인자(restaleNo, propId) */
// 개선안 20261214065558_SELF: failIds = fail 건수를 센 점검 항목 id(20개까지). fail 과 같은 기준이라 이번 회차에 돌지 않은 항목의 저장된 실패도 들어감(ran 과 대조)
function selfcheckEv(res, ids, sec, nNew, o) {
  const s2 = ids.includes('S2') && res.checks && res.checks.S2;
  const staleWhy = String((s2 && s2.staleWhy) || (res.stale ? res.staleWhy || 'VM 파일 변경' : '')).slice(0, 200);
  const failIds = Object.entries(res.checks || {}).filter(([, c]) => c && c.status === 'fail').map(([id]) => id).slice(0, 20);
  return { why: res.why, ran: ids, sec, fail: res.summary.fail, failIds, warn: res.summary.warn, newIncidents: nNew, stale: !!res.stale, staleWhy, restaleNo: Number(o && o.restaleNo) || 0, frozen: !!res.frozen, waitSec: Number(o && o.waitSec) || 0, propId: String((o && o.propId) || ''), ...(msByOf(res, ids) ? { msBy: msByOf(res, ids) } : {}), ...(res && res.gapBy && typeof res.gapBy === 'object' ? { gapBy: Object.assign({}, res.gapBy) } : {}) }; // 개선안 20261217181131_INC: 검사 밖 구간 소요(ms)
}
/** 개선안 20261213104817_SELF: 회차 기록(events.jsonl, history.jsonl)의 검사별 소요. res.msBy(run 이 그 회차에 잰 값) 중 ids 에 있고 재사용(res.reused)이 아닌 것만. 없으면 null */
function msByOf(res, ids) {
  const src = res && res.msBy; if (!src || typeof src !== 'object') return null; const reused = new Set((res && res.reused) || []);
  const out = {}; for (const i of ids || []) if (!reused.has(i) && Number.isFinite(Number(src[i])) && src[i] !== null && src[i] !== undefined) out[i] = Number(src[i]);
  return Object.keys(out).length ? out : null;
}
async function run(which, why, o) {
  if (running) return running;
  let ids = which === 'light' ? LIGHT : which === 'heavy' ? [...HEAVY, ...LIGHT] : which === 'all' || !which ? Object.keys(RUN) : [].concat(which).filter(x => RUN[x]);
  let fz = null; // 개선안 20261212213649_SELF: 시험(S2)을 재는 회차는 고정 사본을 만들고, 사본을 만든 시각의 지문을 이 회차 지문으로 씀
  runWhy = why || ''; const bg = gateBg(why); runSince = nowLocal(); // 개선안 20261202035714_SELF: 점검 도중 창을 열어도 카드에 경과가 나오게 시작 시각을 status().runSince 로 보냄
  running = (async () => {
    const gapBy = {}; // 개선안 20261217181131_INC: 검사 밖 구간 소요(ms). freeze = 사본 만들기, extPatch = VM 밖 변경 시험 다시 실행, holds = 사건 보류 확인
    const t0 = Date.now(); if (ids.includes('S2')) { const tf = Date.now(); fz = await freezeMake(o && o.propId); gapBy.freeze = Date.now() - tf; } const res = result(); res.checks = res.checks || {}; for (const k of ['frozen', 'targetMoved', 'otherMoved']) delete res[k]; const fp0m = fz ? fz.map : fpMap(); const fp = fpOf(fp0m); delete res.reused; delete res.staleWhy;
    const msBy = {}; // 개선안 20261213104817_SELF: 이 회차에 잰 검사만 소요(ms). 재사용해서 재지 않은 S2 는 넣지 않음
    const ext0m = ids.includes('S2') ? extFp({ map: true }) : null; const ext0 = ext0m ? ext0m.fp : ''; if (ext0m && ext0m.map) writeJson(path.join(selfDir(), 's2_ext.json'), { at: nowLocal(), fp: ext0, map: ext0m.map }); // 2026-12-02 재사용 못 한 이유(바뀐 파일) 비교용
    { const c0 = cfg(); if (c0.hotReload !== false && c0.hotReloadStale !== false && opts.hotStale !== false) { try { const wait = []; const st = staleHot({ wait }); if (st.length || wait.length) { const hr = hotReload(st); engineGen(st); res.hotStale ={ files: st, hot: hr.hot, fail: [...hr.fail, ...wait.map(x => x.why)] }; } else delete res.hotStale; const ask = wait.filter(x => !waitAsked.has(x.why)); if (ask.length && reloadGate) { ask.forEach(x => waitAsked.add(x.why)); reloadGate.request(ask.map(x => x.file)); } } catch (e) { errlog.note('orch-selfcheck', 'staleHot', e); } } }
    // 개선안 20261210164625_INC: 게이트 회차만 시험 도중 지문을 봄. 마지막 다시 잼(restaleNo 2)은 뒤에 잴 회차가 없어 끝까지 실행(멈추면 판정할 시험 결과가 없음)
    const c1 = cfg(); const fpWatch = !fz && isGateWhy(why) && c1.gateFpPoll !== false && (Number(o && o.restaleNo) || 0) < 2 ? { fp, map: fp0m, ext: ext0, extMap: ext0m && ext0m.map, sec: Number(c1.gateFpPollSec) || DEF.gateFpPollSec } : null; let stopWhy = '';
    for (const id of ids) {
      say('progress', { id, name: NAMES[id], gate: bg }); const t1 = Date.now(); let r;
      try { r = await lag(engineOn(id) ? `엔진 대기 자가진단 ${id}` : `자가진단 ${id}`, () => runCheck(id, { low: bg, undef: id === 'S1' && isGateWhy(why), ...(id === 'S2' && fpWatch ? { watch: fpWatch } : {}), ...(id === 'S2' && fz ? { freeze: { dir: fz.dir, root: fz.root } } : {}) })); } catch (e) {
        // 개선안 20261214234822_SELF: 창 종료로 끊긴 회차 = 남은 점검, result.json 쓰기, 사건 연결, 설치 폴더 동기화 없이 끝냄(앞 회차 결과 파일은 그대로)
        if (e && e.closing) return { closing: true, why: e.message, at: nowLocal() };
        errlog.note('orch-selfcheck', id, e); r = R(id, [F(`${id} 점검 중 오류`, e.message, `${id}|error`)], {}); }
      r.at = nowLocal(); r.ms = Date.now() - t1; r.fp = fp; if (id === 'S2') r.extFp = ext0; if (id === 'S2' && fz) r.info = Object.assign({}, r.info, { freeze: { sec: fz.sec, waitSec: fz.waitSec, files: fz.files, mb: Math.round(fz.bytes / 1e5) / 10, tries: fz.tries } }); res.checks[id] = r; msBy[id] = r.ms;
      if (id === 'S2' && r.info && r.info.stopped) { stopWhy = r.info.stopped; ids = ids.slice(0, ids.indexOf('S2') + 1); break; } // 다시 잴 회차라 남은 점검(S4)은 하지 않음
    }
    // 개선안 20261126214604_REVIEW_2: 시작 때 잰 지문과 끝난 뒤 지문이 다르면 그 회차 S1~S4 결과는 지난 파일 기준(11-26 17:14:51 S2 LOAD_FAIL workbench.js 등 R12 사건이 5~46분 안에 '다시 점검한 결과 사라짐'으로 닫힘)
    const fpEndM = fpMap(); const fpEnd = fpOf(fpEndM); res.stale = fpEnd !== fp && ids.some(i => FP_CHECKS.includes(i)); if (stopWhy) res.stale = true; const vmMoved = res.stale;
    // 사본에서 잰 게이트 회차: 다시 재는 조건 = 반영 대상 파일이 사본과 다름. 대상 밖 변경은 이름만 남기고, S1~S4 사건을 올리거나 닫지 않는 것(vmMoved)은 종전대로
    if (fz) { res.frozen = true; const rel = (o && o.targets) || null; if (isGateWhy(why) && rel) { res.targetMoved = mod('vm-freeze').moved(fz, vmDir(), rel); res.otherMoved = vmMoved ? extDiff(fp0m, fpEndM, 50).filter(f => !res.targetMoved.includes(f)) : []; res.stale = res.targetMoved.length > 0; if (vmMoved) fpChecked = ''; } }
    if (res.stale) { res.staleFp = fpEnd; res.staleWhy = res.targetMoved ? `VM 파일 변경: ${res.targetMoved.slice(0, 6).join(', ')}` : fpEnd !== fp ? vmWhy(fp0m, fpEndM) : stopWhy; fpChecked = ''; }
    if (ids.includes('S2')) { const e1 = extFp({ map: true }); let extSame = e1.fp === ext0; const own = !fz && fpEnd !== fp; // 사본에서 잰 S2 는 VM 파일이 바뀌어도 fp 시각의 결과. 재사용 여부는 지문 비교가 정함
      // 개선안 20261216020630_INC: VM 밖 파일만 바뀌었으면 그 파일을 읽는 시험만 다시 실행해 S2 를 고침(고를 수 없으면 종전대로 stale)
      if (!extSame && fpEnd === fp && !stopWhy && res.checks.S2) { let px = null; const tx = Date.now(); try { px = await s2ExtPatch(res.checks.S2, ext0m && ext0m.map, e1, fp); } catch (e) { errlog.note('orch-selfcheck', 's2ExtPatch', e); } gapBy.extPatch = Date.now() - tx; if (px) { res.checks.S2 = px; extSame = true; writeJson(path.join(selfDir(), 's2_ext.json'), { at: nowLocal(), fp: e1.fp, map: e1.map }); } }
      if (own || !extSame) { res.checks.S2.stale = true; res.checks.S2.staleWhy = own ? vmWhy(fp0m, fpEndM) : `VM 밖 파일 변경: ${extDiff(ext0m && ext0m.map, e1.map, 6).join(', ')}`; } else if (stopWhy) { res.checks.S2.stale = true; res.checks.S2.staleWhy = stopWhy; } } // 개선안 20261129213255_SELF: 뒤 회차가 res.stale 을 덮어써도 S2 에 남음
    if (o && o.reuseS2 && s2Reusable({ allowFail: !!o.reuseS2Fail })) res.reused = ['S2'];
    // 설치 폴더 자동 동기화: 구문 · 시험 · 정합이 지금 파일 상태로 통과했을 때만. 2026-11-20 개선안 VISION_3: 사건 연결(syncIncidents) 전에 동기화하고 S3 를 다시 잰다. 조건이 안 맞거나 동기화 뒤에도 차이가 남으면 종전대로 R12 사건을 올린다(digest7d R12 51건 중 50건이 같은 회차 동기화로 닫힘)
    const c = cfg(); const okNow = id => res.checks[id] && (id === 'S2' ? s2Pass(res.checks[id]) : res.checks[id].status === 'ok') && res.checks[id].fp === fp;
    // 2026-11-21 개선안 REVIEW_3: 기록 문서(DOC_FILES)는 실행 코드가 아니라 창 다시 로드가 필요 없다. S1, S2, S4 조건 없이 바로 복사하고 S3 를 다시 잰다(R12|S3|CHANGELOG.md 12건 모두 다음 점검에서 닫힘). 코드 파일 차이는 아래 종전 조건을 따른다
    if (!res.stale && c.selfAutoSync && opts.autoSync !== false && ids.includes('S3') && res.checks.S3.status === 'fail') {
      const docs = res.checks.S3.items.map(i => i.file).filter(f => DOC_FILES.includes(f));
      if (docs.length) { const s = syncInstalled('VMO 자동(기록 문서)', null, docs); res.autoSyncDocs = s; if (s.copied && s.copied.length) res.checks.S3 = Object.assign(s3(), { at: nowLocal(), ms: 0, fp }); }
    }
    if (!res.stale && c.selfAutoSync && opts.autoSync !== false && ids.includes('S3') && res.checks.S3.status === 'fail' && okNow('S1') && okNow('S2') && (okNow('S4') || (res.checks.S4 && res.checks.S4.status === 'warn' && res.checks.S4.fp === fp))) {
      const s = syncInstalled('VMO 자동', null); res.autoSync = s; if (s.copied && s.copied.length) { res.checks.S3 = Object.assign(s3(), { at: nowLocal(), ms: 0, fp }); let hr = null; try { hr = applySynced(s.copied); } catch (e) { errlog.note('orch-selfcheck', 'applySynced', e); } res.autoSync.hot = hr ? hr.hot : []; res.autoSync.reload = hr ? hr.reload : [];
        if (notifier) notifier(!hr || hr.off ? `설치 폴더 동기화 ${s.copied.length}개 파일. 적용은 VS Code 창 다시 로드 뒤` : `설치 폴더 동기화 ${s.copied.length}개 파일. 바로 적용 ${hr.hot.length}개${hr.reload.length ? `, 창 다시 로드 대상 ${hr.reload.length}개(실행 중 체인 0개일 때 알림)` : ''}`); }
    }
    if (ids.includes('S4')) { const a = res.checks.S4 && res.checks.S4.info && res.checks.S4.info.autoRegistry; if (a && a.ok) res.autoRegistry = { at: a.at, added: a.added }; } // 개선안 20261127190521_VISION
    if (ids.includes('S11')) { try { const l1 = styleL1(res.checks.S11); if (l1) res.styleL1 = l1; } catch (e) { errlog.note('orch-selfcheck', 'styleL1', e); } }
    res.at = nowLocal(); res.ms = Date.now(); res.why = why || ''; res.ran = ids; res.fp = fp; res.msBy = msBy; res.gapBy = gapBy; // 앞 회차 result.json 의 msBy 를 이 회차 값으로 덮어씀
    res.summary = { fail: Object.values(res.checks).filter(c => c.status === 'fail').length, warn: Object.values(res.checks).filter(c => c.status === 'warn').length, ok: Object.values(res.checks).filter(c => c.status === 'ok').length, skip: Object.values(res.checks).filter(c => c.status === 'skip').length, failItems: Object.values(res.checks).reduce((n, c) => n + (c.status === 'fail' ? c.items.filter(i => i.level !== 'warn').length : 0), 0) };
    writeJson(path.join(selfDir(), 'result.json'), res);
    try { fs.appendFileSync(path.join(selfDir(), 'history.jsonl'), JSON.stringify({ at: res.at, why: res.why, ran: ids, sec: Math.round((Date.now() - t0) / 100) / 10, status: Object.fromEntries(ids.map(i => [i, `${res.checks[i].status}:${res.checks[i].count}`])), ...(msByOf(res, ids) ? { msBy: msByOf(res, ids) } : {}), ...(o && o.logFp ? { fp } : {}), ...(res.reused ? { reused: res.reused } : {}), ...(res.stale ? { stale: true } : {}), ...(o && o.reuseWhy ? { reuseWhy: o.reuseWhy } : {}), ...(ids.includes('S2') && res.checks.S2 && res.checks.S2.staleWhy ? { staleWhy: res.checks.S2.staleWhy } : {}) }) + '\n', 'utf8'); } catch { }
    const postBad = !!(o && o.post) && ['S1', 'S2', 'S4'].some(i => ids.includes(i) && res.checks[i].status === 'fail'); // 개선안 20261202040956_SELF: 반영 뒤 게이트 실패는 되돌리기 전 상태라 사건으로 올리지도 닫지도 않음(남은 실패는 되돌린 뒤 무거운 점검이 올림)
    const syncIds = vmMoved || res.stale || postBad ? ids.filter(i => !FP_CHECKS.includes(i)) : ids; const hold = opts.incidents !== false && syncIds.includes('S2') ? await (async () => { const th = Date.now(); try { return await s2Holds(res); } finally { gapBy.holds = Date.now() - th; } })() : null;
    const fresh = syncIncidents(res, syncIds, hold); res.newIncidents = fresh; // 지문이 바뀐 회차는 S1~S4 사건을 올리지도 닫지도 않음(조용해진 뒤 무거운 점검에서 다시 잼)
    if (orchEv) { try { orchEv.init(P().vibeDir); orchEv.emit('selfcheck', selfcheckEv(res, ids, Math.round((Date.now() - t0) / 1000), fresh.length, o)); } catch { } }
    return res;
  })();
  // 개선안 20261202035715_SELF: 끝 알림(done)은 running 을 끈 뒤 보냄. 종전엔 알림을 받은 화면이 status().running true 를 그려 실행 중이 남았음
  let res; try { try { res = await running; } finally { running = null; runSince = ''; } } finally { await freezeDrop(fz); } if (!running) runWhy = ''; // status 는 running 일 때만 runWhy 를 씀
  if (res && res.summary) say('done', { summary: res.summary, gate: gateBg(why) });
  return res;
}
// ── 문장 규칙 게이트(2026-11-23 개선안 20261123000643_VISION 단계 2) ──
// 반영 전후로 대상 VM .js 의 문장 분류 위반 수(doc_style.py '위반 n', 표지와 메뉴 이름 인용은 빠짐)를 재서 늘면 게이트 실패로 본다.
// 끄기 = harness.json orch.styleGate false. 대상에 검사기(doc_style.py, doc_style_rules.csv)가 들어 있으면 기준이 바뀌므로 비교하지 않는다.
const STYLE_TOOL_RE = /^tools\/Docs\/doc_style(?:\.py|_rules\.csv)$/;
function styleTargets(targets) {
  const rel = (targets || []).map(t => String(t).replace(/\\/g, '/').replace(/^\.\//, ''));
  if (rel.some(t => STYLE_TOOL_RE.test(t))) return { files: [], skip: '검사기 변경 개선안' };
  return { files: [...new Set(rel.filter(t => /^tools\/VibeManager\/[^/]+\.js$/i.test(t)).map(t => t.slice('tools/VibeManager/'.length)))] };
}
/** files = VM 폴더 기준 .js 이름. 반환 { ok, per: { 파일: 문장 위반 수 }, total, why } . 없는 파일 = 0 */
async function styleCount(files) {
  const tool = path.join(P().root, 'tools', 'Docs', 'doc_style.py');
  if (!fs.existsSync(tool)) return { ok: false, why: 'doc_style.py 없음', per: {}, total: 0 };
  const per = {}; const exist = [];
  for (const f of files) { if (fs.existsSync(path.join(vmDir(), f))) exist.push(f); else per[f] = 0; }
  if (!exist.length) return { ok: true, per, total: 0 };
  const r = await sh('python', [tool, ...exist.map(f => path.join(vmDir(), f)), '--out', path.join(selfDir(), 'doc_style_gate'), '--quiet'], { low: gateBg('개선안 반영 게이트'), timeoutSec: 300 });
  if (r.code !== 0 && r.code !== 1) return { ok: false, why: `doc_style.py exit ${r.code}`, per, total: 0 };
  for (const l of r.out.split(/\r?\n/)) { const m = /^\s*(\S+\.js)\s*\|\s*문장\s*\d+\s*\|\s*위반\s*(\d+)/.exec(l); if (m) per[m[1]] = Number(m[2]); }
  const miss = exist.filter(f => per[f] == null); if (miss.length) return { ok: false, why: `doc_style.py 줄 형식 미해석: ${miss.join(', ')}`, per, total: 0 };
  return { ok: true, per, total: Object.values(per).reduce((a, b) => a + b, 0) };
}
// 개선안 20261126163554_SELF: 반영 지시문이 쓰는 게이트 검사 목록. gate() 와 같은 조건(S11 = 대상 VM .js 있음, styleGate 켬)으로 만든다. 게이트에 검사를 더하면 여기에도 더한다
/** 반환 [{ id, what, cmd }] */
function gateSpec(targets) {
  const L = [
    { id: 'S1', what: '구문 검사(대상 VM .js), 정의 안 된 이름 검사(설정과 상관없이 켬)', cmd: 'node --check <파일>' },
    { id: 'S2', what: '시험(test/t_*.js 전체)', cmd: 'node tools/VibeManager/test/run_all.js tools/VibeManager' },
    { id: 'S4', what: '정의 정합(quick.json, steps.json, package.json)', cmd: '' },
  ];
  { const pg = fePages(targets); if (pg.length && workScope() === 'DB_FE') L.push({ id: 'G-FE', what: `화면 게이트 BLOCK 수가 반영 전보다 늘지 않음(${pg.join(', ')}), 타입 검사와 린트 미실행(사용자 지시 2026-09-02)`, cmd: 'node tools/Harness/check.js --page <페이지 폴더> --json' }); }
  { const ef = engTargets(targets); if (ef.length && cfg().engineGate !== false) L.push({ id: 'G-ENG', what: `엔진 자기점검 신규 실패가 반영 전보다 늘지 않음(${ef.join(', ')}). 해당 도구 --selftest 포함`, cmd: 'python tools/Harness/verify/engine_selfcheck.py' }); }
  const st = styleTargets(targets);
  if (st.files.length && cfg().styleGate !== false) L.push({ id: 'S11', what: `문장 규칙 위반 수가 반영 전보다 늘지 않음(${st.files.join(', ')})`, cmd: `python tools/Docs/doc_style.py ${st.files.map(f => `tools/VibeManager/${f}`).join(' ')} --quiet` });
  return L;
}
// 개선안 20261201065647_REVIEW: 실행 중인 점검을 기다리는 함수와, 게이트가 막 통과시킨 시험을 정기 무거운 점검이 다시 돌지 않게 하는 함수
/** 실행 중인 점검이 끝날 때까지 기다림. 반환 = 마지막으로 기다린 점검 결과(없으면 null) */
async function waitIdle() { let last = null; while (running) { try { last = await running; } catch { last = null; } } return last; }
/** 실행 중인 점검이 없을 때 run() 을 부름. 빈 것을 확인한 같은 동기 구간에서 부르므로 다른 점검 결과를 받지 않음 */
async function runIdle(which, why, o) { while (running) { try { await running; } catch { } } return run(which, why, o); }
/** 개선안 20261210164625_INC: 다시 재기 전 지문이 gateQuietSec 초 동안 같을 때까지 기다림. 계속 바뀌면 gateQuietMaxSec 초에 그만 기다림. 반환 = 기다린 초. gateFpPoll false = 0 */
async function waitQuiet() {
  const c = cfg(); const quiet = Number(c.gateQuietSec) * 1000; if (c.gateFpPoll === false || !(quiet > 0)) return 0;
  const t0 = Date.now(); let since = t0; let w = { fp: fingerprint(), ext: extFp() }; const step = Math.min(5000, quiet / 4);
  while (Date.now() - since < quiet && Date.now() - t0 < Number(c.gateQuietMaxSec) * 1000) { await new Promise(r => setTimeout(r, step)); if (fpMoved(w)) { w = { fp: fingerprint(), ext: extFp() }; since = Date.now(); } }
  return Math.round((Date.now() - t0) / 100) / 10;
}
/** 기다린 점검이 지금 파일 상태로 S1, S2, S4 를 쟀는지(stale 아님, fp 같음, S2.extFp 같음). gateReuse false 면 안 씀 */
function sameStateRun(w) {
  if (!w || !w.checks || cfg().gateReuse === false || w.stale) return false;
  if (!['S1', 'S2', 'S4'].every(i => (w.ran || []).includes(i) && w.checks[i])) return false;
  const s = w.checks.S2; if (s.stale || !s.extFp || w.fp !== fingerprint()) return false;
  return s.extFp === extFp();
}
/** 정기 무거운 점검 1회(tick). s2Reusable() 가 맞고 selfHeavyHours 가 지나지 않았으면 S2 를 빼고 실행하고 history.jsonl 에 reused ['S2'] 를 남김. ids = 시험용 점검 목록(기본 HEAVY + LIGHT) */
async function heavyRun(now, fp, ids) {
  const c = cfg(); const all = ids || [...HEAVY, ...LIGHT]; const due = now - lastHeavy >= c.selfHeavyHours * 3600000;
  let skipS2 = !due && all.includes('S2') && s2Reusable(); let extRerun = null;
  // 개선안 20261216034537_SELF: 앞 S2 가 VM 밖 변경으로만 못 쓰게 됐으면 그 파일을 읽는 시험만 다시 실행해 앞 S2 를 고쳐 씀(고를 수 없거나 실패가 남으면 종전대로 전체)
  if (!skipS2 && !due && all.includes('S2') && !running && /^VM 밖 파일 변경/.test(s2ReuseWhy())) {
    try {
      const rs = result(); const s = (rs.checks || {}).S2; const saved = readJson(path.join(selfDir(), 's2_ext.json'), null); const ex = extFp({ map: true });
      const px = s && saved && saved.fp === s.extFp ? await s2ExtPatch(s, saved.map, ex, s.fp) : null;
      if (px && !running) { rs.checks.S2 = px; writeJson(path.join(selfDir(), 'result.json'), rs); writeJson(path.join(selfDir(), 's2_ext.json'), { at: nowLocal(), fp: ex.fp, map: ex.map }); extRerun = px.info.extRerun; skipS2 = s2Reusable(); }
    } catch (e) { errlog.note('orch-selfcheck', 'heavyRun s2ExtPatch', e); }
  }
  fpChecked = fp; lastLight = now; if (!skipS2) lastHeavy = now;
  const why = fp !== (result().fp || '') ? 'VM 파일 변경' : '정기';
  return skipS2 ? run(all.filter(x => x !== 'S2'), why, extRerun ? { reuseS2: true, extRerun } : { reuseS2: true }) : run(ids ? all : 'heavy', why);
}
/** 개선안 대상 중 VM 파일(VM 폴더 기준 경로). 대상 목록을 안 준 게이트 = null(VM 파일이 하나라도 바뀌면 다시 잼) */
const vmTargets = t => (t ? [].concat(t).map(pt.norm).filter(x => /^tools\/VibeManager\/./i.test(x)).map(x => x.slice('tools/VibeManager/'.length)) : null);
/** 개선안 반영 게이트: 구문 → 시험 → 정합(+ o.targets 가 VM .js 면 문장 규칙 증감). o.styleBase = 반영 전 게이트의 style. o.baseline = 반영 전 게이트(같은 파일 상태에서 통과한 S2 를 다시 씀). 반환 { ok, checks: {S1,S2,S4}, text, style } */
async function gate(o) {
  o = o || {}; const propId = String(o.propId || gateApplyingIds().join(',')).slice(0, 200); const ro = { logFp: true, post: !o.baseline, restaleNo: 0, propId, targets: vmTargets(o.targets) }; // 개선안 20261209075235_REVIEW: 부른 안 id(o.propId, 없으면 반영 중 안 id)
  // 개선안 20261201065647_REVIEW: 실행 중인 점검이 있으면 끝을 기다린 뒤 판단(종전 = run() 이 그 점검 결과를 돌려줘 S2 를 다시 돌거나, 가벼운 점검이면 S2 를 재지 않은 결과를 받음. 12-01 04:44, 06:01 게이트 726.5초)
  const waited = await waitIdle();
  let reuseWhy = o.baseline ? s2ReuseWhy({ allowFail: true }) : '';
  // 개선안 20261216020630_INC: 반영 전 게이트에서 앞 S2 가 VM 밖 변경으로만 못 쓰게 됐으면 그 파일을 읽는 시험만 다시 실행해 앞 S2 를 고쳐 씀(고를 수 없으면 종전대로 전체)
  if (o.baseline && /^VM 밖 파일 변경/.test(reuseWhy) && !sameStateRun(waited)) {
    try {
      const rs = result(); const s = (rs.checks || {}).S2; const saved = readJson(path.join(selfDir(), 's2_ext.json'), null); const now = extFp({ map: true });
      const px = s && saved && saved.fp === s.extFp ? await s2ExtPatch(s, saved.map, now, s.fp) : null;
      if (px && !running) { rs.checks.S2 = px; writeJson(path.join(selfDir(), 'result.json'), rs); writeJson(path.join(selfDir(), 's2_ext.json'), { at: nowLocal(), fp: now.fp, map: now.map }); const w2 = s2ReuseWhy({ allowFail: true }); ro.extRerun = px.info.extRerun; reuseWhy = w2; }
    } catch (e) { errlog.note('orch-selfcheck', 'gate s2ExtPatch', e); }
  }
  if (reuseWhy) ro.reuseWhy = reuseWhy; // 2026-12-02 재사용 못 한 이유를 기록(history.jsonl reuseWhy, 게이트 문구)
  let res = null; let usedWaited = false;
  if (o.baseline && sameStateRun(waited)) { res = waited; usedWaited = true; } // 기다린 점검이 지금 파일 상태로 S1, S2, S4 를 쟀으면 그 결과(실패 포함)를 씀
  if (!res && o.baseline && !reuseWhy) { const r = await runIdle(['S1', 'S4'], '개선안 반영 게이트', { logFp: true, reuseS2: true, reuseS2Fail: true, restaleNo: 0, propId }); if (r.reused) res = r; } // 개선안 20261129213255_SELF: S1, S4 실행 뒤 조건이 어긋나면 아래에서 3개를 실행
  if (!res) res = await runIdle(['S1', 'S2', 'S4'], '개선안 반영 게이트', ro); const restaled = { n: 0, why: [] }; // 개선안 20261202201843_SELF: 다시 잰 횟수와 이유를 반환(orch-improve 가 게이트 도중 다른 작업 변경을 다시 셈)
  for (let k = 0; res.stale && k < 2; k++) { restaled.n++; if (res.targetMoved) liveMove(res.targetMoved, propId, '반영 대상 파일이 사본을 만든 뒤 바뀌어 다시 잼'); restaled.why.push(String((!res.targetMoved && res.checks && res.checks.S2 && res.checks.S2.staleWhy) || res.staleWhy || 'VM 파일 변경').slice(0, 200)); usedWaited = false; ro.restaleNo = k + 1; ro.waitSec = await waitQuiet(); res = await runIdle(['S1', 'S2', 'S4'], '개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)', ro); } const c = res.checks; const bad = ['S1', 'S2', 'S4'].filter(i => c[i].status === 'fail'); // 개선안 20261126214604_REVIEW_2: 지문이 바뀐 회차는 최대 2번 다시 잼
  let text = `구문 검사 ${c.S1.info.files}개 파일 ${c.S1.status === 'fail' ? `실패 ${c.S1.count}` : '통과'}, 시험 ${c.S2.info.ok != null ? `${c.S2.info.ok}/${c.S2.info.files}개 파일 통과(PASS ${c.S2.info.pass}, FAIL ${c.S2.info.fail})` : c.S2.note || '결과 없음'}${usedWaited ? `(실행 중이던 점검 결과 사용, 잰 시각 ${String(c.S2.at).slice(11, 19)})` : res.reused ? `(반영 전 시험 결과 재사용, 잰 시각 ${String(c.S2.at).slice(11, 19)})` : reuseWhy ? `(시험 다시 잼: ${reuseWhy.slice(0, 200)})` : ''}, 정의 정합 ${c.S4.status === 'fail' ? `실패 ${c.S4.items.filter(i => i.level !== 'warn').length}` : '통과'}`;
  const detail = bad.flatMap(i => c[i].items.filter(x => x.level !== 'warn').slice(0, 5).map(x => `${i} ${x.what}: ${x.detail}`.slice(0, 300)));
  // 개선안 20261202201841_SELF: S1, S2, S4 실패 항목 전부의 고유 키(F() 의 key, 예 S1|undef|orch-orbit.js|JV_OBJS)와 표시 문장. detail(앞 5건)은 기록용. 반영 전후 비교는 orch-improve gateNewBad
  const failItems = bad.flatMap(i => c[i].items.filter(x => x.level !== 'warn').map(x => { const k = String(x.key || x.what); return { key: k.startsWith(`${i}|`) ? k : `${i}|${k}`, text: `${i} ${x.what}: ${x.detail}`.slice(0, 300) }; }));
  const detailKeys = failItems.map(x => x.key), keyText = failItems.map(x => x.text);
  let style = null; const st = styleTargets(o.targets);
  if (st.files.length && cfg().styleGate !== false && opts.docStyle !== false) {
    style = await styleCount(st.files);
    if (!style.ok) text += `, 문장 규칙 측정 못함(${style.why})`;
    else if (o.styleBase && o.styleBase.ok) {
      const up = st.files.filter(f => (style.per[f] || 0) > (o.styleBase.per[f] || 0));
      text += `, 문장 규칙 위반 ${o.styleBase.total} → ${style.total}`;
      if (up.length) { bad.push('S11'); for (const f of up) detail.push(`S11 ${f} 문장 규칙 위반 늘어남: ${o.styleBase.per[f] || 0} → ${style.per[f]}(보고 .vibe/orch/selfcheck/doc_style_gate/${f}.style.csv)`); }
    } else text += `, 문장 규칙 위반 ${style.total}`;
  } else if (st.skip) text += `, 문장 규칙 비교 안 함(${st.skip})`;
  const fe = await feGate(o.targets);
  if (fe.skip) { if (fe.pages.length) text += `, 화면 게이트 건너뜀(${fe.skip})`; }
  else if (!fe.ok) { text += `, 화면 게이트 측정 못함(${fe.why})`; if (o.feBase && o.feBase.ok) { bad.push('G-FE'); detail.push(`G-FE 화면 게이트 측정 못함: ${fe.why}`); } }
  else if (o.feBase && o.feBase.ok) {
    const up = fe.pages.filter(p => (fe.per[p] || 0) > (o.feBase.per[p] || 0));
    text += `, 화면 게이트 BLOCK ${o.feBase.total} → ${fe.total}, 타입 검사와 린트 미실행(사용자 지시 2026-09-02)`;
    if (up.length) { bad.push('G-FE'); for (const p of up) detail.push(`G-FE ${p} 화면 게이트 BLOCK 늘어남: ${o.feBase.per[p] || 0} → ${fe.per[p]}`); }
  } else text += `, 화면 게이트 BLOCK ${fe.total}, 타입 검사와 린트 미실행(사용자 지시 2026-09-02)`;
  const eng = await engGate(o.targets); // 2026-11-28 조정 세션 요청: 20261128093534_SELF 가 VM run_all 123/123 으로 통과했지만 session_work_scan.py --selftest FAIL(engine_selfcheck 09:56)
  if (eng.skip) { if (eng.files.length) text += `, 엔진 자기점검 건너뜀(${eng.skip})`; }
  else if (!eng.ok) { text += `, 엔진 자기점검 측정 못함(${eng.why})`; if (o.engBase && o.engBase.ok) { bad.push('G-ENG'); detail.push(`G-ENG 엔진 자기점검 측정 못함: ${eng.why}`.slice(0, 300)); } }
  else { text += `, 엔진 자기점검 신규 실패 ${eng.items.length}`; if (eng.items.length) { bad.push('G-ENG'); for (const x of eng.items.slice(0, 30)) detail.push(`G-ENG ${x}`.slice(0, 300)); } }
  if (res.stale) text += ', 점검 도중 VM 파일이 계속 바뀜(3회), 재측정 필요';
  if ((res.otherMoved || []).length) text += `, 시험 도중 대상 밖 VM 파일 변경(다시 재지 않음): ${res.otherMoved.slice(0, 6).join(', ')}${res.otherMoved.length > 6 ? ` 외 ${res.otherMoved.length - 6}개` : ''}`;
  if (restaled.n && !res.stale) text += `, 점검 도중 VM 파일 변경으로 ${restaled.n}회 다시 잼`;
  return { ok: !bad.length && c.S2.status !== 'skip', bad, text, detail, detailKeys, keyText, style, fe, eng, stale: !!res.stale, restaled };
}
/** 진행 중인 묶음에 더한 안의 반영 전 기준값(시험은 다시 돌리지 않음). o.eng = 엔진 자기점검도 잼 */
async function gateBase(targets, o) {
  const st = styleTargets(targets); const style = st.files.length && cfg().styleGate !== false && opts.docStyle !== false ? await styleCount(st.files) : null;
  return { style, fe: await feGate(targets), eng: o && o.eng ? await engGate(targets) : null };
}
// 대상에 tools/Harness/verify/ 나 tools/Harness/rules/ 가 있는 안만 engine_selfcheck.py 전체 검사(61.2초, 11-28 09:57 실측). 기준선(_selfcheck_baseline.json)에 없는 실패가 detail 'G-ENG <검사> <내용>'. 반영 전·후 detail 비교로 새로 생긴 것만 게이트 실패(orch-improve)
const ENG_RE = /^tools\/Harness\/(?:verify|rules)\//i;
const engTargets = targets => (targets || []).map(pt.norm).filter(t => ENG_RE.test(t));
/** 반환 { ok, skip, why, files, items: ['<검사> <내용>'], code, ms } */
async function engGate(targets) {
  const files = engTargets(targets); const z = { ok: true, skip: '', why: '', files, items: [], ms: 0 };
  if (!files.length) return Object.assign(z, { skip: 'Harness 대상 없음' });
  if (cfg().engineGate === false || opts.engineGate === false) return Object.assign(z, { skip: 'orch.engineGate false' });
  const tool = path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'verify', 'engine_selfcheck.py'); if (!fs.existsSync(tool)) return Object.assign(z, { ok: false, why: 'engine_selfcheck.py 없음' });
  const outF = path.join(P().root, 'Doc', 'verify', '_engine_selfcheck.json'); const t0 = Date.now(); const mt = () => { try { return fs.statSync(outF).mtimeMs; } catch { return -1; } }; const m0 = mt();
  const r = await sh('python', [tool], { low: gateBg('개선안 반영 게이트'), timeoutSec: cfg().engineGateSec || 600 }); z.ms = Date.now() - t0; z.code = r.code;
  const m1 = mt(); const j = m1 >= 0 && m1 !== m0 ? readJson(outF, null) : null; // 이번 실행이 쓴 결과만(실행 전 수정 시각과 다를 때)
  if (!j || !j.new) return Object.assign(z, { ok: false, why: `결과 파일 안 바뀜(exit ${r.code}) ${String(r.out || '').slice(-200)}` });
  for (const [k, v] of Object.entries(j.new)) for (const x of v || []) z.items.push(`${k} ${x}`);
  return z;
}
// 개선안 20261126180323_VISION: UI/DB MODE(DB_FE)에서 FE 화면 폴더를 고치는 안의 반영 게이트. 페이지 폴더마다 check.js --page --json(--tsc, --lint, --final 안 줌 · 타입 검사, 린트 자동 실행 금지 2026-09-02)
/** targets 중 nscm-fe/features/<f>/src/pages/<폴더>/ 아래 파일의 페이지 폴더(저장소 경로, 중복 제거) */
function fePages(targets) {
  let root = ''; try { root = P().root; } catch { root = ''; } // 개선안 20261217230707_SELF: FE 폴더 = 선택한 프로젝트 paths.fe
  const feRe = new RegExp(`^((?:${pt.feBeAlt(root, 'fe')})\\/features\\/[^/]+\\/src\\/pages\\/[^/]+)\\/.`);
  const out = []; for (const t of targets || []) { const m = feRe.exec(String(t).replace(/\\/g, '/').replace(/^\.\//, '').trim()); if (m && !out.includes(m[1])) out.push(m[1]); }
  return out;
}
/** 반환 { ok, skip, why, pages, per: {페이지: BLOCK 수}, total } */
async function feGate(targets) {
  const pages = fePages(targets); const z = { ok: true, skip: '', why: '', pages, per: {}, total: 0 };
  if (!pages.length) return Object.assign(z, { skip: '페이지 폴더 없음' });
  if (workScope() !== 'DB_FE') return Object.assign(z, { skip: 'DB MODE' });
  const tool = path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'check.js'); if (!fs.existsSync(tool)) return Object.assign(z, { ok: false, why: 'check.js 없음' });
  for (const pg of pages) {
    const abs = path.join(P().root, ...pg.split('/')); if (!fs.existsSync(abs)) { z.per[pg] = 0; continue; } // 새 화면 폴더(반영 전 없음) = BLOCK 0 기준
    const r = await sh(process.env.VIBE_NODE || 'node', [tool, '--page', abs, '--json'], { low: gateBg('개선안 반영 게이트'), timeoutSec: 300 }); // S2 와 같은 node
    const ln = r.out.split(/\r?\n/).reverse().find(l => /^\{"id"/.test(l.trim())); let j = null; try { j = ln ? JSON.parse(ln) : null; } catch { j = null; }
    if (!j || typeof j.block !== 'number') return Object.assign(z, { ok: false, why: `${pg} check.js exit ${r.code}, JSON 결과 없음` });
    z.per[pg] = j.block; z.total += j.block;
  }
  return z;
}

// ── Claude 진단(읽기 전용) → 개선안 ──
/** 개선안 20261213043228_SELF: 진단 결과 안의 key 를 selfKey 로 쓸지 정함. 입력 checks 항목 key 이고, 사용자 지적 항목(S13|U<n>, S13|R<n>)이면 안의 제목, sig, 근거가 그 지적을 가리켜야 씀. 아니면 selfKey 빈 값, 원래 값은 aiKey */
function diagKeyOf(o, checks) {
  const key = String((o && o.key) || ''); if (!key) return { selfKey: '', aiKey: '' };
  const it = (checks || []).flatMap(x => x.items || []).find(x => x && x.key === key); const m = /^S13\|([UR]\d+)(\||$)/.exec(key); const l = m ? ladderM() : null;
  const hit = !!it && (!m || !!(l && l.mentionsUid(o, m[1], key, l.userQuotes()[m[1]])));
  return hit ? { selfKey: key, aiKey: '' } : { selfKey: '', aiKey: key };
}
/** o.incidents = 열린 일 장부가 넘긴 사건 id(worklistCycle). 입력 openIncidents 로 들어가고, 어긋난 점검과 오류 기록이 0건이어도 진단한다 */
async function diagnose(manual, o) {
  const agent = mod('orch-agent'); const imp = mod('orch-improve'); if (!agent || !imp) return { ok: false, why: '에이전트 모듈 없음' };
  const c = cfg(); if (!manual && (c.enabled === false || !c.selfEnabled)) return { skipped: true, why: '자가진단 꺼짐(selfEnabled)' };
  const res = result(); const hist = mod('orch-history'); const hs = hist && hist.stats(); const rows = ledger() || [];
  const watch = o && o.incidents && o.incidents.length ? mod('orch-watch') : null;
  const openIncidents = watch ? o.incidents.map(id => { let i = null; try { i = watch.get(id); } catch { i = null; } return i ? { id: i.id, rule: i.rule, key: i.key || '', sig: i.sig || '', title: String(i.title || '').slice(0, 200), at: i.at || '', status: i.status } : null; }).filter(Boolean) : [];
  // 개선안 20261202040956_SELF: 지금 파일 지문과 다른 S1~S4 결과(되돌린 반영의 게이트 실패)는 진단 입력에서 뺌. fp 없는 옛 결과는 넣음
  const bad = Object.values(res.checks || {}).filter(x => (x.status === 'fail' || x.status === 'warn') && x.id !== 'S16'); const fpNow = fingerprint(); const old = x => FP_CHECKS.includes(x.id) && x.fp && x.fp !== fpNow;
  const input = { at: nowLocal(), openIncidents, droppedStale: bad.filter(old).map(x => `${x.id} ${x.name || NAMES[x.id] || ''}`.trim()), checks: bad.filter(x => !old(x)).map(x => ({ id: x.id, name: x.name, status: x.status, count: x.count, at: x.at, info: x.info, items: x.items.slice(0, 20) })), errors: errlog.stats(Date.now() - 7 * 86400000).slice(0, 15), repeatFiles: hs ? (hs.repeatFiles || []).slice(0, 15) : [], repeatAsks: hs ? (hs.repeatAsks || []).slice(0, 15) : [], unverifiedOpen: rows.filter(r => r.status === 'open' && !screenOnly(r)).slice(0, 40).map(r => ({ id: r.id, date: r.date, title: r.title, text: r.text, loaded: r.loaded })), failed: propList().filter(x => x.status === 'apply-failed').slice(0, 10).map(x => ({ id: x.id, title: x.title, targets: x.targets, tries: x.autoTries || 1, why: String(((x.history || []).filter(h => /반영 실패/.test(h.what || '')).pop() || {}).what || '').slice(0, 500) })) }; Object.assign(input, knownInput());
  if (!input.checks.length && !input.errors.length && !openIncidents.length) { say('diag', { text: '진단 생략: 어긋난 점검 항목과 오류 기록 0건' }); return { skipped: true, why: '어긋난 항목 0건' }; }
  const inF = path.join(selfDir(), 'diag_in.json'); writeJson(inF, input); const rel = path.relative(P().root, inF).replace(/\\/g, '/');
  const prompt = diagPrompt(c, rel);
  const diagMs0 = lastDiagMs; lastDiagMs = Date.now();
  const r = await agent.withLock('selfdiag', async () => { agent.say('start', { id: 'selfdiag', text: `VM 자가진단: 어긋난 점검 ${input.checks.length}종, 오류 서명 ${input.errors.length}종` }); return agent.runClaude(prompt, { label: 'VM 자가진단', permissionMode: 'default', allowedTools: READ_TOOLS }); });
  if (r && r.busy) { if (r.yielded) lastDiagMs = diagMs0; say('diag', { text: r.yielded ? `진단 보류: ${r.why}(끝난 뒤 바로 진단)` : '진단 보류: 에이전트가 다른 일 처리 중' }); return { busy: true, yielded: !!r.yielded }; }
  const out = agent.lastJsonBlock(r.text); const meta = { lastMs: Date.now(), lastAt: nowLocal(), manual: !!manual, log: r.log, sec: Math.round((r.ms || 0) / 1000), costUsd: r.costUsd };
  if (!r.ok && !out) { meta.lastResult = `진단 실패 exit ${r.code}${r.timedOut ? ' (시간 초과)' : ''}`; writeJson(path.join(selfDir(), 'diag_meta.json'), meta); agent.say('end', { id: 'selfdiag', ok: false, text: meta.lastResult }); say('diag', { text: meta.lastResult }); return { ok: false }; }
  if (!out || !Array.isArray(out.proposals)) { meta.lastResult = '결과 JSON 없음'; writeJson(path.join(selfDir(), 'diag_meta.json'), meta); agent.say('end', { id: 'selfdiag', ok: false, text: meta.lastResult }); say('diag', { text: meta.lastResult }); return { ok: false }; }
  let added = 0, dups = 0;
  for (const o of out.proposals.slice(0, c.proposalMaxPerDiag)) { if (!o || !o.title || !o.evidence) continue; const dk = diagKeyOf(o, input.checks); const a = imp.add(Object.assign({}, o, { selfKey: dk.selfKey, check: o.check || '' }), 'self'); if (a.id) added++; else dups++; if (a.id && dk.aiKey) { const x = imp.get(a.id); if (x) { x.aiKey = dk.aiKey; imp.save(x); } } }
  meta.lastResult = `개선안 ${added}건 등록${dups ? `, 중복 ${dups}건 제외` : ''}`; meta.summary = String(out.summary || '').slice(0, 600); writeJson(path.join(selfDir(), 'diag_meta.json'), meta);
  agent.say('end', { id: 'selfdiag', ok: true, text: `VM 자가진단 완료: ${meta.lastResult}. ${meta.summary}` }); say('diag', { text: meta.lastResult });
  if (added && notifier) notifier(`VM 자가진단 개선안 ${added}건 승인 대기`);
  return { ok: true, added, dups };
}
// 개선안 20261216170404_SELF: 안 작성 뒤 다른 작업이 생성물(index.csv 등)을 다시 만들면 절대 기대값(1569행, K 12)이 반영 시점 값(1613행, K 60)과 어긋남.
//   생성물을 세는 verify 는 반영 직전 측정값 기준 상대값으로 적게 함
const GEN_VERIFY_RULE = '생성물(다른 작업이 다시 만드는 파일, 예 index.csv, 원장 csv, 집계 json)을 세는 verify 는 절대 숫자를 쓰지 않고 반영 직전 측정값 기준 상대값으로 적는다(예: 반영 직전 행 수 N → 반영 뒤 N-K, K = 이 안이 빼는 행 수. 바뀌지 않아야 할 값은 반영 직전 값과 같음).';
/** 자가진단 지시문(개선안 20261122000421_SELF: 시험에서 VERIFY_RULE 포함 여부를 보려고 분리). c = cfg(), rel = 입력 파일 저장소 경로 */
function diagPrompt(c, rel) {
  return [
    '.claude/agents/vm-orchestra.md 의 지킬 것과 "VM 자가진단" 절을 따른다. 이번 일은 VibeManager(tools/VibeManager) 자가진단이다. 파일을 고치지 않는다(읽기만).',
    mod('orch-agent').skillNote(getPaths ? P() : null), // 개선안 20261204202519_SELF: project.json 진단 단계 스킬 선언 반영. init 전 호출(시험)은 기본 문구
    `입력 파일 ${rel} 을 읽는다. checks = 코드 점검에서 어긋난 항목(S1~S12), errors = 최근 7일 VM 실행 오류(서명별), repeatFiles · repeatAsks = 작업 이력에서 여러 번 고친 파일과 되풀이된 지시, unverifiedOpen = 변경 기록에 남은 미확인 항목, known = 이미 올라온 개선안(knownOpenFile 이 있으면 반려, 대체 안만 있고 끝나지 않은 안은 knownOpenFile.file 에서 Grep 으로 제목, 대상 낱말을 찾아 대조한다), openIncidents = 열린 일 장부가 시한(60분)을 넘겨 넘긴 열린 사건(있을 때만).`,
    '- 이 세션은 node, python 을 쓸 수 없다. 입력 파일과 큰 원장은 Grep 으로 칸 이름(예 "known", "failed")의 줄을 찾고 그 줄 범위만 Read(offset, limit)로 읽는다. 같은 범위를 다시 읽지 않는다.',
    `할 일: 항목마다 해당 소스(tools/VibeManager/*.js, quick.json, steps.json, .vibe/orch/vm_errors.jsonl, tools/VibeManager/CHANGELOG.md)를 읽어 원인을 확인하고, 고칠 가치가 있는 것만 개선안으로 최대 ${c.proposalMaxPerDiag}건 올린다.`,
    '규칙',
    '- 개선안마다 근거(입력 파일의 어느 항목 key, 소스 파일:줄, 오류 기록 서명)를 적는다. 근거를 소스에서 확인하지 못한 것은 올리지 않는다.',
    '- 여러 번 고친 파일(repeatFiles)은 변경 기록(CHANGELOG.md)에서 그 파일이 나온 절을 from 일자부터 전부 읽고(하루치만 보지 않는다) 같은 원인인지 확인한다. 같은 원인이면 원인을 없애는 개선안 1건으로 올리고, 대조한 절 수와 묶지 못한 이유를 summary 에 적는다.',
    '- S11(고정 문구): 새 위반은 반영 게이트(대상 .js 문장 위반 수 증감)가 막고, 게이트 밖에서 늘어난 위반은 VMO 코드가 L1 정리 개선안(sig S11-L1)으로 직접 올린다. S11 개선안은 올리지 않는다. 줄 머리 상태 표지, 웹뷰 코드, 메뉴 이름 인용은 doc_style.py 가 문장에서 빼므로 고치지 않는다. 사용자 인용 원문과 코드 식별자는 고치지 않는다.',
    '- 대상이 tools/VibeManager, tools/Harness, tools/E2E, tools/Docs 의 코드뿐인 개선안은 승인 없이 VMO 가 바로 반영한다(반영 전후 게이트, 새로 어긋나면 되돌림). 그러니 한 개선안은 게이트 한 번으로 확인되는 크기로 잡고, 동작이 바뀌면 targets 에 시험 파일(tools/VibeManager/test/t_*.js)을 넣어 시험도 함께 고치게 한다.',
    '- 파일 삭제, 설정 파일, 룰, hook, FE, BE, DB 객체가 대상인 개선안은 코드 수정 개선안과 섞지 말고 따로 올린다(사용자 승인 대상).',
    '- targets 는 저장소 경로(tools/VibeManager/… 등)만 적는다. 설치 폴더 복사와 CHANGELOG 기록은 VMO 가 한다.',
    `- ${mod('orch-improve').VERIFY_RULE}`,
    `- ${GEN_VERIFY_RULE}`,
    '- failed = 반영하다 실패해 되돌린 안과 실패 사유다. 사유가 안 자체의 문제(시험이 깨짐, 범위가 큼)면 고친 안을 새 sig 로 다시 올린다. 사유가 환경 문제면 올리지 않고 summary 에 적는다.',
    '- 사용자 승인이 필요한 대상(FE, BE, DB 객체, 룰, hook, 설정 파일, 생성물이 아닌 파일 삭제)의 개선안에는 plain 을 채운다. 개발 용어 없이 업무 말로 what(무엇이 달라지는지 1문장), risk(잘못되면 어떤 증상이 보이는지 1문장), undo(되돌리는 방법 1문장)를 적는다. 자동 반영 대상은 plain 을 비운다.',
    '- 로그, 백업(.bak_), 스냅샷(.vibe/orch/snap) 삭제 안은 targets 에 지울 경로를 하나씩 적고 제목에 "삭제"를 넣는다. 마지막 수정 뒤 7일이 지난 것만 VMO 가 지운다.',
    '- known 과 같은 내용, 반려된 내용은 올리지 않는다. 올릴 것이 없으면 proposals 를 빈 배열로 낸다.',
    '- 마지막 출력은 아래 형식의 JSON 코드 블록 1개다.',
    mod('orch-improve').IMPACT_RULE,
    pt.FIELDS_RULE,
    (() => { const l = mod('orch-ladder'); return (l && l.DONE_PROBE_NOTE) || ''; })(), // 개선안 20261217121958_SELF
    '```json',
    '{ "proposals": [ { "title": "", "impact": "core|fix", "level": "L1|L2|L3|L4", "levelWhy": "", "check": "S5", "key": "입력 항목의 key", "evidence": "근거", "targets": ["tools/VibeManager/…"], "newFiles": [], "deletes": [], "before_after": "변경 전 → 변경 후", "verify": "", "rollback": "", "sig": "같은 안을 가리는 짧은 열쇠말", "doneProbe": [{ "file": "", "has": "" }], "plain": { "what": "", "risk": "", "undo": "" } } ], "summary": "진단 요약 2~3문장" }',
    '```',
  ].join('\n');
}
// ── 자가 보완 자동 반영(2026-11-19 사용자 지시: "자가 진단은 … 보완이 필요하면 보완을 진행해야 합니다" · 권장안 승인) ──
//   자동 = 대상이 전부 VM 코드 · 점검 도구(AUTO_ROOTS)인 자가진단 개선안. 반영 전후 게이트(구문 · 시험 · 정합)를 통과해야 남고, 새로 어긋나면 되돌린다.
//   승인 유지 = 파일 삭제 · 룰 · hook · 설정 파일 · FE · BE · DB 객체 · 대상 없는 안. 한 번 실패한 안은 자동으로 다시 하지 않는다(승인 버튼으로만).
// 2026-11-23 21:4x 사용자 지시('VMO fixes 의 승인대상을 자동승인으로. 이 정도 level 은 자동승인'): 룰 문서(tools/VibeManager/rules, Doc/_rules_v2, Doc/_rules_consolidation), CheckList 검사 spec(Doc/e2e/specs), 클라우드 패키지 도구(tools/CloudPkg)를 자동 범위에 더함
const AUTO_ROOTS = ['tools/VibeManager/', 'tools/Harness/', 'tools/E2E/', 'tools/Docs/', 'tools/CloudPkg/', 'Doc/e2e/specs/', 'Doc/_rules_v2/', 'Doc/_rules_consolidation/',
  // 2026-11-24 사용자 지시('업무적인 결정은 자동승인, 진짜 VM 로직에 큰 변화가 생기는 부분만 사용자 승인', '오늘 승인한 항목도 자동승인 대상'): 도구 전체(tools/), 문서(Doc/), VMO 계획(.vibe/orch/vision/), 메모리 문서(memory/)
  'tools/', 'Doc/', '.vibe/orch/vision/', 'memory/',
  // 2026-11-26 사용자 지시('VM 목적을 완벽하게 진행하기 위해 필요한 모든 것을 스스로 찾아서 보완 · 사용자 승인 가이드 완화 · 기능적인 부분은 스스로 보완'): VMO 상태 파일, VMO 스킬·에이전트 문서도 자동(룰 문서와 같은 급)
  '.vibe/orch/', '.claude/skills/', '.claude/agents/'];
// 2026-11-23 사용자 지시("fix 하위에 승인대상 목록을 보면 지금 목록은 전체 자동적용대상으로 해도 될 것 같습니다. 사용자가 결정할 정도의 커리티컬한 부분은 없습니다. 이정도 수준의 항목은 자동승인 대상으로 처리해주세요"):
//   harness.json orch.coreAutoApply true 이면 VMO 판단 규칙 변경(impact core), 큰 그림 점검 안, VM 설정(harness.json, .claude/settings.json, .gitignore), 개념 문서(.vibe/orch/vision), BE 로그 삭제를 자동 반영한다.
//   승인 유지 = FE, BE 소스, DB 객체, 실행 hook 스크립트(.claude/hooks, tools/Harness/hooks), .claude/settings.json, 시험 계정 설정(e2e.config.json, users.json), 작업 모드(repairScope), 코드 파일 삭제. 룰 문서와 hook 룰 문서(md)는 2026-11-23 21:4x 부터 자동.
const AUTO_FILES = [/^\.gitignore$/, /^tools\/Harness\/harness\.json$/, /^\.vibe\/orch\/vision\/[^/]+\.md$/]; // 2026-11-23 .claude/settings.json 뺌: Claude 반영 세션(acceptEdits)이 고칠 수 없음(18:12 20261122140538_VISION 반영 실패)
const DENY_CFG = [/harness\.json$|settings\.json$/, '설정 파일'];
const AUTO_DENY = [[/^(?:\.claude|tools\/Harness)\/hooks\//, '실행 hook 스크립트'], [/e2e\.config\.json$|users\.json$/, '시험 계정 설정'], [/\.(?:sql|pks|pkb)$/i, 'DB 객체'], [/\.bak_/, '백업 파일']];
// 2026-11-24: 종전에는 글에 repairScope 낱말만 있어도 승인 대상(20261124040951_SELF, 043431_SELF 오판). 작업 모드 값이 있는 harness.json 을 고치는 안만
const workScope = () => { const h = require('./vibe-ctx').readHarnessOf(P()); return String((h && h.repairScope) || 'DB_ONLY'); };
const touchesWorkMode = pr => /repairScope/.test(`${pr.title || ''} ${pr.before_after || ''}`) && (pr.targets || []).some(t => /harness\.json$/.test(String(t)));
// 2026-11-24 사용자 지시: 승인 대상 = VM 로직의 큰 변화. VMO 자신의 자동 반영, 승인 기준을 바꾸는 안
const BIG_LOGIC_RE = /(자동 ?반영|자동 ?승인|승인 ?(대상|기준|규칙|절차))[^。.]{0,40}(바꿈|바꾼|변경|넓힘|좁힘|추가|뺌|없앰)|autoEligible|AUTO_ROOTS|AUTO_DENY|coreAutoApply/;
const changesApprovalRule = (pr, ts) => ts.some(t => /^tools\/VibeManager\/orch-(selfcheck|improve)\.js$/.test(t)) && BIG_LOGIC_RE.test(`${pr.title || ''} ${pr.before_after || ''}`);
// 2026-11-19 23:1x 사용자 지시("개선안에 보이는 항목들은 제가 확인해서 승인하기 어려운 항목입니다. 이부분은 자동승인 대상으로 되어야"): 자동 기준 = 출처가 아닌 대상.
//   ① 대상이 전부 VM 코드 · 점검 도구(AUTO_ROOTS) = 자동(code). 사건 조치 · 상시 분석에서 나온 안도 같다
//   ② 대상이 전부 생성물(로그 · 백업 · 스냅샷)인 삭제 = 자동(delete). 마지막 수정 뒤 selfDeleteMinDays(7)일이 지난 것만, 지우기 전 목록과 크기를 기록
//   ③ 그 밖(FE · BE · DB 객체 · 룰 · hook · 설정 파일 · 생성물이 아닌 삭제) = 사용자 승인
// 개선안 20261217230707_SELF: BE 로그 폴더 = 선택한 프로젝트 paths.be(종전 글자 고정)
const delOk = () => { let root = ''; try { root = P().root; } catch { root = ''; } return [/^\.vibe\/logs\/[^/]+\.(?:log|txt|out)$/i, new RegExp(`^(?:${pt.feBeAlt(root, 'be')})\\/logs\\/[^/]+\\.log(?:\\.bak_[\\w.]+)?$`, 'i'),/^\.vibe\/orch\/snap\/[^/]+\/?$/, /^tools\/(?:VibeManager|Harness|E2E|Docs)\/.*\.bak_\d{8}[^/]*$/]; };
// 삭제 안 판정(2026-11-21 20261121000933_SELF 사고, S-Z 15차 20261126223020_SELF_2)은 orch-proptarget.js 로 옮김(개선안 20261130114449_SELF)
/** 개선안 20261126223019_SELF: 삭제 안이면 반영 전 사본(스냅샷, .bak_)을 뺄 생성물 대상 경로 목록. 삭제 안이 아니면 []. 코드, 문서 삭제 안은 사본을 만듦(autoEligible 이 그 사본에 기댐) */
const deleteNoCopy = pt.noCopy;
/** 2026-11-26 R244(개선안 20261126162413_SELF): Claude Code 세션이 맡은 안(claim_proposal.js claimedBy, autoWaitMs 지금 뒤)은 반영 실패 진단·재시도에서도 뺌. orch-usercheck.js claimed 와 같은 조건 */
const claimedNow = p => !!(p && p.claimedBy) && Number(p.autoWaitMs) > Date.now();
// 개선안 20261126183411_SELF(L4 원장 20261124000718_VISION 단계 7, 흡수 20261126182719_VISION): 반영 전 준비 확인. Claude 를 부르기 전에 코드가 본다
//   retarget = 대상 파일 없음(신규 표시 없음) 또는 보류 사유가 대상 밖 파일을 가리킴 → Claude 호출 없이 '반영 실패(준비 확인)'로 두고 반영 실패 진단(repairFailedNext)이 대상을 다시 진단
//   next = 다른 세션이 맡은 안(claim_proposal)과 대상 파일 겹침(시험 파일 제외) 또는 o.busyFiles → 이번 차례 건너뜀(시도로 세지 않음)
//   실례: 20261124012049_SELF_5 대상 tools/VibeManager/CLAUDE.md 없음, 20261126153056_SELF 보류 사유 '고칠 곳이 targets(ledger.py) 밖인 facts_lockrules.py' 뒤 18:17 Claude exit 1
//   끄기 = harness.json orch.applyPreflight false
const PF_FILE_RE = /[\w.-]+\.(?:py|js|json|md|csv|ps1|ts|tsx|java|sql|cs)\b/g;
/** 반환 { ok, kind: 'retarget'|'next'|'', why } */
// S-Z 17차(2026-11-27): Claude 반영 세션(acceptEdits)이 쓸 수 없는 대상. 실례 20261126172039_SELF 10:24 '반영 안 됨: 권한 확인이 .claude/hooks 새 파일 쓰기를 막음'.
//   대상 표기 뒤 괄호('.claude/settings.json(hook 등록, 승인)')를 떼고 봄
const SESSION_ONLY = [/^\.claude\/hooks\//i, /^\.claude\/settings(?:\.local)?\.json$/i];
const sessionOnly = pr => pt.targets(pr).filter(t => SESSION_ONLY.some(re => re.test(t)));
const SESSION_NOTE = '세션 반영 필요(사용자 승인)';
// S-Z 20차(2026-11-27): DB MODE(repairScope DB_ONLY)에서 nscm-fe/, nscm-be/ 대상은 실행 hook check-work-mode 가 쓰기, 삭제를 막아 Claude 반영이 실패함.
//   실례 20261126223020_SELF_2 12:43 사용자 승인 → 반영 전 사본 54.9GB 다시 만듦(26일 22:50 같은 안 삭제가 hook 에 막힘). 반환 = 막히는 대상 목록
const modeBlocked = pr => workScope() !== 'DB_ONLY' ? [] : pt.targets(pr).filter(t => /^nscm-(?:fe|be)\//i.test(t));
const MODE_NOTE = '반영 대기(작업 모드)';
// 새 파일 판정(S-Z 27차 newFileTarget, newFiles 칸)은 orch-proptarget.js missing(개선안 20261130114449_SELF)
// 개선안 20261210025907_SELF(L4 원장 20261209043116_VISION 단계 6, 흡수 20261204035043_VISION): 반영할 수 없는 안(kind cannot). 마지막 '반영 완료' 뒤 마지막 반영 실패 기록이
//   ① 반영할 수 없는 안(orch-usercheck.js applyFailKind notApplicable: 권한 막힘, 사람 작업, 변경 없음, 실행 작업) 이거나
//   ② 실행 끊김(Claude exit, 시간 초과, 결과 JSON 없음)이고 제목, 변경 전후 글이 측정, 재추출 실행(RUN_TASK_RE)이면 반영을 시작하지 않음
//   실례 20261202163134_SELF(rm 권한 막힘 3회), 20261204031256_SELF(P4 게이트 다시 잼, 03:43 시간 초과). 끄기 = harness.json orch.applyCannotPreflight false
//   개선안 20261212204450_SELF: 병렬 되돌림 줄(orch-improve.js waveNaMark 가 적은 wave, na)도 ①로 봄. 그 뒤에 환경 문제로 다시 시도 판단이 있으면 보지 않음
const RUN_TASK_RE = /\bgates\b|run_verify\.py|checklist_run\.py|row_run\.py|e2e_suite|eg_chain|longrun|다시 잼|재측정|재추출/;
// 개선안 20261212202800_SELF: 환경 대기 본문의 로컬 포트(예 'IIS Express 8086', '서버 8086', 'localhost:8080')와 동기 연결 확인.
//   preflight 가 동기 함수라 별도 node 프로세스로 127.0.0.1 연결을 1.5초까지 시도함. 시험은 o.portOpen(port) 로 바꿔 넣을 수 있음
const envWaitPort = t => { const m = String(t || '').match(/(?:서버|포트|port|IIS Express|localhost:|127\.0\.0\.1:)[^0-9.]{0,30}?(\d{4,5})\b/i); const n = m ? Number(m[1]) : 0; return n >= 1024 && n <= 65535 ? n : 0; };
function portOpen(port, o) {
  if (o && typeof o.portOpen === 'function') return !!o.portOpen(port);
  try {
    const js = `const s=require('net').connect(${Number(port)},'127.0.0.1');s.setTimeout(1500);s.on('connect',()=>{s.destroy();process.exit(0)});s.on('timeout',()=>process.exit(1));s.on('error',()=>process.exit(1));`;
    const r = cp.spawnSync(process.execPath, ['-e', js], { timeout: 3000, windowsHide: true, env: Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: '1' }) });
    return r.status === 0;
  } catch (e) { errlog.note('orch-selfcheck', 'portOpen', e); return false; }
}
function cannotApply(pr, o) {
  if (cfg().applyCannotPreflight === false) return null;
  const uc = mod('orch-usercheck'); if (!uc || typeof uc.applyFailKind !== 'function') return null;
  let last = null; let wv = null; // wv = 병렬 되돌림 줄(wave, na). 단독 실패 줄 판정(last)과 따로 둠
  for (const h of Array.isArray(pr.history) ? pr.history : []) {
    const t = String((h && h.what) || '').trim(); if (/^반영 완료/.test(t)) { last = null; wv = null; continue; }
    if (h && h.wave === true && h.na) { wv = { k: { kind: 'notApplicable', na: h.na }, h }; continue; }
    if (/^반영 실패 진단: 환경 문제로 판단해 다시 시도/.test(t)) { wv = null; continue; }
    const k = uc.applyFailKind(h); if (k.kind === 'fail' || k.kind === 'notApplicable') { last = { k, h }; wv = null; }
  }
  if (wv) last = wv;
  if (!last) return null; const w = String(last.h.what || '').replace(/\s+/g, ' ').slice(0, 120);
  if (last.k.kind === 'notApplicable') {
    const sub = last.k.na || '기타';
    // 개선안 20261212202800_SELF: 환경 대기 = 서버가 꺼져 반영하지 못한 안. 본문의 로컬 포트가 지금 열려 있으면 다시 반영 시도(통과), 닫혀 있거나 포트를 못 찾으면 종전대로 막음
    if (sub === '환경 대기') { const port = envWaitPort(`${last.h.what || ''}`); if (port && portOpen(port, o)) return null; return { sub, why: `반영할 수 없는 안(${sub}${port ? `, 로컬 포트 ${port} 닫힘` : ''}): ${last.h.at || ''} '${w}'` }; }
    return { sub, why: `반영할 수 없는 안(${sub}): ${last.h.at || ''} '${w}'` };
  }
  if (last.k.cause === '실행 끊김' && RUN_TASK_RE.test(`${pr.title || ''} ${pr.before_after || ''}`)) return { sub: '실행 작업', why: `반영할 수 없는 안(실행 작업): 측정, 재추출 실행 안이 반영 세션에서 끊김 ${last.h.at || ''} '${w}'` };
  return null;
}
const RUN_STAGE_NOTE = '실행 단계 대기';
function preflight(pr, o) {
  if (!pr || cfg().applyPreflight === false) return { ok: true, kind: '', why: '' };
  { const so = sessionOnly(pr); if (so.length && !(cfg().autoApplyAll === true && !denyKeys().has('settings'))) return { ok: false, kind: 'session', why: `${SESSION_NOTE}: ${so.slice(0, 3).join(', ')} 는 Claude 반영 세션이 쓸 수 없음. Claude Code 세션에서 반영` }; }
  // 개선안 20261127190517_VISION: mode = DB MODE(repairScope DB_ONLY)에서 nscm-fe/, nscm-be/ 대상. 실행 hook check-work-mode 가 막으므로 반영을 시작하지 않음
  { const mb = modeBlocked(pr); if (mb.length) return { ok: false, kind: 'mode', why: `${MODE_NOTE}: DB MODE 라 FE·BE 파일은 실행 hook 이 막음. UI/DB MODE 전환 뒤 반영하거나 사람이 직접 처리(대상 ${mb.slice(0, 3).join(', ')}${mb.length > 3 ? ` 외 ${mb.length - 3}개` : ''})` }; }
  { let cn = null; try { cn = cannotApply(pr, o); } catch (e) { errlog.note('orch-selfcheck', 'cannotApply', e); } if (cn) return { ok: false, kind: 'cannot', sub: cn.sub, why: cn.why }; }
  const norm = pt.norm; const ts = pt.targets(pr); const base = t => t.split('/').pop().toLowerCase(); const tb = new Set(ts.map(base));
  const isTest = t => /(^|\/)test\//.test(t);
  const root = (o && o.root) || P().root;
  const missing = pt.missing(pr, root);
  if (missing.length && !pt.isDelete(pr)) return { ok: false, kind: 'retarget', why: `대상 파일 없음: ${missing.slice(0, 4).join(', ')}` }; // 삭제 안은 대상이 이미 없어도 준비 실패 아님(S-Z 15차)
  const note = `${pr.needsApproval || ''} ${pr.holdWhy || ''}`;
  if (/밖/.test(note)) { const named = [...new Set((note.match(PF_FILE_RE) || []).map(x => x.toLowerCase()))]; const outside = named.filter(n => !tb.has(n) && !/^(harness|package|quick|steps)\.json$/.test(n) && !/\.style\.csv$/.test(n)); if (outside.length) return { ok: false, kind: 'retarget', why: `보류 사유가 대상 밖 파일을 가리킴: ${outside.slice(0, 4).join(', ')}(대상 ${ts.filter(t => !isTest(t)).slice(0, 3).join(', ')})` }; }
  const busy = new Set(((o && o.busyFiles) || []).map(x => norm(String(x)).toLowerCase()));
  if (!(o && o.busyFiles)) for (const q of propList()) if (q && q.id !== pr.id && claimedNow(q) && !q.userHold) for (const t of q.targets || []) { const n = norm(String(t)); if (!isTest(n)) busy.add(n.toLowerCase()); }
  const hit = ts.filter(t => !isTest(t) && busy.has(t.toLowerCase()));
  if (hit.length) return { ok: false, kind: 'next', why: `다른 세션이 같은 파일을 고치는 중: ${hit.slice(0, 3).join(', ')}` };
  // 2026-11-30 사용자 지시: 맡음 표시 없이 다른 세션이 최근 30분 안에 고친 파일, VMO 반영 중인 파일도 겹침으로 봄(orch-busy.js, 기록 문서 제외)
  if (!(o && o.busyFiles)) { try { const ob = mod('orch-busy'); if (ob) { const h = ob.overlap(ts, ob.collect({ root, vibeDir: P().vibeDir }, { excludeId: pr.id })); if (h.length) return { ok: false, kind: 'next', why: `다른 작업이 같은 파일을 고치는 중: ${h.slice(0, 3).map(b => `${b.file}(${b.by})`).join(', ')}` }; } } catch (e) { errlog.note('orch-selfcheck', 'busy', e); } }
  return { ok: true, kind: '', why: '' };
}
// 2026-12-04 사용자 지시('VMO 가 오케스트라 역할, 사용자 판단 최소화, 자동 진행'): 임시 폴더(%TEMP%, os.tmpdir)와 harness.json orch.outsideAutoRoots 아래 경로는
//   반영 작업용 스크립트, 중간 파일 자리라 승인 없이 자동 반영 대상으로 둠. 그 밖의 저장소 밖 경로는 사용자 승인. 실례 20261204035313_SELF %TEMP%/p4_regate
// 2026-12-04 사용자 지시 '추가하거나 보완하는 모든 작업은 자동 승인, 삭제도 VM과 선택 프로젝트 안이면 가능, 휴지통이나 TEMP TABLE 도 삭제 가능. 사용자가 일주일 못 봐도 알아서 돌아가게': 휴지통(드라이브마다 $Recycle.Bin), VM 설치 폴더(~/.vscode/extensions/marisoft.vibe-manager-*)도 자동 범위
function vmInstallDirs() { try { const d = path.join(require('os').homedir(), '.vscode', 'extensions'); return fs.readdirSync(d).filter(n => /^marisoft\.vibe-manager-/i.test(n)).map(n => path.join(d, n)); } catch { return []; } }
function outsideRoots() { const c = cfg(); return [require('os').tmpdir(), ...'CDEFG'.split('').map(x => `${x}:/$Recycle.Bin`), ...vmInstallDirs()].concat(Array.isArray(c.outsideAutoRoots) ? c.outsideAutoRoots : []).map(r => pt.norm(String(r || '')).replace(/\/+$/, '').toLowerCase()).filter(r => /^[a-z]:\//.test(r) && r.length > 3); }
function outsideOk(t) {
  const raw = String(t || ''); if (/(^|[\\/])\.\.([\\/]|$)/.test(raw)) return false;
  const a = pt.norm(pt.envAbs(raw) || raw).replace(/\/+$/, '').toLowerCase(); if (!/^[a-z]:\//.test(a)) return false;
  return outsideRoots().some(r => a === r || a.startsWith(r + '/'));
}
// 2026-12-04 사용자 지시 '자동 승인은 해서는 안 되는 것만 사용자가 따로 지정, 그 밖은 전부 자동. 지금 범위는 전체 자동'.
//   금지 목록 = harness.json orch.autoDenyKeys(사용자가 정함). 기본 = 사용자가 앞서 정한 규칙 3개(asisSource = AS-IS 소스 수정 안 함, workMode = 작업 모드 값은 사용자가 고름,
//   dbModeFeBe = DB MODE 에서 FE·BE 직접 수정 안 함). 더 넣을 수 있는 키 = outside(저장소 밖 경로), settings(.claude/settings*.json), hook(실행 hook 스크립트)
const DENY_DEF = ['asisSource', 'workMode', 'dbModeFeBe']; const DENY_KO = { get asisSource() { return asisKo(); }, workMode: '작업 모드(repairScope) 변경', dbModeFeBe: 'FE·BE 소스(DB MODE)', outside: '저장소 밖 경로', settings: '.claude/settings.json', hook: '실행 hook 스크립트' };
// 개선안 20261217230705_SELF: AS-IS 원본 보호 접두 = 선택한 프로젝트 vibe/project.json paths.asisSrc(없으면 GSCM). 프로젝트 안 절대 경로는 상대 경로로 바꿈
function asisPrefix(root) {
  let r = root || ''; if (!r) { try { r = P().root || ''; } catch { r = ''; } }
  let s = ''; try { const pj = r ? require('./vibe-ctx').loadProject(r) : null; s = String((pj && pj.data && pj.data.paths && pj.data.paths.asisSrc) || ''); } catch { s = ''; }
  s = s.trim();
  if (s && r && path.isAbsolute(s)) { const rel = path.relative(r, s); if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) s = rel; }
  s = s.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
  return s || 'GSCM';
}
/** 대상 경로가 AS-IS 원본(asisPrefix 아래)인지. o.ci = 대소문자 무시 */
function isAsisPath(t, o) {
  o = o || {}; const pre = asisPrefix(o.root); const n = String(t || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
  return o.ci ? n.toLowerCase().startsWith(pre.toLowerCase() + '/') : n.startsWith(pre + '/');
}
const asisKo = () => `AS-IS 소스(${asisPrefix()}/)`;
// 개선안 20261218022118_SELF: AI 지시 문구 속 경로 = 선택한 프로젝트 값(vibe/project.json paths.asisSrc, fe, be · BE 로그 = orch-dict pack.beLogDir). 없으면 NSCM 값. sep = fe 와 be 사이 글자
function pathWords(sep, root) {
  let r = root || ''; if (!r) { try { r = P().root || ''; } catch { r = ''; } }
  let pp = {}; try { const pj = r ? require('./vibe-ctx').loadProject(r) : null; const d = pj && !pj.error && pj.data; if (d && d.paths && typeof d.paths === 'object') pp = d.paths; } catch { pp = {}; }
  const rel = v => { let s = String(v || '').trim(); if (s && r && path.isAbsolute(s)) { const x = path.relative(r, s); if (x && !x.startsWith('..') && !path.isAbsolute(x)) s = x; } return s.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, ''); };
  const fe = rel(pp.fe) || 'nscm-fe'; const be = rel(pp.be) || 'nscm-be';
  let beLog = ''; try { beLog = rel(require('./orch-dict').pack.beLogDir(r || undefined)); } catch { beLog = ''; }
  return { asis: `${asisPrefix(r)}/`, fe, be, febe: `${fe}${sep == null ? ', ' : sep}${be}`, beLog: beLog || require('./orch-dict').NSCM_VAL.beLogDir };
}
// 개선안 20261217230706_SELF: 자동 반영, 실행 도구, 시험 지문, 에이전트 쓰기 허용 폴더 목록의 'tools/', 'Doc/' 접두를 선택한 프로젝트 기준으로 바꿈.
//   legacy-in-repo(layout 없음, project.json 없음 포함) = 목록 그대로. 그 밖 = project.json paths.tools(없으면 tools), paths.doc(없으면 Doc). 프로젝트 안 절대 경로는 상대 경로로 바꿈
const baseCache = new Map();
function projBases(root) {
  let r = root || ''; if (!r) { try { r = P().root || ''; } catch { r = ''; } }
  if (!r) return { legacy: true, tools: 'tools', doc: 'Doc' };
  const vc = require('./vibe-ctx'); let mt = 0; try { mt = fs.statSync(path.join(r, vc.PROJECT_FILE)).mtimeMs; } catch { mt = 0; }
  const ck = `${r}|${mt}`; const hit = baseCache.get(r); if (hit && hit.k === ck) return hit.v;
  let pj = null; try { const x = mt ? vc.loadProject(r) : null; pj = x && x.data ? x.data : null; } catch { pj = null; }
  let v;
  if (!pj || (pj.layout || vc.LEGACY_LAYOUT) === vc.LEGACY_LAYOUT) v = { legacy: true, tools: 'tools', doc: 'Doc' };
  else {
    const ps = (pj.paths && typeof pj.paths === 'object') ? pj.paths : {};
    const rel = (s0, d) => {
      let s = String(s0 || '').trim();
      if (s && path.isAbsolute(s)) { const q = path.relative(r, s); if (q && !q.startsWith('..') && !path.isAbsolute(q)) s = q; }
      s = s.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
      return s || d;
    };
    v = { legacy: false, tools: rel(ps.tools, 'tools'), doc: rel(ps.doc, 'Doc') };
  }
  baseCache.set(r, { k: ck, v }); return v;
}
/** 목록의 'tools/', 'Doc/' 접두(또는 'tools', 'Doc' 자체)를 projBases 값으로 바꾼 새 목록. legacy = 같은 목록 */
function projRoots(list, root) {
  const b = projBases(root); if (b.legacy) return list;
  return list.map(x => { const s = String(x); const m = /^(tools|Doc)(\/|$)/.exec(s); if (!m) return s; return (m[1] === 'tools' ? b.tools : b.doc) + s.slice(m[1].length); });
}
/** 반영 세션이 .claude 설정을 직접 고쳐도 되는지(전체 자동 + 금지 목록에 settings 없음) */
function allowSession() { try { return cfg().autoApplyAll === true && !denyKeys().has('settings'); } catch { return false; } }
function denyKeys() { let v = null; try { v = cfg().autoDenyKeys; } catch { v = null; } return new Set(Array.isArray(v) ? v.map(String) : DENY_DEF); }
function autoEligible(pr) {
  if (!pr) return { ok: false, why: '개선안 없음' };
  const coreAuto = !!cfg().coreAutoApply; // 2026-11-23 사용자 지시: core 수준 VMO 개선안도 자동 반영
  if (pr.impact === 'core' && !coreAuto) return { ok: false, why: 'VM 근간 로직 변경(impact core) = 사용자 승인 뒤 반영' }; // 2026-11-20 사용자 지시 '사용자승인은 최소화 · VM 의 근간을 흔드는 로직의 변경이나 보완 시'
  if (pr.source === 'vision' && !cfg().visionAutoApply && !coreAuto && pr.impact !== 'fix') return { ok: false, why: '큰 그림 점검 안 중 영향 구분이 없는 안 = 사용자 승인 뒤 반영(fix 로 분류된 안은 권장안으로 자동 반영)' }; // 2026-11-20 사용자 지시 '사용자가 승인할때만 적용되도록 초기값'
  const ts = (pr.targets || []).map(pt.norm); if (!ts.length) return { ok: false, why: '대상 파일 없음' };
  const all0 = cfg().autoApplyAll === true; const dk = denyKeys();
  for (const t of ts) if ((t.includes('..') || /^[A-Za-z]:|^\/|^%/.test(t)) && !outsideOk(t) && (!all0 || dk.has('outside'))) return { ok: false, why: `저장소 밖 경로 ${t}` };
  { const cp0 = ts.find(t => /^\.claude\/settings(?:\.local)?\.json$/.test(t)); if (cp0 && (!all0 || dk.has('settings'))) return { ok: false, why: `${cp0} 는 Claude 반영 세션이 고칠 수 없음(acceptEdits 권한 거부). 코드 대상과 나눠 올리고 이 파일은 Claude Code 세션에서 반영` }; }
  // 2026-11-26 사용자 지시('VMO 개선안에 대해서 사용자 승인 없이 모든 것을 진행'): harness.json orch.autoApplyAll true 이면 아래 예외만 빼고 전부 자동 반영
  //   남는 예외 = 위 2개(저장소 밖 경로, Claude 권한 설정 파일) + Claude Code 실행 hook 스크립트(안전 장치라 에이전트가 사람 없이 바꾸지 않음)
  //   + 작업 모드(CLAUDE.md §1-8 · DB MODE 에서 FE·BE 직접 수정 금지, 실행 hook check-work-mode 가 막음)와 작업 모드 값 변경
  if (cfg().autoApplyAll === true) {
    // 2026-12-04 사용자 지시 '추가하거나 보완하는 모든 작업은 자동 승인, 삭제도 VM과 선택 프로젝트 안이면 가능, 휴지통이나 TEMP TABLE 도 삭제 가능. 사용자가 일주일 못 봐도 알아서 돌아가게': 실행 hook 스크립트도 자동 반영(11-26 이후 사람 승인 16건 중 5건이 hook 안). 끄기 = orch.hookAutoApply false
    { const hk = ts.find(t => /^(?:\.claude|tools\/Harness)\/hooks\//.test(t)); if (hk && (cfg().hookAutoApply === false || dk.has('hook'))) return { ok: false, why: `실행 hook 스크립트 ${hk}(orch.hookAutoApply false · 자동 반영 제외)` }; }
    // 생성물 삭제(로그, 로그 사본, 스냅샷, 반영 전 사본)는 작업 모드 검사보다 먼저. VMO 가 직접 지우고(autoDelete) FE·BE 소스를 고치지 않음
    if (ts.every(t => delOk().some(re => re.test(t))) && pt.deletesAll(pr)) return { ok: true, kind: 'delete', why: '' };
    if (dk.has('workMode') && touchesWorkMode(pr)) return { ok: false, why: '작업 모드(repairScope) 변경(CLAUDE.md §1-8 · 자동 반영 제외)' };
    { const gs = ts.find(t => isAsisPath(t)); if (gs && dk.has('asisSource')) return { ok: false, why: `AS-IS 소스 ${gs}(AS-IS 는 수정하지 않음)` }; }
    if (workScope() !== 'DB_FE' && dk.has('dbModeFeBe')) { const fb = ts.find(t => /^nscm-(?:fe|be)\//.test(t)); if (fb) return { ok: false, why: `DB MODE 에서 FE·BE 수정 금지 ${fb}(작업 모드를 따름 · 가이드만)` }; }
    if (ts.every(t => delOk().some(re => re.test(t))) && pt.deletesAll(pr)) return { ok: true, kind: 'delete', why: '' };
    return { ok: true, kind: 'code', why: '' };
  }
  if (ts.every(t => delOk().some(re => re.test(t)))) return pt.deletesAll(pr) ? { ok: true, kind: 'delete', why: '' } : { ok: false, why: '생성물 대상인데 삭제 안이 아님' };
  if (!coreAuto && changesApprovalRule(pr, ts)) return { ok: false, why: 'VM 핵심 규칙 변경(VMO 자동 반영, 승인 기준) = 사용자 승인' };
  const AR = projRoots(AUTO_ROOTS);
  if (pt.isDelete(pr) && !ts.every(t => AR.some(r => t.startsWith(r)) && !/^nscm-/.test(t))) return { ok: false, why: '파일 삭제(자동 범위 밖)' }; // 2026-11-24: 도구, 문서 파일 삭제는 반영 전 사본이 있어 자동(사용자가 11-24 08:37 승인한 make_verify_docs.py 안과 같은 수준)
  if (touchesWorkMode(pr)) return { ok: false, why: '작업 모드(repairScope) 변경' };
  const feBeAuto = workScope() === 'DB_FE'; // 2026-11-26 사용자 지시(승인 가이드 완화): FE·BE 소스는 작업 모드를 따른다 — UI/DB MODE(DB_FE) = 자동 · DB MODE(DB_ONLY) = 승인(수정 금지 · CLAUDE.md §1-8)
  for (const t of ts) { if (outsideOk(t)) continue; if (feBeAuto && /^nscm-(?:fe|be)\//.test(t) && !pt.isDelete(pr)) continue; if (coreAuto && AUTO_FILES.some(re => re.test(t))) continue; if (!coreAuto && DENY_CFG[0].test(t)) return { ok: false, why: `${DENY_CFG[1]} ${t}` }; if (!AR.some(r => t.startsWith(r))) return { ok: false, why: `자동 범위 밖 ${t}` }; for (const [re, name] of AUTO_DENY) if (re.test(t)) return { ok: false, why: `${name} ${t}` }; }
  return { ok: true, kind: 'code', why: '' };
}
// 개선안 20261126180321_VISION_2: 반영 지시문(orch-improve.js IMPACT_RULE)의 사용자 승인 문장을 autoEligible 과 같은 기준으로 만든다. autoEligible 을 고치면 여기도 고친다(test/t_impact_rule.js 가 대조)
/** o = { autoApplyAll, coreAutoApply, visionAutoApply, scope } 생략 시 harness.json 값. 반환 '사용자 승인은 …만(…).' 1~2문장 */
function approvalNote(o) {
  o = o || {}; const c = (o.autoApplyAll == null || o.coreAutoApply == null || o.scope == null) ? cfg() : {};
  const all = (o.autoApplyAll != null ? o.autoApplyAll : c.autoApplyAll) === true; const core = !!(o.coreAutoApply != null ? o.coreAutoApply : c.coreAutoApply);
  const vision = !!(o.visionAutoApply != null ? o.visionAutoApply : c.visionAutoApply); const scope = String(o.scope || workScope()); const feAuto = scope === 'DB_FE';
  const L = ['저장소 밖 경로(임시 폴더 %TEMP%, 휴지통, VM 설치 폴더 제외)', '.claude/settings.json', ...((all && c.hookAutoApply !== false && o.hookAutoApply !== false) ? [] : ['실행 hook 스크립트(.claude/hooks, tools/Harness/hooks)']), '작업 모드(repairScope) 변경', asisKo()];
  if (all) {
    const dk = o.denyKeys ? new Set(o.denyKeys) : denyKeys(); const D = [...dk].filter(k => DENY_KO[k] && (k !== 'dbModeFeBe' || !feAuto)).map(k => k === 'asisSource' ? asisKo() : DENY_KO[k]);
    return `사용자 승인은 사용자가 정한 금지 대상(${D.length ? D.join(', ') : '없음'})만(harness.json orch.autoDenyKeys, 작업 모드 ${scope}). 그 밖의 대상(저장소 밖 경로, .claude 설정, 실행 hook, DB 객체, 시험 계정 설정, 룰 문서, 파일 삭제 포함)은 반영 게이트 통과 조건으로 자동 반영.`;
  }
  L.push('DB 객체(.sql, .pks, .pkb)', '시험 계정 설정(e2e.config.json, users.json)', '백업 파일 수정', '자동 범위 밖 경로', '자동 범위 밖 파일 삭제');
  L.push(feAuto ? 'FE·BE 파일 삭제' : 'FE·BE 소스(DB MODE)');
  if (!core) { L.push('impact core 안', 'VM 설정 파일(harness.json)', 'VMO 자동 반영과 승인 기준 변경'); if (!vision) L.push('큰 그림 점검 안 중 fix 아닌 안'); }
  return `사용자 승인은 ${L.join(', ')}만(harness.json orch.autoApplyAll false, coreAutoApply ${core}, 작업 모드 ${scope}).`;
}
/** 생성물 삭제 개선안 처리(Claude 호출 없음). 7일 지난 것만 지우고 나머지는 남긴다. 반환 { deleted, kept, bytes, nextAt } */
function autoDelete(pr) {
  const c = cfg(); const imp = mod('orch-improve'); const minMs = c.selfDeleteMinDays * 86400000; const now = Date.now(); const deleted = [], kept = []; let bytes = 0, nextMs = 0;
  const size = f => { try { const s = fs.statSync(f); if (!s.isDirectory()) return s.size; let n = 0; for (const e of lsDir(f)) n += size(path.join(f, e.name)); return n; } catch { return 0; } };
  for (const t of pt.targets(pr).map(x => x.replace(/\/$/, ''))) {
    const f = path.join(P().root, t); let st; try { st = fs.statSync(f); } catch { kept.push({ file: t, why: '없음' }); continue; }
    if (!delOk().some(re => re.test(t)) && !delOk().some(re => re.test(`${t}/`))) { kept.push({ file: t, why: '생성물 아님' }); continue; }
    const age = now - st.mtimeMs; if (age < minMs) { const at = st.mtimeMs + minMs; if (!nextMs || at < nextMs) nextMs = at; kept.push({ file: t, why: `마지막 수정 ${dfmt.fmtDT(st.mtimeMs)}, ${c.selfDeleteMinDays}일 미만` }); continue; }
    const n = size(f); const tmp = `${f}.del_${now}`;
    try { fs.renameSync(f, tmp); } catch (e) { kept.push({ file: t, why: `쓰는 프로세스 있음(${e.code || e.message})` }); continue; } // 다른 프로세스가 쥐고 있으면 이름을 못 바꾼다
    try { fs.rmSync(tmp, { recursive: true, force: true }); deleted.push({ file: t, bytes: n, mtime: nowLocal(st.mtimeMs).slice(0, 16) }); bytes += n; } catch (e) { try { fs.renameSync(tmp, f); } catch { } kept.push({ file: t, why: `삭제 실패 ${e.code || e.message}` }); }
  }
  const rec = { at: nowLocal(), id: pr.id, title: pr.title, minDays: c.selfDeleteMinDays, deleted, kept, bytes };
  if (deleted.length) { try { const lg = ledgerM(); if (lg) lg.note({ kind: 'delete', rule: 'selfDelete', target: deleted.map(x => x.file).slice(0, 5).join(', '), premise: { key: 'generatedOlderThan', days: c.selfDeleteMinDays, proposal: pr.id, bytes } }); } catch (e) { errlog.note('orch-selfcheck', 'ledgerDelete', e); } }
  try { fs.mkdirSync(selfDir(), { recursive: true }); fs.appendFileSync(path.join(selfDir(), 'delete_log.jsonl'), JSON.stringify(rec) + '\n', 'utf8'); } catch (e) { errlog.note('orch-selfcheck', 'deleteLog', e); }
  const cur = imp.get(pr.id); if (cur) {
    cur.auto = true; cur.autoMs = now; cur.history = cur.history || [];
    if (deleted.length) cur.history.push({ at: nowLocal(), by: 'VMO 자동(생성물 삭제 기준)', what: `삭제 ${deleted.length}개 ${bytes.toLocaleString()}바이트: ${deleted.map(x => `${x.file}(${x.bytes.toLocaleString()}바이트, 마지막 수정 ${dfmt.fmtDT(x.mtime)})`).join(', ').slice(0, 600)}` });
    const wait = kept.filter(k => /일 미만/.test(k.why)); const other = kept.filter(k => !/일 미만|없음/.test(k.why));
    if (!wait.length && !other.length) { cur.status = 'applied'; cur.appliedMs = now; cur.needsApproval = ''; cur.history.push({ at: nowLocal(), by: 'VMO', what: `반영 완료, 생성물 삭제 ${deleted.length}개(되돌릴 수 없음). 기록 .vibe/orch/selfcheck/delete_log.jsonl` }); }
    else { cur.autoWaitMs = nextMs || 0; cur.needsApproval = ''; cur.waitNote = wait.length ? `${c.selfDeleteMinDays}일 기준 대기 ${wait.length}개 · 다음 삭제 가능 ${nextMs ? dfmt.fmtDT(nextMs) : '-'}` : `삭제 보류 ${other.length}개: ${other.map(k => `${k.file} ${k.why}`).join(', ').slice(0, 300)}`; if (cur.lastWaitNote !== cur.waitNote) { cur.history.push({ at: nowLocal(), by: 'VMO', what: `자동 삭제 대기. ${cur.waitNote}` }); cur.lastWaitNote = cur.waitNote; } }
    imp.save(cur);
  }
  if (orchEv && deleted.length) { try { orchEv.emit('selfcheck.autodelete', { id: pr.id, files: deleted.length, bytes }); } catch { } }
  return { deleted, kept, bytes, nextAt: nextMs ? nowLocal(nextMs) : '' };
}
// ── 반영 실패 자동 해결(2026-11-20 사용자 지시: "반영실패가 발생할때 제가 지정하지 않아도 오류를 찾아서 보완하고 해결하도록") ──
//   실패한 자동 대상 개선안 1건을 Claude(읽기 전용)가 진단한다 → revise(고친 안을 새로 올림 · 원래 안은 superseded) | retry(환경 문제 · 같은 안 다시) | stop(해결 불가 · 업무 말 사유)
//   같은 원래 안에서 이어진 수정은 selfRepairMaxDepth(3)번까지. 그 뒤와 stop 은 need-user 로 올리고 사유를 개선안 탭에 보인다
let repairing = false;
/** 반영 실패 진단 지시문(개선안 20261122000421_SELF: 시험에서 VERIFY_RULE 포함 여부를 보려고 분리). rel = 입력 파일 저장소 경로 */
// 2026-12-03 사용자 지시 'BATCH JOB 수행 시 사람 판단 없이 권장안으로 진행. 사람이 계속 보고 있지 않음, 사람 판단으로 정지되면 VMO 취지에 맞지 않음'.
//   반영 실패 진단에 stop(사람 판단 대기)을 두지 않음. revise, retry, reject(권장안이 반려) 중 하나. 사람 승인 대상(NO_HUMAN_EXCEPT)만 반려하고 결정 기록에 남김. 끄기 = harness.json orch.noHumanStop false(종전 stop)
const noHuman = () => { try { return cfg().noHumanStop !== false; } catch { return true; } }; // 경로 설정 전(시험) = 기본 켬
const NO_HUMAN_EXCEPT = `반영 세션이 쓸 수 없는 대상(실행 hook 이나 권한이 막음) = .claude/hooks 실행 스크립트, .claude/settings*.json, DB MODE(repairScope DB_ONLY)의 ${[pt.projDirs().fe, pt.projDirs().be].filter(Boolean).join('·') || 'FE·BE 폴더'}`; // 개선안 20261217230707_SELF: FE, BE 폴더 = 선택한 프로젝트 paths.fe, paths.be
const NO_HUMAN_RULE = `사용자 상시 지시(2026-12-03): VMO 작업은 사람 판단, 사람 승인을 기다리지 않고 권장안으로 처리한다. 처리할 수 있는 부분은 전부 처리하고 반려는 할 일이 없는 안만 고른다. 도구 문서나 원장이 '사람이 지움', '사람이 정함'이라고 적은 단계, 저장소 밖 파일(%TEMP% 등)도 권장안으로 진행한다(근거에 그 문구와 이 지시를 적음). ${NO_HUMAN_EXCEPT} 은 그 부분만 빼고 나머지를 처리한다.`;
// 개선안 20261217032908_INC: 반영 결과 v 항목 실패가 전부 '기대값 바로잡음 인정 안 됨'(orch-verify.js judge 가 pass 를 fail 로 바꾼 표시)이고
//   게이트 새 실패가 없고 note 나 verify_result 에 반영 전 값이 있으면 기대값 숫자만 어긋난 안으로 봄. 깊이 한도에서 반려하지 않고 새 원래 안으로 1회 다시 올림
const EXPECT_ONLY = '기대값 바로잡음 인정 안 됨';
function expectOnlyFail(p) {
  const r = p && p.result; const it = r && Array.isArray(r.verify_items) ? r.verify_items : [];
  const bad = it.filter(x => x && (String(x.result || '').toLowerCase() === 'fail' || String(x.note || '').startsWith(EXPECT_ONLY)));
  if (!bad.length || !bad.every(x => String(x.note || '').startsWith(EXPECT_ONLY))) return false;
  if (p.gate && Array.isArray(p.gate.newBad) && p.gate.newBad.length) return false;
  return /반영 전|→/.test(`${bad.map(x => x.note || '').join(' ')} ${r.verify_result || ''}`);
}
const REL_EXPECT_RULE = '이 안은 검증 기대값을 고정 숫자로 적어 다른 작업의 파일 재생성 차이로 실패했다. revise 의 proposal.verify 는 고정 숫자를 쓰지 않고 반영 직전에 잰 값 기준 상대 기대값만 쓴다(예: 반영 직전 행 수 N → 반영 뒤 N+1, 반영 직전 값과 같음).';
function repairPrompt(rel, o) {
  const nh = noHuman();
  return [
    '.claude/agents/vm-orchestra.md 의 지킬 것과 "VM 자가진단" 절을 따른다. 이번 일은 반영 실패한 개선안의 실패 원인 진단이다. 파일을 고치지 않는다(읽기만).',
    `입력 파일 ${rel} 을 읽는다. proposal = 실패한 안, result = 반영한 Claude 의 결과(verified false 이유, verify_result, note), gate = 반영 뒤 게이트 결과(newBad = 새로 어긋난 항목), history = 경과.`,
    '할 일: 실패 원인을 소스와 기록(.vibe/orch/selfcheck/result.json · tools/VibeManager/test/ · .vibe/logs/ 의 해당 시각 claude_orch 로그)에서 확인하고 아래에서 하나를 고른다.',
    '- revise: 안 자체가 문제(검증 기대값이 틀림, 시험이 깨짐, 범위가 커서 게이트를 못 넘음, 대상 파일 누락). 원인을 없앤 새 안을 proposal 에 낸다. 검증 기대값은 지금 실제 값으로 다시 잡고, 범위가 컸으면 나눈다(나눈 첫 조각만 낸다).',
    '- retry: 안은 맞고 환경 문제(같은 시각 다른 작업의 파일 수정, 포트, 부하, 잠금, Claude 호출 오류). 같은 안을 다시 시도한다.',
    '- blocked: 안은 맞고 다른 공통 원인에 막힘. 조건 3개가 다 맞을 때만 고른다. 안의 검증이 통과했다. 실패 원인이 안의 편집 밖에 있다. 반영 전 게이트에도 같은 실패가 있다. 이 안은 내용 그대로 원인 안 뒤에 기다린다. blocker.file 에 실패한 시험 파일을 적는다. 원인만 고치는 열린 안이 openFixes 에 있으면 그 id 를 blocker.fixId 에 적고(repairOf false 인 안 먼저), 없으면 원인만 고치는 새 안을 blocker.proposal 에 낸다(proposal 과 같은 칸). 공통 원인의 고침을 revise 안에 합치지 않는다.',
    ...(nh ? [
      '- reject: 할 일이 없는 안만. 이미 해소됨, 지난 일이라 지금 확인도 조치도 할 수 없음, 처리할 대상이 반영 세션이 쓸 수 없는 대상뿐임. reason 에 업무 말로 1~2문장(왜 할 일이 없는지).',
      `stop 은 고르지 않는다. ${NO_HUMAN_RULE}`,
      '근거 없는 추측을 쓰지 않는다. revise 대상은 저장소 안 파일(Doc/ 포함)과 저장소 밖 파일(%TEMP%/…, 절대 경로)로 쓴다. 지울 파일은 proposal.deletes 에도 적는다.',
    ] : [
      '- stop: 소스에서 원인을 확인할 수 없거나 사람 판단이 필요한 안. reason 에 업무 말로 1~2문장.',
      '근거 없는 추측을 쓰지 않는다. 대상은 tools/VibeManager, tools/Harness, tools/E2E, tools/Docs 의 코드만 쓴다.',
    ]),
    'heldFollowups = 실패한 반영이 범위 밖에서 찾은 추가 항목(아직 등록 안 함). revise 의 새 안이 그중 같은 원인과 대상을 이미 담으면 그 제목을 covered 에 원문 그대로 적는다. covered 밖 항목은 진단이 끝나면 따로 등록하므로 새 안에 억지로 넣지 않는다.',
    'followups = 이 안 또는 고친 안 사슬이 낸 추가 항목 중 대기 중인 것(이미 등록됨). revise 의 새 안이 그중 어떤 항목의 내용을 다 담으면 그 id 를 proposal.absorbs 에 적는다. 일부만 담으면 넣지 않는다. absorbs 의 항목은 새 안 targets 에 그 항목 targets 가 다 들어 있을 때만 새 안으로 대체해 닫는다.',
    'openFixes = 제목, 근거, 변경 내용에 실패한 시험 파일 이름이 있는 열린 안(repairOf true = 다른 안을 고친 안이라 원래 내용이 섞여 있음).',
    'blockers = 실패한 시험 파일 이름을 대상이나 근거에 적은 끝나지 않은 안(id, title, status). 실패 원인이 이 안의 변경 밖이고 blockers 에 그 원인을 고치는 안이 있으면 같은 고침을 담지 않고 decision retry, waitFor 에 그 id 를 적는다. 그 안이 반영되거나 반려될 때까지 다시 시도하지 않고, 24시간이 지나면 다시 시도한다.',
    `revise 의 proposal.verify 는 다음을 따른다. ${mod('orch-improve').VERIFY_RULE}`,
    GEN_VERIFY_RULE,
    ...(o && o.relExpect ? [REL_EXPECT_RULE] : []),
    pt.FIELDS_RULE,
    '마지막 출력은 아래 JSON 1개다.',
    '```json',
    `{ "decision": "${nh ? 'revise|retry|blocked|reject' : 'revise|retry|blocked|stop'}", "cause": "확인한 원인(파일:줄, 기록 시각)", "reason": "", "waitFor": "", "covered": [], "proposal": { "title": "", "evidence": "", "targets": [""], "newFiles": [], "deletes": [], "before_after": "", "verify": "", "rollback": "", "sig": "", "absorbs": [] }, "blocker": { "file": "", "fixId": "", "proposal": null } }`,
    '```',
  ].join('\n');
}
// 개선안 20261214002819_SELF: 안의 편집과 무관한 공통 원인(시험 실패)에 막힌 안은 blocked. 내용 그대로 pending 으로 돌려 원인 안 뒤에 기다리게 함(orch-batch.js blockedBy)
/** 막힌 안 판정 함수가 있는 orch-batch. 옛 모듈이 실려 있으면 null */
function blockM() { batchM(); const b = mod('orch-batch'); return b && typeof b.settleBlocked === 'function' ? b : null; }
const isBlocked = (p, get) => { if (waitingFor(p, get)) return true; if (!p || !p.blockedBy) return false; const b = blockM(); return !!b && b.blocked(p, get); };
// 개선안 20261214230645_VISION: 게이트를 막은 시험을 다른 열린 안이 고치면 진단은 같은 고침을 새 안에 담지 않고 retry + waitFor 로 그 안을 기다림.
//   종전에는 t_orch_agent.js 실패 1개의 같은 고침이 대기 안 33건에 들어감. 기다림은 waitFor 안이 반영, 반려되거나 24시간(WAIT_FOR_MS)이 지나면 풀림
const WAIT_FOR_MS = 86400000; const WAIT_FOR_NOTE = '다른 안 반영 대기'; const WAIT_OPEN = /^(pending|approved|applying|apply-failed)$/;
/** 진단 입력 blockers = 실패한 시험 파일 이름을 대상이나 근거에 적은 끝나지 않은 안 { id, title, status } (등록 순, 20건까지) */
function blockersOf(pick, list) {
  const ff = failFiles(pick).map(f => f.toLowerCase()); if (!ff.length) return [];
  return (list || []).filter(q => q && q.id !== pick.id && WAIT_OPEN.test(String(q.status || '')) && ff.some(f => `${(q.targets || []).join(' ')} ${q.evidence || ''}`.toLowerCase().includes(f)))
    .sort((a, b) => (a.ms || 0) - (b.ms || 0)).slice(0, 20).map(q => ({ id: q.id, title: q.title, status: q.status }));
}
/** p.waitFor 판정. null = 기다림 없음, { s: 'wait', id } 또는 { s: 'free', why }. 자기 자신, 없는 안, 끝난 안, 24시간 지남, 서로 기다림(먼저 올린 안)은 free */
function waitForOf(p, get, now) {
  const w = p && p.waitFor; if (!w || !w.id) return null; now = now || Date.now(); const id = String(w.id);
  if (id === String(p.id)) return { s: 'free', why: '자기 자신' };
  const q = get(id); if (!q) return { s: 'free', why: '없는 안' };
  if (!WAIT_OPEN.test(String(q.status || ''))) return { s: 'free', why: `상태 ${q.status}` };
  if (now - (Number(w.ms) || 0) >= WAIT_FOR_MS) return { s: 'free', why: '24시간 지남' };
  const back = q.waitFor && String(q.waitFor.id) === String(p.id); const first = (Number(p.ms) || 0) < (Number(q.ms) || 0) || ((Number(p.ms) || 0) === (Number(q.ms) || 0) && String(p.id) < String(q.id));
  if (back && first) return { s: 'free', why: '서로 기다림' };
  return { s: 'wait', id: q.id };
}
const waitingFor = (p, get, now) => { if (!p || !p.waitFor || p.status !== 'pending') return false; try { const w = waitForOf(p, get, now); return !!w && w.s === 'wait'; } catch (e) { errlog.note('orch-selfcheck', 'waitFor', e); return false; } };
/** 원인 안이 끝난 막힌 안 정리. 반환 = 바꾼 id */
function settleBlocks(imp, list) { if (!list.some(p => p && p.blockedBy)) return []; try { const b = blockM(); return b ? b.settleBlocked(list, { get: imp.get, save: imp.save, now: Date.now() }) : []; } catch (e) { errlog.note('orch-selfcheck', 'settleBlocked', e); return []; } }
const badOf = p => (p && p.gate && p.gate.ok === false && Array.isArray(p.gate.newBad) ? p.gate.newBad.map(String) : []);
const badFile = s => (/^S2 (t_[\w.-]+\.js)(?=\s|$)/.exec(s) || [])[1] || '';
const failFiles = p => [...new Set(badOf(p).map(badFile).filter(Boolean))];
/** 시험 파일 file 의 실패 모양 'FAIL 건수|첫 FAIL 글(개선안 번호와 숫자를 뺌)'. 기록이 없으면 '' */
function failSig(p, file) {
  const m = /FAIL (\d+) · FAIL ([\s\S]*)$/.exec(badOf(p).find(s => badFile(s) === file) || ''); if (!m) return '';
  return `${m[1]}|${m[2].split(' / FAIL ')[0].replace(/\d{8}_\d{6}_[A-Z]+(?:_\d+)?/g, '').replace(/\d+/g, '').replace(/\s+/g, ' ').trim()}`;
}
/** 안을 원인 안 뒤에 세움. 재시도 횟수(retryN, batchRetryN)와 repairDepth 는 그대로 */
function linkBlocked(imp, cur, id, file, what) { imp.holdBack(cur, '', { waitNote: `${blockM().BLOCK_NOTE}: ${id}`, extra: { blockedBy: { id, file, at: nowLocal() }, autoTries: 0, autoFp: '' }, logWhat: what }); }
/** 다른 안의 진단이 정한 원인 안에 같은 실패 모양의 안을 AI 호출 없이 이음. due = 진단할 안. 조건 = 마지막 실패가 게이트 실패이고 새로 어긋난 항목이 그 시험 1건뿐임. 반환 = 이은 id */
function linkSame(imp, list, due) {
  const bk = blockM(); const src = bk ? list.filter(q => q && q.status === 'pending' && q.blockedBy && (bk.blockOf(q, imp.get) || {}).s === 'wait') : []; const out = []; if (!src.length) return out;
  for (const p of due) {
    const f = failFiles(p)[0]; if (!f || badOf(p).length !== 1 || (p.result && p.result.verified === false)) continue;
    const last = (p.history || []).filter(h => propState.isFailLine(h.what)).pop(); if (!last || !/게이트에서 새로 어긋난/.test(last.what)) continue;
    const sg = failSig(p, f); const q = sg ? src.find(s => s.id !== p.id && s.blockedBy.file === f && failSig(s, f) === sg) : null; if (!q) continue;
    const id = bk.blockOf(q, imp.get).id; if (bk.waitsOn(id, p.id, imp.get)) continue; const cur = imp.get(p.id); if (!cur || cur.status !== 'apply-failed') continue;
    cur.repair = { at: nowLocal(), decision: 'blocked', cause: `${q.id} 의 진단과 같은 시험 실패(${f})`, by: 'VMO' };
    linkBlocked(imp, cur, id, f, `공통 원인에 막힘: ${f} 실패가 ${q.id} 와 같아 원인 안 ${id} 뒤에 기다림. AI 호출 없음`); out.push(p.id);
    if (orchEv) { try { orchEv.emit('selfcheck.repair', { id: p.id, decision: 'blocked', next: id, costUsd: 0 }); } catch { } }
  }
  if (out.length) say('auto', { text: `같은 시험 실패로 원인 안 뒤에 세움(AI 호출 없음): ${out.join(', ')}` }); return out;
}
/** 진단이 낸 blocker 로 원인 안을 정함. 반환 { id, file } 또는 { why }. fixId 를 쓸 수 없으면 proposal 을 새 안으로 올림 */
function blockerFor(imp, pick, o) {
  const bk = blockM(); if (!bk) return { why: 'orch-batch 에 막힌 안 처리 기능 없음' }; o = o && typeof o === 'object' ? o : {};
  const names = failFiles(pick); const want = String(o.file || '').replace(/\\/g, '/').split('/').pop().toLowerCase(); const file = want ? names.find(f => f.toLowerCase() === want) : names.length === 1 ? names[0] : '';
  if (!file) return { why: `실패한 시험 파일 ${want || '미기록'} 이 게이트 기록에 없음` };
  const see = id => { const b = bk.blockOf({ blockedBy: { id } }, imp.get); return !b.q ? { why: `원인 안 ${id} 없음` } : b.s !== 'wait' ? { why: `원인 안 ${b.id} 은 이미 끝남(${b.q.status})` } : bk.waitsOn(b.id, pick.id, imp.get) ? { why: `원인 안 ${b.id} 이 이 안 자신이거나 이 안을 기다림` } : { id: b.id, file }; };
  const r = o.fixId ? see(String(o.fixId)) : { why: '원인 안 미기록' }; if (r.id) return r;
  const np = o.proposal; if (!np || !np.title || !Array.isArray(np.targets) || !np.targets.length) return r;
  const a = imp.add(Object.assign({}, np, { check: 'S2', selfKey: `S2|${file}`, evidence: `${np.evidence || ''} (${pick.id} 반영을 막은 ${file} 실패의 원인만 고치는 안)`.slice(0, 1500) }), 'self');
  return a.id || a.dup ? see(a.id || a.dup) : { why: `원인 안을 올리지 못함(${a.why || a.reason || '사유 미기록'})` };
}
/** 사람 판단 대기 대신 권장안 반려(noHuman). 결정 기록 .vibe/orch/auto_decisions.md 에 한 줄 */
function autoReject(imp, id, why) {
  const w = String(why || '사유 미기록').replace(/\s+/g, ' ').slice(0, 400); const r = imp.reject(id, `VMO 권장안 반려(사람 판단 없이 진행, 사용자 지시 2026-12-03): ${w}`, 'VMO 권장안');
  try { fs.appendFileSync(path.join(P().vibeDir, 'orch', 'auto_decisions.md'), `- ${nowLocal()} ${id} 반려: ${w}
`, 'utf8'); } catch (e) { errlog.note('orch-selfcheck', 'autoDecisions', e); }
  if (notifier) notifier(`VMO 권장안으로 반려: ${id}. ${w}`.slice(0, 240)); return r;
}
/** 이미 사람 판단 대기(반영 실패 진단 stop)로 남은 안을 새 기준 진단으로 다시 넘김. 반환 = 넘긴 id 목록 */
function sweepHumanStops(imp) {
  if (!noHuman()) return []; const out = [];
  // 2026-12-03 사용자 지시 '무조건 반려하지 말고 처리 가능한 부분은 최대한 권장안으로': 반려하지 않고 새 기준 진단(repairFailedNext)으로 다시 넘김. 다시 진단은 안마다 1번(repairRedo)
  for (const p of propList()) { if (p.status !== 'apply-failed' || !p.repair || p.repair.decision !== 'stop' || p.userHold || claimedNow(p)) continue; if (p.repairRedo) { if (p.status === 'apply-failed') { autoReject(imp, p.id, `권장안 기준으로 다시 진단해도 할 일을 찾지 못함. ${p.repair.reason || ''}`); out.push(p.id); } continue; } const cur = imp.get(p.id); if (!cur) continue; cur.repairPrev = cur.repair; cur.repair = null; cur.needsUser = false; cur.repairRedo = nowLocal(); delete cur.reason; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: '사람 판단 대기였던 안을 사람 판단 없이 권장안 기준으로 다시 진단(사용자 지시 2026-12-03)' }); imp.save(cur); out.push(p.id); }
  return out;
}
/** 반영 실패 다시 시도 상한과 횟수. orch-batch 가 retryMax, retriesOf 를 내보내면 그것을 쓰고, 없으면 같은 규칙(orch.batchRetryMax → orch.rerunMax → 2, batchRetryN + retryN)으로 셈 */
function batchRetryLimit() {
  const b = mod('orch-batch'); const used = b && typeof b.retriesOf === 'function' ? b.retriesOf : (q => (Number(q && q.batchRetryN) || 0) + (Number(q && q.retryN) || 0));
  let max;
  if (b && typeof b.retryMax === 'function') { try { max = Number(b.retryMax()); } catch (e) { errlog.note('orch-selfcheck', 'retryMax', e); } }
  if (max === undefined || Number.isNaN(max)) { const o = cfg(); if (o.batchRetryMax != null && o.batchRetryMax !== '') max = Number(o.batchRetryMax); else { const lg = mod('orch-ledger'); try { max = lg ? Number(lg.rerunMax(P())) : 2; } catch { max = 2; } } }
  return { max, used };
}
async function repairFailedNext(manual) {
  const imp = mod('orch-improve'); const agent = mod('orch-agent'); if (!imp || !agent) return { skipped: '모듈 없음' };
  const c = cfg(); if (!manual && (c.enabled === false || !c.selfEnabled || !c.selfAutoApply)) return { skipped: '자동 반영 꺼짐' };
  if (repairing || applying) return { skipped: '처리 중' };
  try { const sw = sweepHumanStops(imp); if (sw.length) say('auto', { text: `사람 판단 대기 ${sw.length}건을 권장안 기준으로 다시 진단: ${sw.join(', ')}` }); } catch (e) { errlog.note('orch-selfcheck', 'sweepHumanStops', e); }
  // 2026-11-20 정정: 진단에서 '다시 시도'로 판단한 안이 다시 반영 실패하면(06:06 창 다시 로드로 끊김 · 20261120005059_INC) p.repair 가 남아 영영 진단 대상에서 빠졌다.
  //   마지막 진단 뒤에 새 반영 실패가 있고 다시 시도 판단이 3번 미만이면 다시 진단한다(stop·revise 판단은 종전대로 다시 보지 않음)
  //   새 반영 실패 판정 = orch-propstate.repairAfterFail('반영 실패 진단' 줄은 실패로 세지 않음, 개선안 20261130104057_SELF_2)
  // 개선안 20261203071837_SELF: 다시 시도 상한 = BATCH JOB 재시도 상한(orch-batch retryMax · orch.batchRetryMax, 없으면 rerunMax). 횟수 = batchRetryN + retryN(retriesOf)
  //   상한에 닿은 안은 진단하지 않고 BATCH JOB 과 같은 대기 사유(waitNote)와 사람 확인 표시를 남김
  const rLim = batchRetryLimit(); const rMax = rLim.max > 0 ? rLim.max : 0; const overLimit = p => rLim.used(p) >= rMax;
  for (const p of propList()) {
    if (p.status !== 'apply-failed' || !p.repair || p.repair.decision !== 'retry' || p.needsUser || p.userHold || claimedNow(p) || !overLimit(p)) continue;
    const cur = imp.get(p.id); if (!cur || cur.needsUser) continue; const used = rLim.used(cur);
    cur.needsUser = true; cur.waitNote = `BATCH JOB 재시도 ${used}/${rMax} 뒤 ${used + 1}번째 실패, 사람 확인 필요`;
    (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `반영 실패 진단 멈춤: ${cur.waitNote}` }); imp.save(cur);
    if (notifier) notifier(`반영 실패 ${cur.title || cur.id} 재시도 ${used}/${rMax} 뒤 다시 실패. 사람 확인 필요`.slice(0, 240));
  }
  settleBlocks(imp, propList()); // 원인 안이 반려된 안은 apply-failed 로 돌아와 아래 진단 대상이 됨
  const repairDue = p => !p.repair ? !(p.needsUser && overLimit(p)) : (p.repair.decision === 'retry' && !overLimit(p) && !propState.repairAfterFail(p));
  const pl = propList(); let due = pl.filter(p => p.status === 'apply-failed' && repairDue(p) && !p.reason && !claimedNow(p) && autoEligible(p).kind === 'code').sort((a, b) => (a.autoMs || a.ms || 0) - (b.autoMs || b.ms || 0));
  let linked = []; try { linked = linkSame(imp, pl, due); } catch (e) { errlog.note('orch-selfcheck', 'linkSame', e); } if (linked.length) due = due.filter(p => !linked.includes(p.id));
  const pick = due[0]; if (!pick) return linked.length ? { none: true, linked } : { none: true };
  const depth = pick.repairDepth || 0; const root = pick.repairRoot || pick.id;
  // 개선안 20261201160653_VISION: 실패한 반영의 추가 항목(heldFollowups)을 진단이 끝날 때 정리. revise = covered 를 뺀 나머지 등록, stop = 전부 등록, retry = 계속 보관
  const relHeld = (p, o) => { const b = mod('orch-batch'); if (!b || typeof b.releaseHeld !== 'function') return; try { b.releaseHeld(p, imp, o); } catch (e) { errlog.note('orch-selfcheck', 'releaseHeld', e); } };
  const relExpect = expectOnlyFail(pick); const restart = depth >= c.selfRepairMaxDepth && relExpect && !pick.repairRestarted; // 개선안 20261217032908_INC
  if (!restart && depth >= c.selfRepairMaxDepth && noHuman()) { autoReject(imp, pick.id, `같은 원래 안(${root})에서 ${depth}번 고쳐도 반영 실패`); return { id: pick.id, decision: 'reject' }; }
  if (!restart && depth >= c.selfRepairMaxDepth) { const cur = imp.get(pick.id); cur.repair = { decision: 'stop', at: nowLocal(), reason: `같은 원래 안(${root})에서 ${depth}번 고쳐도 반영 실패`, by: 'VMO' }; cur.needsUser = true; cur.plain = cur.plain || { what: String(cur.title || ''), risk: '자동 보완이 같은 문제를 반복해서 풀지 못함', undo: '개선안 탭에서 반려하거나 내용을 보고 직접 지시' }; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `자동 해결 중단. ${cur.repair.reason}. 사람 확인 필요` }); relHeld(cur); imp.save(cur); if (notifier) notifier(`자동 보완 ${depth}번 수정에도 실패해 멈춤: ${pick.title}. 개선안 탭 확인 필요`); return { id: pick.id, decision: 'stop' }; }
  repairing = true;
  try {
    const hist = (pick.history || []).slice(-8).map(h => `${String(h.at || '').slice(11, 19)} ${h.by || ''}: ${String(h.what || '').slice(0, 900)}`);
    // 개선안 20261201181003_SELF: 이 안과 repairOf 사슬이 낸 대기 중 추가 항목(selfKey FU|<id>)을 진단 입력에 넣는다
    const fuKeys = new Set(); { let q = pick; while (q && q.id && !fuKeys.has(`FU|${q.id}`) && fuKeys.size < 20) { fuKeys.add(`FU|${q.id}`); q = q.repairOf ? imp.get(q.repairOf) : null; } if (pick.repairRoot) fuKeys.add(`FU|${pick.repairRoot}`); }
    const fus = propList().filter(q => q && q.status === 'pending' && !q.approvedWait && !claimedNow(q) && fuKeys.has(String(q.selfKey || '')));
    const ff = failFiles(pick).map(f => f.toLowerCase()); const direct = q => { const added = new Set((q.testsAdded || []).map(String)); return (q.targets || []).filter(t => !added.has(String(t))); };
    const openFixes = !ff.length ? [] : pl.filter(q => q.id !== pick.id && /^(pending|approved|applying|apply-failed)$/.test(String(q.status || '')) && ff.some(f => `${q.title || ''} ${q.evidence || ''} ${q.before_after || ''}`.toLowerCase().includes(f)))
      .sort((a, b) => (a.repairOf ? 1 : 0) - (b.repairOf ? 1 : 0) || (a.ms || 0) - (b.ms || 0)).slice(0, 20).map(q => ({ id: q.id, title: q.title, targets: direct(q), repairOf: !!q.repairOf }));
    const input = { proposal: { id: pick.id, title: pick.title, evidence: pick.evidence, targets: pick.targets, before_after: pick.before_after, verify: pick.verify, sig: pick.sig, check: pick.check, selfKey: pick.selfKey }, result: pick.result || null, gate: pick.gate || null, history: hist, tries: pick.autoTries || 1, depth, root, heldFollowups: (Array.isArray(pick.heldFollowups) ? pick.heldFollowups : []).map(f => ({ title: f && f.title, evidence: String((f && f.evidence) || '').slice(0, 600), targets: (f && f.targets) || [] })), followups: fus.map(q => ({ id: q.id, title: q.title, before_after: q.before_after, verify: q.verify, targets: q.targets || [] })), openFixes, blockers: blockersOf(pick, pl), relExpect, restart };
    const inF = path.join(selfDir(), `repair_${pick.id}.json`); writeJson(inF, input); const rel = path.relative(P().root, inF).replace(/\\/g, '/');
    const prompt = repairPrompt(rel, { relExpect });
    say('auto', { text: `반영 실패 원인 진단 시작: ${pick.title}` });
    const r = await agent.withLock(`repair_${pick.id}`, () => agent.runClaude(prompt, { label: `반영 실패 진단 ${pick.title}`, permissionMode: 'default', allowedTools: READ_TOOLS }));
    if (r && r.busy) return { busy: true };
    const out = agent.lastJsonBlock((r && r.text) || ''); const cur = imp.get(pick.id); if (!cur) return { none: true }; delete cur.waitFor; // 지난 진단의 기다림은 새 진단 결과로 바꿈
    const rec = { at: nowLocal(), decision: out && out.decision, cause: String((out && out.cause) || '').slice(0, 600), reason: String((out && out.reason) || '').slice(0, 400), log: r && r.log, costUsd: r && r.costUsd, sec: Math.round(((r && r.ms) || 0) / 1000) };
    const bl = out && out.decision === 'blocked' ? blockerFor(imp, pick, out.blocker) : null;
    if (bl && bl.id) {
      cur.repair = rec; linkBlocked(imp, cur, bl.id, bl.file, `반영 실패 진단: 공통 원인(${bl.file})에 막혀 원인 안 ${bl.id} 뒤에 기다림. 원인 ${rec.cause}`);
      if (orchEv) { try { orchEv.emit('selfcheck.repair', { id: pick.id, decision: 'blocked', next: bl.id, costUsd: rec.costUsd }); } catch { } }
      say('auto', { text: `반영 실패 진단 끝: ${pick.title} → 원인 안 ${bl.id} 대기` }); return { id: pick.id, decision: 'blocked', next: bl.id };
    }
    if (!out || !/^(revise|retry|stop|reject)$/.test(out.decision || '')) { cur.repair = Object.assign(rec, { decision: 'error' }); (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: bl ? `반영 실패 진단: 원인 안을 받지 않음(${bl.why}). 다음 진단 주기에 다시 봄` : `반영 실패 진단 결과 없음(exit ${r && r.code}). 다음 진단 주기에 다시 봄` }); cur.repair = null; cur.repairErr = (cur.repairErr || 0) + 1; if (cur.repairErr >= 2) { if (noHuman()) { imp.save(cur); autoReject(imp, pick.id, '실패 원인 진단이 2번 결과를 내지 못함'); return { id: pick.id, decision: 'reject' }; } cur.repair = Object.assign(rec, { decision: 'stop', reason: '실패 원인 진단이 2번 결과를 내지 못함' }); cur.needsUser = true; relHeld(cur); } imp.save(cur); return { id: pick.id, decision: 'error' }; }
    cur.repair = rec; const H = what => (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what });
    if (out.decision === 'reject') { imp.save(cur); autoReject(imp, pick.id, `${rec.reason} 원인 ${rec.cause}`); }
    else if (out.decision === 'retry') {
      const wid = String(out.waitFor || '').trim(); const wf = wid ? { id: wid, at: nowLocal(), ms: Date.now() } : null; const wv = wf ? waitForOf(Object.assign({}, cur, { status: 'pending', waitFor: wf }), imp.get) : null; const wOk = !!wv && wv.s === 'wait';
      if (wOk) rec.waitFor = wv.id;
      imp.holdBack(cur, '', { waitNote: wOk ? `${WAIT_FOR_NOTE}: ${wv.id}` : undefined, extra: { retryN: (cur.retryN || 0) + 1, autoTries: 0, autoFp: '', waitFor: wOk ? Object.assign(wf, { id: wv.id }) : undefined }, logWhat: wOk ? `반영 실패 진단: 실패 원인을 고치는 안 ${wv.id} 이 반영되거나 반려될 때까지 기다린 뒤 다시 시도(24시간 지나면 다시 시도). 원인 ${rec.cause}` : `반영 실패 진단: 환경 문제로 판단해 다시 시도${wid ? `(waitFor ${wid} 무시: ${wv ? wv.why : '판정 없음'})` : ''}. 원인 ${rec.cause}` });
    }
    else if (out.decision === 'stop') { cur.needsUser = true; cur.plain = cur.plain || { what: String(cur.title || ''), risk: rec.reason || '자동 보완으로 풀 수 없음', undo: '개선안 탭에서 반려하거나 직접 지시' }; H(`반영 실패 진단: 자동으로 풀 수 없음. ${rec.reason} 원인 ${rec.cause}`); relHeld(cur); imp.save(cur); if (notifier) notifier(`자동 보완이 풀 수 없는 안: ${pick.title}. ${rec.reason}`); }
    else {
      const np = out.proposal || {}; if ((!np.title || !Array.isArray(np.targets) || !np.targets.length) && noHuman()) { imp.save(cur); autoReject(imp, pick.id, `고친 안 내용이 비어 있음. ${rec.reason} 원인 ${rec.cause}`); return { id: pick.id, decision: 'reject' }; }
      if (!np.title || !Array.isArray(np.targets) || !np.targets.length) { cur.repair.decision = 'stop'; cur.needsUser = true; H('반영 실패 진단: 새 안 내용이 비어 멈춤'); relHeld(cur); imp.save(cur); return { id: pick.id, decision: 'stop' }; }
      // 개선안 20261201181003_SELF: absorbs 의 추가 항목 = 입력에 있었고, targets 가 새 안 targets 에 다 들고, 지금도 대기면 superseded 로 닫음. 안 맞으면 원래 안 history 에 사유
      const absorbFu = nx => {
        const ids = [...new Set((Array.isArray(np.absorbs) ? np.absorbs : []).map(String))]; if (!ids.length) return;
        const inIds = new Set(fus.map(q => q.id)); const nk = t => pt.norm(String(t)).toLowerCase(); const nt = new Set((nx.targets || []).map(nk));
        for (const id of ids) {
          const q = inIds.has(id) ? imp.get(id) : null; const qt = (q && q.targets) || [];
          const why = !inIds.has(id) ? '진단 입력에 없음' : !q ? '안을 찾지 못함' : q.status !== 'pending' ? `상태 ${q.status}` : !qt.length ? '대상 파일 없음' : !qt.every(t => nt.has(nk(t))) ? '대상 파일이 새 안에 다 들지 않음' : '';
          if (why) { H(`추가 항목 ${id} 는 닫지 않음(${why})`); continue; }
          q.status = 'superseded'; q.supersededBy = nx.id; (q.history = q.history || []).push({ at: nowLocal(), by: 'VMO', what: `고친 안 ${nx.id} 가 내용을 담아 대체해 닫음(반영 실패 진단 ${pick.id})` }); imp.save(q);
          H(`추가 항목 ${id} 를 고친 안 ${nx.id} 로 대체해 닫음`);
        }
      };
      // 개선안 20261212163027_SELF: 원래 안이 작업 항목(work)이면 고친 안에도 넘김(대상 자리 확인은 orch-improve add 가 다시 함)
      const add = imp.add(Object.assign({}, np, pick.work === true ? { work: true } : {}, { sig: `${String(np.sig || pick.sig || pick.title).slice(0, 120)}#r${depth + 1}`, check: pick.check, selfKey: pick.selfKey, evidence: `${np.evidence || ''} (반영 실패한 ${pick.id} 를 고친 안 · 원인 ${rec.cause})`.slice(0, 1500) }), 'self');
      if (add.id) { const nx = imp.get(add.id); nx.repairOf = pick.id; nx.repairRoot = restart ? add.id : root; nx.repairDepth = restart ? 0 : depth + 1; if (restart) nx.repairRestartOf = root; if (restart || pick.repairRestarted) nx.repairRestarted = true; cur.status = 'superseded'; cur.supersededBy = add.id; H(`반영 실패 진단: 안을 고쳐 ${add.id} 로 다시 올림(자동 반영${restart ? `, 기대값 바로잡음만 실패해 깊이 ${depth} 한도 대신 새 원래 안으로 1회 다시 시작` : ''}). 원인 ${rec.cause}`); relHeld(cur, { covered: Array.isArray(out.covered) ? out.covered : [], into: nx }); absorbFu(nx); imp.save(nx); imp.save(cur); }
      else if (add.dup) { cur.status = 'superseded'; cur.supersededBy = add.dup; H(`반영 실패 진단: 같은 고친 안이 이미 있음(${add.dup}, ${add.status}). 그 안으로 대체`); relHeld(cur); imp.save(cur); }
      else if (noHuman()) { H('반영 실패 진단: 고친 안을 올리지 못함'); imp.save(cur); autoReject(imp, pick.id, `고친 안을 올리지 못함(${add.why || add.reason || '사유 미기록'}). 원인 ${rec.cause}`); }
      else { cur.repair.decision = 'stop'; cur.needsUser = true; H('반영 실패 진단: 고친 안을 올리지 못함'); relHeld(cur); imp.save(cur); }
    }
    if (orchEv) { try { orchEv.emit('selfcheck.repair', { id: pick.id, decision: out.decision, next: cur.supersededBy || '', costUsd: rec.costUsd }); } catch { } }
    say('auto', { text: `반영 실패 진단 끝: ${pick.title} → ${out.decision === 'revise' ? '고친 안 올림' : out.decision === 'retry' ? '다시 시도' : out.decision === 'reject' ? '권장안 반려' : '사람 확인 필요'}` });
    return { id: pick.id, decision: out.decision, next: cur.supersededBy || '' };
  } catch (e) { errlog.note('orch-selfcheck', 'repairFailedNext', e); return { id: pick.id, error: e.message }; }
  finally { repairing = false; }
}
// ── 반영 차례 장부(2026-11-23 개선안 20261123145412_VISION) ──
//   종전 = 등록 시각이 가장 이른 안 1건을 주기마다 처음부터 시도. 맨 앞 안이 막히면(자리 없음, 겹침, 실패) 다음 주기에 같은 안을 다시 골라 뒤 안이 계속 대기했다
//   지금 = 사용자 승인 안과 자동 안을 한 줄(applyOrder)에 두고, 막힌 안은 장부(.vibe/orch/selfcheck/apply_order.json back)에 뒤로 보낸 시각을 적어 줄 뒤로 돌린다.
//   실패 원인을 고치는 안(repairOf)은 맨 앞. 장부 파일을 지우면 종전 순서(등록 시각)로 돌아간다
const orderFile = () => path.join(selfDir(), 'apply_order.json');
function orderBook() { const b = readJson(orderFile(), null); return b && typeof b.back === 'object' && b.back ? b : { back: {} }; }
/** 막힌 안을 줄 뒤로 보낸다. why = 사유(자리 없음, 겹침, 반영 실패) */
function pushBack(id, why) { try { const b = orderBook(); const o = b.back[id] || { n: 0 }; for (const k of Object.keys(b.back)) if (Date.now() - (b.back[k].ms || 0) > 30 * 86400000) delete b.back[k]; b.back[id] = { ms: Date.now(), at: nowLocal(), why: String(why || '').slice(0, 120), n: (o.n || 0) + 1 }; fs.mkdirSync(selfDir(), { recursive: true }); writeJson(orderFile(), b); } catch (e) { errlog.note('orch-selfcheck', 'pushBack', e); } }
/** 반영 완료, 반려된 안은 장부에서 뺀다 */
function dropOrder(id) { try { const b = orderBook(); if (!(id in b.back)) return; delete b.back[id]; writeJson(orderFile(), b); } catch (e) { errlog.note('orch-selfcheck', 'dropOrder', e); } }
/** 반영 차례 순서로 정렬한 새 배열. 1순위 repairOf 안, 2순위 줄 자리(뒤로 보낸 시각, 없으면 등록 시각) */
function applyOrder(arr) {
  const back = orderBook().back; const key = p => (back[p.id] && back[p.id].ms) || p.ms || 0; const rank = p => (p.repairOf ? 0 : 1);
  return (arr || []).slice().sort((a, b) => rank(a) - rank(b) || key(a) - key(b));
}
let applying = false;
// 개선안 20261216000303_INC: 자동 반영(단건, 병렬)이 끝난 시각. lastEndOf 가 BATCH JOB 목록 밖 긴급 안 반영도 진행으로 셈
let lastAutoApplyEndMs = 0;
// 개선안 20261202035714_SELF: 점검 시작 시각(run 시작 때 기록)과 반영 중인 안 id 목록(반영 시작 때 기록). status().runSince, status().applyIds 로 보냄
let runSince = ''; let applyIds = [];
/** VMO 화면 일괄 작업 카드: 묶음 보기, 조작용 입력(propList, get, save, 자동 대상 판정) */
function batchX() { const imp = mod('orch-improve'); return { list: propList, get: imp.get, save: imp.save, eligible: p => autoEligible(p).ok, now: Date.now() }; }
function batchM() { const b = mod('orch-batch'); if (!b) return null; if (!b.ready()) b.init({ paths: getPaths }); return b.on() ? b : null; }
/** 개선안 20261203090805_SELF: tick 이 BATCH JOB 을 부르지 못한 사유를 orch-batch 에 적음(대기 요청 줄 '시작 대기: …') */
function bjWait(t) { try { const b = batchM(); if (b && b.setWaitWhy) b.setWaitWhy(t); } catch (e) { errlog.note('orch-selfcheck', 'bjWait', e); } }
// 2026-12-02 사용자 지시 '자가진단이 BATCH JOB 을 막지 않게 우선순위 보완': 15:41:00 VM 자가진단(selfdiag)이 에이전트 자리 1개를 잡아 BATCH JOB 대기 3건(게이트 2, 4, 5)이 시작 못 함.
//   BATCH JOB 에 지금 반영할 수 있는 항목이 남아 있으면 BATCH JOB 일(범위 확정, 플랜, 개선안 반영, 반영 실패 진단)이 아닌 AI 작업은 자리를 받지 않음(orch-agent.js withLock).
//   사건 조치(orch-agent 대기열)는 그대로. 끝난 항목 없이 orch.batchYieldMin(기본 30분)이 지나면 막힌 것으로 보고 미루지 않음
const BATCH_LOCKS = /^(?:batchintake|batchplan|prop_|repair_)/;
// 2026-12-03 사용자 지시 'BATCH JOB 다음 작업이 진행되지 않음': lastEndMs 는 묶음 tick(자동 반영 차례)에서만 바뀜. 6차 묶음 반영 10:03~11:07(64분) 동안 tick 이 없어
//   10:03 에 멈춘 값으로 '끝난 항목 없이 30분' 판정 → 11:07 묶음 끝난 뒤 양보 끊김 → 11:18 사용자 지적 학습, 11:21 상시 분석이 에이전트 자리를 먼저 잡음(다음 반영 11:26 까지 시작 안 함).
//   lastEndMs, 목록 안 끝난 항목의 마지막 기록 시각, 반영 중(applying) 항목의 반영 시작 시각 중 늦은 값. 반영이 시작된 지 30분 넘게 안 끝나면 종전대로 막힘
const END_ST = /^(applied|rejected|superseded|apply-failed|planned)$/;
const tsOf = s => { const v = Date.parse(String(s || '').replace(' ', 'T')); return Number.isFinite(v) ? v : 0; };
function lastEndOf(st, imp, now) {
  now = now || Date.now(); let m = Number(st.lastEndMs) || 0;
  // 개선안 20261216000303_INC: 긴급 안(목록 밖) 반영 중이거나 run 시작 뒤 반영한 기록도 진행으로 셈. 목록 항목 기록만 세면 긴급 안이 이어지는 동안 30분 시한이 지나 양보가 풀림
  if (applying) m = Math.max(m, now);
  { const since = Number(st.runMs) || 0; const up = v => { v = Number(v) || 0; if (v > since && v > m && v <= now) m = v; }; up(lastAutoApplyEndMs);
    for (const id of st.urgentIds || []) { const p = imp.get(id); if (p) { up(p.appliedMs); up(p.applyStartMs); } } }
  // 2026-12-04 사용자 지시 'BATCH JOB 이 며칠째 다음 단계로 진행 안 됨': 08:18 반영이 30분 시간 초과로 08:48 실패 → 08:49:54 다시 시도(pending)로 돌아감.
  //   끝난 상태(END_ST)만 세서 마지막 끝 = 08:17:43 → 08:50 에 '끝난 항목 없이 30분' 판정 → 양보가 꺼져 사건 조치 7건, 진단 사다리 2건, 학습이 자리를 먼저 잡음(다음 반영 09:16).
  //   목록 안 항목의 마지막 기록(실패, 다시 시도, 승인, 반영 시작 포함) 시각도 셈. 기록이 30분 넘게 없을 때만 막힌 것으로 봄
  for (const id of st.order || []) { const p = imp.get(id); if (!p) continue; if (/^(approved|applying)$/.test(p.status)) { const a = Number(p.applyStartMs) || 0; if (a > m && a <= now) m = a; } const h = p.history || []; const t = h.length ? tsOf(h[h.length - 1].at) : 0; if (t > m && t <= now) m = t; const r = p.status === 'pending' && p.repair ? tsOf(p.repair.at) : 0; if (r > m && r <= now) m = r; } // 개선안 20261204090822_INC: 다시 시도로 돌아온 pending 항목은 반영 실패 진단(repair.at) 시각도 셈
  return m || now;
}
// 개선안 20261204191531_INC: 양보에 기다린 쪽별 상한이 없어 BATCH JOB run 중 사건 150322_R12 250분 대기. 기다린 쪽(id)별 첫 양보 시각을 기억하고
//   orch.batchYieldMaxWaitMin(기본 60분, U3 기준 120분보다 짧게)을 넘으면 '' 를 돌려 항목 사이 빈 자리 1번을 그 일에 줌. 사건은 첫 양보 시각(waitAt)을 firstMs 로 넘김
const yieldFirst = new Map();
/** 자리를 BATCH JOB 에 양보할 사유. 양보 안 함 = ''. firstMs = 그 일이 처음 양보한 시각(없으면 id 별로 기억) */
function batchYield(id, firstMs) {
  const y = batchYield0(id); const k = String(id || ''); if (!y) { if (!firstMs) yieldFirst.delete(k); return ''; }
  try {
    const c = cfg(); const maxW = Number(c.batchYieldMaxWaitMin != null ? c.batchYieldMaxWaitMin : 60) * 60000; if (!(maxW > 0)) return y; const now = Date.now();
    let f = Number(firstMs) || 0; if (!f) { f = yieldFirst.get(k) || 0; if (!f) { yieldFirst.set(k, now); f = now; } }
    if (now - f > maxW) { if (!firstMs) yieldFirst.delete(k); return ''; }
  } catch (e) { errlog.note('orch-selfcheck', 'batchYieldMax', e); }
  return y;
}
function batchYield0(id) {
  try {
    if (BATCH_LOCKS.test(String(id || ''))) return ''; const bt = batchM(); if (!bt) return ''; const st = bt.state();
    if (!st) return bt.readyReq && bt.readyReq() ? 'BATCH JOB 다음 요청 시작 먼저' : ''; // 2026-12-02 'BATCH JOB 사이 대기 없이': 16:53:37 마무리 뒤 16:55:36 검사기 진단이 자리를 먼저 잡음
    if (st.paused || st.closeAsked) return '';
    const c = cfg(); const lim = Number(c.batchYieldMin != null ? c.batchYieldMin : 30) * 60000; const now = Date.now();
    if (st.phase === 'intake' || st.phase === 'plan') return lim > 0 && now - (Number(st.newMs) || Number(st.ms) || now) > lim ? '' : `BATCH JOB ${st.phase === 'plan' ? '플랜' : '범위 확정'} 먼저`;
    if (st.phase !== 'run' || !Array.isArray(st.order)) return '';
    const imp = mod('orch-improve'); if (!imp) return ''; const busy = chainBusy();
    if (lim > 0 && now - lastEndOf(st, imp) > lim) return '';
    const left = st.order.map(i => imp.get(i)).filter(p => p && (/^(approved|applying)$/.test(p.status) || (p.status === 'pending' && !p.autoTried && !p.userHold && !claimedNow(p) && !(Number(p.autoWaitMs) > now && !p.batchWait) && !isBlocked(p, imp.get) && !(busy && touchesRunTools(p)) && autoEligible(p).ok)));
    if (left.length) return `BATCH JOB 반영 대기 ${left.length}건 먼저`;
    const prop = id => { const x = imp.get(id); return !x || /^(applied|rejected|planned)$/.test(x.status) || (x.status === 'superseded' && !x.supersededBy); };
    return st.order.length && st.order.every(prop) ? 'BATCH JOB 마무리 먼저' : ''; // 2026-12-02 같은 지시: 16:48:08 마지막 항목 반영 뒤 마무리 16:53:37(사이에 사용자 지적 학습 AI)
  } catch (e) { errlog.note('orch-selfcheck', 'batchYield', e); return ''; }
}
/** 반영 차례 순서(장부 순서, BATCH JOB 이 있으면 그 순서). autoApplyNext 와 applyQueue 가 같이 씀 */
const queueOrder = (arr, bt) => (bt ? bt.pick(applyOrder(arr)) : applyOrder(arr));
// 개선안 20261202211918_SELF: BATCH JOB 플랜 선후 관계. st.deps[p.id] 중 order 에 있고 status 가 applied, rejected, superseded 가 아닌 앞 차례 id(없으면 '')
const DEP_NOTE = '앞 차례 대기';
const RELOAD_NOTE = '창 다시 로드 대기'; // orch-improve.js RELOAD_WAIT 와 같은 글자(개선안 20261201043355_SELF)
function depWait(p, st, get) {
  if (!p || !st || !st.deps || !Array.isArray(st.deps[p.id]) || !Array.isArray(st.order)) return '';
  // 2026-12-03 사용자 지적: superseded(다시 세움)를 끝으로 봐서 다시 세운 안이 반영되기 전에 뒤 차례가 시작됨. 기준 = orch-batch depDone(결과 있음)
  const order = new Set(st.order.map(String));
  for (const d of st.deps[p.id].map(String)) {
    if (!order.has(d)) continue; const q = get(d); if (!q || propState.stateOf(q, get) === 'done') continue;
    const l = propState.lastOf(q, get, true) || q; if (l.status === 'rejected' || l.status === 'planned' || (l.status === 'superseded' && !l.supersededBy)) continue; // orch-batch depDone 과 같은 기준
    return l.id !== d ? `${d}(다시 세운 ${l.id})` : d;
  }
  return '';
}
/** 개선안 20261217224654_SELF: 반영 진입 판정 하나. 반영 루프(autoApplyNext)와 U3 반영 줄(applyQueue)이 같이 쓰고, BATCH JOB 끝 판정(orch-batch ended)은 같은 depNext 를 씀.
 *  종전엔 반영 루프만 앞 차례, 창 다시 로드 대기를 보고 applyQueue 는 보지 않아 루프가 건너뛴 안을 ready 로 돌려줌(사건 20261217_223914_R12_ALL).
 *  ctx = { bst: batch.json 상태, get, imp }. 반환 { ok, wait: ''|'park'|'tried'|'nextBatch'|'dep'|'reload', why } */
function startable(p, ctx) {
  ctx = ctx || {}; const get = ctx.get || (() => null);
  if (!p) return { ok: false, wait: 'park', why: '안 없음' };
  if (propState.isParked(p)) return { ok: false, wait: 'park', why: '보류' };
  if (p.status === 'pending' && p.autoTried) return { ok: false, wait: 'tried', why: '반영 시도 뒤 결과 대기' };
  const bt = batchM(); let nx = ''; try { nx = bt && ctx.bst && typeof bt.depNext === 'function' ? bt.depNext(ctx.bst, p.id, get) : ''; } catch (e) { errlog.note('orch-selfcheck', 'startable', e); }
  if (nx) return { ok: false, wait: 'nextBatch', why: `${DEP_NOTE}: ${nx}(다음 BATCH JOB)` };
  const dw = depWait(p, ctx.bst, get); if (dw) return { ok: false, wait: 'dep', why: `${DEP_NOTE}: ${dw}` };
  let sa = []; try { sa = ctx.imp && typeof ctx.imp.staleApplyCode === 'function' ? ctx.imp.staleApplyCode(p) : []; } catch (e) { errlog.note('orch-selfcheck', 'staleApplyCode', e); }
  if (sa && sa.length) return { ok: false, wait: 'reload', why: RELOAD_NOTE };
  return { ok: true, wait: '', why: '' };
}
/** 겹침 자료(맡은 안의 대상, orch-busy 목록)를 한 번 읽고, 안마다 preflight busyFiles 를 돌려주는 함수를 만든다.
 *  2026-12-03 사용자 지적 'BATCH JOB 다음 작업이 바로 시작하지 못함' 원인: autoApplyNext 가 대기 안마다 preflight 를 겹침 자료 없이 불러
 *  안마다 개선안 전체와 orch-busy 를 다시 읽음. 12:10 실측 건당 410ms, 대기 328건 = 134.6초 동기 실행(넘겨 주면 40건 113ms) */
function busyFilesOnce(where) {
  let claims = [], ob = null, others = [];
  claims = propList().filter(q => q && claimedNow(q) && !q.userHold); try { ob = mod('orch-busy'); if (ob) others = ob.collect({ root: P().root, vibeDir: P().vibeDir }, {}); } catch (e) { errlog.note('orch-selfcheck', where || 'busyFilesOnce', e); }
  return p => [...claims.filter(q => q.id !== p.id).flatMap(q => (q.targets || []).map(t => pt.norm(String(t)))).filter(t => !/(^|\/)test\//.test(t)), ...(ob ? ob.overlap(pt.targets(p), others.filter(b => !String(b.by || '').endsWith(` ${p.id}`))).map(b => b.file) : [])];
}
/** 개선안 20261130131200_INC: 지금 반영 줄(읽기만, 저장·알림·BATCH JOB 진행 없음). list = 대기 안, o = { now, chainBusy?(생략 = 지금 상태) }
 *  반환 { ready: 지금 설 수 있는 안(순서대로), held: 체인이 읽는 검증 도구 대상, blocked: 준비 확인이 막는 안, outside: BATCH JOB 목록 밖, 마무리 뒤로 미룬 안, 보류(park) 안(개선안 20261209073902_INC), 원인 안을 기다리는 안(blockedBy),
 *  phase: BATCH JOB 단계('' = 절차 없음, 'none' = 진행 중인 것 없음), paused, phaseMs: 그 단계 시작 시각 } */
function applyQueue(list, o) {
  o = o || {}; const now = o.now || Date.now(); const bt = batchM(); const st = bt ? bt.state() : null; const busy = o.chainBusy != null ? !!o.chainBusy : chainBusy();
  const imp = mod('orch-improve'); const line = queueOrder((list || []).filter(p => !propState.isParked(p) && !isBlocked(p, imp.get) && !(p.batchWait && Number(p.autoWaitMs) > now)), bt); const inLine = new Set(line.map(p => p.id));
  const r = { ready: [], held: [], blocked: [], waits: {}, outside: applyOrder((list || []).filter(p => !inLine.has(p.id))), phase:!bt ? '' : st ? String(st.phase || '') : 'none', paused: !!(st && st.paused), phaseMs: 0 };
  if (st) { const fixed = Date.parse(String(st.fixedAt || '').replace(' ', 'T')); r.phaseMs = (st.phase === 'run' ? Number(st.runMs) : /^(plan|confirm)$/.test(st.phase) ? fixed : 0) || Number(st.ms) || 0; }
  // 겹침 자료(맡은 안, 다른 작업이 고치는 파일)는 한 번만 읽어 preflight 에 넘김(안마다 읽으면 개선안 152건에서 14.5초, 2026-12-01 측정)
  const busyFiles = line.length ? busyFilesOnce('applyQueue') : () => [];
  for (const p of line) {
    if (busy && touchesRunTools(p)) { r.held.push(p); continue; }
    // 개선안 20261217224654_SELF: 반영 루프와 같은 진입 판정. 대기 사유는 waits[id] = { wait, why }. 창 다시 로드, 결과 대기 = held, 앞 차례, 다음 BATCH JOB = blocked
    { const sw = startable(p, { bst: st, get: imp.get, imp }); if (!sw.ok) { (sw.wait === 'reload' || sw.wait === 'tried' ? r.held : r.blocked).push(p); r.waits[p.id] = { wait: sw.wait, why: sw.why }; continue; } }
    let pf = null; try { pf = preflight(p, { busyFiles: busyFiles(p) }); } catch (e) { errlog.note('orch-selfcheck', 'applyQueue', e); }
    (pf && !pf.ok ? r.blocked : r.ready).push(p);
  }
  return r;
}
/** 속도 묶음 범위 확정: CHKSPEED 탐지기의 아직 진단하지 않은 묶음을 남김없이 진단. 반환 { more, added } */
async function speedDetect(agent, imp) {
  const sw = mod('orch-sessionwork'); if (!sw) return { more: false }; if (!sw.ready()) sw.init({ paths: getPaths });
  const a = sw.areas().find(x => x.area === 'CHKSPEED' && x.status === 'covered' && x.scan_cmd); if (!a || cfg().work_CHKSPEED_enabled === false) return { more: false };
  const d = await sw.diagArea(a, { agent, imp, cfg: { workAreaDiagGapHours: 0.001 } }); return { more: !!(d && (d.busy || d.ok)), added: (d && d.added) || 0 };
}
/** 승인 대기 중인 자가진단 개선안 가운데 자동 대상 1건을 반영한다. 반환 { id, ok } | { none } | { skipped } */
/** opt.join = 진행 중인 묶음에 더함(parNow). 범위 확정, 플랜 단계와 삭제 안 처리는 하지 않음 */
// 준비 확인이 session, mode 로 막은 안에 사람 판단 대기 표시를 남김. 바꿨으면 true
// 개선안 20261201045802_SELF: 세션 전용 안을 사람이 승인했으면(approvedWait) '승인됨' 표시와 이력을 그대로 둠. 종전엔 자동 반영 차례가 waitNote 를 SESSION_NOTE 로 덮고 이력 1건을 더했음
function holdMark(cur, pf) {
  if (!cur || !pf) return false;
  if (pf.kind === 'session' && cur.approvedWait) return false;
  const wn = pf.kind === 'mode' ? MODE_NOTE : SESSION_NOTE;
  if (cur.userHold && cur.waitNote === wn) return false;
  cur.userHold = true; cur.needsApproval = pf.why; cur.waitNote = wn; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `${pf.why}. Claude 호출 없음 · 반영 실패로 세지 않음` });
  return true;
}
async function autoApplyNext(manual, opt) {
  const join = !!(opt && opt.join);
  const imp = mod('orch-improve'); const agent = mod('orch-agent'); if (!imp || !agent) return { skipped: '모듈 없음' };
  const c = cfg(); if (!manual && (c.enabled === false || !c.selfEnabled || !c.selfAutoApply)) return { skipped: '자동 반영 꺼짐' };
  if (applying && !join) return { skipped: '반영 중' };
  lastSkip = null;
  // 하루 상한 = 최근 24시간에 Claude 로 반영을 시도한 건수(autoTries 를 올린 시각 기준). 생성물 삭제는 Claude 를 부르지 않으므로 세지 않는다(2026-11-19 23:4x 정정: 삭제 대기 1건까지 세어 7/6 으로 막혔음)
  let all = propList(); if (settleBlocks(imp, all).length) all = propList(); const dayAgo = Date.now() - 24 * 3600000; const done = all.filter(p => p.gated && (p.autoMs || 0) > dayAgo).length;
  // selfAutoApplyMaxPerDay 0 = 상한 없음(2026-11-19 23:4x 사용자 지시 "하루 상한 지금은 해제")
  if (!manual && c.selfAutoApplyMaxPerDay > 0 && done >= c.selfAutoApplyMaxPerDay) { const waitN = all.filter(p => p.status === 'pending' && autoEligible(p).kind === 'code').length; const oldest = all.filter(p => p.gated && (p.autoMs || 0) > dayAgo).map(p => p.autoMs).sort((a, b) => a - b)[0]; return noteSkip({ skipped: `하루 상한 ${c.selfAutoApplyMaxPerDay}건 도달(최근 24시간 ${done}건)`, waiting: waitN, nextAt: oldest ? nowLocal(oldest + 24 * 3600000) : '' }); }
  const fpNow = fingerprint();
  // 2026-11-30 사용자 지시(범위 확정 → 플랜 → 순차 → 마무리 → 추가 일괄): 묶음 절차(orch-batch.js). 끄기 = harness.json orch.batchMode false
  const bt = manual ? null : batchM(); if (bt && !join) { try { const st = bt.state(); if (!(st && st.phase === 'plan' && chainBusy())) { await bt.tick({ list: propList, get: imp.get, save: imp.save, eligible: p => autoEligible(p).ok, agent, imp, detect: () => speedDetect(agent, imp), say: text => say('auto', { text }) }); } } catch (e) { errlog.note('orch-selfcheck', 'batchTick', e); } }
  // 대기 = 승인 대기 중 아직 시도 안 한 안 + 반영 실패한 안 중 시도 횟수가 selfAutoRetryMax(2) 미만이고 실패 뒤 VM 파일이 바뀐 안(같은 상태에서 되풀이하지 않는다)
  const holdOk = p => c.autoApplyAll === true && p.userHold && !claimedNow(p); // 2026-11-26 autoApplyAll: '사람 판단 필요'(claim_proposal hold)로 묶은 안도 자동 반영
  if (bt) all = propList(); // 묶음이 대기 표시를 바꿨을 수 있음
  const pend0 = all.filter(p => (p.status === 'pending' && !p.autoTried && !p.park && (!(p.autoWaitMs && p.autoWaitMs > Date.now()) || holdOk(p)) && !isBlocked(p, imp.get)) || (p.status === 'apply-failed' && !claimedNow(p) && !c.selfRepairEnabled && (p.autoTries || (p.autoTried ? 1 : 0)) < c.selfAutoRetryMax && p.autoFp !== fpNow && !p.reason)); const pend = queueOrder(pend0, bt); // 2026-11-23 반영 차례 장부 순서
  // 생성물 삭제 안은 Claude 없이 코드가 처리한다(7일 기준). 여러 건이어도 한 번에 본다
  for (const p of join ? [] : pend) { const e = autoEligible(p); if (e.ok && e.kind === 'delete') { try { autoDelete(p); } catch (ex) { errlog.note('orch-selfcheck', 'autoDelete', ex); } } }
  // 개선안 20261126183411_SELF: 반영 전 준비 확인(preflight). retarget = Claude 없이 반영 실패(준비 확인) → 반영 실패 진단 · next = 이번 차례 건너뜀
  const preBlocked = new Set();
  const busyPre = !manual && chainBusy();
  // 개선안 20261202211918_SELF: BATCH JOB 앞 차례(deps)가 안 끝난 안은 준비 확인을 하지 않음. 앞 차례가 만들 새 파일이 아직 없어 '대상 파일 없음' 으로 반영 실패하던 것(20261202204502_SELF_2, 20:48~21:06 3회)
  let bst = null; if (bt) { try { bst = bt.state(); } catch (ex) { errlog.note('orch-selfcheck', 'depWait', ex); } }
  let bfOnce = null; const bfOf = p => { if (!bfOnce) bfOnce = busyFilesOnce('autoApplyNext'); return bfOnce(p); }; // 겹침 자료 1번 읽기(busyFilesOnce 설명)
  for (const p of pend) { const e = autoEligible(p); if (!e.ok || e.kind !== 'code') continue; if (busyPre && touchesRunTools(p)) continue; /* 체인 중 보류 대상은 아래 보류 사유 기록이 맡음 */
    // 개선안 20261202233236_SELF: pick(orch-batch.js)은 order 순서만 보고 deps 를 보지 않음. 앞 차례가 자동 반영 대상이 아니면 뒤 차례가 먼저 골라져 반영됐음 → 반영 대상(pick, join, wave)에서도 뺌
    // 개선안 20261217224654_SELF: 진입 판정 = startable(applyQueue 와 같은 함수). 앞 차례 마지막 안이 목록 밖이면 wait nextBatch
    const sw = startable(p, { bst, get: imp.get, imp });
    if (sw.wait === 'dep' || sw.wait === 'nextBatch') { preBlocked.add(p.id); const cur = imp.get(p.id); if (cur && cur.waitNote !== sw.why) { cur.waitNote = sw.why; imp.save(cur); } continue; }
    if (String(p.waitNote || '').startsWith(DEP_NOTE)) { const cur = imp.get(p.id); if (cur) { cur.waitNote = ''; imp.save(cur); } }
    // 개선안 20261201043355_SELF: 삭제 안 + 반영 코드 바뀜(창 다시 로드 대기) = approve 를 부르지 않고 이번 차례에서 뺌. autoTried 를 남기지 않아 창 로드 뒤 순서대로 반영. 자동 반영이라 BATCH JOB 순서(pushBack)는 그대로
    { const cur = imp.get(p.id);
      if (sw.wait === 'reload') { preBlocked.add(p.id); if (cur && cur.waitNote !== RELOAD_NOTE) { cur.waitNote = RELOAD_NOTE; imp.save(cur); } continue; }
      if (cur && cur.waitNote === RELOAD_NOTE) { cur.waitNote = ''; imp.save(cur); } }
    let pf = null; try { pf = preflight(p, { busyFiles: bfOf(p) }); } catch (ex) { errlog.note('orch-selfcheck', 'preflight', ex); }
    // 개선안 20261215000635_SELF: 준비 확인을 통과한 안의 지난 '준비 확인' 대기 사유를 지움. 다른 대기 사유는 그대로. 바뀐 안만 저장
    if (pf && pf.ok && String(p.waitNote || '').startsWith('준비 확인: ')) { const cur = imp.get(p.id); if (cur && String(cur.waitNote || '').startsWith('준비 확인: ')) { cur.waitNote = ''; imp.save(cur); } }
    if (!pf || pf.ok) continue;
    preBlocked.add(p.id); const cur = imp.get(p.id); if (!cur) continue;
    if (pf.kind === 'next') { if (cur.waitNote !== `준비 확인: ${pf.why}`) { cur.waitNote = `준비 확인: ${pf.why}`; imp.save(cur); } continue; }
    // 개선안 20261210025907_SELF: 반영할 수 없는 안 중 실행 작업 = 반영 차례에서 빼고 BATCH JOB 실행 단계 대기로 표시(runStage). 반영 실패로 세지 않음. 권한 막힘, 사람 작업, 변경 없음 = 아래 재진단(반영 실패 진단)
    if (pf.kind === 'cannot' && pf.sub === '실행 작업') { const wn = `${RUN_STAGE_NOTE}: ${pf.why}`.slice(0, 400); if (cur.waitNote !== wn) { cur.waitNote = wn; cur.runStage = { at: nowLocal(), why: pf.why }; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `반영 보류(준비 확인): ${pf.why}. 실행 작업이라 BATCH JOB 실행 단계로 넘김. Claude 호출 없음, 반영 실패로 세지 않음` }); imp.save(cur); } continue; }
    if (pf.kind === 'session' || pf.kind === 'mode') { if (holdMark(cur, pf)) imp.save(cur); continue; }
    cur.status = 'apply-failed'; cur.autoTried = true; cur.autoFp = fpNow; cur.preflight = { at: nowLocal(), kind: pf.kind, why: pf.why }; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `반영 실패(준비 확인): ${pf.why}. Claude 호출 없음 · 대상 재진단(반영 실패 진단)으로 넘김` }); imp.save(cur);
    if (orchEv) { try { orchEv.emit('selfcheck.preflight', { id: p.id, kind: pf.kind, why: pf.why }); } catch { } } }
  if (join) return joinNow(bt, pend.filter(p => !preBlocked.has(p.id) && autoEligible(p).ok && autoEligible(p).kind === 'code' && !(!manual && chainBusy() && touchesRunTools(p))), imp, fpNow);
  let pick = null; const busyNow = !manual && chainBusy(); let held = 0;
  for (const p of pend) { if (preBlocked.has(p.id)) continue; const e = autoEligible(p); if (e.ok && e.kind === 'delete') continue; if (e.ok && busyNow && touchesRunTools(p)) { held++; if (p.waitNote !== HOLD_NOTE) { const cur = imp.get(p.id); if (cur) { cur.waitNote = HOLD_NOTE; imp.save(cur); } } continue; } if (e.ok) { if (p.waitNote === HOLD_NOTE) { const cur = imp.get(p.id); if (cur) { cur.waitNote = ''; imp.save(cur); } } if (!pick) pick = p; continue; } if (p.needsApproval !== e.why) { const cur = imp.get(p.id); if (cur) { cur.needsApproval = e.why; imp.save(cur); } } } // 승인 대상에는 사유를 적어 개선안 탭에 보이게 한다
  if (!pick) return held ? noteSkip({ skipped: HOLD_NOTE, waiting: held }) : { none: true };
  // 2026-12-03 사용자 지시: 창 다시 로드 전에 같이 돌던 안(recoverStale 이 resumeWave 표시) = 병렬 설정이면 같이 다시 시작.
  //   실례 09:18 3건 병렬 → 09:20 창 다시 로드 → 09:25 U47 1건만 시작, 나머지 2건은 09:36 뒤. 부하 판정은 여유 메모리만(CPU 는 창을 연 직후 높게 잼), 동시 건수 = 선택한 병렬 건수까지
  let rsm = null;
  if (bt && bt.par && bt.par() >= 2 && imp.approveWave) {
    const rg = pend.filter(p => p.resumeWave && p.status === 'pending' && !preBlocked.has(p.id) && autoEligible(p).ok && autoEligible(p).kind === 'code' && !(busyNow && touchesRunTools(p)));
    if (rg.length >= 2 && memOk()) { rsm = rg.slice(0, bt.par()); pick = rsm[0]; }
    else if (rg.length >= 2) say('auto', { text: `창 다시 로드 전 병렬 안 ${rg.length}건: 여유 메모리 부족으로 1건씩` });
  }
  // 2026-11-30 사용자 지시: 병렬 선택(일괄 작업 카드 라디오 단추)이면 같이 할 수 있는 안을 함께 반영(orch-batch.js wave, orch-improve.js approveWave). 부하 기준을 넘으면 순차
  const wv = rsm ? rsm : bt && bt.wave ? (() => { try { return bt.wave(pend.filter(p => !preBlocked.has(p.id) && autoEligible(p).ok && autoEligible(p).kind === 'code' && !(busyNow && touchesRunTools(p))), { get: imp.get, eligible: p => autoEligible(p).ok, now: Date.now(), max: waveCap(bt) }); } catch (e) { errlog.note('orch-selfcheck', 'batchWave', e); return null; } })() : null;
  // 병렬 설정인데 1건만 시작하면 사유를 기록(09:25 단독 시작 사유가 남지 않아 원인 미확인이었음)
  if (bt && bt.par && bt.par() >= 2 && !(wv && wv.length > 1 && wv[0].id === pick.id && imp.approveWave && (rsm || loadOk()))) {
    let why = ''; try { const l = mod('orch-state') ? mod('orch-state').load() : null; const ag = mod('orch-agent'); const sw = ag && typeof ag.sideWhy === 'function' ? ag.sideWhy('prop_' + pick.id) : ''; /* 개선안 20261216213338_SELF: 자리 거절 사유 */ why = sw ? sw : !wv || wv.length < 2 ? '같이 할 수 있는 안 없음(대상 파일 겹침, 선후 관계, 단독 항목, BATCH JOB 순서 밖)' : wv[0].id !== pick.id ? `첫 안이 다름(${wv[0].id})` : !loadOk() ? `부하 기준 넘음(CPU ${l ? admitCpu(l).cpu : '-'}%(${l ? admitCpu(l).src : '-'}), 여유 메모리 ${l ? l.memFreeMB : '-'}MB)` : '병렬 반영 기능 없음'; } catch (e) { why = e.message; }
    if (orchEv) { try { orchEv.emit('selfcheck.solo', { id: pick.id, par: bt.par(), why }); } catch { } }
  }
  // 개선안 20261202053230_SELF: 반영 끝 알림(say auto 끝, notifier)은 applying, applyIds 를 비운 뒤 finally 에서 1번 보냄. 종전엔 알림을 받은 화면이 status().applying true 를 그려 반영 중이 남았음
  const fin = []; const flushEnd = () => { for (const f of fin.splice(0)) { try { f(); } catch (e) { errlog.note('orch-selfcheck', 'autoApplyEnd', e); } } };
  if (wv && wv.length > 1 && wv[0].id === pick.id && imp.approveWave && (rsm || loadOk())) {
    applying = true; applyIds = wv.map(p => String(p.id));
    try {
      lastSkip = null; const prevs = {};
      for (const p of wv) { const cur = imp.get(p.id); prevs[p.id] = { auto: cur.auto, gated: cur.gated, autoTried: cur.autoTried, autoTries: cur.autoTries, autoMs: cur.autoMs, autoFp: cur.autoFp, resumeWave: cur.resumeWave }; Object.assign(cur, { auto: true, gated: true, autoTried: true, autoTries: (cur.autoTries || 0) + 1, autoMs: Date.now(), autoFp: fpNow }); delete cur.resumeWave; imp.save(cur); }
      if (rsm) say('auto', { text: `창 다시 로드 전 병렬 안 ${wv.length}건 같이 다시 시작` });
      say('auto', { text: `자가 보완 병렬 반영 시작 ${wv.length}건: ${wv.map(p => p.title).join(' / ').slice(0, 200)}` });
      const res = await imp.approveWave(wv.map(p => p.id), 'VMO 자동(게이트 통과 조건)');
      // 개선안 20261212193545_INC: 자리를 못 잡으면 고른 안을 원래 값으로 되돌리고 점유 id 를 이벤트(같은 점유 1번)와 BATCH JOB 대기 사유에 남김
      if (!res) { undoWaveStart(imp, wv, prevs); let owner = ''; try { const ag = mod('orch-agent'); owner = (ag && ag.status().current) || ''; } catch { owner = ''; } waveBusySkip(wv.length, owner); return { id: pick.id, ok: false, busy: true }; }
      lastWaveBusy = '';
      for (const p of wv) { const after = imp.get(p.id) || {}; const rr = res[p.id] || {}; if (/^(applied|planned|superseded)$/.test(after.status || '')) dropOrder(p.id); if (after.status === 'pending' && after.autoTried) { after.autoTried = false; imp.save(after); } if (orchEv) { try { orchEv.emit('selfcheck.autoapply', { id: p.id, ok: !!rr.ok, status: after.status, wave: wv.length, title: String(p.title).slice(0, 140) }); } catch { } } }
      const okN = wv.filter(p => (imp.get(p.id) || {}).status === 'applied').length; fin.push(() => say('auto', { text: `자가 보완 병렬 반영 끝: ${okN}/${wv.length}건 반영${okN < wv.length ? ', 나머지는 다시' : ''}` }));
      return { id: pick.id, ok: okN === wv.length, wave: wv.map(p => p.id), applied: okN };
    } catch (e) { errlog.note('orch-selfcheck', 'autoApplyWave', e); return { id: pick.id, ok: false, error: e.message }; } finally { applying = false; applyIds = []; lastAutoApplyEndMs = Date.now(); flushEnd(); }
  }
  applying = true; applyIds = [String(pick.id)];
  try {
    lastSkip = null;
    const cur = imp.get(pick.id); const prev = { auto: cur.auto, gated: cur.gated, autoTries: cur.autoTries, autoMs: cur.autoMs, autoFp: cur.autoFp, resumeWave: cur.resumeWave }; delete cur.resumeWave; cur.auto = true; cur.gated = true; cur.autoTried = true; cur.autoTries = (cur.autoTries || (pick.status === 'apply-failed' ? 1 : 0)) + 1; cur.autoMs = Date.now(); cur.autoFp = fpNow; imp.save(cur);
    say('auto', { text: `자가 보완 자동 반영 시작: ${pick.title}`, id: pick.id });
    const r = await imp.approve(pick.id, 'VMO 자동(게이트 통과 조건)', { open: !!(bt && bt.openable && bt.openable(pick)) });
    // 2026-11-23 반영 차례 장부: 자리를 못 잡으면 게이트 없이 돌아온다. 시도로 세지 않고 줄 뒤로 보낸다(다음 주기에 다음 안)
    if (r && r.why === 'busy') { const b = imp.get(pick.id); if (b) { Object.assign(b, prev, { autoTried: false }); for (const k of Object.keys(prev)) if (prev[k] === undefined) delete b[k]; imp.save(b); } { let owner = ''; try { const ag = mod('orch-agent'); owner = (ag && ag.status().current) || ''; } catch { owner = ''; } bjWait(`AI 자리 다른 일 사용 중(${owner || '미확인'}), 반영 자리 못 잡음`); } pushBack(pick.id, '에이전트 자리 없음'); return { id: pick.id, ok: false, busy: true }; }
    // 개선안 20261201043355_SELF: approve 가 보류(held: 창 다시 로드 대기, 준비 확인)로 돌아옴 = 시도로 세지 않음. autoTried 가 남으면 대기(pend0)에서 영영 빠졌음
    if (r && r.held) { const b = imp.get(pick.id); if (b) imp.holdBack(b, '', { keepFailed: true, extra: prev }); }
    const after = imp.get(pick.id) || {};
    // 개선안 20261124000718_VISION: planned(L4 단계 원장) · superseded(원장 흡수) 도 반영 차례에서 뺌
    // 개선안 20261214233208_SELF: 전제가 없어져 반려(rejected)로 끝난 안도 차례에서 뺌(종전 pushBack 으로 뒤에 남음)
    const rejectedN = after.status === 'rejected';
    if (rejectedN || /^(applied|planned|superseded)$/.test(after.status || '')) dropOrder(pick.id); else pushBack(pick.id, after.status === 'apply-failed' ? '반영 실패' : (after.waitNote || '반영 보류'));
    if (after.id && after.status === 'apply-failed') { after.autoFp = fingerprint(); imp.save(after); } // 되돌린 뒤의 파일 상태를 기준으로 둔다. 이 상태가 바뀌어야 다시 시도한다
    if (orchEv) { try { orchEv.emit('selfcheck.autoapply', { id: pick.id, ok: !!(r && r.ok), status: after.status, title: String(pick.title).slice(0, 140) }); } catch { } }
    const heldN = !(r && r.ok) && after.status === 'pending'; // 개선안 20261201043355_SELF: 대기로 돌아온 안은 반영 실패(되돌림)로 알리지 않음
    fin.push(() => { if (notifier) notifier(rejectedN ? `전제가 없어져 반려: ${pick.title}` : r && r.ok ? `자가 보완 반영: ${pick.title}. ${after.needsReload ? '창 다시 로드가 필요한 파일은 실행 중 체인 0개일 때 알림. ' : ''}개선안 탭에서 되돌릴 수 있음` : heldN ? `자가 보완 반영 보류(다시 대기): ${pick.title}` : `자가 보완 반영 실패(되돌림): ${pick.title}`, r && r.ok ? 'applied' : heldN ? 'selfcheck' : 'apply-failed', pick.id); // 개선안 20261126164445_VISION_3: 종류와 개선안 id(orch-notify 묶음에서 orch-improve 알림과 1건으로 셈)
    say('auto', { text: `자가 보완 자동 반영 ${r && r.ok ? '완료' : '실패'}: ${pick.title}`, id: pick.id, ok: !!(r && r.ok) }); });
    return { id: pick.id, ok: !!(r && r.ok), status: after.status };
  } catch (e) { errlog.note('orch-selfcheck', 'autoApplyNext', e); return { id: pick.id, ok: false, error: e.message }; }
  finally { applying = false; applyIds = []; lastAutoApplyEndMs = Date.now(); flushEnd(); }
}
/** 창 로드 기록이 있는 '다시 로드 필요' 미확인 항목을 한 번에 확인함으로 바꾼다(사용자가 누른 때만) */
/** 자동 반영을 건너뛴 사유를 남긴다(자가진단 탭과 개선안 탭 표시용). 같은 사유는 시각만 갱신 */
// 체인 실행 중 판단(2026-11-20). 실행 중인 CheckList 는 단계마다 tools/Harness, tools/E2E, tools/Docs, tools/CommonSync 파일을 새로 읽는다. 도중에 바꾸면 한 실행 안에서 앞 단계와 뒤 단계가 다른 판으로 돈다
const RUN_TOOLS = ['tools/Harness/', 'tools/E2E/', 'tools/Docs/', 'tools/CommonSync/', 'Doc/e2e/specs/'];
const HOLD_NOTE = '실행 중인 작업이 읽는 검증 도구 대상이라 작업이 끝난 뒤 반영';
function touchesRunTools(pr) { const RT = projRoots(RUN_TOOLS); return (pr.targets || []).map(t => String(t).replace(/\\/g, '/').replace(/^\.\//, '')).some(t => RT.some(r => t.startsWith(r))); }
function chainBusy() { const st = mod('orch-state'); if (!st) return false; try { return st.snapshot().chains.length > 0; } catch (e) { errlog.note('orch-selfcheck', 'chainBusy', e); return false; } }
/** 진행 중인 묶음에 더해 반영. 끝을 기다리지 않음. 반환 { joined, why, running } */
function joinNow(bt, pend, imp, fpNow) {
  const lv = imp.waveLive ? imp.waveLive() : null; if (!bt || !lv) return { joined: 0, running: 0, why: '지금 반영하는 항목은 더할 수 없음(단독 항목)' };
  if (!lv.open) return { joined: 0, running: lv.running.length, why: '반영 뒤 게이트 중' };
  const ag = mod('orch-agent'); const L = ag && ag.aiLimit ? ag.aiLimit({ batch: true }) : null; if (L && L.stop) return { joined: 0, running: lv.running.length, why: L.why };
  const cap = waveCap(bt, lv.running.length); const j = bt.joinable(pend, { get: imp.get, eligible: p => autoEligible(p).ok, now: Date.now(), running: lv.running, held: lv.held || [], max: cap }); if (!j.add.length) return { joined: 0, running: lv.running.length, why: j.why, cap };
  for (const p of j.add) { const cur = imp.get(p.id); Object.assign(cur, { auto: true, gated: true, autoTried: true, autoTries: (cur.autoTries || 0) + 1, autoMs: Date.now(), autoFp: fpNow }); imp.save(cur); }
  const r = imp.joinWave(j.add.map(p => p.id), 'VMO 자동(게이트 통과 조건)');
  for (const p of j.add) if (!r.ids.includes(p.id)) { const b = imp.get(p.id); Object.assign(b, { autoTried: false, autoTries: Math.max(0, (b.autoTries || 1) - 1) }); imp.save(b); }
  r.done.then(res => { for (const id of r.ids) { const after = imp.get(id) || {}; if (/^(applied|planned|superseded)$/.test(after.status || '')) dropOrder(id); if (after.status === 'pending' && after.autoTried) { after.autoTried = false; imp.save(after); } if (orchEv) { try { orchEv.emit('selfcheck.autoapply', { id, ok: !!(res[id] && res[id].ok), status: after.status, wave: lv.running.length + r.ids.length, joined: true, title: String(after.title).slice(0, 140) }); } catch { } } } }).catch(e => errlog.note('orch-selfcheck', 'joinNow', e));
  return { joined: r.ids.length, running: lv.running.length + r.ids.length, why: '', cap };
}
/** BATCH JOB 동시 건수 선택을 바로 적용(2026-12-01 사용자 지시). 반환 = 사용자에게 보일 글 */
async function parNow() {
  const bt = batchM(); const imp = mod('orch-improve'); const ag = mod('orch-agent'); if (!bt || !imp) return ''; const n = bt.par(); const name = n > 1 ? `병렬 ${n}건` : '순차'; const st = bt.state(); let t = '';
  if (!st) t = `${name} 저장. 다음 BATCH JOB 부터 적용`; else if (st.phase !== 'run') t = `${name} 저장. 순차 진행 단계부터 적용`; else if (st.paused) t = `${name} 저장. BATCH JOB 이 멈춰 있어 다시 진행하면 적용`;
  else {
    const lv = imp.waveLive ? imp.waveLive() : null;
    if (applying && lv && lv.running.length > n) { const k = imp.shrinkWave(n); const left = imp.waveLive().running.length; t = `${name} 적용. ${k ? `AI 편집 전 ${k}건을 대기로 돌림. ` : ''}${left > n ? `AI 편집 중인 ${left}건이 끝난 뒤 ${n}건씩 진행` : `지금 ${left}건 진행`}`; }
    else if (applying) { const r = await autoApplyNext(false, { join: true }); t = r.joined ? `${name} 적용. ${r.joined}건을 더해 지금 ${r.running}건 진행` : lv && lv.running.length >= n ? `${name} 적용. 지금 ${lv.running.length}건 진행` : `${name} 저장. ${r.why || r.skipped || '더할 항목 없음'}. 지금 항목이 끝난 뒤 적용`; if (r.joined && r.running < n) t += r.cap && r.cap <= r.running ? '(지금 부하의 상한)' : '(같이 할 수 있는 항목 수)'; }
    else { const busy = !applyIdle(ag); /* 2026-12-10 부하 기준 안이면 사건 조치 중에도 시작 */ const c = cfg(); const L = ag && ag.aiLimit ? ag.aiLimit({ batch: true }) : null;
      if (L && L.stop) t = `${name} 저장. ${L.why}`; else if (busy) t = `${name} 저장. VMO 가 다른 일을 하고 있고 ${applyWaitWhy().replace(/^AI 가 다른 일 중, ?/, "") || "부하 기준 넘음"}. 끝난 뒤 적용`; else if (c.enabled === false || !c.selfEnabled || !c.selfAutoApply) t = `${name} 저장. 자동 반영이 꺼져 있음`;
      else { t = `${name} 적용. 다음 차례를 바로 시작`; autoApplyNext(false).catch(e => errlog.note('orch-selfcheck', 'parNow', e)); } }
  }
  if (bt.setParNote) bt.setParNote(t); say('auto', { text: `BATCH JOB 동시 건수: ${t}` }); return t;
}
/** 지금 부하에서 같이 반영할 수 있는 건수(2026-12-01 사용자 지시 동시 10건). 부하 기준을 넘으면 1, 넘지 않으면 여유 메모리로 늘림(건당 orch.batchWaveMemMB, 기본 600)
    2026-12-10 개선안 20261202174939_SELF(R346): 하한 3 → 1. 빼는 기준 = max(jobLoadMemFreeMinMB, 사용자 몫 orch.memReserveMB 기본 6144). job-runner.js 입장 기준과 같은 식 */
function waveCap(bt, running) {
  const run = Number(running) || 0;
  const st = mod('orch-state'); let n = (bt && bt.PAR_MAX) || 1, why = ''; // 2026-12-10 개선안 20261201081419_SELF_2: 시작값 = orch-batch.js PAR_MAX(R318 상한 1곳). 부하를 못 읽으면 이 값이 그대로 쓰임
  try { const l = st ? st.load() : null; const c = cfg(); const memMin = Math.max(Number(c.jobLoadMemFreeMinMB != null ? c.jobLoadMemFreeMinMB : 3072) || 0, Number(c.memReserveMB != null ? c.memReserveMB : 6144) || 0); if (!loadOk()) { n = Math.max(1, run); why = l ? `CPU ${admitCpu(l).cpu}%(${admitCpu(l).src}), 여유 메모리 ${l.memFreeMB}MB` : ''; } else if (l && batchLoose({ batch: batchRun() })) { why = `BATCH JOB 메모리 기준 없음(CPU ${admitCpu(l).cpu}%)`; } else if (l) { n = Math.max(1, (run || 1) + Math.floor((l.memFreeMB - memMin) / (Number(c.batchWaveMemMB) || 600))); why = `여유 메모리 ${l.memFreeMB}MB`; } } catch (e) { errlog.note('orch-selfcheck', 'waveCap', e); }
  if (bt && bt.setCap) bt.setCap({ n, why, ms: Date.now() }); return n;
}
/* 2026-12-10 사용자 지시 '부하가 허용하는 한 여러 작업 동시 진행. 다른 조치 진행 중이라고 대기하지 않도록'(첫째 조건 변경).
   종전 = 사건 조치 에이전트가 일하는 중이면 반영을 시작하지 않음(CPU, 메모리 안 봄. 12-10 13:29~13:34, 13:52~13:59 대기 실측).
   지금 = 에이전트가 쉬면 종전대로 시작, 일하는 중이어도 부하 기준 안(loadOk: CPU jobLoadCpuMax 미만, 여유 메모리 jobLoadMemFreeMinMB 이상)이면 같이 시작.
   끄기 = harness.json orch.applyWithAgent false(종전 동작) */
function applyIdle(ag) { let busy = true; try { busy = !!(ag && ag.status().busy); } catch { busy = true; } if (!busy) return true; if (cfg().applyWithAgent === false) return false; return loadOk(); }
function applyWaitWhy() { if (cfg().applyWithAgent === false) return 'AI 가 다른 일 중'; let t = ''; try { const st = mod('orch-state'); const l = st ? st.load() : null; t = l ? `(CPU ${admitCpu(l).cpu == null ? '미측정' : admitCpu(l).cpu + '%'}, 여유 메모리 ${l.memFreeMB}MB)` : ''; } catch { t = ''; } return `AI 가 다른 일 중, 부하 기준 넘음${t}`; }
// 2026-12-17 사용자 지시 'BATCH JOB 의 경우에는 부하 기준을 낮춰서 진행. 메모리 기준의 부하는 적용되지 않도록': o.batch 면 CPU 상한 orch.batchLoadCpuMax(기본 90, 종전 jobLoadCpuMax 80), 여유 메모리 조건 없음.
//   끄기 = harness.json orch.batchMemHold true(종전 기준)
function batchRun() { try { const b = batchM(); const st = b && b.state ? b.state() : null; return !!(st && st.phase === 'run'); } catch { return false; } }
function batchLoose(o) { return !!(o && o.batch) && cfg().batchMemHold !== true; }
function loadOk(o) { const st = mod('orch-state'); if (!st) return true; try { const l = st.load(); const c = cfg(); const loose = batchLoose(o == null ? { batch: batchRun() } : o); /* 인자 없음 = BATCH JOB 진행 중이면 BATCH JOB 기준 */ const cpuMax = loose ? Number(c.batchLoadCpuMax != null ? c.batchLoadCpuMax : 90) : Number(c.jobLoadCpuMax != null ? c.jobLoadCpuMax : 80), memMin = Number(c.jobLoadMemFreeMinMB != null ? c.jobLoadMemFreeMinMB : 3072); const cpu = admitCpu(l).cpu; return cpu != null && cpu < cpuMax && (loose || l.memFreeMB >= memMin); } catch (e) { errlog.note('orch-selfcheck', 'loadOk', e); return false; } }
// 2026-12-10 개선안 20261210014704_SELF 단계 3: 입장 판단 CPU 값 = job-runner.js admitCpu 와 같은 규칙. orch.cpuSource 'counter' = 수집 프로세스 평균(CPU_FILE),
//   기록 멈춤 = null(부하 미측정). 수집 꺼짐(ctr null)과 'oscpus' = 종전 os.cpus 2초 값
const CPU_FILE = '.vibe/orch/cpu/samples.jsonl';
function admitCpu(l) {
  if (!l) return { cpu: null, src: '미측정' };
  if (l.cpuSource === 'counter' && l.ctr) return l.ctr.stale || l.ctr.avg == null ? { cpu: null, src: `카운터 기록 멈춤(${CPU_FILE})` } : { cpu: l.ctr.avg, src: `카운터 평균 1초 값 ${l.ctr.n}개(${CPU_FILE})` };
  return { cpu: l.cpu == null ? null : l.cpu, src: 'os.cpus 2초 값' };
}
let lastSkip = null;
// 개선안 20261212193545_INC: 묶음 반영(approveWave)이 AI 자리를 못 잡은 때. 종전엔 기록 없이 되돌려 거절 횟수를 셀 수 없었음(2026-12-12 19:15~19:34 selfcheck.autoskip 0건)
let lastWaveBusy = '';
/** 묶음 반영 시작 표시를 되돌린다. autoTried, autoTries, autoMs 등은 시작 전 값(없던 키는 지움) */
function undoWaveStart(imp, wv, prevs) { for (const p of wv) { const b = imp.get(p.id); if (!b || !prevs[p.id]) continue; Object.assign(b, prevs[p.id]); for (const k of Object.keys(prevs[p.id])) if (prevs[p.id][k] === undefined) delete b[k]; imp.save(b); } }
/** 점유 id 를 BATCH JOB 대기 사유에 적고, 같은 점유 id 면 이벤트는 1번만 남긴다. 반환 = 이벤트를 남겼으면 true */
function waveBusySkip(n, owner) { const o = owner || '미확인'; const why = `AI 자리 사용 중(${o})`; bjWait(`${why}, 묶음 반영 ${n}건 자리 못 잡음`); if (lastWaveBusy === o) return false; lastWaveBusy = o; if (orchEv) { try { orchEv.emit('selfcheck.autoskip', { why, owner: o, picked: n, wave: true }); } catch { } } return true; }
let aiStopKey = null; // 2026-11-24 AI 주간 한도 멈춤 알림 1번
function noteSkip(r) { const key = `${r.skipped}|${r.waiting}`; if (!lastSkip || lastSkip.key !== key) { say('auto', { text: `자가 보완 자동 반영 건너뜀: ${r.skipped}${r.waiting ? `, 대기 ${r.waiting}건` : ''}${r.nextAt ? `, 다시 가능 ${dfmt.fmtDT(r.nextAt)}` : ''}` }); if (orchEv) { try { orchEv.emit('selfcheck.autoskip', { why: r.skipped, waiting: r.waiting, nextAt: r.nextAt }); } catch { } } } lastSkip = Object.assign({ key, at: nowLocal() }, r); return r; }
function markLoadedAll(by) { const rows = (ledger() || []).filter(r => r.status === 'open' && r.reload && r.loaded); const f = path.join(selfDir(), 'unverified.json'); const st = readJson(f, {}); for (const r of rows) st[r.key] = { status: 'confirmed', by: by || '사용자', at: nowLocal(), note: `창 로드 기록 ${dfmt.fmtDT(r.loaded)} 뒤 일괄 확인` }; writeJson(f, st); say('ledger', {}); return rows.length; }
function diagMeta() { return readJson(path.join(selfDir(), 'diag_meta.json'), {}); }

// ── 열린 일 장부 순환(개선안 20261124093730_SELF · L4 단계 원장 20261124000718_VISION 단계 3) ──
// 종전: orch-worklist.js tick 호출 0건. 새 사건이 생긴 tick 에만 진단하고, 열린 채 남은 R12 사건은 조치 기록 0건으로 남았다
//   (2026-11-24 00:00:24 result.json S13|U3|idleInc: 20261123_115110_R12_ALL 729분, _141335_R12_ALL_3 587분, _161917_R12_ALL 461분, _171236_R12_ALL 408분).
// 지금: selfLightMin(10)분마다, 새 사건이 생긴 tick 에는 바로 장부 tick 을 돌린다. 시한을 넘긴 자가진단 사건(diagIds)은 진단 1회로 묶어 넘기고 사건마다 조치 기록 1건(noteDiag)을 남긴다.
//   진단이 '에이전트 바쁨'으로 보류되면 기록하지 않는다(다음 tick 에 다시 넘김 · worklistMaxHandoff 뒤 막힘). 끄기 = harness.json orch.worklistEnabled false(종전 새 사건 반응)
let lastWorklist = 0; let wlDiagRunning = false;
function worklistM() { const w = mod('orch-worklist'); if (w && !w.ready()) w.init({ paths: getPaths }); return w; }
/** x = { now?, worklist?(시험용 모듈), diagnose?(시험용), lastDiagMs?, chainBusy? }. 반환 = orch-worklist tick 결과 + { diag, noted } */
async function worklistCycle(x) {
  x = x || {}; const c = cfg(); if (c.worklistEnabled === false) return { off: true };
  const wl = x.worklist || worklistM(); if (!wl || typeof wl.tick !== 'function') return { off: true, why: 'orch-worklist.js 없음' };
  const now = x.now || Date.now();
  const r = wl.tick({ now, lastDiagMs: x.lastDiagMs != null ? x.lastDiagMs : lastDiagMs, autoEligible, chainBusy: x.chainBusy != null ? x.chainBusy : chainBusy(), touchesRunTools, applying, diagRunning: wlDiagRunning });
  if (!r || r.off || !r.diagIds || !r.diagIds.length) return r;
  let d = null; wlDiagRunning = true;
  try { d = await (x.diagnose || diagnose)(false, { incidents: r.diagIds }); } catch (e) { errlog.note('orch-selfcheck', 'worklistCycle diagnose', e); d = { ok: false, why: e.message }; } finally { wlDiagRunning = false; }
  r.diag = d;
  if (d && d.busy) { r.noted = 0; return r; }
  const text = !d ? '결과 없음' : d.ok ? `개선안 ${d.added || 0}건 등록${d.dups ? `, 중복 ${d.dups}건 제외` : ''}` : d.skipped ? `진단 생략(${d.why || '사유 미기록'})` : `진단 실패(${d.why || (diagMeta().lastResult) || '사유 미확인'})`;
  r.noted = wl.noteDiag(r.diagIds, text, { now, ok: !!(d && d.ok === true) }); // 개선안 20261202030056_SELF: 진단 성공일 때만 progressAt 갱신
  say('worklist', { text: `열린 일 장부: 사건 ${r.diagIds.length}건 자가진단 진단에 넘김, ${text}` });
  return r;
}

// ── 재추출(개선안 20261129140131_VISION · orch-longrun.js) ──
async function longrunCycle() {
  const lr = mod('orch-longrun'); if (!lr) return null;
  try {
    lr.init(Object.assign({ paths: getPaths, notify: notifier }, opts.longrun || {})); // opts.longrun = 시험용 실행기
    const ag = mod('orch-agent'); let agentBusy = false; try { agentBusy = !!(ag && ag.status().busy); } catch { agentBusy = true; }
    const r = await lr.tick({ chainBusy: chainBusy(), agentBusy: agentBusy || applying });
    for (const x of r.checked) if (x.result !== 'skip') say('auto', { text: `재추출 뒤 확인: ${x.id} ${x.result === 'pass' ? '종결' : x.result === 'fail' ? '남은 수치 있음, 다시 진단' : '미측정'}` });
    if (r.started) say('auto', { text: '재추출 시작(임시 폴더, 반영 세션 밖)' });
    if (r.swapped) say('auto', { text: '재추출 결과를 Doc/asisfacts 로 교체함' });
    return r;
  } catch (e) { errlog.note('orch-selfcheck', 'longrunCycle', e); return null; }
}

// ── 주기 ──
let lastLight = 0, lastHeavy = 0, lastDaily = 0, lastPrune = 0;
// 2026-12-10 사용자 지시 '오류가 없는 상태에서의 자가진단은 1시간 주기로': 정기 점검 간격 = 오류 있음 orch.selfLightMin(기본 10분), 없음 orch.selfIdleMin(기본 60분).
//   오류 있음 = 앞 점검이 새 사건을 올림, 앞 점검보다 실패 수가 늘어남, 최근 selfIdleMin 안에 생긴 사건이 열림, 조치 중, 확인 필요(자동 반영 순서를 기다리는 사건 뺌) 중 하나.
//   반영 게이트(반영마다), VM 파일 변경 점검, 하루 1회 점검, 토큰 감시 간격은 그대로. 종전 10분으로 = orch.selfIdleMin 10
let lightLast = null; // { fail, prevFail, newInc }
function noteLight(res) { if (!res || !res.summary) return; lightLast = { fail: Number(res.summary.fail) || 0, prevFail: lightLast ? lightLast.fail : null, newInc: (res.newIncidents || []).length }; }
function lightErrWhy(now, c) {
  if (lightLast && lightLast.newInc) return `앞 점검 새 사건 ${lightLast.newInc}건`;
  if (lightLast && lightLast.prevFail != null && lightLast.fail > lightLast.prevFail) return `실패 ${lightLast.prevFail} → ${lightLast.fail}`;
  try { const w = mod('orch-watch'); const win = Math.max(1, Number(c.selfIdleMin != null ? c.selfIdleMin : 60)) * 60000; const hit = (w && w.list ? w.list(300) : []).find(x => x && /^(open|acting|need-user)$/.test(x.status) && !(x.handler && x.handler.by === 'autoapply') && now - (Number(x.ms) || Date.parse(x.at) || 0) < win); if (hit) return `열린 사건 ${hit.id}`; } catch (e) { errlog.note('orch-selfcheck', 'lightErrWhy', e); }
  return '';
}
/** 정기 점검 간격(분) */
function lightGapMin(c, now) { const lm = c.selfLightMin != null ? Number(c.selfLightMin) || 0 : 10; if (lightErrWhy(now, c)) return lm; return Math.max(lm, c.selfIdleMin != null ? Number(c.selfIdleMin) || 0 : 60); }
// 2026-12-02 사용자 지시 'BATCH JOB 사이, JOB 사이 불필요한 대기 없이': 실측 B20261202_110738 앞 항목 완료 → 다음 승인 65~233초(주기 60초 대기 포함). 반영이 끝나거나 BATCH JOB 단계가 바뀌면 1초 뒤 tick. 주기 타이머가 없는 시험(timer false)은 안 함
let kickT = null;
function kickSoon() { if (opts.timer === false || kickT) return; kickT = setTimeout(() => { kickT = null; tick().catch(e => errlog.note('orch-selfcheck', 'kickSoon', e)); }, 1000); if (kickT.unref) kickT.unref(); }
function batchKey() { try { const bt = batchM(); const st = bt ? bt.state() : null; return st ? `${st.id}|${st.phase}|${st.endedN || 0}` : `none|${bt && bt.reqs ? bt.reqs().length : 0}`; } catch { return ''; } }
async function tick() {
  try {
    const c = cfg(); if (c.enabled === false || !c.selfEnabled || running || applying) { if (applying) bjWait('반영 중'); else if (running) bjWait('자가진단 점검 중'); else bjWait('자가진단 꺼짐'); return; }
    { const im = mod('orch-improve'); const pr = im && im.planRelease ? im.planRelease() : null; if (pr && pr.released) say('auto', { text: `계획 기록 정리: ${pr.released} 남은 항목 ${pr.items.length}개를 ${pr.to} 이력에 적고 계획을 비움` }); } // 개선안 20261129140130_VISION: Claude 호출 없음(AI 주간 한도와 상관없이 정리)
    if (Date.now() - lastPrune >= 3600000) { lastPrune = Date.now(); try { const lr = require('./log-retention'); const r = lr.prune({ root: P().root, vibeDir: P().vibeDir }); if (r.removed.length || r.failed.length) say('auto', { text: `로그 정리(보관 ${r.keepDays}일): ${r.removed.length}개 ${(r.bytes / 1073741824).toFixed(2)}GB 지움${r.failed.length ? `, 실패 ${r.failed.length}개` : ''}` }); } catch (e) { errlog.note('orch-selfcheck', 'logRetention', e); } } // 2026-12-02 사용자 지시 '오래된 로그 지우기'(log-retention.js, 1시간마다, Claude 호출 없음)
    try { reloadBlockAsk(); } catch (e) { errlog.note('orch-selfcheck', 'reloadBlockAsk', e); } // 2026-12-05 사용자 지시: 창 다시 로드 없이는 반영이 멈춘 안이 있으면 팝업. Claude 호출 없음
    await longrunCycle(); // 개선안 20261129140131_VISION: 재추출 대기열과 실패 진단 stop 안 재확인. Claude 호출 없음, 재추출의 끝을 기다리지 않음
    // 2026-11-24 사용자 지시: AI 주간 한도 멈춤 기준 이상이면 자가진단(정기 점검, 진단 사다리, 사후 검증), 자동 보완, 반영 실패 진단을 멈춤. 작업 모니터링(orch-watch 감시, 사건)은 계속. 점검 단추로 직접 돌리는 점검은 진행
    { const ag = mod('orch-agent'); const bst = batchM() && batchM().state ? batchM().state() : null; const L = ag && ag.aiLimit ? ag.aiLimit({ batch: !!(bst && bst.phase === 'run') }) : null; if (L && L.stop) { if (L.mem) bjWait('PC 메모리 부족 멈춤'); else bjWait('AI 주간 한도 멈춤'); try { const bt = batchM(); const imp = mod('orch-improve'); if (bt && bt.closeIfDone && imp) { const r = await bt.closeIfDone({ list: propList, get: imp.get, save: imp.save, eligible: p => autoEligible(p).ok, say: text => say('auto', { text }) }); if (r && r.phase === 'closed') say('auto', { text: `AI 한도 멈춤 중 BATCH JOB ${r.id} 마무리(항목 ${r.ended}/${r.total} 끝, AI 호출 없음)` }); } } catch (e) { errlog.note('orch-selfcheck', 'closeIfDone', e); } try { const bt = batchM(); if (bt && bt.markHold) bt.markHold(L.why); } catch (e) { errlog.note('orch-selfcheck', 'markHold', e); } /* 개선안 20261216000730_INC: 멈춤 구간을 BATCH JOB 정체 시간에서 뺌 */ /* 2026-12-08 다 끝난 BATCH JOB 은 한도와 상관없이 마무리 */ if (aiStopKey !== L.pct) { aiStopKey = L.pct; say('auto', { text: `${L.why}. 자가진단, 자동 보완 멈춤(작업 모니터링, 토큰 감시 S17 은 계속)` }); }
      // 2026-12-08 사용자 승인 '토큰 보완 진행': S17 토큰 감시는 AI 를 부르지 않으므로 한도 멈춤 중에도 간격(tokWatchMin)마다 돎. 12-07 10:08 뒤로 한도 멈춤에 묶여 하루 넘게 안 돌았음(selfcheck/result.json). 실패면 사건 R12 는 올라가고 AI 진단, 보완은 한도가 내려간 뒤
      if (c0LimitS17() && s17Due() && !running && !applying) { try { await run(['S17'], 'AI 한도 멈춤 중 토큰 감시(AI 호출 없음)'); } catch (e) { errlog.note('orch-selfcheck', 's17OnStop', e); } }
      return; } if (aiStopKey != null) { aiStopKey = null; say('auto', { text: 'AI 주간 한도가 멈춤 기준 아래로 내려가 자가진단, 자동 보완 다시 시작' }); } }
    const now = Date.now(); const fp = fingerprint(); if (fp !== lastFp) { lastFp = fp; fpChangedAt = now; }
    // 2026-11-20 사용자 지적: CheckList 4화면이 01:10 부터 도는 동안 01:15:41 뒤로 점검, 진단, 자동 반영 기록이 없었다(체인이 1개라도 돌면 tick 전체를 끝냈음).
    //   체인 실행 중에도 가벼운 점검, 진단, VM 코드 자동 반영은 계속한다. 무거운 점검(시험 실행)은 부하 기준 안일 때만, 실행 중인 작업이 읽는 검증 도구 대상 개선안은 작업이 끝난 뒤 반영한다(autoApplyNext)
    try { const lg = ledgerM(); if (lg) { const lr = lg.tick(now); if (lr && (lr.falses || (lr.released && lr.released.length))) say('ledger', { text: `개입 사후 검증 ${lr.checked}건 · 오판 ${lr.falses}건${lr.released.length ? ` · 관찰 모드 해제 ${lr.released.join(', ')}` : ''}` }); } } catch (e) { errlog.note('orch-selfcheck', 'ledgerTick', e); } // 2026-11-20 개입 사후 검증
    if (!ladderRunning && !applying) { const l = ladderM(); if (l) { ladderRunning = true; l.tick().then(r => { if (r && r.ran && r.ran.length) say('ladder', { text: `진단 사다리 ${r.ran.map(x => `${x.level} ${x.key}`).join(', ')}` }); }, e => errlog.note('orch-selfcheck', 'ladderTick', e)).finally(() => { ladderRunning = false; }); } } // 2026-11-20 진단 사다리(읽기 전용 AI · 하루 상한)
    // 2026-12-02 사용자 지시 '순서 변경': 15:52 다시 로드 뒤 'VM 파일 변경' 정기 점검 192초가 끝난 15:55:56 에야 BATCH JOB 대기 3건이 시작됨.
    //   BATCH JOB 에 지금 반영할 항목이 있으면(batchYield) 정기 점검보다 자동 반영을 먼저 부름. 반영 전, 뒤 게이트가 S1, S2, S4 를 따로 잼. 정기 점검은 반영할 항목이 없는 주기에 돎
    // 2026-12-10 사용자 지시 'AI 작업이 이어지는 동안 배치 점검이 밀리는 구조': 실행 단계(run) BATCH JOB 점검은 AI 를 부르지 않으므로 AI 가 다른 일 중이어도 주기마다 돎(종전 = 자동 반영 차례에서 AI 가 비었을 때만. 12-10 00:08 다시 로드 뒤 24분 동안 0번).
    //   하는 일 = 목록 정리(다시 세운 안, 다단계 하위 안 넣기, 보류 풀기), 실패 안 재시도 표시, 끝난 항목 세기, 다 끝났으면 마무리. 다음 BATCH JOB 시작(범위 확정, 플랜 = AI)은 하지 않음(chainNext false)
    if (!applying) { try { const bt = batchM(); const st0 = bt ? bt.state() : null; const imp0 = mod('orch-improve'); if (bt && imp0 && st0 && st0.phase === 'run' && Date.now() - lastBatchBook >= 50000) { lastBatchBook = Date.now(); await bt.tick({ list: propList, get: imp0.get, save: imp0.save, eligible: p => autoEligible(p).ok, agent: null, chainNext: false, say: text => say('auto', { text }) }); } } catch (e) { errlog.note('orch-selfcheck', 'batchBook', e); } }
    { const ag0 = mod('orch-agent'); if (ag0 && ag0.kick && !batchYield('inc_R12')) ag0.kick(); } // 2026-12-02 BATCH JOB 뒤로 미룬 R12 사건 조치를 BATCH JOB 이 없으면 다시 꺼냄
    if (c.selfAutoApply && !applying && batchYield('selfcheck')) { const ag = mod('orch-agent'); const idle = applyIdle(ag); if (idle) { const k0 = batchKey(); if (c.selfRepairEnabled) { const rp = await repairFailedNext(false); if (rp && rp.id) { kickSoon(); return; } } const a = await autoApplyNext(false); if ((a && a.id && !a.busy) || batchKey() !== k0) kickSoon(); if (a && a.id) return; } } // 2026-12-02 'BATCH JOB 내 JOB 사이 대기 없이': 반영이 끝나거나 BATCH JOB 단계가 바뀌면 다음 주기(60초)를 기다리지 않고 1초 뒤
    const busy = chainBusy(); const heavyOk = !busy || loadOk();
    let res = null;
    if (heavyOk && ((fp !== fpChecked && now - fpChangedAt >= c.selfSettleSec * 1000) || now - lastHeavy >= c.selfHeavyHours * 3600000)) res = await heavyRun(now, fp); // 개선안 20261201065647_REVIEW: 게이트가 같은 지문으로 통과시킨 시험(S2)은 다시 돌지 않음
    else if (heavyOk && now - fpChangedAt >= c.selfSettleSec * 1000 && await s2HoldDue(now)) res = await run(['S2'], '다른 작업이 끝난 파일 다시 시험'); // 개선안 20261211115850_INC
    else if (now - lastLight >= lightGapMin(c, now) * 60000) { lastLight = now; res = await run(fp !== fpChecked ? LIGHT.filter(x => x !== 'S3') : 'light', '정기'); } // 2026-11-19 VM 파일이 바뀌고 무거운 점검 전이면 S3 를 뺀다. 수정 중인 파일을 설치본 차이로 판정하면 파일마다 사건 R12 와 진단 호출이 생긴다(22:05:27 실측 4건). S3 는 selfSettleSec 뒤 무거운 점검에서 S1, S2, S4 와 같은 지문으로 판정한다
    noteLight(res); // 2026-12-10 정기 점검 간격 판정 자료(새 사건, 실패 수)
    if (now - lastDaily >= 24 * 3600000) { lastDaily = now; const hist = mod('orch-history'); if (hist && c.historyEnabled !== false) { try { await hist.collect(); } catch (e) { errlog.note('orch-selfcheck', 'history.collect', e); } } await run(['S10', 'S6', 'S9'], '하루 1회'); }
    const m = diagMeta(); const dueDaily = now - (m.lastMs || 0) >= c.selfDiagEveryHours * 3600000;
    const wlOn = c.worklistEnabled !== false; // 장부가 켜져 있으면 새 사건 진단도 장부가 맡는다(같은 사건 진단 2번 방지)
    if (wlOn && (now - lastWorklist >= c.selfLightMin * 60000 || (res && res.newIncidents && res.newIncidents.length))) { lastWorklist = now; try { await worklistCycle({ now }); } catch (e) { errlog.note('orch-selfcheck', 'worklistCycle', e); } }
    if (!c.selfAutoApply) bjWait('자동 반영 꺼짐'); else if (applying) bjWait('반영 중');
    if (c.selfAutoApply && !applying) { const ag = mod('orch-agent'); const idle = applyIdle(ag); if (!idle) bjWait(applyWaitWhy()); if (idle) { if (c.selfRepairEnabled) { const rp = await repairFailedNext(false); if (rp && rp.id) return; } const a = await autoApplyNext(false); if (a && a.id) return; } } // 반영 실패 진단을 먼저 한다(고친 안이 바로 다음 tick 에 반영되게)
    // 2026-11-26 S16 검사기 판정 결함 진단(새로 생기거나 늘어난 항목 · 간격 checkerDiagGapHours) → 자가진단 개선안(자동 반영 대상)
    if (c.checkerScanEnabled !== false) { try { const cs = mod('orch-checkerscan'); if (cs) { if (!cs.ready()) cs.init({ paths: getPaths }); const d = await cs.maybeDiagnose({ agent: mod('orch-agent'), imp: mod('orch-improve'), cfg: c, notify: notifier }); if (d && d.added) say('diag', { text: `검사기 판정 결함 진단: 개선안 ${d.added}건` }); } } catch (e) { errlog.note('orch-selfcheck', 'checkerscan', e); } }
    if (res && ((!wlOn && c.selfDiagOnFail && res.newIncidents && res.newIncidents.length && now - lastDiagMs >= c.selfDiagGapMin * 60000) || (dueDaily && (res.summary.fail || res.summary.warn)))) await diagnose(false);
  } catch (e) { errlog.note('orch-selfcheck', 'tick', e); }
}

/** VMO 가 다시 시작할 때 '승인' · '반영 중'으로 남은 안을 정리한다(VS Code 창 다시 로드로 반영이 끊긴 경우).
 *   Claude 반영 시작 전이었으면 다시 대기 · 반영 도중이었으면 반영 실패(중단됨)로 바꿔 실패 자동 해결이 진단하게 한다(2026-11-20 실측: 00:30:17 승인 → 00:30:57 창 로드로 '승인' 상태로 굳음) */
function recoverStale() {
  const imp = mod('orch-improve'); if (!imp) return 0; let n = 0; const back = [];
  for (const p of propList()) {
    // 2026-12-03 사용자 지적 '반영 전 점검 28분째': 13:20:40~45 병렬 9건을 고르고(autoTried, autoMs 저장) 반영 전 게이트 중 13:21:42 창 다시 로드.
    //   approved 전이라 아래 정리에서 빠져 pending + autoTried 로 남음 → 자동 반영 대기(pend0)에서 영영 빠지고 화면은 '반영 전 점검' 시간만 늘어남.
    //   VMO 시작 때 pending + autoTried = 앞 프로세스가 고르다 끊긴 안(이 프로세스는 아직 고른 안이 없음) → 시도로 세지 않고 다시 대기
    if (p.status === 'pending' && p.autoTried) { const cur = imp.get(p.id); if (!cur) continue; cur.autoTried = false; cur.autoTries = Math.max(0, (Number(cur.autoTries) || 1) - 1); (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: '반영 전 점검 중 VMO 가 다시 시작됨(창 다시 로드). 시도로 세지 않고 다시 대기' }); imp.save(cur); back.push(p.id); n++; continue; }
    if (!/^(approved|applying)$/.test(p.status)) continue;
    const h = p.history || []; const lastApprove = h.map(x => String(x.what || '')).lastIndexOf('승인'); const started = h.slice(lastApprove + 1).some(x => /^반영 시작/.test(String(x.what || '')));
    const cur = imp.get(p.id); if (!cur) continue; cur.history = cur.history || []; back.push(p.id);
    // 개선안 20261212172630_SELF: 반영 시작 전 끊긴 안도 holdBack 으로 대기. applyBy 가 사람이면 approvedWait 로 사람 승인을 되살림
    if (!started) { imp.holdBack(cur, '', { why: '반영 시작 전 창 다시 로드로 끊김', logWhat: '반영 시작 전에 VMO 가 다시 시작됨(창 다시 로드). 다시 대기' }); n++; continue; }
    else { imp.save(cur); let rr = null; try { rr = imp.recoverInterrupted ? imp.recoverInterrupted(p.id) : null; } catch (ex) { errlog.note('orch-selfcheck', 'recoverInterrupted', ex); } if (!rr) { const c2 = imp.get(p.id); c2.status = 'apply-failed'; c2.interrupted = true; c2.history.push({ at: nowLocal(), by: 'VMO', what: '반영 실패. 반영 도중 VMO 가 다시 시작됨(창 다시 로드). 되돌리기 실패, 실패 원인 진단이 확인함' }); imp.save(c2); } n++; continue; } // 2026-11-20: 끊긴 반영 = AI 편집 되돌리고 다시 대기(실패로 세지 않음)
    imp.save(cur); n++;
  }
  // 2026-12-03 사용자 지시: 반영 자리는 한 번에 1건 또는 묶음 1개라 같이 끊긴 안 = 같이 돌던 묶음. 다시 대기가 된 안에 같은 표시(resumeWave)를 남겨 autoApplyNext 가 같이 다시 시작
  if (back.length >= 2) { const key = `R${Date.now()}`; for (const id of back) { const c = imp.get(id); if (c && c.status === 'pending') { c.resumeWave = key; imp.save(c); } } }
  // 개선안 20261210125021_VISION 단계 1: 창 다시 로드로 끊긴 반영을 apply.cut 으로 남김(stage = check 반영 전 점검 중, wait 반영 시작 전, claude 반영 도중). U3 가 끊긴 반영을 점유 기록에 셈
  if (orchEv && back.length) { for (const id of back) { const c = imp.get(id) || {}; const h = (c.history || []).slice(-1)[0] || {}; const w = String(h.what || ''); try { orchEv.emit('apply.cut', { id, stage: /^반영 전 점검/.test(w) ? 'check' : /^반영 시작 전/.test(w) ? 'wait' : 'claude', status: c.status || '' }); } catch { } } }
  return n;
}
/** 여유 메모리만 보는 부하 판정(창 다시 로드 뒤 같이 다시 시작하는 묶음용) */
function memOk() { const st = mod('orch-state'); if (!st) return true; try { const c = cfg(); const memMin = Number(c.jobLoadMemFreeMinMB != null ? c.jobLoadMemFreeMinMB : 3072); return st.load().memFreeMB >= memMin; } catch (e) { errlog.note('orch-selfcheck', 'memOk', e); return false; } }
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function status() { const r = result(); return { running: !!running, runSince: running ? runSince : '', runWhy: running ? runWhy : '', gateRun: !!running && gateBg(runWhy), applying, applyIds: applying ? applyIds.slice() : [], autoSkip: lastSkip, result: r, engine: engineBoard(r), diag: diagMeta(), names: NAMES, cfg: (() => { const c = cfg(); return { selfEnabled: c.selfEnabled, selfAutoSync: c.selfAutoSync, selfLightMin: c.selfLightMin, selfAutoApply: c.selfAutoApply, selfAutoApplyMaxPerDay: c.selfAutoApplyMaxPerDay }; })() }; }
/** o = { paths: () => p, notify?: fn(text), vmDir?, extDir?, incidents?: false, autoSync?: false, inventory?: false, docStyle?: false, timer?: false } */
function init(o) {
  getPaths = o.paths; opts = o || {}; notifier = o.notify || null;
  if (reloadGate) { reloadGate.dispose(); reloadGate = null; } // o.busy · o.subscribeChainEnd · o.notifyReload = 창 다시 로드 알림 게이트(개선안 20261122130655_REVIEW_2)
  if (typeof o.busy === 'function' && typeof o.notifyReload === 'function') reloadGate = makeReloadGate({ busy: o.busy, subscribe: typeof o.subscribeChainEnd === 'function' ? o.subscribeChainEnd : (fn => { const iv = setInterval(fn, 60000); if (iv.unref) iv.unref(); return () => clearInterval(iv); }), notify: o.notifyReload });
  if (started) return; started = true; initMs = Date.now();
  try { fs.mkdirSync(selfDir(), { recursive: true }); } catch { }
  if (o.timer !== false) { try { const n = recoverStale(); if (n) say('auto', { text: `끊긴 반영 ${n}건 정리` }); } catch (e) { errlog.note('orch-selfcheck', 'recoverStale', e); } }
  const r = result(); fpChecked = r.fp || ''; lastFp = fingerprint(); fpChangedAt = Date.now() - 3600000; lastHeavy = r.ms && r.ran && r.ran.includes('S2') ? r.ms : 0; lastDaily = (readJson(path.join(selfDir(), 'daily.json'), {}).ms) || 0;
  // 2026-12-11 사용자 지시: BATCH JOB 진행 중에만 Windows 깨어 있기 요청(orch-awake.js), 끝남, 멈춤, 창 닫힘이면 해제
  if (o.timer !== false) { try { require('./orch-awake').init({ cfg, state: () => { const b = batchM(); return b ? b.state() : null; }, aiStop: () => { const ag = mod('orch-agent'); const L = ag && ag.aiLimit ? ag.aiLimit() : null; return !!(L && L.stop); }, onChange: w => say('auto', { text: w.on ? `Windows 깨어 있기 요청 걸음: ${w.why}` : `Windows 깨어 있기 요청 해제: ${w.why}` }) }); } catch (e) { errlog.note('orch-selfcheck', 'awakeInit', e); } }
  savedDaily = lastDaily;
  try { loadPeriod(); } catch (e) { errlog.note('orch-selfcheck', 'loadPeriod', e); } // 개선안 20261213170848_SELF(R583)
  if (o.timer !== false) { timer = setInterval(() => { tick().then(saveTimes); }, 60000); setTimeout(() => tick().then(saveTimes), 45000); }
}
// 2026-12-16 R595: daily.json 은 lastDaily 가 마지막 저장값과 다를 때만 저장함(1분마다 같은 값 다시 쓰지 않음)
let savedDaily = 0;
function saveDaily(file) { if (!lastDaily || lastDaily === savedDaily) return false; writeJson(file || path.join(selfDir(), 'daily.json'), { ms: lastDaily }); savedDaily = lastDaily; return true; }
function _setDaily(v, saved) { lastDaily = v; if (saved !== undefined) savedDaily = saved; }
// 개선안 20261213170848_SELF(R583): 정기, 무거운 점검 시각과 lightLast 를 selfcheck/period.json 에 남기고 init 에서 되살림. 창 다시 로드 뒤에도 정기 점검 간격(10분, 60분)을 지킴. 시각이 없거나 미래면 0. 값이 바뀐 때만 저장(R595)
let savedPeriod = '';
function periodFile() { return path.join(selfDir(), 'period.json'); }
function periodVal() { return { light: lastLight || 0, heavy: lastHeavy || 0, lightLast }; }
function savePeriod(file) { const v = periodVal(); const s = JSON.stringify(v); if (s === savedPeriod || (!v.light && !v.heavy && !v.lightLast)) return false; writeJson(file || periodFile(), v); savedPeriod = s; return true; }
function loadPeriod(file, now) {
  const d = readJson(file || periodFile(), {}) || {}; const t = Number(now) || Date.now();
  const okMs = v => { const n = Number(v) || 0; return n > 0 && n <= t ? n : 0; };
  lastLight = okMs(d.light); lastHeavy = Math.max(Number(lastHeavy) || 0, okMs(d.heavy));
  const L = d.lightLast; lightLast = L && typeof L === 'object' ? { fail: Number(L.fail) || 0, prevFail: L.prevFail == null ? null : Number(L.prevFail) || 0, newInc: Number(L.newInc) || 0 } : null;
  savedPeriod = JSON.stringify(periodVal()); return periodVal();
}
function saveTimes() { try { saveDaily(); } catch (e) { errlog.note('orch-selfcheck', 'saveDaily', e); } try { savePeriod(); } catch (e) { errlog.note('orch-selfcheck', 'savePeriod', e); } }
function dispose() { try { require('./orch-awake').dispose(); } catch (e) { errlog.note('orch-selfcheck', 'awakeDispose', e); } if (timer) { clearInterval(timer); timer = null; } if (reloadGate) { reloadGate.dispose(); reloadGate = null; } started = false; }

module.exports = { coldLoadWait, GEN_VERIFY_RULE,_mod: mod, _syncIncidents: syncIncidents, _sameSampleGone: sameSampleGone, _hostBlockScan: hostBlockScan, HB_KEY, _knownInput: knownInput, _saveDaily: saveDaily, _setDaily, _savePeriod: savePeriod, _loadPeriod: loadPeriod, _period: periodVal,extRerunPlan,extKeyPath, s2ExtPatch, _extFp: extFp,_s2StopWhy: s2StopWhy, _depsFile: depsFile, _failSig: failSig, sameCauseAfter, _failKeys: failKeys,missingCalls, _exportNames: exportNames, _depCalls: depCalls, _s2HoldDue: s2HoldDue, _s2HoldFile: s2HoldFile, flakyNote, flakyItems, _flakyFile: flakyFile, _s2Pass: s2Pass, _s2: s2, _isGateWhy: isGateWhy, _gateBg: gateBg, _shLow: (c, a, o) => { lowPri = true; try { return sh(c, a, o); } finally { lowPri = false; } }, _sh: sh, _lightGapMin: lightGapMin, _noteLight: noteLight, _lightErrWhy: lightErrWhy, _waveCap: waveCap, _holdMark: holdMark, _propList: propList,_knownList: knownList, _gateApplyingIds: gateApplyingIds, admitCpu, CPU_FILE, loadOk, _runCheck: runCheck, _runLocal: runLocal, _s13Scan: s13Scan, ENGINE_CHECKS, ENGINE_LOCAL,_selfcheckEv: selfcheckEv, _waitQuiet: waitQuiet, _bakKeep: bakKeep, _s17Due: s17Due,_heavyRun: heavyRun,reloadBlockAsk, allowSession, denyKeys, DENY_DEF, asisPrefix, pathWords, projBases, projRoots, AUTO_ROOTS_DEF: AUTO_ROOTS, isAsisPath, _busyFilesOnce: busyFilesOnce, _sweepHumanStops: sweepHumanStops, repairPrompt, noHuman, _waitForOf: waitForOf, _blockersOf: blockersOf, _isBlocked: isBlocked, WAIT_FOR_MS, _lastEndOf: lastEndOf, _depWait: depWait, startable, batchYield, parNow, gateBase, batchX, batchM,newFileTarget: pt.newFileTarget, s6Items, realRunState, realRunItem, _realRunScan: realRunScan, reloadWaitItem, engineState, engGate, engTargets, invBad, regOnly, autoRegistry, preflight, sessionOnly, SESSION_NOTE, MODE_NOTE, modeBlocked, deleteNoCopy, _claimedNow: claimedNow, _s6Group: s6Group, _screenOnly: screenOnly, approvalNote, fePages, feGate, init, dispose, on, run, gate, rerunTests, gateSpec, longrunCycle, worklistCycle, styleCount, styleTargets, result, status, tick, diagnose, diagPrompt, repairPrompt, diagMeta, ledger, markUnverified, markLoadedAll, autoEligible, touchesRunTools, HOLD_NOTE, applyOrder, applyQueue, pushBack, dropOrder, autoApplyNext, autoDelete, repairFailedNext, recoverStale, syncInstalled, diffInstalled, fingerprint, extFp, s2Reusable, hotReload, hotLoaded, staleHot, makeReloadGate, applySynced, engineGen, _scanBusy: scanBusy, HOT_MODULES, HOT_REINIT, NAMES, DEF, LIGHT, HEAVY, _s10Prev: s10Prev };
