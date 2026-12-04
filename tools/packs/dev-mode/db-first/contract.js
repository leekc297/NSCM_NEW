'use strict';
// db-first 팩 계약(devMode). 2026-12-04 VMO 20261204080747_SELF
//   const { devMode } = require('tools/packs/dev-mode/db-first/contract')
// scope() = harness.json repairScope, allowedTargets(scope) = pack.json scopes 표. contract.py 와 같은 표를 읽음
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const pack = () => readJson(path.join(__dirname, 'pack.json'));

// 작업 모드 이름. project = 설정 파일 경로(없으면 pack.json scope_source). 표에 없으면 null(미검증)
function scope(project) {
  const p = pack();
  const src = p.scope_source;
  const file = project || path.join(ROOT, src.file);
  if (!fs.existsSync(file)) return null;
  let val;
  try { val = readJson(file)[src.key]; } catch (e) { return null; }
  return Object.prototype.hasOwnProperty.call(p.scopes, val) ? val : null;
}

// {edit:[], guideOnly:[]}. scopeName 이 없으면 scope() 값. 표에 없으면 null(미검증)
function allowedTargets(scopeName) {
  const name = scopeName !== undefined && scopeName !== null ? scopeName : scope();
  const scopes = pack().scopes;
  if (!name || !Object.prototype.hasOwnProperty.call(scopes, name)) return null;
  const row = scopes[name];
  return { edit: [...row.edit], guideOnly: [...row.guideOnly] };
}

function snapshot(project) {
  const s = scope(project);
  const byScope = {};
  for (const k of Object.keys(pack().scopes).sort()) byScope[k] = allowedTargets(k);
  return { scope: s, allowedTargets: s ? allowedTargets(s) : null, byScope, unknown: allowedTargets('__NONE__') };
}

const devMode = { scope, allowedTargets };
module.exports = { devMode, scope, allowedTargets, snapshot, ROOT };
