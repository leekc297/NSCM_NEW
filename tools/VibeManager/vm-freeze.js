// 개선안 20261212213649_SELF: 시험(S2), 반영 게이트가 도는 동안 저장소 파일이 바뀌어도 결과가 바뀌지 않게 시작 때 고정 사본을 만듦
//   사본 = <임시 폴더>/vm_freeze/<이름>/ 에 저장소와 같은 모양. tools/VibeManager 는 파일 복사, 나머지 폴더는 정션(OPEN 에 적은 곳만 실제 폴더), 루트와 tools 바로 아래 파일은 하드링크
//   하드링크를 쓰는 이유 = .env.asis 같은 접속 파일의 내용 복사본을 임시 폴더에 만들지 않음
//   지울 때 = 정션을 rmdir 로 먼저 끊고 복사본만 지움. 링크 안으로 들어가지 않아 원본 폴더 안은 그대로 남음
//   표시 파일 = <이름>.json { pid, ms, root }. 남은 사본은 다음 make() 때 정리함(만든 프로세스가 없거나 KEEP_MS 지남)
'use strict';
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const KEEP_MS = 3 * 3600000; const PAR = 16; const RETRY = 2;
const baseDir = o => (o && o.base) || path.join(os.tmpdir(), 'vm_freeze');
/** 사본에 넣지 않는 이름(백업, 파이썬 캐시, 배포 묶음) */
const skipName = n => n.includes('.bak_') || n === '__pycache__' || n === 'dist';
/** VM 폴더 기준 경로가 사본에 들어가는지 */
const inCopy = rel => !String(rel).split('/').some(skipName);

async function pool(list, fn) { let i = 0; await Promise.all(Array.from({ length: Math.min(PAR, list.length) }, async () => { while (i < list.length) await fn(list[i++]); })); }
/** 폴더 = 정션, 파일 = 하드링크. 그 사이 지워진 항목은 건너뜀. 다른 프로세스가 잠근 파일은 c.skipped 에 이름을 남김 */
async function linkOne(src, dst, c) {
  let st; try { st = await fsp.stat(src); } catch (e) { if (e.code === 'ENOENT') return; c.skipped.push(path.basename(src)); return; }
  if (st.isDirectory()) { await fsp.symlink(src, dst, 'junction'); c.links.push(dst); return; }
  try { await fsp.link(src, dst); c.hard++; } catch (e) { if (e.code === 'ENOENT') return; if (e.code === 'EXDEV') throw e; c.skipped.push(path.basename(src)); }
}
async function copyTree(src, dst, c) {
  await fsp.mkdir(dst, { recursive: true }); const files = [];
  for (const e of await fsp.readdir(src, { withFileTypes: true })) {
    if (skipName(e.name)) continue; const a = path.join(src, e.name), b = path.join(dst, e.name);
    if (e.isSymbolicLink() || (e.isDirectory() && e.name === 'node_modules')) await linkOne(a, b, c);
    else if (e.isDirectory()) await copyTree(a, b, c);
    else if (e.isFile()) files.push([a, b]);
  }
  await pool(files, async ([a, b]) => {
    try { await fsp.copyFile(a, b); const s = await fsp.stat(b); c.files++; c.bytes += s.size; if (process.platform !== 'win32') { const t = await fsp.stat(a); await fsp.utimes(b, t.atime, t.mtime); } } // Windows 복사는 수정 시각을 유지함
    catch (e) { if (e.code !== 'ENOENT') throw e; } // 복사 중 지워진 파일. 지문 비교가 다시 복사할지 정함
  });
}
/** 사본 안을 지움. 정션은 끊기만 하고 안으로 들어가지 않음 */
async function wipe(d) {
  let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
  for (const e of ents) if (e.isSymbolicLink()) unlinkDir(path.join(d, e.name));
  for (const e of ents) if (e.isDirectory()) await wipe(path.join(d, e.name));
  await pool(ents.filter(e => !e.isSymbolicLink() && !e.isDirectory()), async e => { try { await fsp.unlink(path.join(d, e.name)); } catch (x) { if (x.code !== 'ENOENT') throw x; } });
  await fsp.rmdir(d);
}
function unlinkDir(f) { try { fs.rmdirSync(f); } catch (e) { if (e.code === 'ENOENT') return; fs.unlinkSync(f); } } // 파일 링크와 Windows 밖 링크는 unlink
/** 사본 1개를 지움. fz = make() 결과. 반환 { ok, why } */
async function remove(fz) {
  if (!fz || !fz.root) return { ok: true, why: '' };
  if (path.basename(path.dirname(fz.root)) !== 'vm_freeze') return { ok: false, why: `vm_freeze 폴더 밖 ${fz.root}` };
  let why = '';
  for (let i = 0; i < 3; i++) {
    try { await wipe(fz.root); why = ''; break; } catch (e) { why = e.message; await new Promise(r => setTimeout(r, 200 * (i + 1))); } // 막 끝난 시험 프로세스가 파일을 잠깐 쥠
  }
  if (!why) { try { fs.unlinkSync(`${fz.root}.json`); } catch { /* 표시 파일 없음 */ } }
  return { ok: !why, why };
}
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
/** 남은 사본 정리. 반환 = 지운 수 */
async function sweep(base) {
  let ents = []; try { ents = await fsp.readdir(base, { withFileTypes: true }); } catch { return 0; } let n = 0;
  for (const e of ents) {
    if (!e.isDirectory()) continue; const root = path.join(base, e.name); let m = null;
    try { m = JSON.parse(fs.readFileSync(`${root}.json`, 'utf8')); } catch { try { m = { pid: 0, ms: fs.statSync(root).mtimeMs, unmarked: true }; } catch { continue; } }
    const old = Date.now() - Number(m.ms) > KEEP_MS; if (!old && (m.unmarked || alive(Number(m.pid)))) continue;
    if ((await remove({ root })).ok) n++;
  }
  return n;
}
// 정션 대신 실제 폴더로 만들고 그 안의 파일은 하드링크, 하위 폴더는 정션으로 거는 곳(열쇠 = 소문자 폴더 이름).
//   generative 를 넣은 이유 = VM 코드와 시험이 이 폴더 .js 를 require 함. node 는 정션으로 부른 모듈의 __dirname 을 원본 경로로 바꿔 사본 안 경로와 어긋남(t_gen_profile.js, t_wizard_panel.js)
const OPEN = { tools: { harness: { generative: {} } } };
async function linkTree(src, dst, open, c, skip) {
  await fsp.mkdir(dst, { recursive: true }); let names = []; try { names = await fsp.readdir(src); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const flat = [];
  for (const n of names) { const k = n.toLowerCase(); if (skip && skip(k)) continue; if (open[k]) await linkTree(path.join(src, n), path.join(dst, n), open[k], c, open === OPEN && k === 'tools' ? x => x === 'vibemanager' : null); else flat.push(n); }
  await pool(flat, n => linkOne(path.join(src, n), path.join(dst, n), c));
}
async function build(root, vmDir, dst, c) { await linkTree(root, dst, OPEN, c); await copyTree(vmDir, path.join(dst, 'tools', 'VibeManager'), c); }
/** 사본을 만듦. o = { root, vmDir, fpMap() = 파일별 지문 표, waitQuiet() = 조용해질 때까지 기다림, base }
 *  복사 앞뒤 지문 표가 다르면 기다린 뒤 다시 복사함(최대 2번). 던지지 않음
 *  반환 { ok, why, root: 사본 루트, dir: 사본 VM 폴더, map: 사본을 만든 시각의 지문 표, sec, waitSec, files, bytes, links, hard, skipped, tries } */
async function make(o) {
  const t0 = Date.now(); const base = baseDir(o); let waitSec = 0; let why = ''; const fpMap = o.fpMap || (() => ({}));
  try { await fsp.mkdir(base, { recursive: true }); } catch (e) { return { ok: false, why: e.message }; }
  if (path.basename(base) !== 'vm_freeze') return { ok: false, why: `사본 자리 이름이 vm_freeze 아님 ${base}` };
  await sweep(base);
  for (let k = 0; k <= RETRY; k++) {
    if (k && o.waitQuiet) waitSec += Number(await o.waitQuiet()) || 0;
    const dst = path.join(base, crypto.randomBytes(4).toString('hex')); const c = { files: 0, bytes: 0, links: [], hard: 0, skipped: [] };
    try {
      fs.writeFileSync(`${dst}.json`, JSON.stringify({ pid: process.pid, ms: Date.now(), root: o.root })); await fsp.mkdir(dst);
      const map = fpMap(); await build(o.root, o.vmDir, dst, c);
      if (JSON.stringify(fpMap()) === JSON.stringify(map)) return { ok: true, why: '', root: dst, dir: path.join(dst, 'tools', 'VibeManager'), map, sec: Math.round((Date.now() - t0) / 100) / 10 - waitSec, waitSec, files: c.files, bytes: c.bytes, links: c.links.length, hard: c.hard, skipped: c.skipped, tries: k + 1 };
      why = `복사하는 동안 VM 파일이 바뀜(${k + 1}번)`;
    } catch (e) { why = e.message; await remove({ root: dst }); break; }
    await remove({ root: dst });
  }
  return { ok: false, why };
}
const stat = f => { try { const s = fs.statSync(f); return s.isDirectory() ? 'dir' : `${s.size}:${Math.round(s.mtimeMs)}`; } catch { return 'none'; } };
/** 사본을 만든 뒤 바뀐 파일. rels = VM 폴더 기준 경로 목록. 사본에 넣지 않는 이름, 폴더, 기록 문서(.md)는 비교하지 않음 */
function moved(fz, vmDir, rels) {
  return [...new Set(rels || [])].filter(r => inCopy(r) && !/\.md$/i.test(r)).filter(r => { const a = stat(path.join(vmDir, r)), b = stat(path.join(fz.dir, r)); return a !== b && a !== 'dir' && b !== 'dir'; });
}
module.exports = { make, remove, sweep, moved, inCopy, baseDir, KEEP_MS };
