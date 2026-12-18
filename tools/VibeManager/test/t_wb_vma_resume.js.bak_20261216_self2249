// 2026-12-03 사용자 지시 'VMA 의 작업도 리로드 시 중단된 작업이 있으면 작업재개'
//   ① VMA 창(화면 ID 없음) AI 대화 = 재개 원장에 free 표시로 기록, 창 다시 로드로 끊기면 재개 대기로 남음
//   ② VMU 창인데 화면 ID 없음 = 종전처럼 기록하지 않음
//   ③ VMA 기록은 VMA 조회에만, 화면 조회(VMU 띠)에는 없음 · 화면 ID 빈 옛 기록(free 없음)은 어디에도 없음
//   ④ VMA 창 재개 띠 = VMA 기록을 보냄(표시 이름 VMA)
//   사용: node test/t_wb_vma_resume.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmares-')); const vibeDir = path.join(root, '.vibe'); const pd = path.join(vibeDir, 'orch', 'chain_progress'); fs.mkdirSync(pd, { recursive: true });
const p = { root, vibeDir, extDir: dir };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
require(path.join(dir, 'orch-events')).init(vibeDir);
const wbm = require(path.join(dir, 'workbench'));
const WB = wbm._WB;
const files = () => fs.readdirSync(pd).filter(n => n.endsWith('.json'));
const fake = (o) => { const posts = []; const w = Object.assign(Object.create(WB.prototype), { inst: o.inst, titleId: '', headless: false, orch: false, claudeProc: null, claudeSession: o.session || null, free: !!o.free, posts, post: m => posts.push(m), stopAll() { }, getState: () => ({ id: o.id || '' }), api: { paths: () => p, findTask: () => null } }); w.askClaudeCore = () => new Promise(() => { }); /* 답 없음 = 응답 중에 창이 끊김 */ return w; };

// ① VMA 창 AI 대화
const v = fake({ inst: 7, free: true, session: 'sess-vma' });
try { v.askClaude(p, "보고서 정리해 줘", false, { source: "prompt", text: "보고서 정리해 줘" }); } catch (e) { console.log("ERR", e.stack); }
const f1 = files();
chk('① VMA 대화 시작 = 원장 기록 1건', f1.length === 1 && /^VMA7_\d+_ai\.json$/.test(f1[0]), f1.join(','));
const rec0 = JSON.parse(fs.readFileSync(path.join(pd, f1[0]), 'utf8'));
chk('① 기록 = free 표시, 화면 ID 빈 값, 세션·지시 원문 보관', rec0.free === true && rec0.screen === '' && rec0.single === true && rec0.sub.session === 'sess-vma' && rec0.prompt === '보고서 정리해 줘', JSON.stringify({ free: rec0.free, screen: rec0.screen, sub: rec0.sub }));
chk('① 이름 = VMA 대화 · 지시 앞부분', /^VMA 대화 · 보고서 정리해 줘/.test(rec0.label), rec0.label);

// ② VMU 창 화면 ID 없음
const u = fake({ inst: 8, free: false });
u.askClaude(p, '아무 지시', false, { source: 'prompt' });
chk('② VMU 창 화면 ID 없음 = 기록 안 함(종전)', files().length === 1, files().join(','));

// 화면 있는 VMU 창 대화(대조용)
const s = fake({ inst: 9, free: false, id: 'DMF0082' });
s.askClaude(p, '화면 지시', false, { source: 'prompt' });
chk('VMU 화면 창 = 종전처럼 기록', files().length === 2, files().join(','));

// 창 다시 로드
wbm.abortRunningChains('VM 창 종료로 중단');
const vma = wbm.ledgerView(p, 'vma');
chk('① 다시 로드 뒤 VMA 재개 대기 1건(끊긴 시각 있음)', vma.length === 1 && !!vma[0].interruptedAt && vma[0].free === true, JSON.stringify(vma.map(r => r.runId)));

// ③ 조회 분리
fs.writeFileSync(path.join(pd, 'OLD_1_ai.json'), JSON.stringify({ runId: 'OLD_1_ai', screen: '', single: true, kind: 'claude', interruptedAt: '2026-12-03 20:00:00', updatedMs: Date.now(), cur: 0, steps: 1 }));
const scr = wbm.ledgerView(p, 'wb', 'DMF0082').map(r => r.runId);
chk('③ 화면 조회(VMU 띠) = 화면 기록만', scr.length === 1 && /^DMF0082_/.test(scr[0]), scr.join(','));
chk('③ VMA 조회 = VMA 기록만(옛 빈 화면 기록 제외)', wbm.ledgerView(p, 'vma').map(r => r.runId).join(',') === vma[0].runId);
const all = wbm.ledgerView(p, 'vmo').map(r => r.runId);
chk('③ VMO 상황판 = VMA 기록 포함, 옛 빈 화면 기록 제외', all.length === 2 && all.includes(vma[0].runId) && !all.includes('OLD_1_ai'), all.join(','));

// ④ VMA 창 재개 띠
const v2 = fake({ inst: 10, free: true }); v2.postResume();
const ri = v2.posts.find(m => m.type === 'resumeInfo');
chk('④ VMA 창 재개 띠 = VMA 기록 1건, 표시 이름 VMA', !!ri && ri.items.length === 1 && ri.items[0].runId === vma[0].runId && ri.items[0].screen === 'VMA' && ri.screen === '', JSON.stringify(ri));
const u2 = fake({ inst: 11, free: false, id: 'SCP0005' }); u2.postResume();
const ru = u2.posts.find(m => m.type === 'resumeInfo');
chk('④ 다른 화면 VMU 창 띠 = VMA 기록 없음', !!ru && ru.items.length === 0, JSON.stringify(ru));

// 시작 알림 문구
const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
chk('시작 알림 = VMA 대화 건수와 VMA 열기 단추', /VMA 대화 \$\{vmaN\}/.test(ext) && ext.includes("'VMA 열기'") && ext.includes("executeCommand('vibeManager.openWorkbenchFree')"));

try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
