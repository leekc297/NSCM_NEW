// create_test.js : P6 생성 시험 3종(전환, 신규, 유지보수)과 있는 파일 덮기 0 시험 (개선안 20261204194555_SELF, 2026-12-04)
//   실행: node Doc/vm_multi_project/p6/create_test.js   (저장소 루트 기준, 결과 Doc/vm_multi_project/p6/create_test.json)
//   생성 위치 %TEMP%/vm_p6_wizard/<종류>. 시험 HOME = %TEMP%/vm_p6_wizard/_home (~/.vibe-manager/projects.json 건드리지 않음)
//   되돌리기: %TEMP%/vm_p6_wizard 폴더 삭제, create_test.json 삭제
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');

const REPO = path.resolve(__dirname, '..', '..', '..');
const VM = path.join(REPO, 'tools', 'VibeManager');
const BASE = path.join(os.tmpdir(), 'vm_p6_wizard');
const HOME = path.join(BASE, '_home');
const OUT = path.join(__dirname, 'create_test.json');
const REAL_PROJECTS = path.join(os.homedir(), '.vibe-manager', 'projects.json');

const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const shaOrNone = f => (fs.existsSync(f) ? sha(f) : '(없음)');
const ts = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
function walk(dir, base, acc) {
  base = base || dir; acc = acc || {};
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, base, acc); else acc[path.relative(base, f).replace(/\\/g, '/')] = sha(f);
  }
  return acc;
}
function gitStatus() {
  const r = cp.spawnSync('git', ['-C', REPO, 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('git status 실패: ' + (r.stderr || r.error));
  return r.stdout.split('\n').filter(Boolean);
}

// 시험 전 기록(git status 는 시험 코드가 child_process 감시를 걸기 전에 잼)
const startedAt = ts();
const gitBefore = gitStatus();
const realBefore = shaOrNone(REAL_PROJECTS);

// 임시 HOME. 모듈이 os.homedir() 을 부르는 곳도 임시 HOME 을 보게 함
if (fs.existsSync(BASE)) fs.rmSync(BASE, { recursive: true, force: true });
fs.mkdirSync(HOME, { recursive: true });
process.env.HOME = HOME; process.env.USERPROFILE = HOME;

const create = require(path.join(VM, 'vm-project-create.js'));
const wiz = require(path.join(VM, 'vm-wizard-model.js'));
const projects = require(path.join(VM, 'vm-projects.js'));

// Git 명령 0 확인: 시험 구간 child_process 호출을 셈
const spawned = [];
for (const fn of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  const orig = cp[fn];
  cp[fn] = function (...a) { spawned.push({ fn, cmd: String(a[0]), args: Array.isArray(a[1]) ? a[1].map(String) : [] }); return orig.apply(this, a); };
}

// 종류별 입력과 종류별 키 기대값
const CASES = [
  { kind: 'conversion', label: '전환', id: 'P6CONV',
    wizard: { kind: 'conversion' },
    input: { packs: { asisLang: 'csharp-winforms', asisDb: 'mssql', tobeFe: 'react', tobeBe: 'spring', tobeDb: 'oracle', devMode: 'db-first' }, paths: { asisSrc: 'C:/ASIS/SRC', fe: 'fe', be: 'be' } },
    keys: { 'packs.asisLang': 'csharp-winforms', 'packs.asisDb': 'mssql', 'paths.asisSrc': 'C:/ASIS/SRC' }, absent: ['paths.spec', 'packs.maint'],
    docDirs: ['Doc/asisfacts'], envAsis: true },
  { kind: 'greenfield', label: '신규', id: 'P6NEW',
    wizard: { kind: 'greenfield', specDir: 'C:/SPEC' },
    input: { packs: { tobeFe: 'react', tobeBe: 'spring', tobeDb: 'oracle', devMode: 'db-first' }, paths: { spec: 'C:/SPEC', fe: 'fe', be: 'be' } },
    keys: { 'paths.spec': 'C:/SPEC' }, absent: ['packs.asisLang', 'packs.asisDb', 'paths.asisSrc', 'packs.maint'],
    docDirs: ['Doc/spec'], envAsis: false },
  { kind: 'maintenance', label: '유지보수', id: 'P6MAINT',
    wizard: { kind: 'maintenance', techPack: 'powerbuilder', maintSrc: 'C:/PB/SRC', srcMode: 'workspace' }, // 빌드 도구 위치 없음 = 가이드만(3.10.2)
    input: { packs: { maint: 'powerbuilder', tobeDb: 'oracle', devMode: 'db-first' }, paths: { maintSrc: 'C:/PB/SRC' } },
    keys: { 'packs.maint': 'powerbuilder', 'paths.maintSrc': 'C:/PB/SRC' }, absent: ['packs.asisLang', 'paths.asisSrc', 'paths.spec'],
    docDirs: ['Doc/asisfacts'], envAsis: false },
];
const getK = (o, k) => k.split('.').reduce((a, x) => (a && typeof a === 'object' && x in a ? a[x] : undefined), o);

const results = [];
let overwritten = 0;
for (const c of CASES) {
  const root = path.join(BASE, c.kind);
  const r = { kind: c.kind, label: c.label, root, checks: [], pass: false };
  const ck = (name, ok, detail) => r.checks.push({ name, ok: !!ok, detail: detail === undefined ? '' : detail });
  try {
    // 마법사 1번, 2번 입력 검사
    const v1 = wiz.validate(1, { id: c.id, name: c.id, root }, {});
    ck('마법사 1번 입력 검사', v1.ok, v1.errors.map(e => e.msg).join(', '));
    const v2 = wiz.validate(2, c.wizard, {});
    ck('마법사 2번 입력 검사', v2.ok, v2.errors.map(e => e.msg).join(', ') || JSON.stringify(v2.derived));
    const st = wiz.steps(c.kind).map(s => s.n);
    ck('마법사 단계(신규, 유지보수는 3번 없음)', c.kind === 'conversion' ? st.includes(3) : !st.includes(3), st.join(','));
    if (c.kind === 'maintenance') ck('유지보수 빌드 도구 없음 = 가이드만', v2.derived.srcMode === 'guide', JSON.stringify(v2.derived));

    // 1회째: 미리 둔 파일 1개(대상 경로 .claude/settings.json, 사용자 내용) + 대상 밖 파일 1개
    const pre = { '.claude/settings.json': '{ "user": "미리 둔 파일" }\n', 'USER_NOTE.txt': '사용자 파일\n' };
    for (const [rel, txt] of Object.entries(pre)) { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt, 'utf8'); }
    const preHash = {}; for (const rel of Object.keys(pre)) preHash[rel] = sha(path.join(root, rel));
    const input = Object.assign({ root, id: c.id, name: c.id, kind: c.kind }, c.input);
    const pl1 = create.plan(input);
    const res1 = create.apply(pl1);
    r.run1 = { summary: create.summary(pl1, res1), written: res1.written, skipped: res1.skipped, raced: res1.raced, dirsMade: res1.dirsMade };
    ck('1회째 미리 둔 대상 파일 건너뜀', res1.skipped.includes('.claude/settings.json') && !res1.written.includes('.claude/settings.json'), res1.skipped.join(','));
    let preChanged = 0; for (const rel of Object.keys(pre)) if (sha(path.join(root, rel)) !== preHash[rel]) preChanged++;
    overwritten += preChanged;
    ck('1회째 미리 둔 파일 sha256 그대로', preChanged === 0, `바뀐 파일 ${preChanged}`);
    ck('1회째 새로 쓴 파일 5개', res1.written.length === 5, res1.written.join(','));
    const files1 = walk(root);
    r.files = Object.keys(files1).sort();

    // project.json 종류와 종류별 키, git 빈 값
    const pj = JSON.parse(fs.readFileSync(path.join(root, 'vibe/project.json'), 'utf8'));
    r.project = { id: pj.id, kind: pj.kind, packs: pj.packs, paths: pj.paths, git: pj.git };
    ck('project.json kind', pj.kind === c.kind, pj.kind);
    for (const [k, want] of Object.entries(c.keys)) ck(`project.json ${k}`, getK(pj, k) === want, String(getK(pj, k)));
    for (const k of c.absent) ck(`project.json ${k} 없음`, getK(pj, k) === undefined, String(getK(pj, k)));
    ck('project.json git 빈 값', pj.git && pj.git.remote === '' && pj.git.branch === '', JSON.stringify(pj.git));
    ck('.git 폴더 없음', !fs.existsSync(path.join(root, '.git')));
    for (const d of c.docDirs) ck(`폴더 ${d}`, fs.existsSync(path.join(root, d)));
    const env = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
    ck('.env.example 키 이름만(값 빈칸)', env.split('\n').filter(l => l && !l.startsWith('#')).every(l => /^[A-Z_]+=$/.test(l)));
    ck(`.env.example AS-IS DB 키 ${c.envAsis ? '있음' : '없음'}`, /ASIS_DB_HOST=/.test(env) === c.envAsis);

    // 시험 HOME projects.json 에 등록
    projects.add({ id: c.id, name: c.id, root }, { home: HOME });
    ck('시험 HOME 목록 등록', !!projects.get(c.id, { home: HOME }));

    // 2회째: 생성 파일 1개를 사용자가 고친 상태 + 대상 밖 파일 1개 추가 뒤 같은 폴더에 다시 실행
    fs.writeFileSync(path.join(root, 'vibe/rules/00_PROJECT.md'), '# 사용자가 고친 룰\n', 'utf8');
    fs.writeFileSync(path.join(root, 'Doc/gen/USER_DOC.md'), '사용자 문서\n', 'utf8');
    const before2 = walk(root);
    const pl2 = create.plan(input);
    const res2 = create.apply(pl2);
    const after2 = walk(root);
    const changed2 = Object.keys(before2).filter(k => before2[k] !== after2[k]);
    const added2 = Object.keys(after2).filter(k => !(k in before2));
    overwritten += changed2.length;
    r.run2 = { summary: create.summary(pl2, res2), written: res2.written, skipped: res2.skipped.length, raced: res2.raced, filesBefore: Object.keys(before2).length, filesAfter: Object.keys(after2).length, changed: changed2, added: added2 };
    ck('2회째 새로 쓴 파일 0', res2.written.length === 0, res2.written.join(','));
    ck('2회째 sha256 전후 같음', changed2.length === 0 && added2.length === 0, `바뀜 ${changed2.length}, 생김 ${added2.length}`);
    ck('2회째 사용자 수정 파일 차이 표시', pl2.items.some(x => x.rel === 'vibe/rules/00_PROJECT.md' && x.diff), create.summary(pl2, res2));
  } catch (e) {
    ck('예외 없음', false, e.code ? `${e.code} ${e.message}` : e.stack);
  }
  r.pass = r.checks.every(x => x.ok);
  results.push(r);
}

// 시험 뒤 기록. child_process 감시를 풀기 전 Git 호출 수를 셈
const gitCalls = spawned.filter(s => /(^|[\\/])git(\.exe)?$/i.test(s.cmd) || /^git\s/i.test(s.cmd));
const spawnedCount = spawned.length; // 아래 시험 뒤 git status 호출은 세지 않음
const homeProjects = projects.list({ home: HOME }).projects.map(p => p.id);
const gitAfter = gitStatus();
const realAfter = shaOrNone(REAL_PROJECTS);
const bSet = new Set(gitBefore); const aSet = new Set(gitAfter);
const gitDiff = { added: gitAfter.filter(x => !bSet.has(x)), removed: gitBefore.filter(x => !aSet.has(x)) };
const gitDiffCount = gitDiff.added.length + gitDiff.removed.length;

const out = {
  id: '20261204194555_SELF', title: '생성 시험 3종(전환, 신규, 유지보수)과 있는 파일 덮기 0 시험',
  startedAt, endedAt: ts(), node: process.version, base: BASE, tempHome: HOME,
  summary: {
    kindsPass: results.filter(r => r.pass).length, kindsTotal: results.length,
    overwritten, gitCommandsDuringTest: gitCalls.length, childProcessDuringTest: spawnedCount,
    repoGitStatusDiff: gitDiffCount, realProjectsJsonSame: realBefore === realAfter,
    tempHomeProjects: homeProjects,
  },
  pass: results.every(r => r.pass) && overwritten === 0 && gitCalls.length === 0 && gitDiffCount === 0 && realBefore === realAfter,
  results,
  repoGitStatus: { before: gitBefore.length, after: gitAfter.length, diff: gitDiff },
  realProjectsJson: { file: REAL_PROJECTS, before: realBefore, after: realAfter },
  rollback: `${BASE} 폴더 삭제, ${path.relative(REPO, OUT).replace(/\\/g, '/')} 삭제`,
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`종류 ${out.summary.kindsPass}/${out.summary.kindsTotal} pass, 덮은 파일 ${overwritten}, Git 명령 ${gitCalls.length}, 저장소 git status 차이 ${gitDiffCount}, 실제 projects.json 같음 ${out.summary.realProjectsJsonSame}, 전체 ${out.pass ? 'PASS' : 'FAIL'}`);
for (const r of results) for (const x of r.checks.filter(x => !x.ok)) console.log(`  FAIL ${r.kind} ${x.name}: ${x.detail}`);
process.exitCode = out.pass ? 0 : 1;
