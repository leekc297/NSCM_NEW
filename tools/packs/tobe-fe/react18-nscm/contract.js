'use strict';
// react18-nscm 팩 계약(tools/packs/contract_v1.json tobeFacts, genGate). 2026-12-04 VMO 20261204080743_SELF
// 기존 모듈(tools/TobeFacts, tools/Harness)을 감싸 계약 이름만 붙임. 기존 파일은 고치지 않음.
// 값이 없으면 null 을 돌려줌(계약 missing_rule = 미검증).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const TF_DIR = path.join(ROOT, 'tools', 'TobeFacts');
const H_DIR = path.join(ROOT, 'tools', 'Harness');
const { readCsv } = require(path.join(TF_DIR, 'src', 'util'));

const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const tfConfig = () => readJson(path.join(TF_DIR, 'tobefacts.json'));
const harnessFile = () => { try { return require(path.join(ROOT, 'tools', 'VibeManager', 'vibe-ctx')).harnessFile(); } catch (_) { return path.join(H_DIR, 'harness.json'); } };
const factsDir = opts => (opts && opts.outDir) || tfConfig().outDir;
const screenCsv = (screen, table, opts) => {
  const f = path.join(factsDir(opts), 'screens', String(screen || ''), table + '.csv');
  return fs.existsSync(f) ? readCsv(f) : null;
};
// genOutDir 만 바꾼 harness.json 사본(Doc/gen 을 지우거나 덮지 않게 함)
const tempHarness = outDir => {
  // 2026-12-16 VMO 20261213154425_SELF: 경로 키 상대 값을 절대 경로로 풀어 사본에 씀(사본 위치와 상관없이 같은 폴더)
  const cfg = (h => { try { return require(path.join(ROOT, 'tools', 'VibeManager', 'vibe-ctx')).absHarnessPaths(h, ROOT); } catch (_) { return h; } })(readJson(harnessFile()));
  cfg.genOutDir = outDir;
  const f = path.join(outDir, '_harness.pack.json');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(cfg, null, 1), 'utf8');
  return f;
};
const listFiles = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listFiles(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

const tobeFacts = {
  // 추출 실행. outDir 를 주면 그 폴더에만 씀(Doc/tobefacts 를 건드리지 않음)
  build(opts = {}) {
    const args = [path.join(TF_DIR, 'index.js'), opts.cmd || 'all'];
    for (const k of ['feRoot', 'beRoot', 'outDir', 'asisOutDir']) if (opts[k]) args.push('--' + k, opts[k]);
    const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: opts.timeoutMs || 300000 });
    return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', outDir: opts.outDir || tfConfig().outDir };
  },
  screens(feRoot, opts = {}) {
    const f = path.join(factsDir(opts), 'screens', '_index.csv');
    if (!fs.existsSync(f)) return null;
    const fe = feRoot || tfConfig().feRoot;
    return readCsv(f).filter(r => r.menu_id).map(r => ({ screen: r.menu_id, path: r.page_key ? path.join(fe, 'features', r.feature || '', 'src', 'pages', r.page_dir || '') : '' }));
  },
  components(screen, opts) {
    const rows = screenCsv(screen, 'controls', opts);
    return rows && rows.map(r => ({ id: `${r.file}:${r.line}`, type: r.component, label: r.props || '' }));
  },
  apiCalls(screen, opts) {
    const rows = screenCsv(screen, 'endpoints', opts);
    return rows && rows.filter(r => r.commented !== '1').map(r => ({ endpoint: r.url, proc: r.sheet || r.action || '', params: r.args }));
  },
  gridColumns(screen, opts) {
    const rows = screenCsv(screen, 'grid_columns', opts);
    return rows && rows.map(r => ({ grid: r.context, binding: r.binding, header: r.header, visible: r.visible }));
  }
};

const genGate = {
  // 새 화면 틀 생성. --apply 를 쓰지 않음. 출력은 opts.outDir(없으면 새 임시 폴더) 아래에만 씀
  scaffold(screen, facts, opts = {}) {
    if (!screen) return null;
    const outDir = opts.outDir || fs.mkdtempSync(path.join(os.tmpdir(), 'pack-react18-gen-'));
    const cfgFile = tempHarness(outDir);
    if (facts && facts.asisOutDir) { const c = readJson(cfgFile); c.asisOutDir = facts.asisOutDir; fs.writeFileSync(cfgFile, JSON.stringify(c, null, 1), 'utf8'); }
    const args = [path.join(H_DIR, 'gen.js'), screen, '--config', cfgFile];
    if (opts.feature) args.push('--feature', opts.feature);
    if (opts.page) args.push('--page', opts.page);
    const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: opts.timeoutMs || 300000 });
    if (r.status !== 0) return null;
    return listFiles(path.join(outDir, String(screen).toUpperCase()));
  },
  // 금지 패턴 검사. 파일이 속한 pages/<page> 폴더 단위로 check.js --json 을 돌림. 보고서는 임시 폴더에만 씀
  check(files, opts = {}) {
    const list = [].concat(files || []).filter(Boolean);
    if (!list.length) return null;
    const pageOf = f => { let d = fs.statSync(f).isDirectory() ? path.resolve(f) : path.dirname(path.resolve(f)); while (d !== path.dirname(d) && !/[\\/]pages$/.test(path.dirname(d))) d = path.dirname(d); return /[\\/]pages$/.test(path.dirname(d)) ? d : null; };
    const pages = [...new Set(list.filter(f => fs.existsSync(f)).map(pageOf).filter(Boolean))];
    if (!pages.length) return null;
    const outDir = opts.outDir || fs.mkdtempSync(path.join(os.tmpdir(), 'pack-react18-check-'));
    const cfgFile = tempHarness(outDir);
    const out = [];
    for (const p of pages) {
      const r = spawnSync(process.execPath, [path.join(H_DIR, 'check.js'), '--page', p, '--config', cfgFile, '--json'], { cwd: ROOT, encoding: 'utf8', timeout: opts.timeoutMs || 300000 });
      const line = (r.stdout || '').split(/\r?\n/).reverse().find(l => l.startsWith('{"id"'));
      if (!line) return null;
      const j = JSON.parse(line);
      for (const f of j.findings) {
        const m = /^(.*?):(\d+)$/.exec(f.where || '');
        out.push({ file: m ? path.join(p, m[1]) : (f.where ? path.join(p, f.where) : p), line: m ? Number(m[2]) : null, rule: f.code, level: f.level, msg: f.msg });
      }
    }
    return out;
  }
};

// FE 개발 서버 포트 = pack.json values.port(server-service.js HEALTH, LABEL 의 FE 포트). orch-dict.js pack.fePort 가 읽음. 개선안 20261204105008_SELF
const tobeFe = {
  port() { const v = readJson(path.join(__dirname, 'pack.json')).values; return v && Number.isInteger(v.port) ? v.port : null; }
};

module.exports = { pack: 'react18-nscm', provides: ['tobeFacts', 'genGate'], tobeFacts, genGate, tobeFe };
