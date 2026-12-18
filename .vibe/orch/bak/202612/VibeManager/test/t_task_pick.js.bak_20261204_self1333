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
chk('⑥ VMU = 화면 작업만(item.ui, 옛 목록은 대분류), 대분류, 중분류 수 다시 셈', wb.includes("function tpView(d){if(FREE||!d||!d.tree)return d;") && wb.includes("function tpUi(t,x){return x.ui!=null?!!x.ui:TP_UI1.indexOf(t.cat1)>=0;}") && wb.includes("function tpSet(d){d=tpView(d);"));
chk('⑥ VMU 고른 글 = 지난 화면 ID 1개를 지금 화면 ID 로(여러 개, 화면 ID 없음 = 그대로)', wb.includes("function tpText(v){let t=v.text||'';if(FREE||!CUR_ID||!v.scr||v.scr.length!==1||v.scr[0]===CUR_ID)return t;return t.split(v.scr[0]).join(CUR_ID);}"));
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
chk('⑧ 웹뷰 = pick.json 직접 읽기(TPURL), 받은 목록 기억(tpCache), 새 목록이 와도 고른 대분류, 중분류 유지', wb.includes('const TPURL=${JSON.stringify(pickUrl)};') && wb.includes("asWebviewUri(vscode.Uri.file(require('./task-pick').pickPath(p.root)))") && wb.includes("fetch(TPURL+'?t='+Date.now())") && wb.includes('if(tpCache)tpSet(') && wb.includes("tpI=tl?-2:c1?T.findIndex(function(t){return t.cat1===c1;}):-1;") && wb.includes("tpData.busy?'오늘 글 반영 중':''"));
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
chk('⑨ 대분류 열 맨 아래 = 구분선 1개 + TimeLine(전체 수), 고르면 전 상세 시간 최근 순 한 열, 시각 표기, 누르면 입력 칸 채움(VMA, VMU 같은 코드)', wb.includes('\'<div class="tpsep"></div><div class="tpi tptl\'+(tpI===-2?\' sel\':\'\')+\'" data-i="-2"><span class="tpl">TimeLine</span>') && wb.includes("L.sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});") && wb.includes('<span class="tpat">\'+tpEsc(x.at||\'시각 없음\')+\'</span>') && wb.includes("if(x.dataset.t!=null){if(!hover)tpFill(tpTL()[+x.dataset.t]);return;}") && wb.includes('.tpick .tpsep{height:1px;'));
chk('⑨ 새 목록이 와도 TimeLine 고른 상태 유지', wb.includes("const tl=tpI===-2;tpData=d;const T=d.tree||[];tpI=tl?-2:"));
// 2026-12-04 사용자 지시 '작업 고르기 팝업 제일 상단에 현재 범위 하위의 모든 범위 내에서 검색(VMA, VMU 공통)'
chk('⑩ 팝업 맨 위 = 검색 줄(입력 칸, 범위 표시), 열면 입력 칸에 커서', wb.includes("tpEl.innerHTML='<div class=\"tps\"><input id=\"tpq\" type=\"text\"") && wb.includes('<span class="tpsc" id="tpsc">범위: 전체</span></div><div class="tpbody">') && wb.includes('setTimeout(function(){q.focus();},0);'));
chk('⑩ 범위 = 고른 대분류(고른 중분류) 아래 전부, 고른 것 없음, TimeLine = 전체 · 낱말 여러 개 = 모두 포함 · 시각 최근 순 최대 300줄', wb.includes("return {name:t?t.cat1+(s?' › '+s.cat2:''):'전체',list:tpTL().filter(function(x){return (!t||x.cat1===t.cat1)&&(!s||x.cat2===s.cat2);})};") && wb.includes('return ws.every(function(w){return h.indexOf(w)>=0;});') && wb.includes('const TPMAX=300;'));
chk('⑩ 검색 중 대분류는 눌러야 범위 바꿈, 결과 누름 = 입력 칸 채움, Esc = 검색어 먼저 지움', wb.includes('if(tpQ.trim()){if(hover)return;if(i!==tpI||tpJ>=0){tpI=i;tpJ=-1;tpRender();}return;}') && wb.includes('if(x.dataset.s!=null){if(!hover)tpFill(tpSR[+x.dataset.s]);return;}') && wb.includes("if(q&&q.value){q.value='';tpQ='';tpRender();q.focus();return;}tpClose();"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
