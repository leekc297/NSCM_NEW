// 2026-12-07 사용자 지시 시험(실제 설정 파일에 쓰지 않음)
//   'VM의 모든 창에서 … 빈공간을 더블클릭 했을 때, 맨 밑이 아니면 맨 밑으로, 맨 밑이면 맨 위로'
//   'VMA, VMU 는 CONSOLE 창의 빈공간, VMO, VMW 는 바탕화면이나 BOARD 외 공간'
//   '올빗모드에서 외계인 표기 여부도 설정에 추가, 최초 은하를 복합은하로 할지도 설정에서 선택'
//   브라우저 동작(실제 클릭)은 미리보기에서 확인함. 이 시험은 코드 연결과 구문을 봄
//   사용: node test/t_dblscroll_orbit.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const vm = require('vm');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
process.env.VM_USER_SETTINGS = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vm-dbl-')), 'user-settings.json');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');

// ① 더블클릭 스크롤 스크립트
const dbl = require(path.join(dir, 'dblscroll')).JS; const body = dbl.replace(/<\/?script[^>]*>/g, '');
let se = ''; try { new vm.Script(body); } catch (e) { se = e.message; } chk('① dblscroll 스크립트 구문', !se, se);
chk('① 맨 밑 판정 4px, 맨 밑 → 맨 위, 아니면 맨 밑', /sc\.scrollTop\+sc\.clientHeight>=sc\.scrollHeight-4/.test(body) && /top:bottom\?0:sc\.scrollHeight/.test(body));
chk('① 객체 제외(단추, 입력, 링크, 표, 목록, 분할 막대, data-nodbl), 글자 위, 상자 안, 이미 처리된 더블클릭', /a,button,input,textarea,select/.test(body) && /\[role=separator\]/.test(body) && /\[data-nodbl\]/.test(body) && /onText\(e\.clientX,e\.clientY\)/.test(body) && /boxed\(n\)/.test(body) && /e\.defaultPrevented/.test(body));
chk('① data-dbl-area 있으면 그 안만, 그 안 스크롤만', /document\.querySelector\('\[data-dbl-area\]'\)/.test(body) && /t\.closest\('\[data-dbl-area\]'\)/.test(body));
chk('① 스크롤 영역 없으면 다른 영역을 움직이지 않음(가장 큰 영역 대체 없음)', !/querySelectorAll\('\*'\)/.test(body));
const tt = require(path.join(dir, 'tiptheme'));
const h1 = tt.inject('<html><head><script nonce="N1">x</script></head><body></body></html>');
chk('① tiptheme.inject = 풍선 + 더블클릭 스크립트, CSP nonce 둘 다', (h1.match(/nonce="N1"/g) || []).length === 3 && h1.includes('id="vmdbl-js" nonce="N1"'));
chk('① 두 번 넣지 않음', tt.inject(h1) === h1);
chk('① VMU, VMA = Console(#chat) 만 대상(data-dbl-area)', rd('workbench.js').includes('<div id="chat" data-dbl-area>'));
const wz = rd('vm-wizard-panel.js');
chk('① 마법사, 스킬 창도 tiptheme.inject', wz.includes("panel.webview.html = require('./tiptheme').inject(html(nonce") && wz.includes("skillPanel.webview.html = require('./tiptheme').inject(skillsHtml(nonce"));
const oc = rd('orchestra.js'); const jb = rd('jobs.js');
chk('① VMO, VMW = data-dbl-area 없음(바탕, 카드 밖 빈 공간)', !/data-dbl-area/.test(oc) && !/data-dbl-area/.test(jb));

// ② ORBIT 설정
const vs = require(path.join(dir, 'vm-settings')); const sc = vs.schema();
chk('② 설정 orbitAlien = 켜기/끄기, 기본 끔, 묶음 VMO PULSE', sc.orbitAlien && sc.orbitAlien.type === 'boolean' && sc.orbitAlien.default === false && sc.orbitAlien.group === 'VMO PULSE');
chk('② 설정 orbitGalaxy = both(복합, 기본), obj, menu', sc.orbitGalaxy && sc.orbitGalaxy.default === 'both' && JSON.stringify(sc.orbitGalaxy.enum) === '["both","obj","menu"]' && /복합 은하/.test(sc.orbitGalaxy.enumLabels[0]));
const ob = require(path.join(dir, 'orch-orbit'));
const s1 = ob.script({ alien: true, galaxy: 'menu' }); let e1 = ''; try { new vm.Script(s1); } catch (e) { e1 = e.message; }
chk('② ORBIT 스크립트 구문, JV_CFG 전달', !e1 && s1.startsWith('window.JV_CFG = {"alien":true,"galaxy":"menu"};'), e1);
chk('② 모르는 값 = 복합, 캐릭터 끔', ob.script({ galaxy: 'x' }).startsWith('window.JV_CFG = {"alien":false,"galaxy":"both"};') && ob.script().startsWith('window.JV_CFG = {"alien":false,"galaxy":"both"};'));
const cl = ob.client.toString();
chk('② 처음 은하 = JV_CFG.galaxy, 캐릭터 = JV_CFG.alien', /setGm\(\(window\.JV_CFG && window\.JV_CFG\.galaxy\) \|\| 'both'\)/.test(cl) && /const HOP_ON = !!\(window\.JV_CFG && window\.JV_CFG\.alien\);/.test(cl));
// 12-07 사용자 '설정에서 외계인을 사용안함으로 변경했을 때, 잔상이 그대로 남아 있습니다'
const hs = (ob.hopClient ? ob.hopClient.toString() : s1).match(/function hopStop\(\) \{[^\n]*\}/);
chk('② 외계인 끔(hopStop) = 로봇 숨김, 그림 지움, 말풍선 숨김, 먼지 지움', !!hs && /el\.style\.opacity = '0'/.test(hs[0]) && /el\.innerHTML = ''/.test(hs[0]) && /el\.dataset\.pose = ''/.test(hs[0]) && /bub\.style\.opacity = '0'/.test(hs[0]) && /\.jvHopDust'\)\.forEach/.test(hs[0]) && /d\.remove\(\)/.test(hs[0]), hs ? hs[0] : 'hopStop 없음');
// 12-07 사용자 '설정에서 은하의 최초 설정을 변경했을 때도, 현재의 설정이 바로 변경되도록'
chk('② 은하 설정 바뀜 → 열린 VMO 은하 바로 바꿈(jvSetGm), 은하 값이 바뀔 때만(외계인만 바꾸면 순환으로 고른 은하 유지)', s1.includes("const g0 = (window.JV_CFG || {}).galaxy;") && s1.includes('if (m.cfg.galaxy && m.cfg.galaxy !== g0 && window.jvSetGm) window.jvSetGm(m.cfg.galaxy);') && /window\.jvSetGm = setGm/.test(cl));
// 12-07 사용자 'BATCH JOB 작업을 하고 있지 않을때는 올빗모드에서 왼쪽하단에 표기하지 않도록'
{ const oj = rd('orchestra.js'), css = ob.css ? String(ob.css) : rd('orch-orbit.js');
  chk('③ BATCH JOB 없음 = body.bjidle(처음 html 기본, paintBatch 가 s&&p 와 항목 다 끝남으로 켜고 끔, 2026-12-08), ORBIT 왼쪽 아래 칸 숨김', oj.includes('</style></head><body class="bjidle runidle">') && oj.includes("function bjIdle(s,p){ return !(s&&p)||(s.phase==='run'&&p.total>0&&p.done>=p.total&&!(p.curs&&p.curs.length)&&!p.cur); }") && oj.includes("{ const idle=bjIdle(s,p); if(document.body.classList.contains('bjidle')!==idle){ document.body.classList.toggle('bjidle',idle); if(window.jvDockLater) window.jvDockLater(); } }") && css.includes('body.jv.bjidle #jvDockBj{display:none!important}') && cl.includes('window.jvDockLater = dockLater;')); }
chk('② 설정 바뀜 → 열린 VMO 에 orbitCfg 알림', /orbitCfg/.test(s1) && rd('extension.js').includes("workbench.postOrch({ type: 'orbitCfg'") && rd('workbench.js').includes('module.exports.postOrch = msg =>'));
chk('② VMO html 이 VM 설정 값으로 script(cfg) 부름', oc.includes("require('./orch-orbit').script((() => { try { const vs = require('./vm-settings'); return { alien: vs.get('orbitAlien', false) === true, galaxy: vs.get('orbitGalaxy', 'both') };"));
try { const p = { root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }; const h = require(path.join(dir, 'orchestra')).html(p, { tab: '' }); chk('② VMO html 에 JV_CFG 기본(끔, 복합)', h.includes('window.JV_CFG = {"alien":false,"galaxy":"both"};')); } catch (e) { chk('② VMO html 생성', false, e.message); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
