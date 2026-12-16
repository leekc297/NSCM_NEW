// 2026-12-04 사용자 지시 'VMA 에서 지난 프롬프트를 골라 직접 입력하지 않고 작업 선택 · 자주 한 작업은 과정까지 기억'
//   + 같은 날 02:11 '단순작업이나 반복이 거의 없던 작업은 목록에서 제거' → 02:3x '빼지 말고 보이도록', '클로드 계정에서 사용했던 목록'
//   ① 빼는 것 없음: 대분류 진행·회신, 미분류, 짧은 글, 결과 회신, 1번만 한 작업도 보임. 단순작업은 설명에 '단순'
//   ② 묶음: 중분류 안 비슷한 글(화면ID, 숫자 가림)만 한 작업. NSCM 밖 출처(claude.ai, 다른 프로젝트)는 설명에 출처 이름
//   ③ 1~3단계 목록(대분류 → 중분류 → 작업), 작업 정렬(보낸 날, 횟수 많은 것 먼저)
//   ④ 입력 칸 글 = 지난 프롬프트 + 지난 과정. 과정 없으면 중분류 공통 단계, 둘 다 없으면 글만. 화면ID 앞에 붙임
//   ⑤ 목록 파일 없으면 목록 다시 취합만
//   ⑥ VMA 창에만 '작업 고르기' 버튼 = 입력 칸 아래 줄 Mode 선택 상자 바로 뒤(같은 날 사용자 지시 '위치도 상단이 아닌 프롬프트 하단의 MODE 선택 박스 옆')
//      누르면 버튼 위 POPUP(대분류 → 중분류 → 상세, 같은 날 지시 '하단 POPUP 으로 ... 상단에서 고르는 것은 어려움') + pickTask 보냄
//   ⑦ 확장 쪽 case 'pickTask' = 목록 자료(pickData)만 보냄(QuickPick 없음), 다시 취합 = 저장소 scripts/prompt_catalog.py 비동기
//   사용: node test/t_task_pick.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tp = require(path.join(dir, 'task-pick'));
const D = (text, n, days, extra) => Object.assign({ detail: text, text, n, last: days[days.length - 1] + 'T01:00:00Z', days }, extra || {});
const cat = { at: '2026-12-04T02:08:00', nscm: 20, tree: [
  { cat1: '화면 검증', n: 9, subs: [
    { cat2: 'CheckList 실행·재수행', n: 9, medianSec: 329, screens: [['SSP0020', 4], ['SCP0111', 2]], common: [{ step: 'Bash: tools/Harness/verify/run_verify.py', runs: 21 }],
      details: [
        D('SSP0020 CHECKLIST 수행 중 오류 발생, 원인 확인 요청', 1, ['2026-11-20'], { screens: ['SSP0020'] }),
        D('SCP0111 CHECKLIST 수행 중 오류 발생, 원인 확인 요청', 2, ['2026-11-25'], { screens: ['SCP0111'], recipe: { runs: 2, medianSec: 102, steps: [{ step: 'Bash: a.py', runs: 2 }, { step: 'Read: Doc/verify/SCP#/x.md', runs: 2 }] } }),
        D('VMW 화면 목록 메뉴 활성화된 것만 보이게 해주세요', 3, ['2026-11-21'], { projs: ['claude.ai'] }),
        D('오류로 판정해주세요', 4, ['2026-11-01', '2026-11-02'], {}),
        D('결과 회신합니다 ===== START 구간점검', 3, ['2026-11-01', '2026-11-05'], {}),
        D('다운로드 폴더 20260608_01.txt 에 로그 결과 회신 합니다.', 8, ['2026-11-01', '2026-11-05'], {}),
        D('클라우드 결과 <pasted_content id="x"> 표 </pasted_content>', 2, ['2026-11-01', '2026-11-05'], {}),
        D('답변, 진행 보고, 알림 문장은 한국어로 씀. [실행 룰 A-13]', 3, ['2026-11-01', '2026-11-05'], {})] },
    { cat2: '판정·결함 판단', n: 1, details: [D('SSP0024 조치필요 항목 아님 TO-BE RULE', 1, ['2026-11-20'], {})] }] },
  { cat1: '진행·회신', n: 40, subs: [{ cat2: '질의·상태 확인', n: 40, details: [D('진행 상황 알려주세요 지금 어디까지 했나요', 40, ['2026-11-01', '2026-11-02', '2026-11-03'], {})] }] },
  { cat1: '미분류', n: 2, subs: [{ cat2: '미분류', n: 2, details: [D('무엇인지 모를 긴 글 두 번 보냄', 2, ['2026-11-01', '2026-11-02'], {})] }] }] };
chk('① 단순작업 판정', tp.isSimple({ text: '오류로 판정해주세요' }) && tp.isSimple({ text: '결과 회신합니다 ===== START' }) && tp.isSimple({ text: '다운로드 폴더 x.txt 에 로그 결과 회신 합니다.' })
  && tp.isSimple({ text: 'C:\\x\\a.txt 파일에 결과 첨부 했습니다.' }) && tp.isSimple({ text: '긴 글 <pasted_content id="a"> 자료' }) && tp.isSimple({ text: '답변, 진행 보고, 알림 문장은 한국어로 씀.' })
  && !tp.isSimple({ text: 'SSP0020 CHECKLIST 수행 중 오류 발생, 원인 확인 요청' }));
const tree = tp.pickTree(cat);
chk('① 빼는 대분류 없음(진행·회신, 미분류 보임)', tree.map(t => t.cat1).join('|') === '화면 검증|진행·회신|미분류');
const sub = tree[0].subs[0]; const all = cat.tree[0].subs[0].details.length;
chk('① 상세 8건 = 비슷한 글 2건만 1작업으로 묶고 7작업 전부 보임(짧은 글, 결과 회신, 1번만 한 작업 포함)', sub.groups.length === all - 1 && ['오류로 판정', '결과 회신합니다', '다운로드 폴더', 'pasted_content', '답변, 진행 보고', 'VMW'].every(w => sub.groups.some(g => g.text.includes(w))), JSON.stringify(sub.groups.map(g => [g.text.slice(0, 12), g.n, g.days])));
chk('① 1번만 한 중분류(판정·결함 판단)도 보임', tree[0].subs.length === 2 && tree[0].subs[1].groups.length === 1);
const ck = sub.groups.find(g => /CHECKLIST/.test(g.text));
chk('② 비슷한 글(화면만 다름) = 한 작업, 횟수 · 날 합침', !!ck && ck.n === 3 && ck.days === 2 && ck.allScreens.slice().sort().join(',') === 'SCP0111,SSP0020');
const l1 = tp.level1(cat);
chk('③ 1단계 = 다시 취합 + 대분류 전부', l1.length === 4 && l1[0].rebuild && l1[0].label === tp.REBUILD && l1[1].label === '화면 검증' && l1[1].description === `작업 ${all - 1 + 1}개` && l1[1].detail === `CheckList 실행·재수행 ${all - 1}, 판정·결함 판단 1`, JSON.stringify(l1.map(x => [x.label, x.description, x.detail])));
const l2 = tp.level2(l1[1].node);
chk('③ 2단계 = 중분류(작업 수, 중간 시간, 화면)', l2.length === 2 && l2[0].description === `작업 ${all - 1}개 · 중간 5분` && l2[0].detail === 'SSP0020 4, SCP0111 2');
const l3 = tp.level3(l2[0].node); const l3c = l3.find(x => /CHECKLIST/.test(x.label)); const l3v = l3.find(x => /VMW/.test(x.label));
chk('③ 3단계 = 대표(가장 최근 글), 횟수 · 날 수 · 화면 · 시간', !!l3c && l3c.label === 'SCP0111 CHECKLIST 수행 중 오류 발생, 원인 확인 요청' && l3c.description === '3회 · 2일 · 11-25 · 화면 2개 · 중간 2분', JSON.stringify(l3.map(x => [x.label.slice(0, 14), x.description])));
chk('③ 출처 이름(NSCM 밖), 단순 표시', !!l3v && l3v.description === '3회 · 1일 · 11-21 · claude.ai' && l3.find(x => /오류로 판정/.test(x.label)).description.endsWith('단순'));
chk('③ 정렬 = 보낸 날 수, 횟수 많은 것 먼저', l3[0].description.startsWith('8회 · 2일') && /1일/.test(l3[l3.length - 1].description));
chk('③ 정렬 = 보낸 날, 횟수 많은 것 먼저', (() => { const gs = tp.groupsOf({ details: [D('가나다라마바사 작업 하나 요청합니다', 5, ['2026-11-01', '2026-11-02'], {}), D('전혀 다른 일을 해주세요 부탁합니다요', 2, ['2026-11-01', '2026-11-02', '2026-11-03'], {})] }); return gs.length === 2 && /전혀/.test(gs[0].text); })());
chk('④ 과정 있음 = 글 + 지난 과정, SCP# = 그 화면', tp.prefillText(l2[0].node, l3c.node) === 'SCP0111 CHECKLIST 수행 중 오류 발생, 원인 확인 요청\n\n[지난 과정 참고: 지난 2회 · 걸린 시간 중간값 2분 · 자주 쓴 단계: Bash: a.py, Read: Doc/verify/SCP0111/x.md]');
chk('④ 과정 없음 = 중분류 공통 단계', tp.prefillText({ common: [{ step: 'Bash: r.py' }] }, { text: '글 본문 입니다' }) === '글 본문 입니다\n\n[지난 과정 참고: 자주 쓴 단계: Bash: r.py]');
chk('④ 단계도 없음 = 글만, 화면ID 없으면 앞에 붙임', tp.prefillText({ common: [] }, { text: ' 글만 ' }) === '글만' && tp.prefillText({}, { text: '건수 알려주세요', screens: ['SCP0096'] }) === 'SCP0096 건수 알려주세요' && tp.prefillText({}, { text: 'SSP0020 재수행', screens: ['SSP0020'] }) === 'SSP0020 재수행');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tpick-'));
chk('⑤ 목록 파일 없음 = 다시 취합만', tp.load(tmp) === null && tp.level1(null).length === 1 && tp.level1(null)[0].description === '목록 없음');
fs.mkdirSync(path.dirname(tp.catalogPath(tmp)), { recursive: true }); fs.writeFileSync(tp.catalogPath(tmp), JSON.stringify(cat));
chk('⑤ 목록 파일 읽기', (tp.load(tmp) || {}).nscm === 20); fs.rmSync(tmp, { recursive: true, force: true });
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
// 2026-12-04 사용자 지시 '프롬프트 하단 작업 고르기를 VMU 에도, UI 전용 작업만': VMA, VMU 둘 다 버튼, VMU 는 화면 작업만 보이고 고른 글의 화면 ID 를 지금 화면 ID 로
chk('⑥ VMA, VMU 둘 다 버튼, Mode 선택 상자 바로 뒤', /UI&amp;DB Mode<\/option><\/select><\/span>\n {6}<button class="pchip idbtn" id="pickTask" title="\$\{FREE \? [^\n]*\$\{TI\.thist\}<span>작업 고르기<\/span><\/button>\n/.test(wb) && !/class="rtb" id="pickTask"/.test(wb) && /let pickUrl = ''; try \{/.test(wb));
chk('⑥ VMU = 화면 작업만(item.ui, 옛 목록은 대분류), 대분류, 중분류 수 다시 셈', wb.includes("function tpView(d){if(FREE||!d)return d;return Object.assign({},d,{tree:tpFil(d.tree),routine:tpFil(d.routine)});}") &&wb.includes("function tpUi(t,x){return x.ui!=null?!!x.ui:TP_UI1.indexOf(t.cat1)>=0;}") && wb.includes("function tpSet(d){d=tpView(d);"));
chk('⑥ VMU 고른 글 = 지난 화면 ID 1개를 지금 화면 ID 로(여러 개, 화면 ID 없음 = 그대로)', wb.includes("/* Routine work 글의 화면 ID 자리 = VMU 지금 화면, VMA 는 그대로 둠 */if(FREE||!CUR_ID||!v.scr||v.scr.length!==1||v.scr[0]===CUR_ID)return t;return t.split(v.scr[0]).join(CUR_ID);}"));
chk('⑥ 화면 작업 판정 = 화면 검증, DB·화면 보완, 이관·검증 쿼리 + VM 밖 대분류에서 화면 ID 있는 글', tp.isUi('화면 검증', { allScreens: [] }) && tp.isUi('이관·검증 쿼리', null) && tp.isUi('진행·회신', { allScreens: ['SSP0046'] }) && !tp.isUi('진행·회신', { allScreens: [] }) && !tp.isUi('VM 도구', { allScreens: ['SSP0046'] }) && !tp.isUi('VMO·BATCH JOB', { allScreens: ['SCP0104'] }));
chk('⑥ 탭 전환은 data-t 버튼만, 버튼 = POPUP 열기(tpOpen → pickTask)', wb.includes(".rtabs .rtb[data-t]').forEach(b=>b.onclick=()=>showTab(b.dataset.t));") && wb.includes("{const pk=$('pickTask');if(pk)pk.onclick=tpOpen;}") && wb.includes("vscode.postMessage({type:'pickTask'});"));
chk('⑥ POPUP = 버튼 위, 왼쪽 고정(열 늘어도 앞 열 안 움직임), 굵게 없음', wb.includes("tpEl.style.bottom=Math.round(window.innerHeight-r.top+6)+'px'") && wb.includes("tpEl.style.left=") && !wb.includes("tpEl.style.right") && wb.includes('.tpick *{font-weight:400}'));
chk('⑥ 자료 받음 = 그리기, 상세 누름 = 입력 칸 채우고 닫음, Esc, 바깥 누름 = 닫음', wb.includes("else if(m.type==='pickData'){const ok=m.tree&&m.tree.length;if(ok)tpCache=") && /ta\.value=tpText\(v\);taFit\(ta\);showTab\('chat'\);tpClose\(\)/.test(wb) && wb.includes("if(e.key!=='Escape'||!tpEl)return;") && wb.includes("!tpEl.contains(e.target)&&!e.target.closest('#pickTask'))tpClose();"));
const a = wb.indexOf("case 'pickTask': {"); const body = a < 0 ? '' : wb.slice(a, wb.indexOf("case 'pickId': {", a));
chk('⑦ 확장 쪽 = 미리 만든 pick.json 바로 보냄(없으면 만듦) + 당일 글 백그라운드 취합, QuickPick 없음', body.includes('let j = tp.readPick(p.root); if (!j) try { j = tp.build(p.root); }') && body.includes('pickRefresh(p, { rebuild: !!m.rebuild });') && !/showQuickPick/.test(body) && !/await/.test(body) && wb.includes("tpData.src||''"));
chk('⑦ 모은 범위 글 = Claude Code 글 수, claude.ai 글 수 또는 내보내기 파일 없음', tp.srcText({ prompts: 5, sources: { claudeCode: { prompts: 5 }, claudeAi: [] } }) === 'Claude Code 5건 · claude.ai 내보내기 파일 없음'
  && tp.srcText({ sources: { claudeCode: { prompts: 5 }, claudeAi: [{ prompts: 7, error: '' }, { prompts: 0, error: 'x' }] } }) === 'Claude Code 5건 · claude.ai 7건 (읽기 실패 파일 1개)' && tp.srcText(null) === '');
{ const a2 = wb.indexOf('function pickRefresh(p, opt) {'); const rf = a2 < 0 ? '' : wb.slice(a2, wb.indexOf('function freeName()', a2));
  chk('⑦ 취합 = 저장소 스크립트, 비동기 1개만, 당일 = --refresh(30초 안 재실행 안 함, AI 보정 10분에 1번), 다시 취합 = 전체', rf.includes("path.join(p.root, 'tools', 'VibeManager', 'scripts', 'prompt_catalog.py')") && /cp\.spawn\(/.test(rf) && !/spawnSync/.test(rf)
    && rf.includes("[sp, '--refresh', '--root', p.root].concat(ai ? ['--ai'] : [])") && rf.includes('if (pickRun.on) {') && rf.includes('Date.now() - pickRun.endMs < 30000') && rf.includes('Date.now() - pickRun.aiMs > 600000') && wb.includes('for (const w of panels) if (w && w.panel) try {') && fs.existsSync(path.join(dir, 'scripts', 'prompt_catalog.py'))); }
chk('⑧ VMA, VMU 실행 끝 = 방금 보낸 글 목록 반영(백그라운드)', /this\.post\(\{ type: 'claude', state: 'end'[^\n]*\n\s*if \(!this\.orch && !this\.headless\) try \{ pickRefresh\(p\); \}/.test(wb));
chk('⑧ 웹뷰 = pick.json 직접 읽기(TPURL), 받은 목록 기억(tpCache), 새 목록이 와도 고른 대분류, 중분류 유지', wb.includes('const TPURL=${JSON.stringify(pickUrl)};') && wb.includes("asWebviewUri(vscode.Uri.file(require('./task-pick').pickPath(p.root)))") && wb.includes("fetch(TPURL+'?t='+Date.now())") && wb.includes('if(tpCache)tpSet(') && wb.includes("tpI=c1?T.findIndex(function(t){return t.cat1===c1;}):-1;") && wb.includes("tpData.busy?'오늘 글 반영 중':''"));
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tpk-')); const d2 = path.join(tmp, '.vibe', 'prompt_catalog'); fs.mkdirSync(d2, { recursive: true });
  chk('⑧ build 없음 = null(catalog.json 없음)', tp.build(tmp) === null && tp.readPick(tmp) === null);
  fs.writeFileSync(path.join(d2, 'catalog.json'), JSON.stringify(Object.assign({ prompts: 3, sources: { claudeCode: { prompts: 3 }, claudeAi: [] } }, cat)));
  const j = tp.build(tmp); const r = tp.readPick(tmp);
  chk('⑧ build = pick.json(at, src, tree) 쓰고 readPick 이 같은 값, 임시 파일 안 남음', !!j && JSON.stringify(r) === JSON.stringify(j) && j.at === '2026-12-04 02:08' && j.src === 'Claude Code 3건 · claude.ai 내보내기 파일 없음' && j.tree.length === 3 && !fs.existsSync(tp.pickPath(tmp) + '.tmp'));
  fs.writeFileSync(tp.pickPath(tmp), '{깨짐'); chk('⑧ 깨진 pick.json = null(확장 쪽이 catalog.json 에서 다시 만듦)', tp.readPick(tmp) === null);
  fs.rmSync(tmp, { recursive: true, force: true }); }
chk('⑧ prompt_catalog.py = 끝에 pick.json, --refresh(Doc 안 씀, 새 글만 AI), catalog.json 바꿔치기 쓰기', pc0().includes("def build_pick(root):") && pc0().includes("main(argv + ['--no-md'])") && pc0().includes("os.replace(cf + '.tmp', cf)") && pc0().includes("if '--ai' not in argv or not n:"));
{ const pd = tp.pickData(cat); const it = pd[0] && pd[0].subs[0] && pd[0].subs[0].items.find(x => /CHECKLIST/.test(x.label));
  chk('⑦ pickData = 대분류 전부, 중분류, 상세(표시 글, 채울 글)', pd.length === 3 && pd[0].cat1 === '화면 검증' && pd[0].subs.length === 2 && !!it && it.desc === '3회 · 2일 · 11-25 · 화면 2개 · 중간 2분' && it.text === tp.prefillText(cat.tree[0].subs[0], ck) && tp.pickData(null).length === 0, JSON.stringify(pd).slice(0, 300)); }
chk('⑦ 목록 원본 = claude.ai 내보내기 읽기, 분류 나무 = 모든 출처', pc0().includes('def export_recs(paths):') && pc0().includes("rs1 = [r for r in uniq if r['cat1'] == c1]") && pc0().includes("'projs': [q for q, _ in"));
function pc0() { return fs.readFileSync(path.join(dir, 'scripts', 'prompt_catalog.py'), 'utf8'); }
const pc = fs.readFileSync(path.join(dir, 'scripts', 'prompt_catalog.py'), 'utf8');
chk('⑦ 목록에 보낸 날(days) 남김', pc.includes("'days': sorted({_kst(x['ts'])[:10] for x in v if _kst(x['ts'])})[-30:],"));
// 2026-12-04 사용자 지시 '작업 고르기 대분류 맨 아래 TimeLine(위와 구분선 1개), 전체 목록 시간순, 수행 일자 시간 표기(VMA, VMU 공통)'
{ const pd = tp.pickData(cat); const all = []; pd.forEach(t => t.subs.forEach(s => s.items.forEach(x => all.push(x))));
  chk('⑨ 상세마다 at = 대표 글 마지막 수행 한국 시각(YYYY-MM-DD HH:MM)', tp.kst('2026-11-18T06:55:49.165Z') === '2026-11-18 15:55' && tp.kst('') === '' && all.length > 0 && all.every(x => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.at)), all.map(x => x.at).join()); }
// 2026-12-04 사용자 지시 '첫 메뉴 = Routine work / 구분선 / History / Timeline' 로 TimeLine 은 대분류 열 맨 아래에서 첫 메뉴로 옮김
chk('⑨ 첫 메뉴 Timeline(전체 수), 고르면 전 상세 시간 최근 순 한 열, 시각 표기, 누르면 입력 칸 채움(VMA, VMU 같은 코드)', wb.includes("ri('tl','Timeline',tpTL().length)") && wb.includes("if(tpR==='tl'){const L=tpTL();") &&wb.includes("L.sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});") && wb.includes('<span class="tpat">\'+tpEsc(x.at||\'시각 없음\')+\'</span>') && wb.includes("if(x.dataset.t!=null){if(!hover)tpFill(tpTL()[+x.dataset.t]);return;}") && wb.includes('.tpick .tpsep{height:1px;'));
chk('⑨ 새 목록이 와도 고른 첫 메뉴(tpR) 유지, 다시 열면 첫 메뉴 없음', wb.includes("tpData=d;const T=tpTree();tpI=c1?") && !/tpR=''[^\n]*tpSet|function tpSet[^\n]*tpR=/.test(wb) && wb.includes("tpData=null;tpR='';tpI=-1;tpJ=-1;"));
// 2026-12-04 사용자 지시 '작업 고르기 팝업 제일 상단에 현재 범위 하위의 모든 범위 내에서 검색(VMA, VMU 공통)'
chk('⑩ 팝업 맨 위 = 검색 줄(입력 칸, 범위 표시), 열면 입력 칸에 커서', wb.includes("tpEl.innerHTML='<div class=\"tps\"><input id=\"tpq\" type=\"text\"") && wb.includes('<span class="tpsc" id="tpsc">범위: 전체</span></div><div class="tpbody">') && wb.includes('setTimeout(function(){q.focus();},0);'));
chk('⑩ 범위 = 고른 대분류(고른 중분류) 아래 전부, 고른 것 없음, TimeLine = 전체 · 낱말 여러 개 = 모두 포함 · 시각 최근 순 최대 300줄', wb.includes("const base=tpR==='rw'?tpRL():tpR?tpTL():tpRL().concat(tpTL());") && wb.includes("list:base.filter(function(x){return (!t||x.cat1===t.cat1)&&(!s||x.cat2===s.cat2);})};") &&wb.includes('return ws.every(function(w){return h.indexOf(w)>=0;});') && wb.includes('const TPMAX=300;'));
chk('⑩ 검색 중 대분류는 눌러야 범위 바꿈, 결과 누름 = 입력 칸 채움, Esc = 검색어 먼저 지움', wb.includes('if(tpQ.trim()){if(hover)return;if(i!==tpI||tpJ>=0){tpI=i;tpJ=-1;tpRender();}return;}') && wb.includes('if(x.dataset.s!=null){if(!hover){const v=tpSR[+x.dataset.s];if(v&&v.fields)tfOpen(v);else tpFill(v);}return;}') && wb.includes("if(q&&q.value){q.value='';tpQ='';tpRender();q.focus();return;}tpClose();"));
// 2026-12-04 사용자 지시 '작업 고르기 첫 메뉴 = Routine work / 구분선 / History / Timeline. TIMELINE 밖 기존 메뉴는 History 아래.
//   Routine work = 정형업무(DB > 속도개선 > BATCH JOB 속도개선, UI 속도개선)'
{ const rw = tp.routine();
  const sub = rw[0] && rw[0].subs[0]; const labels = sub ? sub.items.map(x => x.label) : [];
  // 2026-12-08 사용자 지시로 문서 > 사용설명서 3개 등록(routine_work.json, VMA 에만 보임). 시험 기준 = routine_work.json
  // 2026-12-16 R555 로 VMW 문서 업무 📝 문서 생성, 📐 UI 설계서도 문서 > 화면 문서 아래 등록(VMA 에만)
  const doc = rw[1] && rw[1].subs[0]; const scr = rw[1] && rw[1].subs[1];
  chk('⑪ routine_work.json 문서 > 사용설명서 > UI 사용설명서(AS-ISvsTO-BE), 사용자 매뉴얼, 운영자 매뉴얼(VMA 에만)', rw[1] && rw[1].cat1 === '문서' && rw[1].n === 5 && doc.cat2 === '사용설명서' && doc.items.map(x => x.label).join() === 'UI 사용설명서(AS-ISvsTO-BE),사용자 매뉴얼,운영자 매뉴얼' && doc.items.every(x => x.ui === false), JSON.stringify(rw.map(c => c.cat1 + ':' + c.n)));
  chk('⑪ routine_work.json 문서 > 화면 문서 > 문서 생성, UI 설계서(VMA 에만, 화면 ID·작성자·작성일 칸, UI 설계서는 캡처 칸)', scr && scr.cat2 === '화면 문서' && scr.items.map(x => x.label).join() === '문서 생성,UI 설계서' && scr.items.every(x => x.ui === false && x.fields && ['화면ID', '작성자', '작성일'].every(k => x.fields.some(f => f.key === k))) && scr.items[1].fields.some(f => f.key === '캡처') && scr.items[0].text.includes("'📝 문서 생성'(체인 docs)") && scr.items[1].text.includes("'📐 UI 설계서'(체인 uidesign)"), JSON.stringify(scr && scr.items.map(x => x.label)));
  chk('⑪ routine_work.json = DB > 속도개선 > BATCH JOB 속도개선(VMA), UI 속도개선(VMA, VMU · 화면 ID 자리)', rw.length === 2 && rw[0].cat1 === 'DB' && rw[0].n === 2 && sub.cat2 === '속도개선' && labels.join() === 'BATCH JOB 속도개선,UI 속도개선' && sub.items[0].ui === false && sub.items[1].ui === true && sub.items[1].text.startsWith('{화면ID} '), JSON.stringify(labels));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tpr-')); const f = path.join(tmp, 'r.json');
  fs.writeFileSync(f, '{깨짐'); const bad = tp.routine(f);
  fs.writeFileSync(f, '﻿' + JSON.stringify({ tree: [{ cat1: 'A', subs: [{ cat2: 'B', items: [{ text: '  글  ' }, { label: '빈 글' }] }, { cat2: 'C', items: [] }] }, { cat1: 'D', subs: [] }] })); const r2 = tp.routine(f);
  fs.rmSync(tmp, { recursive: true, force: true });
  chk('⑪ routine 깨진 파일 = 빈 목록, BOM 읽음, 글 없는 상세·빈 중분류·빈 대분류 뺌, label 없으면 글', bad.length === 0 && r2.length === 1 && r2[0].subs.length === 1 && r2[0].n === 1 && r2[0].subs[0].items[0].label === '글' && r2[0].subs[0].items[0].text === '글' && r2[0].subs[0].items[0].desc === '정형업무', JSON.stringify(r2));
  chk('⑪ pickJson, 확장 쪽 보냄(pickTask, pickPost) = routine 포함', Array.isArray(tp.pickJson(null).routine) && body.includes('{ routine: tp.routine(p.root) }') && wb.includes("Object.assign({}, j, { routine: require('./task-pick').routine(pickRoot) }, extra || {})") && tp.routine(path.resolve(dir, '..', '..')).length === 2 && tp.routine(os.tmpdir()).length === 2);
}
// 웹뷰 고르기 코드를 그대로 떼어 가짜 화면에서 돌림(첫 메뉴 → 대분류 → 중분류 → 상세, 검색 범위, VMU 거름)
{ const a = wb.indexOf('let tpEl=null,tpData=null'); const b = wb.indexOf('function tpOpen(){', a); const src = wb.slice(a, b);
  const run = (free, curId) => {
    const box = { innerHTML: '' }; const sc = { textContent: '' }; const ta = { value: '', focus() { }, setSelectionRange() { } };
    const env = new Function('FREE', 'CUR_ID', '$', 'taFit', 'showTab', 'vscode', 'window', 'document', 'box', 'sc', 'ta', src + '\nreturn {set:function(d){if(!tpEl)tpEl={querySelector:function(s){return s===".tpbody"?box:null;},querySelectorAll:function(){return [];},classList:{add:function(){box.tfon=true;},remove:function(){box.tfon=false;}},remove:function(){},style:{}};tpSet(d);},opts:function(o){tfOpts=o;tfRender();},enter:function(k,val){tfEnter({dataset:{key:k},value:val});},typ:function(k,val){tfInput({dataset:{key:k},value:val});},esc:function(){if(tfItem)tfBack();},tf:function(){return {item:tfItem,vals:tfVals,q:tfQ,msg:tfMsg,on:!!box.tfon};},root:tpRoot,pick:function(ds,hover){tpPick({target:{closest:function(){return {dataset:ds};}}},hover);},get:function(){return {R:tpR,I:tpI,J:tpJ,html:box.innerHTML,sc:sc.textContent,ta:ta.value,scope:tpScope()};},q:function(v){tpQ=v;tpRender();}};');
    return env(free, curId, id => id === 'tpsc' ? sc : id === 't' ? ta : null, () => { }, () => { }, { postMessage() { } }, { innerWidth: 1200, innerHeight: 800 }, {}, box, sc, ta);
  };
  const data = Object.assign({}, tp.pickJson(cat), { routine: tp.routine() });
  const v = run(true, ''); v.set(data); let g = v.get();
  const ord = ['data-r="rw"', 'class="tpsep"', 'data-r="hist"', 'data-r="tl"'].map(k => g.html.indexOf(k));
  chk('⑪ 첫 메뉴 = Routine work, 구분선, History, Timeline 순서 · 처음엔 다음 열 없음', ord.every(x => x > 0) && ord[0] < ord[1] && ord[1] < ord[2] && ord[2] < ord[3] && g.R === '' && !g.html.includes('data-i=') && (g.html.match(/class="tpsep"/g) || []).length === 1 && />Routine work</.test(g.html) && />History</.test(g.html) && />Timeline</.test(g.html), ord.join());
  v.pick({ r: 'hist' }, true); g = v.get();
  chk('⑪ History = 기존 대분류 전부(Timeline 밖)', g.R === 'hist' && (g.html.match(/data-i="/g) || []).length === data.tree.length && data.tree.every(t => g.html.includes('>' + t.cat1 + '<')) && !g.html.includes('data-r="tl" ') , String((g.html.match(/data-i="/g) || []).length));
  v.pick({ r: 'rw' }, true); g = v.get();
  chk('⑪ Routine work = 대분류 2개(DB, 문서)면 대분류 열부터', g.R === 'rw' && g.I === -1 && g.html.includes('>DB<') && g.html.includes('>문서<'));
  v.pick({ i: '0' }, true); g = v.get();
  chk('⑪ Routine work › DB = 중분류 열(속도개선)', g.R === 'rw' && g.I === 0 && g.html.includes('>속도개선<'));
  v.pick({ j: '0' }, true); g = v.get();
  chk('⑪ 속도개선 → 상세 2개(BATCH JOB 속도개선, UI 속도개선)', g.J === 0 && g.html.includes('>BATCH JOB 속도개선<') && g.html.includes('>UI 속도개선<'));
  v.set(data); g = v.get(); chk('⑪ 새 목록이 와도 Routine work › DB › 속도개선 유지', g.R === 'rw' && g.I === 0 && g.J === 0);
  v.root(''); v.q('속도개선'); g = v.get();
  chk('⑪ 첫 메뉴 안 고름 + 검색 = Routine work, History 전부에서 찾음', g.scope.name === '전체' && g.html.includes('Routine work › DB › 속도개선'), g.sc);
  v.q(''); v.pick({ r: 'tl' }, true); g = v.get();
  chk('⑪ Timeline = 시간순 한 열, Routine work 정형업무 안 섞임', g.R === 'tl' && (g.html.match(/data-t="/g) || []).length === data.tree.reduce((a, t) => a + t.n, 0) && !g.html.includes('BATCH JOB 속도개선'));
  const u = run(false, 'SSP0045'); u.set(data); u.pick({ r: 'rw' }, true); u.pick({ j: '0' }, true); g = u.get();
  chk('⑪ VMU Routine work = 화면 작업(UI 속도개선)만', g.html.includes('>UI 속도개선<') && !g.html.includes('>BATCH JOB 속도개선<'));
  // 2026-12-04 사용자 지시 'BATCH JOB = JOB NAME, PKG, SP 1개 이상 입력 또는 선택 · UI = UI_ID, 조회/저장, 대상 부분 · 입력은 VS Code 상단 입력 상자 대신 POPUP'
  const O = { at: '2026-12-04 14:40', batch: [{ name: 'JOB_PR_SSP_PLN_SHIP_PLAN_40', kind: 'JOB', desc: 'DISABLED' }, { name: 'PKG_DMF0082', kind: 'PKG', desc: '배치 로그 30일 4194건' }, { name: 'PR_SSP_ANL_SHIP_PLAN_40', kind: 'SP', desc: 'JOB 안' }],
    screens: [{ id: 'SSP0045', name: 'Shipment Plan', type: 'SCREEN' }, { id: 'DMF0082', name: 'Batch Price', type: 'SCREEN' }],
    parts: { SSP0045: [{ sht: 'main', btn: 'SEARCH', api: 'P_SSP0045_GET', kind: '조회' }, { sht: 'calendar', btn: 'SEARCH', api: 'P_SSP0045_CALENDAR_GET', kind: '조회' }, { sht: 'main', btn: 'SAVE', api: 'P_SSP0045_SAVE', kind: '저장' }] } };
  u.pick({ k: '0' }, false); let t = u.tf(); g = u.get();
  chk('⑫ VMU UI 속도개선 누름 = 입력 POPUP(입력 칸 안 채움), 화면 ID = 지금 화면', !!t.item && t.on && g.ta === '' && t.vals['화면ID'] === 'SSP0045' && g.html.includes('화면 ID *') && g.html.includes('data-f="rad"') && g.html.includes('입력 칸에 채우기'));
  u.opts(O); u.pick({ f: 'ok' }, false); t = u.tf();
  chk('⑫ 필수 칸 비면 채우지 않고 빈 칸 알림', !!t.item && t.msg === '빈 칸: 구분' && u.get().ta === '', t.msg);
  u.pick({ f: 'rad', key: '구분', v: '조회' }, false); g = u.get();
  chk('⑫ 구분 조회 = 그 화면 조회 버튼만(시트 · 버튼 · 호출 프로시저)', g.html.includes('main · SEARCH · P_SSP0045_GET') && g.html.includes('calendar · SEARCH') && !g.html.includes('P_SSP0045_SAVE'));
  u.pick({ f: 'tog', key: '대상부분', v: 'main SEARCH(P_SSP0045_GET)' }, false); u.pick({ f: 'rad', key: '구분', v: '저장' }, false); t = u.tf(); g = u.get();
  chk('⑫ 구분 바꾸면 대상 부분 선택 지움, 저장 버튼만', t.vals['대상부분'].length === 0 && g.html.includes('P_SSP0045_SAVE') && !g.html.includes('P_SSP0045_GET'));
  u.pick({ f: 'rad', key: '구분', v: '조회' }, false); u.pick({ f: 'tog', key: '대상부분', v: 'main SEARCH(P_SSP0045_GET)' }, false); u.typ('상황', 'Division 82 조회 9초'); u.pick({ f: 'ok' }, false); g = u.get(); t = u.tf();
  chk('⑫ 채우기 = 화면 ID, 구분, 대상 부분, 자세한 부분, 매뉴얼 경로가 든 글 · POPUP 닫힘', !t.item && g.ta.startsWith('SSP0045 화면 조회 속도를 개선합니다.') && g.ta.includes('대상 부분: main SEARCH(P_SSP0045_GET)') && g.ta.includes('자세한 부분: Division 82 조회 9초') && g.ta.includes('Doc/routine/UI_속도개선_작업매뉴얼.md') && !/[{}]/.test(g.ta), g.ta.slice(0, 120));
  const w = run(true, ''); w.set(data); w.pick({ r: 'rw' }, true); w.pick({ i: '0' }, true); w.pick({ j: '0' }, true); w.pick({ k: '0' }, false); w.opts(O); g = w.get(); t = w.tf();
  chk('⑫ VMA BATCH JOB 속도개선 = 입력 POPUP, 목록에 JOB, PKG, SP', t.item && t.item.label === 'BATCH JOB 속도개선' && g.html.includes('[JOB] JOB_PR_SSP_PLN_SHIP_PLAN_40') && g.html.includes('[PKG] PKG_DMF0082') && g.html.includes('[SP] PR_SSP_ANL_SHIP_PLAN_40'));
  w.pick({ f: 'add', key: '대상', v: 'JOB_PR_SSP_PLN_SHIP_PLAN_40' }, false); w.enter('대상', 'pr_a, PKG_B.P_C  pr_a'); g = w.get(); t = w.tf();
  chk('⑫ 목록 누름 + 직접 입력(쉼표, 띄어쓰기로 여러 개, 대문자, 중복 1번) = 여러 개 · 고른 것은 목록에서 빠짐', t.vals['대상'].join() === 'JOB_PR_SSP_PLN_SHIP_PLAN_40,PR_A,PKG_B.P_C' && !g.html.includes('[JOB] JOB_PR_SSP_PLN_SHIP_PLAN_40') && g.html.includes('data-f="rm"'), t.vals['대상'].join());
  w.pick({ f: 'rm', key: '대상', v: 'PR_A' }, false); w.typ('대상', 'shiP_plan'); g = w.get();
  chk('⑫ 빼기 · 입력 글자로 목록 거름(대소문자 무시)', w.tf().vals['대상'].join() === 'JOB_PR_SSP_PLN_SHIP_PLAN_40,PKG_B.P_C');
  // 2026-12-04 사용자 지시 '공백도 나누는 글자로': 입력 중 공백, 쉼표를 치면 앞 이름은 바로 칩, 마지막 글자만 입력 칸에 남음
  w.typ('대상', 'pr_x pr_y,pkg_z  pr_w'); t = w.tf();
  chk('⑮ 입력 중 공백, 쉼표 = 나누는 글자(앞 이름 3개 칩, 마지막 PR_W 는 입력 칸에 남음)', t.vals['대상'].join() === 'JOB_PR_SSP_PLN_SHIP_PLAN_40,PKG_B.P_C,PR_X,PR_Y,PKG_Z' && t.q['대상'] === 'pr_w', t.vals['대상'].join() + ' / ' + t.q['대상']);
  ['PR_X', 'PR_Y', 'PKG_Z'].forEach(v => w.pick({ f: 'rm', key: '대상', v }, false)); w.typ('대상', 'shiP_plan');
  w.pick({ f: 'ok' }, false); g = w.get();
  chk('⑫ 채우기 = 대상 여러 개(입력 중 글자 포함), 상황 빈 줄 뺌', g.ta.startsWith('BATCH JOB 속도를 개선합니다.') && g.ta.includes('대상: JOB_PR_SSP_PLN_SHIP_PLAN_40, PKG_B.P_C, SHIP_PLAN') && !g.ta.includes('상황:') && g.ta.includes('Doc/routine/BATCHJOB_속도개선_작업매뉴얼.md'), g.ta.split('\n')[1]);
  const x = run(true, ''); x.set(data); x.pick({ r: 'rw' }, true); x.pick({ i: '0' }, true); x.pick({ j: '0' }, true); x.pick({ k: '1' }, false); x.opts(O); x.typ('화면ID', 'ssp0045'); t = x.tf(); g = x.get();
  chk('⑫ VMA UI 속도개선 = 화면 ID 직접 입력(대문자) + 목록 거름, Esc = 목록으로', t.vals['화면ID'] === 'SSP0045' && g.html.includes('SSP0045  Shipment Plan'));
  x.esc(); t = x.tf(); g = x.get(); chk('⑫ Esc 뒤 = 첫 메뉴 목록, 입력 POPUP 닫힘', !t.item && !t.on && g.html.includes('data-r="rw"'));
  // 개선안 20261210001452_SELF(R470): 종류, 화면 모듈 0건 = 목록 위 경고(VMA, VMU 공통)
  { const M = ['COM', 'DMF', 'SCM', 'SCP', 'SDM', 'SSP', 'SYS'].map(m => ({ id: m + '0001', name: m, type: 'SCREEN' })); const warn = h => (h.match(/<div class="tpe tfw">([^<]*)<\/div>/) || ['', ''])[1];
    const open = (free, k) => { const e = run(free, ''); e.set(data); e.pick({ r: 'rw' }, true); if (free) e.pick({ i: '0' }, true); e.pick({ j: '0' }, true); e.pick({ k }, false); return o => { e.opts(o); return warn(e.get().html); }; };
    const bt = open(true, '0'); const full = Object.assign({}, O, { screens: M });
    const b1 = [bt(full), bt(Object.assign({}, full, { batch: O.batch.filter(x => x.kind !== 'PKG') })), bt(Object.assign({}, full, { counts: { jobs: 1, packages: 0, procedures: 1 } })), bt(null)];
    chk('⑰ BATCH 목록 경고 = 3종 있으면 없음, PKG 0건(목록, counts 기준)이면 보임, 목록 받기 전 없음', b1.join('|') === '|PKG 0건, 사내 DB 조회 확인|PKG 0건, 사내 DB 조회 확인|', b1.join('|'));
    for (const [nm, f] of [['VMA', open(true, '1')], ['VMU', open(false, '0')]]) { const r = [f(full), f(Object.assign({}, full, { screens: M.filter(x => !x.id.startsWith('SSP')) }))]; chk(`⑰ ${nm} 화면 모듈 SSP 0건 = 경고, 전 모듈 있으면 없음`, r.join('|') === '|SSP 0건, 사내 DB 조회 확인', r.join('|')); }
    const real = tp.readOpts(path.resolve(dir, '..', '..')); if (real) { const r = [bt(real), open(true, '1')(real)]; chk('⑰ 지금 routine_options.json = 0건 종류 없음', r.join('') === '', r.join('|')); } }
  const vals = { 대상: ['A', 'B'], 상황: '', 화면ID: 'X' };
  chk('⑫ 글 만들기 규칙 = 확장 쪽 fillText, 웹뷰 tfText 같은 규칙(빈 값 줄 뺌, 여러 값 쉼표)', tp.fillText('대상: {대상}\n상황: {상황}\n{화면ID} 끝', vals) === '대상: A, B\nX 끝' && wb.includes("function tfText(t,vals){return String(t||'').split(TFNL).filter("));
  chk('⑫ 선택 목록 = 확장 쪽 routineOpts(없거나 12시간 지남, 새로 = routine_options.py 1개만, 180초 상한) · 새 입력 코드에 상단 입력 상자 없음', wb.includes("case 'routineOpts': routineOpts(p, !!m.refresh); break;") && wb.includes("'scripts', 'routine_options.py')") && wb.includes('if (!(!j || refresh || age > 12 * 3600000) || optRun.on) return;') && wb.includes("e2 = '180초 넘음'") && !/QuickPick|InputBox/.test(wb.slice(wb.indexOf('let tfItem=null'), wb.indexOf('function tpOpen(){'))) && fs.existsSync(path.join(dir, 'scripts', 'routine_options.py')));
  chk('⑫ 규칙 = 값 입력, 선택은 상단 입력 상자 대신 POPUP(10_RULES_KEEP A-18)', fs.readFileSync(path.join(dir, 'rules', '10_RULES_KEEP.md'), 'utf8').includes('18. VM 기능에서 값을 입력받거나 고르게 할 때 VS Code 상단 입력 상자'));
  const rf = tp.routine(); chk('⑫ routine 상세에 fields 전달(BATCH = multi batch, UI = one screens, radio 조회/저장/기타, checks parts dep)', rf[0].subs[0].items[0].fields[0].type === 'multi' && rf[0].subs[0].items[0].fields[0].src === 'batch' && rf[0].subs[0].items[1].fields.map(f => f.type).join() === 'one,radio,checks,text' && rf[0].subs[0].items[1].fields[1].choices.join() === '조회,저장,기타' && rf[0].subs[0].items[1].fields[2].dep.join() === '화면ID,구분');
}
// 2026-12-04 사용자 지시 'BATCH JOB 이름 순으로 SORT': 선택 목록 = 이름 순(JOB, PKG, SP 섞음). 만든 파일이 있으면 실제 순서도 봄
{ const src = fs.readFileSync(path.join(dir, 'scripts', 'routine_options.py'), 'utf8'); const o = tp.readOpts(path.resolve(dir, '..', '..'));
  const b = (o && o.batch) || []; const sorted = b.every((e, i) => i === 0 || b[i - 1].name <= e.name);
  chk('⑬ BATCH JOB 선택 목록 = 이름 순', src.includes("bl = sorted(batch.values(), key=lambda e: e['name'])") && !/bl\.sort\(/.test(src) && (!o || sorted), o ? `${b.length}건 ${b.slice(0, 2).map(e => e.name).join(', ')}` : '파일 없음(코드만 봄)'); }
// 2026-12-04 사용자 'BATCH JOB 팝업 PKG 목록 안 보임(전체 DB 객체 PKG, SP, JOB), UI 팝업 SSP 화면 안 보임': DB 전체 PACKAGE, PROCEDURE 수록 + 거르기 단추(groups) + 그리는 건수 300
{ const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const o = tp.readOpts(path.resolve(dir, '..', '..')); const rf = tp.routine();
  const f0 = rf[0].subs[0].items[0].fields[0], f1 = rf[0].subs[0].items[1].fields[0];
  chk('⑭ 칸 groups = 대상 kind, 화면ID prefix · 웹뷰 거르기 단추, TFMAX 300', f0.groups === 'kind' && f1.groups === 'prefix' && wb.includes('function tfGrpHtml(f)') && wb.includes("else if(a==='grp'){tfGrp[k]=v||'';") && wb.includes('TFMAX=300'));
  if (o) { const b = o.batch || [], c = o.counts || {}; const n = k => b.filter(e => e.kind === k).length;
    chk('⑭ BATCH 목록 = DB PACKAGE, PROCEDURE 전부 + JOB', n('PKG') >= c.packages && n('SP') >= c.procedures && n('JOB') === c.jobs && c.packages > 0, `JOB ${n('JOB')}, PKG ${n('PKG')}(DB ${c.packages}), SP ${n('SP')}(DB ${c.procedures})`);
    const ssp = (o.screens || []).filter(x => /^SSP/.test(x.id)).length; chk('⑭ 화면 목록에 SSP 화면 있음', ssp > 0, 'SSP ' + ssp + '개 / 전체 ' + (o.screens || []).length); } }
// 개선안 20261209204222_SELF: 웹뷰 수신, 송신 기록(noteWv) → U70 판정. 가짜 vscode 로 VMA, VMU 창을 열고 pickTask 를 보냄
(async () => {
  const Module = require('module'); const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : stub), apply: () => stub, construct: () => stub });
  const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tpwv-')); fs.mkdirSync(path.join(root, '.vibe', 'orch'), { recursive: true });
  try {
    const wbm = require(path.join(dir, 'workbench')); const uc = require(path.join(dir, 'orch-usercheck'));
    const api = { paths: () => ({ root, vibeDir: path.join(root, '.vibe'), extDir: dir, python: path.join(root, 'no_python.exe'), language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions' }), loadSteps: () => [], record() { }, ctx: { extensionPath: dir, workspaceState: { get: (k, d) => d, update: () => Promise.resolve() } } };
    const det = () => uc.DETECTORS.webviewActionNoAck({ id: 'U70', params: {} }, { now: Date.now() + 6000 });
    for (const [nm, openW] of [['VMA', wbm.restoreFree], ['VMU', wbm.restoreVmu]]) {
      const sent = []; const recv = []; let mute = false; const disp = () => ({ dispose() { } });
      const panel = { visible: true, active: true, title: '', webview: { html: '', cspSource: '', options: {}, asWebviewUri: u => u, postMessage: m => { if (mute) throw new Error('닫힌 창'); sent.push(m); return Promise.resolve(true); }, onDidReceiveMessage: f => { recv.push(f); return disp(); } }, onDidDispose: disp, onDidChangeViewState: disp, reveal() { } };
      openW(api, panel, {}); const push = m => Promise.all(recv.map(f => f(m)));
      uc.wvClear(); await push({ type: 'pickTask' });
      chk(`⑯ ${nm} 작업 고르기 누름 = pickData 보냄, U70 실패 0건`, sent.some(m => m.type === 'pickData') && det().length === 0, JSON.stringify(det()));
      uc.wvClear(); mute = true; await push({ type: 'pickTask' }); const r = det();
      chk(`⑯ ${nm} pickData 를 못 보냄 = U70 실패 1건(수신 기록 있음, 창 ${nm})`, r.length === 1 && r[0].detail.includes(`창 ${nm}`), JSON.stringify(r));
      uc.wvClear(); await push({ type: 'pickTask', rebuild: true }); chk(`⑯ ${nm} 목록 다시 취합 = 5초 판정에서 뺌`, det().length === 0, JSON.stringify(det()));
    }
    uc.wvClear();
  } catch (e) { chk('⑯ 예외 없음', false, e && e.stack); }
  finally { Module._load = orig; try { fs.rmSync(root, { recursive: true, force: true }); } catch { } }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
