// orch-proptarget.js: 개선안 대상 경로 정리와 새 파일, 삭제 판정(개선안 20261130114449_SELF)
//   종전 = 경로 정리 식과 삭제 판정이 orch-selfcheck.js, orch-improve.js, orch-batch.js 에 따로 있음
//   개선안 칸 newFiles(새로 만들 파일), deletes(지울 파일)를 먼저 봄. deletes 칸이 없는 옛 안만 종전 글자 판정을 씀
//   개선안 20261218041956_INC: deletes 0건 = 지우는 안 아님(종전 = 0건을 칸 없음으로 보아 제목 글자로 판정)
//   개선안 20261218042811_SELF: 양식 뜻 1줄에 '지우는 안은 deletes 에 지울 경로를 적어야 삭제로 판정함' 추가(빈 배열 그대로 두면 지우는 안으로 보지 않음)
//   모듈 안 상태 없음
'use strict';
const fs = require('fs');
const path = require('path');

/** 결과 JSON 양식에 넣는 뜻 1줄 */
const FIELDS_RULE = 'newFiles = targets 중 새로 만들 파일 경로, deletes = targets 중 지울 파일 경로. 없으면 빈 배열. 지우는 안은 deletes 에 지울 경로를 적어야 삭제로 판정함(빈 배열이면 지우는 안으로 보지 않음).';
const fwd = t => String(t == null ? '' : t).split(String.fromCharCode(92)).join('/').trim();
const TAIL_PAREN = /\s*\([^)]*\)\s*$/;
/** 경로 정리: 역슬래시, 끝 괄호, 앞 ./ 제거 */
const norm = t => fwd(t).replace(TAIL_PAREN, '').trim().replace(/^\.\//, '');
/** 끝 괄호 속 '신규', '새 파일' = 새 파일 표시 */
const newTag = t => { const m = TAIL_PAREN.exec(fwd(t)); return !!m && /신규|새 파일/.test(m[0]); };
const key = t => norm(t).replace(/\/+$/, '').toLowerCase(); // 비교용: 끝 / 와 대소문자를 보지 않음
const uniq = a => { const s = new Set(); return a.filter(x => { const k = key(x); if (!k || s.has(k)) return false; s.add(k); return true; }); };
// 개선안 20261205140647_SELF: 폴더 대상. 종전 = 폴더 경로를 파일 1개로 보아 복원 때 unlink 실패, 폴더 안 파일은 대상 밖 변경으로 적힘
/** 폴더 대상인가: 끝이 / 이거나 root 아래에 이미 있는 폴더 */
function isDirTarget(t, root) { const n = norm(t); if (!n) return false; if (n.endsWith('/')) return true; if (!root) return false; try { return fs.statSync(path.resolve(root, n)).isDirectory(); } catch { return false; } }
/** 파일 f 가 폴더 dir 아래에 있는가(대소문자 안 봄, 폴더 자신은 아님) */
const under = (dir, f) => { const d = key(dir); return !!d && fwd(f).replace(/^\.\//, '').toLowerCase().startsWith(d + '/'); };
const WALK_SKIP = new Set(['.git', 'node_modules', '__pycache__']);
/** 폴더 안 파일 목록(저장소 기준 경로). 사본 파일(.bak_)과 생성물, WALK_SKIP 폴더는 뺌. max 개를 넘으면 null */
function dirFiles(root, dir, max) {
  const out = []; const top = norm(dir).replace(/\/+$/, ''); const st = [top];
  while (st.length) {
    const d = st.pop(); let es = []; try { es = fs.readdirSync(path.join(root, d), { withFileTypes: true }); } catch { continue; }
    for (const e of es) {
      const r = `${d}/${e.name}`; if (/\.bak_/.test(e.name) || isGen(r)) continue;
      if (e.isDirectory()) { if (!WALK_SKIP.has(e.name)) st.push(r); } else if (e.isFile()) { out.push(r); if (max && out.length > max) return null; }
    }
  }
  return out.sort();
}
/** 정리한 대상 목록 */
const targets = pr => ((pr && pr.targets) || []).map(norm).filter(Boolean);
/** 새 파일 목록 = newFiles 칸 + 대상 끝 괄호의 신규 표시 */
const newFiles = pr => uniq([...(Array.isArray(pr && pr.newFiles) ? pr.newFiles.map(norm) : []), ...((pr && pr.targets) || []).filter(newTag).map(norm)]);
const DEL_KEYS = ['deletes', 'delete', 'remove', 'removeFiles'];
/** 삭제 칸의 경로 목록(옛 칸 이름 delete, remove, removeFiles 포함) */
const deletes = pr => uniq(DEL_KEYS.flatMap(k => { const v = pr && pr[k]; return Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []; }).map(norm));
const has = (list, t) => { const k = key(t); return list.some(x => key(x) === k); };

// 생성물(로그, 스냅샷, 백업). 개선안 20261126223019_SELF: 삭제 안의 생성물 대상은 반영 전 사본을 만들지 않음
// 개선안 20261217230707_SELF: FE, BE 폴더 이름 = 선택한 프로젝트 vibe/project.json paths.fe, paths.be(종전 = nscm 글자 고정).
//   root 에 project.json 이 없으면 vibe-ctx projectRoot()(VIBE_PROJECT 먼저), 그다음 저장소 루트. 끝내 값이 없으면 빈 값이라 FE, BE 경로를 잡지 않음
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DIRS_CACHE = new Map();
const cleanDir = v => (typeof v === 'string' ? fwd(v).replace(/^\.\//, '').replace(/\/+$/, '') : '');
function projDirs(root) {
  const k = String(root || ''); if (DIRS_CACHE.has(k)) return DIRS_CACHE.get(k);
  let vc = null; try { vc = require('./vibe-ctx'); } catch { vc = null; }
  const tries = [root]; try { if (vc && vc.projectRoot) tries.push(vc.projectRoot()); } catch { /* 프로젝트 루트 해석 실패 = 저장소 루트로 */ } tries.push(REPO_ROOT);
  let out = { fe: '', be: '' };
  for (const r of tries) {
    if (!r) continue; let pj = null; try { pj = vc ? vc.loadProject(r) : null; } catch { pj = null; }
    const pp = pj && !pj.error && pj.data && pj.data.paths; if (pp && typeof pp === 'object') { out = { fe: cleanDir(pp.fe), be: cleanDir(pp.be) }; break; }
  }
  DIRS_CACHE.set(k, out); return out;
}
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** FE, BE 폴더 이름의 정규식 갈래('a|b'). which = 'fe' | 'be' 면 그 하나. 값이 없으면 어떤 글자와도 맞지 않는 갈래 */
function feBeAlt(root, which) { const d = projDirs(root); const xs = (which ? [d[which]] : [d.fe, d.be]).filter(Boolean).map(reEsc); return xs.length ? xs.join('|') : '(?!)'; }
const genFiles = root => [new RegExp(`^(?:\\.vibe|${feBeAlt(root, 'be')})\\/logs\\/(?:[^/]+\\/)*[^/]+\\.log(?:\\.bak_[^/]*)?$`, 'i'), /^\.vibe\/orch\/snap\//, /\.bak_\d{8}[^/]*$/];
const GEN_FILE = genFiles();
const isGen = t => genFiles().some(re => re.test(t));
// 2026-11-21 개선안 20261121000933_SELF 사고: 제목의 '근거 삭제로 표시', '로그' 낱말만으로 코드 수정 안이 삭제 승인 대기로 11시간 멈춤 → 제목이 대상 파일 이름을 들어야 삭제 안
// S-Z 15차(2026-11-27) 20261126223020_SELF_2: 제목이 묶음 표기라도 대상이 전부 생성물이면 삭제 안
const namesTarget = (pr, ts) => { const title = String(pr.title || ''); return ts.some(t => { const b = t.replace(/\/$/, '').split('/').pop(); return b && title.includes(b); }); };
// 개선안 20261218041956_INC: 제목의 '인덱스 삭제 금지' 같은 부정 문구로 지시 반영 안(20261217065010_SELF, 065009_SELF)이 지우는 안이 되어 BATCH JOB B20261218_030231 이 창 다시 로드 대기로 멈춤
//   deletes 칸이 배열이면 그 칸만 봄(0건 = 지우는 안 아님). 칸 없는 옛 안의 제목 판정은 부정 문구를 지운 제목으로 함
const NEG_DEL = /(?:삭제|지움|지우기|delete|remove)\s*(?:금지|하지\s*않|않|없음|안\s*함)/gi;
const delTitle = pr => String((pr && pr.title) || '').replace(NEG_DEL, ' ');
const hasDelField = pr => !!pr && Array.isArray(pr.deletes);
/** 종전 글자 판정(삭제 칸이 없는 안) */
const titleDelete = (pr, ts) => /삭제|지움|delete|remove/i.test(delTitle(pr)) && (namesTarget(pr, ts) || (ts.length > 0 && ts.every(isGen)));
/** 삭제 안인가: deletes 칸이 배열이면 1건 이상일 때만 참, 칸이 없으면 옛 칸 이름이나 종전 글자 판정 */
function isDelete(pr) { if (!pr) return false; if (hasDelField(pr)) return deletes(pr).length > 0; return deletes(pr).length > 0 || titleDelete(pr, targets(pr)); }
const genTitle = pr => { const t = delTitle(pr); return /삭제|지움|delete|remove file/i.test(t) && /파일|로그|폴더|백업|스냅샷|file|log|backup/i.test(t); };
/** 대상 전부를 지우는 안인가(생성물 삭제 판정용). deletes 칸이 있으면 대상이 모두 들어 있을 때만 참, 빈 칸이면 거짓, 칸이 없으면 종전 제목 판정 */
function deletesAll(pr) { const d = deletes(pr); if (d.length) return targets(pr).every(t => has(d, t)); return hasDelField(pr) ? false : genTitle(pr); }
/** 삭제 안이면 사본을 뺄 생성물 대상 경로. deletes 칸이 있으면 그 안의 생성물만 */
function noCopy(pr) {
  if (!isDelete(pr)) return []; const d = deletes(pr);
  return targets(pr).filter(t => isGen(t) && (!d.length || has(d, t)));
}

// S-Z 27차(2026-11-29): '(신규)' 표시 없이 적은 새 파일(20261128200410·200411_VISION, 20261129210405·210406_VISION). 없는 대상이 새 파일이라는 근거가 있을 때만 통과
//   근거 1 = title, before_after, verify 에서 그 파일 이름 바로 뒤 '신규, 새 파일, 새로 만, 추가, 생성, 반영 전 파일 없음' 또는 바로 앞 '신규, 새 파일'. 'x.js 에 추가', 'x.js 추가 3행' 은 있는 파일을 고치는 말이라 근거 아님. 글에 경로가 있으면 대상 경로와 같아야 함
//   근거 2 = tools/VibeManager/test/t_*.js 이고 같은 안의 다른 대상이 있음. 있는 시험 파일과 이름이 글자 2개 이하로 다르면 오타로 보고 막음
//   둘 다 상위 폴더가 있어야 함. 근거가 없으면 종전대로 retarget
const NEW_AFTER = /^[)\]'"`’”]*\s*(?:을|를|이|가)?\s*(?:\((?:신규|새 파일|추가)[^)]*\)|신규|새 파일|새로 만|추가(?!\s*(?:\d|행|줄|건|시험|항목))|생성(?!물)|반영 전 파일 없음)/;
const NEW_BEFORE = /(?:신규|새 파일|새로 만드는)\s*[('"`‘“]*$/;
function editDist2(a, b) { // 편집 거리(2 초과면 3)
  if (Math.abs(a.length - b.length) > 2) return 3; let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return Math.min(prev[b.length], 3);
}
/** n = 정리된 대상 경로(저장소에 없음), ts = 같은 안의 대상 목록. 반환 true = 새로 만들 파일 */
// 2026-12-10 사용자 지시 '반영 전 확인이 새로 만들 파일을 없음으로 실패 처리': 새 파일이 새 폴더 안이면(tools/Gen/pkg_perf_bench.py, 20261209232854_SELF) 상위 폴더가 없어 newFiles 가 버려지고 준비 확인이 '대상 파일 없음'으로 실패함
//   newFiles 로 적은 경로만: 상위 폴더가 있거나, 맨 앞 폴더(tools, Doc 등)가 있으면 새 파일 자리로 봄. 맨 앞 폴더부터 없는 경로(no/such/c.js, CORE/…)는 종전처럼 버림
const dirOk = (root, n) => { const there = p => { try { return fs.existsSync(path.join(root, p)); } catch { return false; } }; const d = path.posix.dirname(n); if (there(d)) return true; const seg = n.split('/'); return seg.length >= 3 && !!seg[0] && there(seg[0]); };
function newFileTarget(pr, n, ts, root) {
  const there = p => { try { return fs.existsSync(path.join(root, p)); } catch { return false; } };
  if (n.includes('..') || !there(path.posix.dirname(n))) return false; // 글 근거만 있는 새 파일은 상위 폴더가 있어야 함(tools/Harnes 오타 폴더 막음). 새 폴더 허용은 newFiles 로 적은 것만(dirOk)
  const low = n.toLowerCase(); const b = low.split('/').pop();
  for (const f of ['title', 'before_after', 'verify']) {
    const s = String(pr[f] || '').split(String.fromCharCode(92)).join('/'); const sl = s.toLowerCase();
    for (let i = sl.indexOf(b); i >= 0; i = sl.indexOf(b, i + 1)) {
      const pre = (/[\w./-]*$/.exec(sl.slice(0, i)) || [''])[0].replace(/^\.\//, ''); // 이름 앞에 붙은 경로
      if (pre && !pre.endsWith('/')) continue; // 다른 파일 이름의 일부
      if (/^[\w-]/.test(sl.slice(i + b.length)) || (pre && !(low === pre + b || low.endsWith('/' + pre + b)))) continue;
      if (NEW_AFTER.test(s.slice(i + b.length)) || NEW_BEFORE.test(s.slice(0, i - pre.length))) return true;
    }
  }
  if (!/^tools\/VibeManager\/test\/t_[\w.-]+\.js$/.test(n) || !ts.some(t => t !== n && there(t))) return false;
  let sib = []; try { sib = fs.readdirSync(path.join(root, path.posix.dirname(n))).filter(x => /^t_.*\.js$/.test(x)); } catch { return false; }
  return !sib.some(x => editDist2(x.toLowerCase(), b) <= 2);
}
// 2026-12-03 사용자 지시 '사람 승인이 필요한 부분도 권장안으로 처리': 저장소 밖 대상(%TEMP%/…, C:/…)은 환경변수를 풀어 실제 경로로 있는지 봄(종전 = 저장소 기준으로 붙여 늘 '없음', 20261202155729_SELF)
const envAbs = t => { const s = String(t || '').replace(/\s*\(.*$/, '').trim().replace(/%([A-Za-z_]\w*)%/g, (m, k) => process.env[k] || process.env[k.toUpperCase()] || m); return /^[A-Za-z]:[\\/]/.test(s) ? s : ''; };
/** 저장소에 없고 새 파일로 볼 근거도 없는 대상(정리된 경로). .vibe 아래와 빈칸 있는 이름(DB 객체 등)은 보지 않음 */
// 개선안 20261213054324_SELF(R566): 저장소 밖 대상도 새 파일 표시(newFiles, 끝 '(신규)')를 파일 유무보다 먼저 봄. fields() 가 절대 경로 newFiles 를 버리므로 '(신규)' 표시로도 통과. 표시 없는 없는 파일은 종전대로 실패
function missing(pr, root) {
  const ts = targets(pr); const nf = newFiles(pr); const base = t => t.split('/').pop().toLowerCase();
  const newMark = t => /신규|새 파일|new\b/i.test(t) || (() => { const b = base(norm(t)); const ba = String(pr.before_after || '').toLowerCase(); if (!b) return false; let i = ba.indexOf(b); while (i >= 0) { if (/신규|새로 만듦|새 파일/.test(ba.slice(i + b.length, i + b.length + 24))) return true; i = ba.indexOf(b, i + 1); } return false; })();
  return ((pr && pr.targets) || []).map(String).filter(t => { const ab = envAbs(t); if (ab) { if (has(nf, norm(t)) || newMark(t)) return false; try { return !fs.existsSync(ab); } catch { return true; } } const n = norm(t); if (!n || /^\.vibe\//.test(n) || has(nf, n) || newMark(t) || /\s/.test(n)) return false; try { return !fs.existsSync(path.join(root, n)) && !newFileTarget(pr, n, ts, root); } catch { return false; } }).map(norm);
}
/** 등록할 때 저장할 칸. newFiles = 저장소에 없고 상위 폴더가 있는 것만(0건이면 칸 없음), deletes = targets 에 있는 것만(입력에 배열이 있으면 0건이어도 저장, 개선안 20261218041956_INC) */
function fields(o, root) {
  const out = {}; const ts = targets(o);
  const nf = uniq((Array.isArray(o && o.newFiles) ? o.newFiles : []).map(norm)).filter(n => { if (n.split('/').includes('..') || /^[A-Za-z]:|^\//.test(n)) return false; try { return !fs.existsSync(path.join(root, n)) && dirOk(root, n); } catch { return false; } });
  const dl = uniq((Array.isArray(o && o.deletes) ? o.deletes : []).map(norm)).filter(n => has(ts, n));
  if (nf.length) out.newFiles = nf; if (Array.isArray(o && o.deletes)) out.deletes = dl; return out;
}
module.exports = { envAbs, FIELDS_RULE, isDirTarget, under, dirFiles, norm, targets, newFiles, deletes, isDelete, deletesAll, noCopy, isGen, newFileTarget, missing, fields, GEN_FILE, genFiles, projDirs, feBeAlt, _resetDirs: () => DIRS_CACHE.clear() };
