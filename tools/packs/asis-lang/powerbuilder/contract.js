'use strict';
// powerbuilder 팩 계약 진입(contract v1, 축 asisLang). 개선안 20261204230917_SELF, 2026-12-05.
//   asisParser.parse(srcRoot, screen)
//     srcRoot 아래 PowerBuilder 내보낸 파일(pack.json supported.extensions 9종)에서 화면 객체(파일 이름 = 화면 객체 이름)를 찾고
//     조상 객체 사슬과 컨트롤 dataobject 가 가리키는 srd 를 따라 파일마다 구현 A(parser/*.js)로 해석함
//     돌려주는 값 = { screen, srcRoot, files, objects, dataWindows, unresolved }. 찾은 파일이 없으면 null(미검증)
//     Fact Pack CSV 변환과 상속 병합은 parser/factpack.js(같은 묶음 다른 안) 범위. 여기서 하지 않음
//   asisParser.crosscheck = crosscheck_pb.py 명령 정보만 돌려줌(실행 안 함)
//   asisLive = 없음(open, query, dump 모두 null → 미검증)
// CLI: node contract.js parse <srcRoot> <화면 객체 이름>   → JSON
//      node contract.js            (인자 없음) → 자기 시험. 'PASS ...'/'FAIL ...' 줄, 종료 코드 0 = 전부 PASS
const fs = require('fs');
const os = require('os');
const path = require('path');

const PACK_DIR = __dirname;
const PACK = JSON.parse(fs.readFileSync(path.join(PACK_DIR, 'pack.json'), 'utf8').replace(/^﻿/, ''));
const EXTS = new Set(PACK.supported.extensions);
const MAX_CHAIN = 30;
// 파일이 없는 PowerBuilder 기본 클래스. 조상 사슬은 여기서 멈춤
const SYSTEM_CLASSES = new Set(['window', 'userobject', 'menu', 'datawindow', 'datastore', 'structure', 'application', 'function_object', 'nonvisualobject', 'custom', 'transaction', 'commandbutton', 'statictext', 'singlelineedit', 'datawindowchild', 'tab', 'userobject_tab']);

const srd = () => require('./parser/srd');
const pbs = () => require('./parser/pbscript');

// srcRoot 아래 지원 확장자 파일 색인: 소문자 객체 이름 → [파일 경로]
function indexFiles(srcRoot) {
  const idx = new Map();
  const walk = (d) => {
    let ents;
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      const ext = path.extname(e.name).slice(1).toLowerCase();
      if (!EXTS.has(ext)) continue;
      const key = path.basename(e.name, path.extname(e.name)).toLowerCase();
      if (!idx.has(key)) idx.set(key, []);
      idx.get(key).push(p);
    }
  };
  walk(srcRoot);
  for (const v of idx.values()) v.sort();
  return idx;
}

function parseOne(file) {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (ext === 'srd') {
    try { return Object.assign(srd().parseSrdFile(file), { ext: 'srd', file: { file, parseError: '' } }); } catch (e) { return { name: path.basename(file, '.srd').toLowerCase(), ext: 'srd', file: { file, parseError: e.message } }; }
  }
  return pbs().parseFile(file);
}

// asisParser.parse
function parse(srcRoot, screen) {
  if (!srcRoot || !screen || !fs.existsSync(srcRoot)) return null;
  const idx = indexFiles(srcRoot);
  const start = String(screen).toLowerCase();
  if (!idx.has(start)) return null;
  const rel = f => path.relative(srcRoot, f).replace(/\\/g, '/');
  const files = [], objects = [], dataWindows = [], unresolved = [];
  const seen = new Set();
  const pick = (name, why) => {
    const list = idx.get(name);
    if (!list) { unresolved.push({ kind: why, name }); return null; }
    if (list.length > 1) unresolved.push({ kind: '같은 이름 파일 여러 개', name, files: list.map(rel) });
    return list[0];
  };
  // 화면 객체와 조상 사슬
  let name = start;
  for (let i = 0; name && i < MAX_CHAIN; i++) {
    if (seen.has(name)) { unresolved.push({ kind: '조상 순환', name }); break; }
    seen.add(name);
    const f = pick(name, i === 0 ? '화면 객체 파일 없음' : '조상 객체 파일 없음');
    if (!f) break;
    const o = parseOne(f);
    files.push({ file: rel(f), role: i === 0 ? '화면' : `조상 ${i}`, ext: o.ext });
    if (o.file && o.file.parseError) unresolved.push({ kind: '해석 오류', name, error: o.file.parseError });
    objects.push(o);
    const anc = String(o.ancestor || '').toLowerCase();
    if (!anc || SYSTEM_CLASSES.has(anc)) break;
    name = anc;
  }
  // 컨트롤 dataobject → srd
  const dws = new Set();
  for (const o of objects) for (const c of o.controls || []) if (c.dataobject) dws.add(String(c.dataobject).toLowerCase());
  for (const dw of [...dws].sort()) {
    const f = pick(dw, 'dataobject srd 파일 없음');
    if (!f) continue;
    const o = parseOne(f);
    files.push({ file: rel(f), role: 'DataWindow', ext: 'srd' });
    if (o.file && o.file.parseError) unresolved.push({ kind: '해석 오류', name: dw, error: o.file.parseError });
    dataWindows.push(o);
  }
  return { screen: start, srcRoot: path.resolve(srcRoot), files, objects, dataWindows, unresolved };
}

function crosscheck() {
  const f = path.join(PACK_DIR, 'crosscheck_pb.py');
  return fs.existsSync(f) ? { cmd: 'python', args: ['-u', f, '--root', '<asis_source>', '--out', '<폴더>'] } : null;
}

const asisParser = { parse, crosscheck };
const asisLive = { open: null, query: null, dump: null };

module.exports = { asisParser, asisLive, parse, indexFiles, PACK };

// ---------------- 자기 시험 ----------------
function selftest() {
  const assert = require('assert');
  const out = [];
  const t = (n, fn) => { try { fn(); out.push(`PASS ${n}`); } catch (e) { out.push(`FAIL ${n} · ${e.message}`); } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pbpack_'));
  try {
    const W = (lines) => lines.join('\r\n');
    fs.mkdirSync(path.join(tmp, 'lib'));
    fs.writeFileSync(path.join(tmp, 'w_t.srw'), W(['forward', 'global type w_t from w_base', 'end type', 'end forward', '', 'global type w_t from w_base', 'end type', '',
      'type dw_1 from datawindow within w_t', 'string dataobject = "dw_t_1"', 'end type', '', 'type dw_2 from datawindow within w_t', 'string dataobject = "dw_none"', 'end type', '',
      'event open;call super::open;', 'end event']));
    fs.writeFileSync(path.join(tmp, 'lib', 'w_base.srw'), W(['forward', 'global type w_base from window', 'end type', 'end forward', '', 'global type w_base from window', 'end type', '', 'event open;', 'end event']));
    fs.writeFileSync(path.join(tmp, 'lib', 'dw_t_1.srd'), W(['release 10.5;', 'datawindow(units=0 processing=1 )', 'table(column=(type=char(10) updatewhereclause=yes name=a dbname="t.a" )', ' retrieve="SELECT a FROM t" update="t" updatewhere=0 )']));
    fs.writeFileSync(path.join(tmp, 'note.txt'), 'x');

    t('pack.json 키와 지원 범위', () => {
      assert.strictEqual(PACK.name, 'powerbuilder');
      assert.strictEqual(PACK.axis, 'asisLang');
      assert.deepStrictEqual(PACK.provides, ['asisParser']);
      assert.strictEqual(PACK.supported.releases, '5~2025');
      assert.deepStrictEqual([...EXTS].sort(), ['sra', 'srd', 'srf', 'srj', 'srm', 'srp', 'srs', 'sru', 'srw']);
      assert.ok(Array.isArray(PACK.skills.recommended) && PACK.skills.recommended.length === 0);
    });
    t('asisLive 없음 = 함수 null(미검증)', () => {
      assert.strictEqual(asisLive.open, null); assert.strictEqual(asisLive.query, null); assert.strictEqual(asisLive.dump, null);
      assert.strictEqual(PACK.contracts.asisLive.when_missing, '미검증');
    });
    t('members 파일 존재', () => {
      const root = path.resolve(PACK_DIR, '..', '..', '..', '..');
      const miss = PACK.members.map(m => m.file).filter(f => !fs.existsSync(path.join(root, f)));
      assert.deepStrictEqual(miss, []);
    });
    t('색인 = 지원 확장자만', () => {
      const idx = indexFiles(tmp);
      assert.deepStrictEqual([...idx.keys()].sort(), ['dw_t_1', 'w_base', 'w_t']);
    });
    t('parse 화면, 조상, dataobject 추적', () => {
      const r = parse(tmp, 'W_T');
      assert.ok(r);
      assert.deepStrictEqual(r.files.map(f => `${f.role}:${f.file}`), ['화면:w_t.srw', '조상 1:lib/w_base.srw', 'DataWindow:lib/dw_t_1.srd']);
      assert.strictEqual(r.objects[0].controls.length, 2);
      assert.strictEqual(r.dataWindows.length, 1);
      assert.deepStrictEqual(r.unresolved, [{ kind: 'dataobject srd 파일 없음', name: 'dw_none' }]);
    });
    t('없는 화면, 없는 폴더 = null(미검증)', () => {
      assert.strictEqual(parse(tmp, 'w_nothing'), null);
      assert.strictEqual(parse(path.join(tmp, 'nope'), 'w_t'), null);
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  for (const l of out) console.log(l);
  const fail = out.filter(l => l.startsWith('FAIL')).length;
  console.log(`powerbuilder contract selftest ${out.length - fail}/${out.length} PASS`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv[0] === 'parse') {
    const r = parse(argv[1], argv[2]);
    console.log(JSON.stringify(r, null, 1));
    process.exit(r ? 0 : 1);
  } else process.exit(selftest());
}
