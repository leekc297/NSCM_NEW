// 개선안 20261215034739_SELF 시험: 반영 뒤 다시 읽기(hotReload)를 VMO 엔진 프로세스에도 적용(orch-selfcheck.js engineHotReload)
//   (가) 사본 orch-usercheck.js 에 새 내보내기 _hotMark 를 더하고 applySynced 를 부르면 엔진 호출 _hotMark 가 값을 돌려줌(고치기 전 = '함수 없음' 거절)
//   (나) 앞뒤 엔진 pid 같음(엔진을 끝내지 않음)
//   (다) cont 조건 없는 옛 gateDurationLong 을 엔진에 먼저 읽힌 뒤 지금 판으로 바꿔 다시 읽히면 U49 사례 3건 fail 3건 → 0건
//   (라) 엔진이 꺼져 있거나 떠 있지 않으면 엔진을 띄우지 않음(starts 그대로)
//   엔진 이벤트 selfcheck.hotreload 에 proc 'engine'
//   VibeManager 의 .js, .json 을 임시 폴더로 복사해 그 사본으로 엔진을 띄움. 사용: node test/t_engine_hotreload.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'enghot-')); const vibeDir = path.join(root, '.vibe');
const vmT = path.join(root, 'tools', 'VibeManager'); fs.mkdirSync(vmT, { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch', 'selfcheck'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
for (const f of fs.readdirSync(dir)) if (/\.(js|json)$/i.test(f) && fs.statSync(path.join(dir, f)).isFile()) fs.copyFileSync(path.join(dir, f), path.join(vmT, f));
const p = { root, vibeDir, extDir: path.join(root, 'inst') };
const ucFile = path.join(vmT, 'orch-usercheck.js'); const ucSrc = fs.readFileSync(ucFile, 'utf8');
const CONT_RE = /const cont = \(g, r\) => [^\n]*;/;

(async () => {
  const eng = require(path.join(vmT, 'vmo-engine'));
  const sc = require(path.join(vmT, 'orch-selfcheck'));
  sc.init({ paths: () => p, vmDir: vmT, timer: false, autoSync: false, incidents: false, hotStale: false });
  const init = () => ({ paths: p, opts: { timer: false, autoSync: false, incidents: false, hotStale: false } });
  const callUc = (fn, args) => eng.call({ module: 'orch-usercheck.js', fn, args: args || [], init: init() }, { timeoutMs: 120000 });
  // (라) 꺼짐 = 엔진 안 띄움
  eng.enable(false); const s0 = eng.status().starts;
  const r0 = sc.engineHotReload(['orch-usercheck.js']);
  chk('(라) 엔진 꺼짐 = 부르지 않음, starts 그대로', r0 === null && eng.status().starts === s0 && !eng.status().alive, `${s0}/${eng.status().starts}`);
  eng.enable(true);
  const r1 = sc.engineHotReload(['orch-usercheck.js']);
  chk('(라) 켜졌지만 엔진이 떠 있지 않음 = 부르지 않음, starts 그대로', r1 === null && eng.status().starts === s0 && !eng.status().alive, `${s0}/${eng.status().starts}`);
  // 엔진에 지금 판 orch-usercheck 를 읽힘
  let e1 = ''; try { await callUc('_hotMark'); } catch (e) { e1 = e.message; }
  chk('(가) 고치기 전 엔진 _hotMark = 함수 없음', /함수 없음/.test(e1), e1.slice(0, 80));
  const pid1 = (await eng.ping()).pid;
  // (가) 새 내보내기 추가 → applySynced
  fs.writeFileSync(ucFile, ucSrc + "\nmodule.exports._hotMark = () => 'hot-1';\n");
  const a1 = sc.applySynced(['orch-usercheck.js']); const ev1 = await sc._engineHotLast();
  chk('(가) 확장 다시 읽기 hot 에 orch-usercheck.js', (a1.hot || []).includes('orch-usercheck.js'), JSON.stringify(a1).slice(0, 200));
  chk('(가) 엔진 다시 읽기 hot 에 orch-usercheck.js', ev1 && (ev1.hot || []).includes('orch-usercheck.js'), JSON.stringify(ev1).slice(0, 200));
  let v1 = null; try { v1 = await callUc('_hotMark'); } catch (e) { v1 = e.message; }
  chk('(가) 엔진 호출 _hotMark = hot-1', v1 === 'hot-1', String(v1).slice(0, 80));
  const pid2 = (await eng.ping()).pid;
  chk('(나) 앞뒤 엔진 pid 같음', pid1 > 0 && pid1 === pid2, `${pid1}/${pid2}`);
  // (다) U49 사례 3건(회차 189초와 177초 간격 18초, 173초와 167초 간격 15초, 230초와 233초 간격 31초)
  const now = Date.now(); const events = []; const cases = [[189, 18, 177], [173, 15, 167], [230, 31, 233]];
  cases.forEach(([a, g, b], k) => {
    const s1 = now - (3 - k) * 3600000; const m1 = s1 + a * 1000; const m2 = m1 + g * 1000 + b * 1000;
    events.push({ type: 'selfcheck', why: '개선안 반영 게이트(반영 전)', ms: m1, sec: a, ran: ['S1', 'S2', 'S4'], propId: `P${k}`, restaleNo: 0 });
    events.push({ type: 'selfcheck', why: '개선안 반영 게이트(반영 뒤)', ms: m2, sec: b, ran: ['S1', 'S2', 'S4'], propId: `P${k}`, restaleNo: 0 });
  });
  const u = { id: 'U49', params: { maxSec: 300, gapSec: 60 } }; const x = { events, now };
  chk('(다) 지금 판에 cont 조건 있음', CONT_RE.test(ucSrc));
  fs.writeFileSync(ucFile, ucSrc.replace(CONT_RE, 'const cont = () => true;'));
  sc.applySynced(['orch-usercheck.js']); await sc._engineHotLast();
  const f1 = await callUc('DETECTORS.gateDurationLong', [u, x]);
  chk('(다) 옛 판(cont 없음) 엔진 판정 fail 3건', Array.isArray(f1) && f1.filter(o => o.level === 'fail').length === 3, (f1 || []).map(o => o.what).join(' / ').slice(0, 300));
  fs.writeFileSync(ucFile, ucSrc);
  sc.applySynced(['orch-usercheck.js']); await sc._engineHotLast();
  const f2 = await callUc('DETECTORS.gateDurationLong', [u, x]);
  chk('(다) 지금 판으로 다시 읽은 뒤 엔진 판정 fail 0건', Array.isArray(f2) && f2.length === 0, (f2 || []).map(o => o.what).join(' / ').slice(0, 300));
  chk('(나) 다시 읽기 3번 뒤에도 엔진 pid 같음, starts 1', (await eng.ping()).pid === pid1 && eng.status().starts === s0 + 1, `${eng.status().starts}`);
  // 엔진 이벤트 proc engine
  const evf = path.join(vibeDir, 'orch', 'events.jsonl');
  const lines = fs.existsSync(evf) ? fs.readFileSync(evf, 'utf8').trim().split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }) : [];
  const hr = lines.filter(e => e.type === 'selfcheck.hotreload' || e.kind === 'selfcheck.hotreload' || JSON.stringify(e).includes('selfcheck.hotreload'));
  chk('엔진 selfcheck.hotreload 이벤트 proc engine 1건 이상', hr.some(e => JSON.stringify(e).includes('"proc":"engine"')), `${hr.length}건 ${JSON.stringify(hr[0] || {}).slice(0, 160)}`);
  eng.enable(false);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); try { require(path.join(vmT, 'vmo-engine')).stop(); } catch { } process.exit(1); });
