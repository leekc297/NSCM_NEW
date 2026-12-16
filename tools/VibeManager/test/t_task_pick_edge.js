// 작업 고르기 실제 브라우저 확인(2026-12-04 사용자 '이번 변경 결과를 다시 점검'): workbench.js 가 만드는 VMA, VMU 웹뷰 HTML 을 Edge 로 열어
//   첫 메뉴(Routine work / 구분선 / History / Timeline) → Routine work › DB › 속도개선 → 입력 POPUP(BATCH JOB, UI) → 입력 칸 채움까지 눌러 봄
//   확장 쪽은 가짜(vscode.postMessage 를 받아 pickData, routineOpts 를 돌려줌). 자료 = 저장소 pick.json, routine_work.json, routine_options.json
//   사용: node test/t_task_pick_edge.js <VibeManager 폴더> <프로젝트 루트> [화면 캡처 폴더] · 프로젝트 루트를 빼면 VIBE_PROJECT, 그다음 VM 폴더 두 단계 위
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
// 프로젝트 루트 = 인자 → VIBE_PROJECT → VM 폴더 두 단계 위(CORE 분리 뒤 VM 폴더 두 단계 위는 VibeCore 라 .vibe 없음, 20261213204716_SELF)
const root = path.resolve(process.argv[3] || process.env.VIBE_PROJECT || path.join(dir, '..', '..'));
const shots = process.argv[4] || fs.mkdtempSync(path.join(os.tmpdir(), 'tpedge-'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tp = require(path.join(dir, 'task-pick'));
const pick = tp.readPick(root) || tp.pickJson(tp.load(root)); const opts = tp.readOpts(root);
const pickMsg = Object.assign({}, pick, { routine: tp.routine(root), busy: false });
// 확장 쪽 가짜: 웹뷰가 보낸 글을 받아 같은 모양의 답을 돌려줌
const fake = `<script>window.acquireVsCodeApi=function(){return {getState:function(){return null;},setState:function(){},postMessage:function(m){(window.__sent=window.__sent||[]).push(m&&m.type);
  if(m&&m.type==='pickTask')setTimeout(function(){window.postMessage(${JSON.stringify(pickMsg)},'*');},10);
  if(m&&m.type==='routineOpts')setTimeout(function(){window.postMessage({type:'routineOpts',data:${JSON.stringify(opts)},busy:false,err:''},'*');},10);}};};</script>`;
const wbHtml = require(path.join(dir, 'workbench'))._html;
// workbench.js, flow-panel.js 가 읽는 p.<이름>Dir, Path, File 전부(VMU 화면 상태 줄)
const DIRS = [...new Set(['workbench.js', 'flow-panel.js'].flatMap(f => (fs.readFileSync(path.join(dir, f), 'utf8').match(/[^A-Za-z0-9.]p[.][A-Za-z0-9]+(?:Dir|Path|File)[^A-Za-z0-9]/g) || []).map(x => x.slice(3, -1))))];
function page(free, id) {
  // 화면 상태 줄이 읽는 폴더 값(genDir, outDir 등)은 없는 값이면 캡처 폴더 아래 빈 폴더 이름을 돌려줌(VMU 상태 줄이 읽기만 함)
  const P = base => { for (const k of DIRS) if (!(k in base)) base[k] = path.join(shots, 'none', k); return base; };
  const h = wbHtml({ claudeSession: '', free }, P({ root, vibeDir: path.join(root, '.vibe'), extDir: dir, genDir: path.join(shots, 'gen'), outDir: path.join(shots, 'out'), reconOutDir: path.join(shots, 'rec'), tobeDir: path.join(shots, 'tobe'), tobeOutDir: path.join(shots, 'tobeout'), language: 'ko', modelList: [], claudeModel: '' }), { model: '', permissionMode: 'bypassPermissions', id });
  const f = path.join(shots, (free ? 'vma' : 'vmu') + '.html'); fs.writeFileSync(f, h.replace('<head>', '<head>' + fake), 'utf8'); return f;
}
// 2026-12-08 routine_work.json 에 문서 대분류 추가(VMA 에만 보임). Routine work 대분류가 2개면 DB 를 먼저 고름, 1개(VMU)면 바로 중분류 열
async function rwDb(pg) { if (!(await pg.$('.tpick [data-j="0"]'))) await pg.hover('.tpick [data-i="0"]'); }
(async () => {
  const { chromium } = require(path.join(dir, '..', 'E2E', 'node_modules', 'playwright'));
  const br = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [free, id] of [[true, ''], [false, 'SSP0045']]) {
      const W = free ? 'VMA' : 'VMU'; const pg = await br.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
      pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      await pg.goto('file:///' + page(free, id).replace(/\\/g, '/'));
      await pg.click('#pickTask'); await pg.waitForSelector('.tpick [data-r="rw"]', { timeout: 5000 });
      const roots = await pg.$$eval('.tpick .tproot > div', ds => ds.map(d => d.classList.contains('tpsep') ? '---' : (d.querySelector('.tpl') || {}).textContent));
      chk(`${W} 첫 메뉴 = Routine work, 구분선, History, Timeline`, roots.join('|') === 'Routine work|---|History|Timeline', roots.join('|'));
      await pg.screenshot({ path: path.join(shots, W + '_1_root.png') });
      // 2026-12-04 사용자 '하위 단계가 길면 위치가 바뀜, 하단 정렬': 첫 메뉴 항목 화면 위치가 하위 열(History 대분류, 중분류)을 펼쳐도 그대로
      const at = async () => (await pg.$$eval('.tpick .tproot > div', ds => ds.map(d => Math.round(d.getBoundingClientRect().top)))).join(',');
      const y0 = await at(); await pg.hover('.tpick [data-r="hist"]'); await pg.hover('.tpick [data-i="0"]'); const y1 = await at();
      // 2026-12-04 사용자 지시 '자기 상위 단계 기준으로 맞춤': 다음 열 마지막 항목 아래 끝 = 앞 열 고른 항목 아래 끝. 열 높이가 모자라면 올릴 여유만큼만 올림(첫 항목이 열 위 끝, 마지막 항목은 상위 항목보다 아래)
      const al = await pg.$$eval('.tpick .tpc > .tpcol', ds => ds.map((d, i) => { if (!i) return 'ok'; const p = ds[i - 1].querySelector('.tpi.sel'); if (!p) return 'nosel'; const r = d.getBoundingClientRect(); const f = d.firstElementChild.getBoundingClientRect(); const l = d.lastElementChild.getBoundingClientRect(); const pb = p.getBoundingClientRect().bottom;
        return Math.abs(l.bottom - pb) <= 1 ? 'ok' : (f.top - r.top <= 6 && l.bottom > pb ? 'full' : 'diff ' + Math.round(l.bottom - pb) + ' top ' + Math.round(f.top - r.top)); }));
      chk(`${W} 하위 열 펼쳐도 첫 메뉴 위치 그대로, 하위 열은 고른 상위 항목 아래 끝에 맞춤`, y0 === y1 && al.every(x => x === 'ok' || x === 'full') && al.includes('ok'), `전 ${y0} / 후 ${y1} / 열 ${al.join(',')}`);
      await pg.hover('.tpick [data-r="rw"]'); const rw = await pg.$$eval('.tpick .tpc > .tpcol', ds => ds.slice(1).map((d, i) => Math.round(d.lastElementChild.getBoundingClientRect().bottom - ds[i].querySelector('.tpi.sel').getBoundingClientRect().bottom)));
      chk(`${W} Routine work 하위 열 = Routine work 항목 아래 끝에 맞춤`, rw.length > 0 && rw.every(g => Math.abs(g) <= 1), rw.join(','));
      await pg.screenshot({ path: path.join(shots, W + '_1b_bottom.png') });
      await pg.hover('.tpick [data-r="hist"]'); const hist = await pg.$$eval('.tpick .tpcol:nth-child(2) [data-i] .tpl', ds => ds.map(d => d.textContent));
      chk(`${W} History 아래 = 지난 작업 대분류`, hist.length > 0 && !hist.includes('Timeline'), hist.join(', '));
      await pg.hover('.tpick [data-r="rw"]'); await rwDb(pg); await pg.hover('.tpick [data-j="0"]');
      const items = await pg.$$eval('.tpick [data-k] .tpl', ds => ds.map(d => d.textContent));
      const cols = await pg.$$eval('.tpick .tpc > .tpcol', ds => ds.length);
      chk(`${W} Routine work › DB › 속도개선 › 상세(4단)`, cols === 4 && (free ? items.join() === 'BATCH JOB 속도개선,UI 속도개선' : items.join() === 'UI 속도개선'), `${cols}열 ${items.join()}`);
      await pg.screenshot({ path: path.join(shots, W + '_2_routine.png') });
      if (free) {
        await pg.click('.tpick [data-k="0"]'); await pg.waitForSelector('.tpick .tff .tfo1', { timeout: 5000 });
        const visible = await pg.isVisible('#tpq'); chk('VMA BATCH JOB 입력 POPUP 열림, 검색 줄 숨김', !visible);
        // 2026-12-04 사용자 'PKG 목록이 보이지 않음': 거르기 단추 JOB, PKG, SP 와 PKG 단추 누르면 PKG 만
        const gb = await pg.$$eval('.tpick .tfg[data-g="대상"] .tfgb', ds => ds.map(d => d.textContent));
        chk('VMA 거르기 단추 = 전체, JOB, PKG, SP', gb.length === 4 && /^전체 \d+$/.test(gb[0]) && /^JOB \d+$/.test(gb[1]) && /^PKG \d+$/.test(gb[2]) && /^SP \d+$/.test(gb[3]), gb.join(', '));
        await pg.click('.tpick .tfgb[data-v="PKG"]'); const pk = await pg.$$eval('.tpick .tfo[data-o="대상"] .tfo1 .tpl', ds => ds.map(d => d.textContent));
        chk('VMA PKG 단추 = PKG 목록만', pk.length > 0 && pk.every(t => t.startsWith('[PKG] ')), pk.length + '건 ' + pk.slice(0, 2).join(', '));
        await pg.screenshot({ path: path.join(shots, 'VMA_3a_batch_pkg.png') });
        await pg.click('.tpick .tfgb[data-v=""]');
        await pg.fill('.tpick .tfi[data-key="대상"]', 'SHIP_PLAN_40'); const n = await pg.$$eval('.tpick .tfo[data-o="대상"] .tfo1', ds => ds.length);
        chk('VMA 글자로 목록 거름(SHIP_PLAN_40)', n > 0, n + '건');
        await pg.click('.tpick .tfo[data-o="대상"] .tfo1'); await pg.fill('.tpick .tfi[data-key="대상"]', 'pr_test_a, pkg_b'); await pg.press('.tpick .tfi[data-key="대상"]', 'Enter');
        const chips = await pg.$$eval('.tpick .tfc', ds => ds.map(d => d.firstChild.textContent)); chk('VMA 목록 누름 + 직접 입력 여러 개', chips.length === 3 && chips[1] === 'PR_TEST_A' && chips[2] === 'PKG_B', chips.join());
        // 2026-12-04 사용자 지시 '공백도 나누는 글자로': 글자를 하나씩 쳐서 공백을 누르면 앞 이름이 칩이 됨
        await pg.type('.tpick .tfi[data-key="대상"]', 'pr_sp1 pr_sp2 '); const c2 = await pg.$$eval('.tpick .tfc', ds => ds.map(d => d.firstChild.textContent)); const left = await pg.inputValue('.tpick .tfi[data-key="대상"]');
        chk('VMA 공백 = 나누는 글자(한 글자씩 입력)', c2.slice(3).join() === 'PR_SP1,PR_SP2' && left === '', c2.join() + ' / 입력 칸 [' + left + ']');
        for (const v of ['PR_SP1', 'PR_SP2']) await pg.click('.tpick .tfc .tfx[data-v="' + v + '"]');
        await pg.screenshot({ path: path.join(shots, 'VMA_3_batch_form.png') });
        await pg.click('.tpick .tfok'); const ta = await pg.inputValue('#t'); const open = await pg.$('.tpick');
        chk('VMA 채우기 = 입력 칸에 대상 3개 + 매뉴얼 경로, POPUP 닫힘', !open && ta.includes(`대상: ${chips.join(', ')}`) && ta.includes('BATCHJOB_속도개선_작업매뉴얼.md') && !ta.includes('상황:'), ta.split('\n').slice(0, 2).join(' / '));
      } else {
        await pg.click('.tpick [data-k="0"]'); await pg.waitForSelector('.tpick .tff', { timeout: 5000 });
        const v = await pg.inputValue('.tpick .tfi[data-key="화면ID"]'); chk('VMU UI 입력 POPUP, 화면 ID = 지금 화면', v === 'SSP0045', v);
        // 2026-12-04 사용자 'SSP 화면 목록이 보이지 않음': 화면 ID 비우고 SSP 단추 = SSP 화면 목록
        await pg.fill('.tpick .tfi[data-key="화면ID"]', ''); await pg.click('.tpick .tfgb[data-v="SSP"]');
        const ss = await pg.$$eval('.tpick .tfo[data-o="화면ID"] .tfo1 .tpl', ds => ds.map(d => d.textContent));
        chk('VMU SSP 단추 = SSP 화면 목록', ss.length > 0 && ss.every(t => t.startsWith('SSP')), ss.length + '건 ' + ss.slice(0, 2).join(', '));
        await pg.screenshot({ path: path.join(shots, 'VMU_2a_screen_ssp.png') });
        await pg.click('.tpick .tfo[data-o="화면ID"] .tfo1:has-text("SSP0045")');
        await pg.click('.tpick .tfok'); const msg = await pg.textContent('.tpick .tfmsg'); chk('VMU 구분 비면 채우지 않음', msg === '빈 칸: 구분', msg);
        await pg.click('.tpick .tfrb[data-v="조회"]'); const parts = await pg.$$eval('.tpick .tfo[data-o="대상부분"] .tfo1 .tpl', ds => ds.map(d => d.textContent));
        chk('VMU 조회 = 그 화면 조회 버튼 목록', parts.length > 0 && parts.every(p => !/SAVE/.test(p)), parts.join(' / '));
        await pg.click('.tpick .tfo[data-o="대상부분"] .tfo1'); await pg.fill('.tpick .tfi[data-key="상황"]', 'Division 82 조회 9초');
        await pg.screenshot({ path: path.join(shots, 'VMU_3_ui_form.png') });
        await pg.click('.tpick .tfok'); const ta = await pg.inputValue('#t');
        chk('VMU 채우기 = 화면 ID, 조회, 대상 부분, 자세한 부분', ta.startsWith('SSP0045 화면 조회 속도를 개선합니다.') && /대상 부분: \S/.test(ta) && ta.includes('자세한 부분: Division 82 조회 9초'), ta.split('\n').slice(0, 3).join(' / '));
      }
      await pg.click('#pickTask'); await pg.waitForSelector('.tpick [data-r="rw"]', { timeout: 5000 }); await pg.hover('.tpick [data-r="rw"]'); await rwDb(pg); await pg.hover('.tpick [data-j="0"]');
      await pg.click('.tpick [data-k="0"]'); await pg.keyboard.press('Escape'); const back = await pg.$('.tpick [data-r="rw"]'); chk(`${W} 입력 POPUP 에서 Esc = 목록으로`, !!back && !(await pg.$('.tpick .tff')));
      chk(`${W} 화면 스크립트 오류 없음`, !errs.length, errs.slice(0, 3).join(' | '));
      await pg.close();
    }
  } finally { await br.close(); }
  console.log('화면 캡처', shots); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log("FAIL 실행", e.stack.split(String.fromCharCode(10)).slice(0,4).join(" | ")); process.exit(1); });
