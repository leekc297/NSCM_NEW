// t_vm_projects.js : 프로젝트 목록 모듈 vm-projects.js 시험 (VM 멀티 프로젝트 P2, 개선안 20261202171743_SELF, 2026-12-02)
//   사용: node test/t_vm_projects.js [VibeManager 폴더]
//   홈 폴더 = 임시 폴더(o.home). 실제 ~/.vibe-manager 는 읽고 쓰지 않음(시험 앞뒤 projects.json 유무·수정 시각 비교). 임시 폴더는 끝에 지움
//   사례
//     C1 파일 없음 = 빈 목록 · add 가 폴더와 파일을 새로 만듦 · 저장 형식 { projects:[{id,name,root,lastUsed}], lastSelected }
//     C2 같은 id 두 번 등록 = EDUP 오류 · 항목 1건 그대로
//     C3 구문 오류 파일 = 빈 목록 + 경고 1줄 · add 는 EREGISTRY 오류, 파일 내용 그대로
//     C4 touch = lastUsed 갱신 + lastSelected · get · remove(lastSelected 비움) · 없는 id = null/false
//     C5 루트 폴더 없는 항목 = missing true 표시만, 목록에서 지우지 않음
//     C6 detect = vibe/project.json id · tools/AsisFacts = NSCM · 둘 다 없음 = null · project.json 구문 오류 = 경고 + AsisFacts 확인
//     C7 vibe-ctx.js 객체 형식 { projects: { id: root } } 읽기 · add 결과를 vibe-ctx pickRoot(VIBE_PROJECT=id)가 같은 루트로 읽음
//     C8 동시 쓰기: 자식 프로세스 2개가 같은 목록에 10건씩 동시에 add → JSON 유효, 20건, 임시·잠금 파일 남지 않음
//     C9 프로젝트 생성 양식 projectTemplate · writeProjectJson = defaultScreen, domains 기록 · 기존 파일은 없는 키만 더함 · 구문 오류 = EPROJECT
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
const throwsCode = (fn, code) => { try { fn(); return false; } catch (e) { return e && e.code === code; } };

let vp, vc;
try { vp = require(path.join(VM, 'vm-projects.js')); vc = require(path.join(VM, 'vibe-ctx.js')); } catch (e) { console.log('LOAD_FAIL vm-projects.js ' + e.message); process.exit(1); }

// 실제 목록 파일 상태(시험 뒤 같아야 함)
const realFile = path.join(os.homedir(), '.vibe-manager', 'projects.json');
const realState = () => { try { const s = fs.statSync(realFile); return `있음 ${s.size} ${s.mtimeMs}`; } catch { return '없음'; } };
const realBefore = realState(); const realDirBefore = fs.existsSync(path.dirname(realFile));

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vmproj_'));
const mkHome = n => { const h = path.join(TMP, n); fs.mkdirSync(h, { recursive: true }); return { home: h }; };
const mkDir = (...p) => { const d = path.join(TMP, ...p); fs.mkdirSync(d, { recursive: true }); return d; };

try {
  // C1
  { const o = mkHome('h1'); const f = vp.fileOf(o);
    const l0 = vp.list(o);
    ok(l0.projects.length === 0 && l0.warnings.length === 0 && !fs.existsSync(f), 'C1 파일 없음 = 빈 목록, 경고 0, 파일 안 만듦');
    const root = mkDir('p1');
    const r = vp.add({ id: 'P1', name: '프로젝트1', root }, o);
    ok(fs.existsSync(f), 'C1 add 가 .vibe-manager/projects.json 생성');
    const d = JSON.parse(fs.readFileSync(f, 'utf8'));
    ok(Array.isArray(d.projects) && d.projects.length === 1 && 'lastSelected' in d, 'C1 형식 projects 배열 1건 + lastSelected');
    const p = d.projects[0];
    ok(p.id === 'P1' && p.name === '프로젝트1' && p.root === path.resolve(root) && !isNaN(Date.parse(p.lastUsed)), 'C1 항목 id, name, root, lastUsed');
    ok(r.id === 'P1' && vp.get('P1', o).missing === false, 'C1 add 반환값, get 결과 missing false');
  }
  // C2
  { const o = mkHome('h2'); const root = mkDir('p2');
    vp.add({ id: 'DUP', root }, o);
    ok(throwsCode(() => vp.add({ id: 'DUP', root: mkDir('p2b') }, o), 'EDUP'), 'C2 같은 id 두 번째 add = EDUP');
    ok(vp.list(o).projects.length === 1 && vp.get('DUP', o).root === path.resolve(root), 'C2 항목 1건, 첫 등록 루트 유지');
    ok(throwsCode(() => vp.add({ id: '', root }, o), 'EINVAL') && throwsCode(() => vp.add({ id: 'X' }, o), 'EINVAL'), 'C2 id 없음, 루트 없음 = EINVAL');
  }
  // C3
  { const o = mkHome('h3'); const f = vp.fileOf(o); fs.mkdirSync(path.dirname(f), { recursive: true });
    const bad = '{ "projects": [ { "id": "A", '; fs.writeFileSync(f, bad);
    const l = vp.list(o);
    ok(l.projects.length === 0 && l.warnings.length === 1 && /구문 오류/.test(l.warnings[0]), 'C3 구문 오류 = 빈 목록 + 경고 1줄');
    ok(throwsCode(() => vp.add({ id: 'B', root: TMP }, o), 'EREGISTRY'), 'C3 구문 오류 파일에 add = EREGISTRY');
    ok(fs.readFileSync(f, 'utf8') === bad && !fs.existsSync(f + '.lock'), 'C3 파일 내용 그대로, 잠금 파일 남지 않음');
    ok(throwsCode(() => vp.touch('A', o), 'EREGISTRY') && throwsCode(() => vp.remove('A', o), 'EREGISTRY') && fs.readFileSync(f, 'utf8') === bad, 'C3 touch, remove 도 EREGISTRY, 파일 그대로');
  }
  // C4
  { const o = mkHome('h4'); const r1 = mkDir('p4a'), r2 = mkDir('p4b');
    vp.add({ id: 'A', root: r1 }, o); vp.add({ id: 'B', root: r2 }, o);
    const before = vp.get('A', o).lastUsed;
    const t = Date.now(); while (Date.now() - t < 15) { /* 시각 차이 */ }
    const h = vp.touch('A', o);
    const l = vp.list(o);
    ok(h && h.id === 'A' && Date.parse(vp.get('A', o).lastUsed) > Date.parse(before) && l.lastSelected === 'A', 'C4 touch = lastUsed 갱신, lastSelected A');
    ok(vp.touch('ZZ', o) === null && vp.list(o).lastSelected === 'A', 'C4 없는 id touch = null, lastSelected 그대로');
    ok(vp.remove('A', o) === true && vp.get('A', o) === null && vp.list(o).lastSelected === '' && vp.list(o).projects.length === 1, 'C4 remove = 항목 삭제, lastSelected 비움, 1건 남음');
    ok(vp.remove('A', o) === false, 'C4 없는 id remove = false');
  }
  // C5
  { const o = mkHome('h5'); const gone = path.join(TMP, 'no_such_folder');
    vp.add({ id: 'G', root: gone }, o); vp.add({ id: 'H', root: mkDir('p5') }, o);
    const l = vp.list(o); vp.touch('G', o);
    ok(l.projects.find(p => p.id === 'G').missing === true && l.projects.find(p => p.id === 'H').missing === false, 'C5 루트 없음 = missing true, 있음 = false');
    ok(vp.list(o).projects.length === 2 && JSON.parse(fs.readFileSync(vp.fileOf(o), 'utf8')).projects.every(p => !('missing' in p)), 'C5 항목 지우지 않음, 파일에 missing 저장 안 함');
  }
  // C6
  { const a = mkDir('d1', 'vibe'); fs.writeFileSync(path.join(a, 'project.json'), JSON.stringify({ id: 'SAMWON', name: '삼원' }));
    const r1 = vp.detect(path.dirname(a));
    ok(r1 && r1.id === 'SAMWON' && r1.name === '삼원' && r1.source === 'project.json', 'C6 vibe/project.json id = SAMWON');
    const b = mkDir('d2', 'tools', 'AsisFacts');
    const r2 = vp.detect(path.dirname(path.dirname(b)));
    ok(r2 && r2.id === 'NSCM' && r2.source === 'tools/AsisFacts', 'C6 tools/AsisFacts = NSCM');
    ok(vp.detect(mkDir('d3')) === null && vp.detect('') === null, 'C6 둘 다 없음 = null');
    const c = mkDir('d4', 'vibe'); fs.writeFileSync(path.join(c, 'project.json'), '{ bad'); mkDir('d4', 'tools', 'AsisFacts');
    const w = []; const r4 = vp.detect(path.dirname(c), { warnings: w });
    ok(r4 && r4.id === 'NSCM' && w.length === 1 && /구문 오류/.test(w[0]), 'C6 project.json 구문 오류 = 경고 1줄 + NSCM');
  }
  // C7
  { const o = mkHome('h7'); const f = vp.fileOf(o); fs.mkdirSync(path.dirname(f), { recursive: true });
    const ra = mkDir('p7a');
    fs.writeFileSync(f, JSON.stringify({ projects: { OBJ: ra }, extra: 1 }));
    ok(vp.get('OBJ', o) && vp.get('OBJ', o).root === ra, 'C7 객체 형식 { id: root } 읽기');
    const rb = mkDir('p7b'); vp.add({ id: 'NEW', root: rb }, o);
    const d = JSON.parse(fs.readFileSync(f, 'utf8'));
    ok(Array.isArray(d.projects) && d.projects.length === 2 && d.extra === 1, 'C7 add 뒤 배열 형식 2건, 다른 키 유지');
    const pick = vc.pickRoot({ env: { VIBE_PROJECT: 'NEW' }, home: o.home, registryHome: o.home, workspaceFolders: [], cwd: TMP, cfg: {} });
    ok(pick && path.resolve(pick.root) === path.resolve(rb) && pick.source === 'env:VIBE_PROJECT', 'C7 vibe-ctx pickRoot(VIBE_PROJECT=NEW) = 등록 루트');
    const lr = vc.projectRoot({ VIBE_PROJECT: 'NEW' }, TMP, o.home);
    ok(path.resolve(lr) === path.resolve(rb), `C7 vibe-ctx 경량 projectRoot(VIBE_PROJECT=NEW) = 등록 루트 ${lr}`);
  }
  // C9 프로젝트 생성 양식 = defaultScreen, domains 기록(개선안 20261203031526_SELF)
  { const t = vp.projectTemplate({ id: 'SAL', name: '영업', defaultScreen: 'SAL0001', domains: 'SAL, PUR' });
    ok(t.id === 'SAL' && t.defaultScreen === 'SAL0001' && t.domains.join(',') === 'SAL,PUR', 'C9 양식 = defaultScreen, domains(쉼표 문자열 → 배열)');
    const t0 = vp.projectTemplate({ id: 'E' });
    ok(Object.prototype.hasOwnProperty.call(t0, 'defaultScreen') && t0.defaultScreen === '' && Array.isArray(t0.domains) && t0.domains.length === 0, 'C9 값 없음 = 키는 적고 빈 값');
    ok(throwsCode(() => vp.projectTemplate({}), 'EINVAL'), 'C9 id 없음 = EINVAL');
    const r1 = mkDir('c9a'); const w1 = vp.writeProjectJson(r1, { id: 'SAL', defaultScreen: 'SAL0001', domains: ['SAL'] });
    const d1 = JSON.parse(fs.readFileSync(path.join(r1, 'vibe', 'project.json'), 'utf8'));
    ok(w1.created && d1.id === 'SAL' && d1.defaultScreen === 'SAL0001' && d1.domains.join(',') === 'SAL', 'C9 생성 = vibe/project.json 에 defaultScreen, domains 기록');
    const det = vp.detect(r1); ok(det && det.id === 'SAL' && det.source === 'project.json', 'C9 생성한 project.json 을 detect 가 읽음');
    const r2 = mkDir('c9b', 'vibe'); fs.writeFileSync(path.join(r2, 'project.json'), JSON.stringify({ id: 'OLD', defaultScreen: 'KEEP01', layout: 'x' }));
    const w2 = vp.writeProjectJson(path.dirname(r2), { id: 'NEW', defaultScreen: 'NEW01', domains: ['A'] });
    const d2 = JSON.parse(fs.readFileSync(path.join(r2, 'project.json'), 'utf8'));
    ok(!w2.created && w2.added.join(',') === 'domains' && d2.id === 'OLD' && d2.defaultScreen === 'KEEP01' && d2.layout === 'x' && d2.domains.join(',') === 'A', 'C9 기존 파일 = 없는 키만 더함, 다른 키 그대로');
    const r3 = mkDir('c9c', 'vibe'); fs.writeFileSync(path.join(r3, 'project.json'), '{ bad');
    ok(throwsCode(() => vp.writeProjectJson(path.dirname(r3), { id: 'B' }), 'EPROJECT') && fs.readFileSync(path.join(r3, 'project.json'), 'utf8') === '{ bad', 'C9 구문 오류 파일 = EPROJECT, 내용 그대로');
    const rp = path.join(VM, '..', '..', 'vibe', 'project.json');
    if (fs.existsSync(rp)) { const dr = JSON.parse(fs.readFileSync(rp, 'utf8').replace(/^﻿/, '')); ok(dr.defaultScreen === 'DMF0052' && Array.isArray(dr.domains) && dr.domains.join(',') === 'SCP,SSP', 'C9 저장소 vibe/project.json = DMF0052, SCP·SSP'); }
  }
  // C8
  { const o = mkHome('h8'); const root = mkDir('p8'); const mod = path.join(VM, 'vm-projects.js');
    const code = `const vp=require(${JSON.stringify(mod)});const [h,pre,root]=process.argv.slice(1);const t=Date.now()+300;while(Date.now()<t){}for(let i=0;i<10;i++)vp.add({id:pre+i,root},{home:h});console.log('DONE '+pre);`;
    const run = pre => new Promise(res => { const ch = cp.spawn(process.execPath, ['-e', code, o.home, pre, root], { windowsHide: true }); let out = '', er = ''; ch.stdout.on('data', d => out += d); ch.stderr.on('data', d => er += d); ch.on('close', c => res({ c, out, er })); });
    const t0 = Date.now();
    Promise.all([run('X'), run('Y')]).then(rs => {
      const f = vp.fileOf(o); let d = null; try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { }
      ok(rs.every(r => r.c === 0), 'C8 자식 2개 종료 코드 0' + rs.filter(r => r.c !== 0).map(r => ' ' + r.er.split(/\r?\n/).slice(0, 2).join(' ')).join(''));
      ok(d && Array.isArray(d.projects), 'C8 동시 쓰기 뒤 JSON 유효');
      ok(d && d.projects.length === 20 && new Set(d.projects.map(p => p.id)).size === 20, `C8 20건 모두 저장(실제 ${d ? d.projects.length : '파싱 실패'}건)`);
      const left = fs.readdirSync(path.dirname(f)).filter(n => n !== 'projects.json');
      ok(left.length === 0, `C8 임시·잠금 파일 남지 않음(${left.join(', ') || '0건'})`);
      console.log(`TIME C8 ${Date.now() - t0}ms`);
      finish();
    });
  }
} catch (e) { fails++; console.log('FAIL 예외 ' + (e && e.stack || e)); finish(); }

let finished = false;
function finish() {
  if (finished) return; finished = true;
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
  ok(realState() === realBefore && fs.existsSync(path.dirname(realFile)) === realDirBefore, `실제 ~/.vibe-manager 변화 없음(${realBefore})`);
  console.log(fails ? `SOME FAIL  PASS ${passes}  FAIL ${fails}` : `ALL PASS  ${passes}`);
  process.exit(fails ? 1 : 0);
}
