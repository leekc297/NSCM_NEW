// PULSE 객체가 VMO 상황판 영역을 빠짐없이 가리키는지 시험(2026-12-08 사용자 'pulse 의 항목이 vmo 의 상황판의 내용이 변경된 것 까지 반영되도록')
//   상황판(#board)의 알림 줄(.needtop), 위 줄(.a-top), 칸(section)마다 PULSE 객체 keep 이 하나라도 들어 있어야 함. 부하(bLoad)는 아래 띠로 보여 뺌
//   상황판에 칸을 더하고 PULSE 객체에 넣지 않으면 이 시험이 실패함
//   사용: node test/t_orbit_board_cover.js <VibeManager 폴더>
'use strict';
const path = require('path'); const Module = require('module');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const J = require(path.join(dir, 'orch-orbit'));
const BAND = ['bLoad']; // 아래 띠(부하)
const keep = new Set(J.OBJS.flatMap(o => o.keep || []));
const html = require(path.join(dir, 'orchestra')).html({ root: 'C:/x', vibeDir: 'C:/x/.vibe', extDir: dir, language: 'ko' }, { tab: '' });
const i = html.indexOf('<div class="pane" id="board">'); chk('상황판 찾음', i >= 0);
const j = html.indexOf('<div class="pane"', i + 10); const seg = html.slice(i, j > i ? j : undefined);
const blocks = [];
for (const m of seg.matchAll(/<div class="needtop" id="([^"]+)"/g)) blocks.push({ name: m[1], ids: [m[1]] });
{ const m = /<div class="a-top">([\s\S]*?)<\/div><\/div>/.exec(seg); if (m) blocks.push({ name: 'a-top', ids: [...m[1].matchAll(/id="([^"]+)"/g)].map(x => x[1]) }); }
for (const m of seg.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)) { const ids = [...(m[1] + m[2]).matchAll(/id="([^"]+)"/g)].map(x => x[1]); const h2 = /<h2[^>]*>([^<]*)/.exec(m[2]); blocks.push({ name: (h2 && h2[1].trim()) || ids[0] || '?', ids }); }
chk('상황판 영역 6개 이상 읽음', blocks.length >= 6, blocks.length);
for (const b of blocks) {
  const band = b.ids.some(x => BAND.includes(x)); const hit = b.ids.filter(x => keep.has(x));
  chk(`상황판 '${b.name}' = PULSE 객체 또는 아래 띠`, band || hit.length > 0, b.ids.join(','));
}
for (const id of keep) chk(`PULSE keep '${id}' 이 상황판에 있음`, seg.includes(`id="${id}"`));
const rs = J.OBJS.find(o => o.k === 'rstat'); chk('Role 진행 현황 객체 = 상황판 칸(bRoleBox), 건수 bRoleN', rs && rs.keep.includes('bRoleBox') && rs.cnt === 'bRoleN');
const note = J.OBJS.find(o => o.k === 'note'); chk('알림 객체 = 긴 대화 알림 포함', note && note.keep.includes('bLong'));
// 사용자 지시 R542: 숫자 묶음(0/0/0)은 글자 그대로, 항목 이름과 건수는 마우스를 올리면 title 로 보임(객체 단추, 펼친 칸 머리)
{
  const src = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8').replace(/\r/g, '');
  const p = src.indexOf('  function num(s)'), q = src.indexOf('  setInterval(function () { if (on &&', p); const code = p >= 0 && q > p ? src.slice(p, q) : '';
  chk('R542 num, stat, refresh 함수를 찾음', /function stat\(o\)/.test(code) && /function refresh\(force\)/.test(code));
  const run = (o, cell, KO) => {
    const c1 = { textContent: '' }, c2 = { textContent: '' }; const n = { dataset: {}, title: '', querySelector: () => c1 }; const hd = { dataset: {}, title: '', querySelector: () => c2 };
    const el = Object.assign({ style: {}, closest: () => null }, cell);
    new Function('O', 'nodes', 'slots', '$', 'band', 'KO', 'let on = true, refT = 0, zI = -1; function zHeal() { }\n' + code + '\nrefresh(true);')([o], [n], { 0: { hd } }, id => (id === o.cnt ? el : null), { querySelector: () => null }, KO);
    return { c: c1.textContent, hc: c2.textContent, t: n.title, ht: hd.title };
  };
  const r = run(rs, { textContent: ' (0/2/5)', title: '전체 진행 0 / 대기 2 / 완료 5' }, true);
  chk('R542 칸 글자 = 숫자 묶음 그대로', r.c === '(0/2/5)' && r.hc === '(0/2/5)', r.c);
  chk('R542 객체 단추 title = 항목 이름과 건수', r.t === 'Role 진행 현황 · 전체 진행 0 / 대기 2 / 완료 5', r.t);
  chk('R542 펼친 칸 머리 title = 항목 이름과 건수', r.ht === r.t, r.ht);
  const e = run(rs, { textContent: ' (0/2/5)', title: 'all run 0 / wait 2 / done 5' }, false); chk('R542 영어 title', e.t === 'Role status · all run 0 / wait 2 / done 5' && e.ht === e.t, e.t);
  const f = run(J.OBJS.find(o => o.k === 'flow'), { textContent: '오늘 3건', title: '' }, true); chk('R542 원본 칸에 title 없으면 종전 표시', f.t === '오늘 흐름 · 오늘 3건' && f.ht === '', f.t);
}
process.exit(ok ? 0 : 1);
