#!/usr/bin/env node
// 지난 컨설팅 보고서 할 일 반영 상태 대조 (RT20261209_030245_consultant_11)
// 입력: .vibe/orch/consult/*.md 의 '## 이번에 올린 개선안' id, '## 개선 로드맵' 행
//       .vibe/orch/proposals/<id>.json status, .vibe/orch/open_proposals.md
// 출력: Doc/VMO_ROLES/consultant/consult_followup_<YYYYMMDD>.md, .json
// 사용: node tools/Role/consultant/consult_followup.js [--root <dir>] [--out <dir>] [--date YYYYMMDD]
//       node tools/Role/consultant/consult_followup.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const ID_RE = /\((\d{14}_[A-Z]+(?:_\d+)?)\)/g;
const LINK_MIN = 0.35; // 로드맵 항목과 개선안 제목의 글자 2개 묶음 Dice 기준
const REVIEW_MIN = 0.2; // 0.20~0.35 = 확인 필요(후보 id 표시), 0.20 미만 = 없음

function readText(p) { return fs.readFileSync(p, 'utf8').replace(/^﻿/, ''); }

function section(text, head) {
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex(l => l.trim() === head);
  if (i < 0) return null;
  const out = [];
  for (let k = i + 1; k < lines.length; k++) {
    if (/^## /.test(lines[k])) break;
    out.push({ no: k + 1, text: lines[k] });
  }
  return out;
}

function parseReport(file) {
  const text = readText(file);
  const props = [];
  const sec = section(text, '## 이번에 올린 개선안');
  if (sec) {
    for (const { no, text: l } of sec) {
      if (!/^\s*\d+\.\s/.test(l)) continue;
      const ids = [...l.matchAll(ID_RE)].map(m => m[1]);
      const title = l.replace(/^\s*\d+\.\s*/, '').replace(/\s*\(\d{14}_[A-Z]+(?:_\d+)?\).*$/, '').replace(/^컨설팅:\s*/, '');
      const kind = (l.match(/·\s*(fix|core|feature|ops)\s*·/) || [])[1] || '';
      if (!ids.length) { props.push({ line: no, id: null, title, kind }); continue; }
      for (const id of ids) props.push({ line: no, id, title, kind });
    }
  }
  const roadmap = [];
  const rsec = section(text, '## 개선 로드맵');
  if (rsec) {
    for (const { no, text: l } of rsec) {
      if (!/^\|/.test(l) || /^\|\s*-/.test(l)) continue;
      const cells = l.split('|').slice(1, -1).map(s => s.trim());
      if (cells[0] === '시점') continue;
      const ids = [...l.matchAll(/(\d{14}_[A-Z]+(?:_\d+)?)/g)].map(m => m[1]);
      roadmap.push({ line: no, when: cells[0] || '', item: cells[1] || '', idsInRow: ids });
    }
  }
  return { hasPropSection: !!sec, hasRoadmapSection: !!rsec, props, roadmap };
}

function bigrams(s) {
  const t = String(s).toLowerCase().replace(/[\s()'"`.,·:;\/\-→]+/g, '');
  const m = new Map();
  for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); }
  return { m, n: Math.max(0, t.length - 1) };
}
function dice(a, b) {
  const A = bigrams(a), B = bigrams(b);
  if (!A.n || !B.n) return 0;
  let hit = 0;
  for (const [g, c] of A.m) hit += Math.min(c, B.m.get(g) || 0);
  return (2 * hit) / (A.n + B.n);
}

function readProposal(dir, id) {
  const p = path.join(dir, id + '.json');
  if (!fs.existsSync(p)) return { exists: false };
  const raw = readText(p);
  try {
    const j = JSON.parse(raw);
    return { exists: true, status: j.status || '', title: j.title || '', supersededBy: j.supersededBy || j.dupOf || '' };
  } catch (e) {
    const m = raw.match(/"status"\s*:\s*"([^"]*)"/);
    return { exists: true, status: m ? m[1] : '', title: '', parseError: String(e.message).slice(0, 80) };
  }
}

function readOpenIds(file) {
  const s = new Set();
  if (!fs.existsSync(file)) return { ids: s, exists: false };
  for (const l of readText(file).split(/\r?\n/)) {
    const m = l.match(/^-\s+(\d{14}_[A-Z]+(?:_\d+)?)\s*\|/);
    if (m) s.add(m[1]);
  }
  return { ids: s, exists: true };
}

function run(opts) {
  const t0 = Date.now();
  const root = opts.root;
  const consultDir = path.join(root, '.vibe/orch/consult');
  const propDir = path.join(root, '.vibe/orch/proposals');
  const openFile = path.join(root, '.vibe/orch/open_proposals.md');
  const open = readOpenIds(openFile);
  const files = fs.readdirSync(consultDir).filter(f => f.endsWith('.md')).sort();
  const texts = {};
  for (const f of files) texts[f] = readText(path.join(consultDir, f));
  const reports = [];
  const totals = { reports: 0, proposals: 0, byStatus: {}, missingFile: 0, inOpenList: 0, roadmapRows: 0, roadmapNoId: 0, roadmapReview: 0 };
  for (const f of files) {
    const r = parseReport(path.join(consultDir, f));
    const sameAs = files.find(o => o !== f && texts[o] === texts[f] && f === 'last.md') || '';
    const props = r.props.map(p => {
      if (!p.id) return { ...p, status: '', fileExists: false, inOpenList: false, note: 'id 없음' };
      const pr = readProposal(propDir, p.id);
      return {
        line: p.line, id: p.id, kind: p.kind, title: p.title,
        fileExists: pr.exists, status: pr.exists ? (pr.status || '(빈 값)') : '개선안 파일 없음',
        inOpenList: open.ids.has(p.id), jsonTitle: pr.title || '', parseError: pr.parseError || undefined,
      };
    });
    const roadmap = r.roadmap.map(row => {
      let best = { id: null, score: 0 };
      if (row.idsInRow.length) best = { id: row.idsInRow[0], score: 1 };
      else for (const p of props) {
        if (!p.id) continue;
        const sc = Math.max(dice(row.item, p.title), p.jsonTitle ? dice(row.item, p.jsonTitle.replace(/^컨설팅:\s*/, '')) : 0);
        if (sc > best.score) best = { id: p.id, score: sc };
      }
      const linked = best.score >= LINK_MIN;
      const review = !linked && best.score >= REVIEW_MIN;
      return { line: row.line, when: row.when, item: row.item, linkedId: linked ? best.id : null, candidateId: review ? best.id : null, state: linked ? '연결' : review ? '확인 필요' : '없음', score: Number(best.score.toFixed(2)), how: row.idsInRow.length ? '행에 id' : '제목 비슷함' };
    });
    const byStatus = {};
    for (const p of props) byStatus[p.status] = (byStatus[p.status] || 0) + 1;
    reports.push({ file: '.vibe/orch/consult/' + f, sameContentAs: sameAs ? '.vibe/orch/consult/' + sameAs : '', hasPropSection: r.hasPropSection, hasRoadmapSection: r.hasRoadmapSection, byStatus, proposals: props, roadmap, roadmapNoId: roadmap.filter(x => !x.linkedId) });
    if (sameAs) continue; // last.md 가 같은 내용 사본이면 합계에서 뺌
    totals.reports++;
    for (const p of props) {
      totals.proposals++;
      totals.byStatus[p.status] = (totals.byStatus[p.status] || 0) + 1;
      if (p.id && !p.fileExists) totals.missingFile++;
      if (p.inOpenList) totals.inOpenList++;
    }
    totals.roadmapRows += roadmap.length;
    totals.roadmapNoId += roadmap.filter(x => !x.linkedId).length;
    totals.roadmapReview += roadmap.filter(x => x.candidateId).length;
  }
  const result = {
    at: new Date().toISOString(), root, openListExists: open.exists, openListCount: open.ids.size,
    linkRule: `로드맵 행에 id 가 있으면 그 id, 없으면 같은 보고서 개선안 제목과 글자 2개 묶음 Dice ${LINK_MIN} 이상인 1건. ${REVIEW_MIN}~${LINK_MIN} 은 확인 필요(후보 id), ${REVIEW_MIN} 미만은 없음`,
    files: files.length, totals, reports, sec: (Date.now() - t0) / 1000,
  };
  return result;
}

function toMd(res, date) {
  const L = [];
  const st = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(', ') || '없음';
  L.push(`# 컨설팅 보고서 할 일 반영 상태 ${date}`, '');
  L.push(`- 실행 시각: ${res.at}, 소요 ${res.sec}초`);
  L.push(`- 보고서 파일 ${res.files}개, 합계 대상 ${res.totals.reports}개(같은 내용 사본 last.md 제외)`);
  L.push(`- 개선안 ${res.totals.proposals}건: ${st(res.totals.byStatus)}`);
  L.push(`- 개선안 파일 없음 ${res.totals.missingFile}건, open_proposals.md 에 남은 안 ${res.totals.inOpenList}건(목록 ${res.openListCount}건)`);
  L.push(`- 로드맵 ${res.totals.roadmapRows}행 중 개선안 id 없는 행 ${res.totals.roadmapNoId}행(그중 후보 id 있는 확인 필요 ${res.totals.roadmapReview}행)`);
  L.push(`- 로드맵 연결 기준: ${res.linkRule}`, '');
  L.push('## 보고서별 상태', '', '| 보고서 | 개선안 | 상태 | 로드맵 행 | id 없는 행 |', '|---|---|---|---|---|');
  for (const r of res.reports) {
    L.push(`| ${path.basename(r.file)}${r.sameContentAs ? ' (= ' + path.basename(r.sameContentAs) + ')' : ''} | ${r.proposals.length} | ${st(r.byStatus)} | ${r.roadmap.length} | ${r.roadmapNoId.length} |`);
  }
  for (const r of res.reports) {
    if (r.sameContentAs) continue;
    L.push('', `## ${path.basename(r.file)}`, '', '| 줄 | id | 상태 | open 목록 | 제목 |', '|---|---|---|---|---|');
    for (const p of r.proposals) L.push(`| ${p.line} | ${p.id || '-'} | ${p.status} | ${p.inOpenList ? '있음' : '-'} | ${String(p.title).replace(/\|/g, '/')} |`);
    if (!r.hasPropSection) L.push('| - | - | 개선안 절 없음 | - | - |');
    L.push('', '| 줄 | 시점 | 로드맵 항목 | 연결 | id | 점수 |', '|---|---|---|---|---|---|');
    for (const x of r.roadmap) L.push(`| ${x.line} | ${x.when} | ${x.item.replace(/\|/g, '/')} | ${x.state} | ${x.linkedId || x.candidateId || '-'} | ${x.score} |`);
  }
  return L.join('\n') + '\n';
}

function ymd(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }

function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cfu_'));
  const cdir = path.join(tmp, '.vibe/orch/consult'), pdir = path.join(tmp, '.vibe/orch/proposals');
  fs.mkdirSync(cdir, { recursive: true }); fs.mkdirSync(pdir, { recursive: true });
  const rep = (items, rows) => ['# t', '', '## 개선 로드맵', '| 시점 | 항목 | 이유 | 효과 측정 |', '|---|---|---|---|', ...rows.map(r => `| 지금 | ${r} | x | y |`), '', '## 이번에 올린 개선안', ...items.map((t, i) => `${i + 1}. ${t[0]} (${t[1]}) · fix · 대상 a.js`), ''].join('\n');
  fs.writeFileSync(path.join(cdir, '20990101_000000.md'), rep([['로그 파일을 크기마다 새로 만듦', '20990101000001_VISION'], ['알림을 한곳에서 내보냄', '20990101000002_VISION']], ['로그 파일 크기마다 새로 만듦', '전혀 관계없는 측정 작업 추가']));
  fs.writeFileSync(path.join(cdir, '20990102_000000.md'), rep([['진입 확인 재시도 안 함', '20990102000001_VISION_2']], ['진입 확인 재시도 안 함']));
  const pj = (id, status) => fs.writeFileSync(path.join(pdir, id + '.json'), JSON.stringify({ id, at: '', ms: 0, source: 'vision', status, title: '컨설팅: t' }, null, 2));
  pj('20990101000001_VISION', 'applied');
  pj('20990101000002_VISION', 'open');
  pj('20990199000000_VISION', 'superseded'); // 보고서가 가리키지 않는 안 1건
  fs.writeFileSync(path.join(tmp, '.vibe/orch/open_proposals.md'), '# 끝나지 않은 개선안 1건\n\n- 20990101000002_VISION | 알림 | 대상: a.js\n');
  const res = run({ root: tmp });
  const checks = [
    ['보고서 2개', res.totals.reports === 2],
    ['applied 1', res.totals.byStatus.applied === 1],
    ['open 1', res.totals.byStatus.open === 1],
    ['개선안 파일 없음 1', res.totals.missingFile === 1 && res.totals.byStatus['개선안 파일 없음'] === 1],
    ['open 목록 1', res.totals.inOpenList === 1],
    ['로드맵 3행 중 id 없음 1', res.totals.roadmapRows === 3 && res.totals.roadmapNoId === 1],
  ];
  fs.rmSync(tmp, { recursive: true, force: true });
  let ok = true;
  for (const [n, v] of checks) { console.log((v ? 'PASS ' : 'FAIL ') + n); if (!v) ok = false; }
  console.log(ok ? 'SELFTEST PASS' : 'SELFTEST FAIL');
  process.exit(ok ? 0 : 1);
}

function main() {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) return selftest();
  const arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const root = path.resolve(arg('--root') || path.join(__dirname, '../../..'));
  const date = arg('--date') || ymd(new Date());
  const out = path.resolve(arg('--out') || path.join(root, 'Doc/VMO_ROLES/consultant'));
  const res = run({ root });
  fs.mkdirSync(out, { recursive: true });
  const base = path.join(out, `consult_followup_${date}`);
  fs.writeFileSync(base + '.json', JSON.stringify(res, null, 1));
  fs.writeFileSync(base + '.md', toMd(res, date));
  const t = res.totals;
  console.log(`보고서 ${res.files}개(합계 ${t.reports}) 개선안 ${t.proposals}건 [${Object.entries(t.byStatus).map(([k, v]) => k + ' ' + v).join(', ')}] 파일 없음 ${t.missingFile} open 목록 ${t.inOpenList} 로드맵 ${t.roadmapRows}행 중 id 없음 ${t.roadmapNoId}(확인 필요 ${t.roadmapReview}) · ${res.sec}초`);
  console.log('출력: ' + path.relative(root, base) + '.md / .json');
}

if (require.main === module) main();
module.exports = { run, parseReport, dice };
