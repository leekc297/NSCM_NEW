// TO-BE 소스 분석 — 있는 층(FE, BE, DB)은 소스에서 값을 읽고, 없는 층만 제안 대상으로 넘김
//   2026-12-04 개선안 20261204194535_SELF (플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.11.1, 3.11.2)
//   analyze(root, paths, opts) → { at, root, paths, present:{fe,be,db}, layers:{fe,be,db,folders,check,deploy,common,dev}, unread:[{layer,key,why}], needProposal:[층] }
//     항목 = { value, display, evidence:['상대경로:줄'] }. 못 읽은 항목은 unread 에 이유와 함께 적음(추측으로 채우지 않음)
//   toFixed(result) → { 'fe.framework':'react 18', ... } 제안 엔진의 고정값(읽은 항목만)
//   fitsFixed(fixed, candidate) → 후보 값이 고정값과 다른 항목 목록(빈 배열 = 맞음). 있는 층 값과 맞지 않는 후보를 제안에서 뺄 때 씀
//   fitsPack(fixed, items) → 제안 안의 항목 값(팩 이름)을 PACK_VIEW 로 분석 표시값으로 바꿔 fitsFixed 로 비교. 다른 항목 목록
//   paths = { fe:'nscm-fe', be:'nscm-be', db:'nscm-be/db' } (root 기준, 비우면 root 아래 1단계에서 찾음)
//   opts.workspaces = false 면 FE 작업 공간(pnpm-workspace.yaml, workspaces) 하위 package.json 을 읽지 않고 루트 package.json 만 읽음
//   사용: node vm-tobe-analyze.js <root> [--fe 폴더] [--be 폴더] [--db 폴더] [--no-workspaces] [--json]
'use strict';
const fs = require('fs'); const path = require('path');

const MAX_FILES = 5000; const MAX_DEPTH = 9; const MAX_PKG = 300;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'target', '.turbo', '.gradle', 'bin', 'logs', '_artifacts', 'coverage', '.next']);

const rel = (root, p) => path.relative(root, p).split(path.sep).join('/');
const readText = p => { try { return fs.readFileSync(p, 'utf8').replace(/^﻿/, ''); } catch { return null; } };
const readJson = p => { const t = readText(p); if (t == null) return null; try { return JSON.parse(t); } catch { return null; } };
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const isFile = p => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const listDir = p => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const verOf = s => { const m = String(s || '').match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/); return m ? m.slice(1).filter(x => x != null).join('.') : null; };
const major = v => (v ? String(v).split('.')[0] : null);
const majMin = v => (v ? String(v).split('.').slice(0, 2).join('.') : null);
const lineOf = (text, re) => { if (!text) return 0; const ls = text.split(/\r?\n/); for (let i = 0; i < ls.length; i++) if (re.test(ls[i])) return i + 1; return 0; };
const escRe = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// 파일 걷기(SKIP_DIRS 제외, 깊이, 개수 상한). 상한에 닿으면 capped=true
function walk(dir, filt, depth = MAX_DEPTH, acc = { files: [], capped: false }) {
  if (acc.files.length >= MAX_FILES) { acc.capped = true; return acc; }
  for (const e of listDir(dir)) {
    if (acc.files.length >= MAX_FILES) { acc.capped = true; break; }
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.') && depth > 0) walk(p, filt, depth - 1, acc); } else if (filt(e.name, p)) acc.files.push(p);
  }
  return acc;
}

// ---------- FE ----------
// 항목별 후보 패키지(앞이 우선). name = 표시 이름
const FE_ITEMS = {
  framework: [['react', 'react'], ['vue', 'vue'], ['@angular/core', 'angular'], ['svelte', 'svelte'], ['solid-js', 'solid'], ['@types/react', 'react']],
  build: [['next', 'next'], ['vite', 'vite'], ['webpack', 'webpack'], ['@rsbuild/core', 'rsbuild'], ['react-scripts', 'create-react-app'], ['parcel', 'parcel']],
  monorepo: [['turbo', 'turborepo'], ['nx', 'nx'], ['lerna', 'lerna']],
  language: [['typescript', 'typescript']],
  routing: [['react-router-dom', 'react-router'], ['react-router', 'react-router'], ['@tanstack/react-router', 'tanstack router'], ['vue-router', 'vue-router'], ['@angular/router', 'angular router']],
  serverState: [['@tanstack/react-query', 'tanstack query'], ['react-query', 'react-query'], ['swr', 'swr'], ['@tanstack/vue-query', 'tanstack query']],
  state: [['zustand', 'zustand'], ['@reduxjs/toolkit', 'redux toolkit'], ['redux', 'redux'], ['recoil', 'recoil'], ['jotai', 'jotai'], ['mobx', 'mobx'], ['pinia', 'pinia']],
  uiKit: [['@mui/material', 'mui'], ['antd', 'antd'], ['@chakra-ui/react', 'chakra'], ['@mantine/core', 'mantine'], ['tailwindcss', 'tailwind'], ['bootstrap', 'bootstrap'], ['element-plus', 'element-plus'], ['vuetify', 'vuetify']],
  style: [['sass', 'sass'], ['@emotion/react', 'emotion'], ['styled-components', 'styled-components'], ['tailwindcss', 'tailwind']],
  grid: [[/^@mescius\/wijmo\.react\.(all|grid)/, 'wijmo flexgrid'], [/^@grapecity\/wijmo\.react\.(all|grid)/, 'wijmo flexgrid'], [/^ag-grid-(react|community|enterprise)$/, 'ag-grid'], ['@tanstack/react-table', 'tanstack table'], [/^handsontable$|^@handsontable\//, 'handsontable'], ['@mui/x-data-grid', 'mui data grid'], [/^devextreme-react$/, 'devextreme'], [/^realgrid/, 'realgrid']],
  pivot: [[/^@mescius\/wijmo\.(react\.)?olap$/, 'wijmo olap'], [/^@grapecity\/wijmo\.(react\.)?olap$/, 'wijmo olap'], ['react-pivottable', 'react-pivottable']],
  form: [['react-hook-form', 'react-hook-form'], ['formik', 'formik'], ['zod', 'zod'], ['yup', 'yup'], ['vee-validate', 'vee-validate']],
  chart: [['recharts', 'recharts'], ['chart.js', 'chart.js'], ['echarts', 'echarts'], ['highcharts', 'highcharts'], ['apexcharts', 'apexcharts'], [/^@nivo\//, 'nivo'], [/^@mescius\/wijmo\.(react\.)?chart/, 'wijmo chart']],
  i18n: [['i18next', 'i18next'], ['react-i18next', 'i18next'], ['react-intl', 'react-intl'], ['vue-i18n', 'vue-i18n']],
};
const FE_CHECK = {
  lint: [['eslint', 'eslint'], ['@biomejs/biome', 'biome']],
  typeCheck: [['typescript', 'tsc']],
  unitTest: [['vitest', 'vitest'], ['jest', 'jest']],
  e2e: [['@playwright/test', 'playwright'], ['playwright', 'playwright'], ['cypress', 'cypress']],
};
const DEP_KINDS = ['dependencies', 'devDependencies', 'peerDependencies'];

// FE 작업 공간 package.json 목록(루트 먼저). pnpm-workspace.yaml 의 'dir/*' 또는 package.json workspaces
function feManifests(feDir, useWs) {
  const out = []; const rootPkg = path.join(feDir, 'package.json');
  if (isFile(rootPkg)) out.push(rootPkg);
  if (!useWs) return { list: out, globs: [] };
  const globs = [];
  const ws = readText(path.join(feDir, 'pnpm-workspace.yaml'));
  if (ws) for (const l of ws.split(/\r?\n/)) { const m = l.match(/^\s*-\s*['"]?([^'"#]+?)['"]?\s*$/); if (m) globs.push(m[1].trim()); }
  const rj = readJson(rootPkg); const w = rj && (Array.isArray(rj.workspaces) ? rj.workspaces : rj.workspaces && rj.workspaces.packages);
  if (Array.isArray(w)) globs.push(...w);
  for (const g of [...new Set(globs)]) {
    if (g.startsWith('!')) continue;
    const m = g.match(/^(.*?)\/\*+$/);
    const dirs = m ? listDir(path.join(feDir, m[1])).filter(e => e.isDirectory()).map(e => path.join(feDir, m[1], e.name)) : [path.join(feDir, g)];
    for (const d of dirs.sort()) { const p = path.join(d, 'package.json'); if (out.length < MAX_PKG && isFile(p) && !out.includes(p)) out.push(p); }
  }
  return { list: out, globs: [...new Set(globs)] };
}

// 모든 manifest 의 의존 목록 [{name, range, kind, file, line}]
function depsOf(root, manifests) {
  const deps = [];
  for (const f of manifests) {
    const j = readJson(f); if (!j) continue; const t = readText(f);
    for (const k of DEP_KINDS) for (const [n, r] of Object.entries(j[k] || {})) deps.push({ name: n, range: String(r), kind: k, file: rel(root, f), line: lineOf(t, new RegExp(`"${escRe(n)}"\\s*:`)) });
  }
  return deps;
}
const matchName = (pat, n) => (pat instanceof RegExp ? pat.test(n) : pat === n);
// 후보 순서대로 찾음. 같은 후보는 dependencies/devDependencies 를 peer 보다, 판 값이 있는 것을 먼저
function pick(deps, cands, all = false) {
  const hits = [];
  for (const [pat, label] of cands) {
    const ms = deps.filter(d => matchName(pat, d.name)).sort((a, b) => (a.kind === 'peerDependencies') - (b.kind === 'peerDependencies'));
    if (!ms.length) continue;
    if (hits.some(h => h.label === label)) continue;
    const ver = verOf(ms[0].range);
    hits.push({ label, pkg: ms[0].name, version: ver, evidence: [...new Set(ms.slice(0, 3).map(d => `${d.file}:${d.line}`))] });
    if (!all) break;
  }
  return hits;
}
const itemOf = (hits, fmt) => (hits.length ? { value: hits.map(h => ({ name: h.label, package: h.pkg, version: h.version })), display: hits.map(fmt || (h => h.label + (h.version ? ` ${major(h.version)}` : ''))).join(', '), evidence: hits.flatMap(h => h.evidence) } : null);

function analyzeFe(root, feDir, useWs) {
  const { list, globs } = feManifests(feDir, useWs); const deps = depsOf(root, list); const items = {}; const unread = [];
  const multi = new Set(['uiKit', 'style', 'grid', 'pivot', 'form', 'chart', 'state']);
  for (const [k, c] of Object.entries(FE_ITEMS)) {
    const it = itemOf(pick(deps, c, multi.has(k)));
    if (it) items[k] = it; else unread.push({ layer: 'fe', key: k, why: `package.json ${list.length}개에 후보 패키지 없음` });
  }
  if (items.framework && items.framework.value[0].package === '@types/react') items.framework.note = 'react 본체 의존 없음, @types/react 판으로 읽음';
  const rj = readJson(path.join(feDir, 'package.json'));
  const lock = [['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['package-lock.json', 'npm']].find(([f]) => isFile(path.join(feDir, f)));
  if (rj && rj.packageManager) items.packageManager = { value: rj.packageManager, display: rj.packageManager.replace('@', ' '), evidence: [`${rel(root, path.join(feDir, 'package.json'))}:${lineOf(readText(path.join(feDir, 'package.json')), /"packageManager"\s*:/)}`] };
  else if (lock) items.packageManager = { value: lock[1], display: lock[1], evidence: [rel(root, path.join(feDir, lock[0]))] };
  else unread.push({ layer: 'fe', key: 'packageManager', why: 'packageManager 값, lock 파일 없음' });
  const check = {};
  for (const [k, c] of Object.entries(FE_CHECK)) { const it = itemOf(pick(deps, c, true)); if (it) check[`fe.${k}`] = it; else unread.push({ layer: 'check', key: `fe.${k}`, why: '후보 패키지 없음' }); }
  const scripts = (rj && rj.scripts) || {};
  if (scripts.build) check['fe.build'] = { value: scripts.build, display: scripts.build, evidence: [`${rel(root, path.join(feDir, 'package.json'))}:${lineOf(readText(path.join(feDir, 'package.json')), /"build"\s*:/)}`] };
  else unread.push({ layer: 'check', key: 'fe.build', why: 'scripts.build 없음' });
  return { items, check, unread, manifests: list.map(f => rel(root, f)), globs, deps };
}

// FE 폴더 계층: 작업 공간 묶음과 묶음 사이 의존 방향(작업 공간 package.json 의 workspace 의존에서 읽음)
function feFolders(root, feDir, fe) {
  const pkgs = fe.manifests.slice(1).map(f => { const j = readJson(path.join(root, f)) || {}; const d = path.dirname(f); return { name: j.name, dir: d, group: path.basename(path.dirname(path.join(root, d))) }; }).filter(p => p.name);
  if (!pkgs.length) return null;
  const byName = new Map(pkgs.map(p => [p.name, p])); const edges = new Set(); const groupEdges = new Set();
  for (const p of pkgs) {
    const j = readJson(path.join(root, p.dir, 'package.json')) || {};
    for (const k of DEP_KINDS) for (const n of Object.keys(j[k] || {})) { const q = byName.get(n); if (q && q !== p) { edges.add(`${path.basename(p.dir)} → ${path.basename(q.dir)}`); if (q.group !== p.group) groupEdges.add(`${p.group} → ${q.group}`); } }
  }
  const groups = {}; for (const p of pkgs) (groups[p.group] = groups[p.group] || []).push(path.basename(p.dir));
  const screens = {};
  for (const p of pkgs) { const pg = path.join(root, p.dir, 'src', 'pages'); if (isDir(pg)) screens[path.basename(p.dir)] = listDir(pg).filter(e => e.isDirectory()).length; }
  return {
    layers: { value: groups, display: Object.entries(groups).map(([g, a]) => `${g}(${a.length}): ${a.join(', ')}`).join(' / '), evidence: fe.manifests.slice(1, 4) },
    dependency: { value: { groups: [...groupEdges].sort(), packages: [...edges].sort() }, display: [...groupEdges].sort().join(', '), evidence: [`작업 공간 package.json ${pkgs.length}개 의존`] },
    ...(Object.keys(screens).length ? { screenFolders: { value: screens, display: `src/pages 하위 폴더 ${Object.values(screens).reduce((a, b) => a + b, 0)}개(${Object.keys(screens).length}개 작업 공간)`, evidence: Object.keys(screens).slice(0, 3).map(k => `${rel(root, path.join(root, pkgs.find(p => path.basename(p.dir) === k).dir, 'src', 'pages'))}/`) } } : {}),
  };
}

// ---------- BE ----------
const GRADLE_DEPS = {
  dataAccess: [[/mybatis-spring-boot-starter|org\.mybatis/, 'mybatis'], [/spring-boot-starter-data-jpa|hibernate-core/, 'jpa'], [/jooq/, 'jooq'], [/querydsl/, 'querydsl'], [/spring-boot-starter-jdbc/, 'jdbc']],
  api: [[/spring-boot-starter-web['":]/, 'rest(spring mvc)'], [/spring-boot-starter-webflux/, 'webflux'], [/springdoc-openapi/, 'openapi(springdoc)'], [/spring-boot-starter-web-services/, 'soap(web services)'], [/spring-boot-starter-graphql/, 'graphql']],
  auth: [[/spring-boot-starter-security/, 'spring security'], [/spring-boot-starter-oauth2/, 'oauth2'], [/jjwt|java-jwt|nimbus-jose/, 'jwt']],
  batch: [[/spring-boot-starter-batch/, 'spring batch'], [/quartz/, 'quartz'], [/shedlock/, 'shedlock']],
  dbDriver: [[/ojdbc\d*/, 'oracle'], [/mssql-jdbc/, 'mssql'], [/org\.postgresql/, 'postgresql'], [/mysql-connector/, 'mysql'], [/mariadb-java-client/, 'mariadb'], [/com\.h2database/, 'h2']],
};
const NODE_BE = {
  framework: [['@nestjs/core', 'nestjs'], ['express', 'express'], ['fastify', 'fastify'], ['koa', 'koa']],
  dataAccess: [['prisma', 'prisma'], ['@prisma/client', 'prisma'], ['typeorm', 'typeorm'], ['sequelize', 'sequelize'], ['knex', 'knex'], ['mssql', 'mssql'], ['oracledb', 'oracledb'], ['pg', 'pg'], ['mysql2', 'mysql2']],
  dbDriver: [['mssql', 'mssql'], ['tedious', 'mssql'], ['oracledb', 'oracle'], ['pg', 'postgresql'], ['mysql2', 'mysql'], ['mysql', 'mysql']],
  auth: [['passport', 'passport'], ['jsonwebtoken', 'jwt']],
  batch: [['node-cron', 'node-cron'], ['bull', 'bull'], ['bullmq', 'bullmq'], ['agenda', 'agenda']],
  language: [['typescript', 'typescript']],
};

// 주석 줄(//, /* */ 안)은 빈 줄로 바꿔 줄 번호는 그대로 둠
function stripGradleComments(text) {
  let inBlock = false;
  return text.split(/\r?\n/).map(l => {
    if (inBlock) { if (l.includes('*/')) { inBlock = false; return ''; } return ''; }
    if (/^\s*\/\*/.test(l) && !l.includes('*/')) { inBlock = true; return ''; }
    if (/^\s*\/\//.test(l)) return '';
    return l.replace(/\s\/\/.*$/, '');
  });
}

function analyzeGradle(root, beDir, gfile) {
  const raw = readText(gfile); const lines = stripGradleComments(raw); const rf = rel(root, gfile); const items = {}; const unread = [];
  const find = re => { for (let i = 0; i < lines.length; i++) { const m = lines[i].match(re); if (m) return { m, line: i + 1 }; } return null; };
  const boot = find(/id\s*\(?\s*['"]org\.springframework\.boot['"]\s*\)?\s*version\s*['"]([^'"]+)['"]/) || find(/spring-boot-gradle-plugin:([\d.]+[^'"]*)/) || find(/springBootVersion\s*=\s*['"]([^'"]+)['"]/);
  if (boot) { const v = verOf(boot.m[1]); items.framework = { value: [{ name: 'spring boot', version: v }], display: `spring boot ${majMin(v)}`, evidence: [`${rf}:${boot.line}`] }; }
  else unread.push({ layer: 'be', key: 'framework', why: `${rf} 에 spring boot 플러그인 판 없음` });
  const jv = find(/languageVersion\s*=\s*JavaLanguageVersion\.of\((\d+)\)/) || find(/sourceCompatibility\s*=\s*(?:JavaVersion\.VERSION_)?['"]?(\d+(?:[._]\d+)?)/);
  const kt = find(/org\.jetbrains\.kotlin/);
  if (jv) items.language = { value: { name: 'java', version: jv.m[1].replace('_', '.') }, display: `java ${jv.m[1].replace('1_', '1.').replace('_', '.')}`, evidence: [`${rf}:${jv.line}`] };
  if (kt) items.language = { value: { name: 'kotlin' }, display: 'kotlin' + (items.language ? ` + ${items.language.display}` : ''), evidence: [`${rf}:${kt.line}`, ...(items.language ? items.language.evidence : [])] };
  if (!items.language) unread.push({ layer: 'be', key: 'language', why: `${rf} 에 sourceCompatibility, toolchain 없음` });
  for (const [k, cands] of Object.entries(GRADLE_DEPS)) {
    const hits = [];
    for (const [re, label] of cands) { if (hits.some(h => h.label === label)) continue; const f = find(re); if (f) hits.push({ label, ev: `${rf}:${f.line}` }); }
    if (hits.length) items[k] = { value: hits.map(h => h.label), display: hits.map(h => h.label).join(', '), evidence: hits.map(h => h.ev) };
    else unread.push({ layer: 'be', key: k, why: `${rf} 의존에 후보 없음` });
  }
  const war = find(/id\s*\(?\s*['"]war['"]|^\s*apply\s+plugin:\s*['"]war['"]|bootWar\s*\{/);
  items.packaging = war ? { value: 'war', display: 'war', evidence: [`${rf}:${war.line}`] } : { value: 'jar', display: 'jar', evidence: [`${rf}(war 플러그인 없음)`] };
  items.buildTool = { value: 'gradle', display: 'gradle', evidence: [rf] };
  return { items, unread };
}

function analyzePom(root, pfile) {
  const t = readText(pfile); const rf = rel(root, pfile); const items = {}; const unread = [];
  const parent = t.match(/<parent>[\s\S]*?<artifactId>spring-boot-starter-parent<\/artifactId>[\s\S]*?<version>([^<]+)<\/version>/);
  if (parent) { const v = verOf(parent[1]); items.framework = { value: [{ name: 'spring boot', version: v }], display: `spring boot ${majMin(v)}`, evidence: [`${rf}:${lineOf(t, /spring-boot-starter-parent/)}`] }; }
  else unread.push({ layer: 'be', key: 'framework', why: `${rf} 에 spring-boot-starter-parent 없음` });
  const jv = t.match(/<java\.version>([^<]+)<\/java\.version>/);
  if (jv) items.language = { value: { name: 'java', version: jv[1] }, display: `java ${jv[1]}`, evidence: [`${rf}:${lineOf(t, /<java\.version>/)}`] }; else unread.push({ layer: 'be', key: 'language', why: `${rf} 에 java.version 없음` });
  for (const [k, cands] of Object.entries(GRADLE_DEPS)) {
    const hits = []; for (const [re, label] of cands) { if (hits.some(h => h.label === label)) continue; const ln = lineOf(t, re); if (ln) hits.push({ label, ev: `${rf}:${ln}` }); }
    if (hits.length) items[k] = { value: hits.map(h => h.label), display: hits.map(h => h.label).join(', '), evidence: hits.map(h => h.ev) }; else unread.push({ layer: 'be', key: k, why: `${rf} 의존에 후보 없음` });
  }
  const pk = t.match(/<packaging>([^<]+)<\/packaging>/); items.packaging = { value: pk ? pk[1] : 'jar', display: pk ? pk[1] : 'jar', evidence: [pk ? `${rf}:${lineOf(t, /<packaging>/)}` : `${rf}(packaging 없음)`] };
  items.buildTool = { value: 'maven', display: 'maven', evidence: [rf] };
  return { items, unread };
}

function analyzeNodeBe(root, beDir) {
  const f = path.join(beDir, 'package.json'); const deps = depsOf(root, [f]); const items = {}; const unread = [];
  for (const [k, c] of Object.entries(NODE_BE)) { const it = itemOf(pick(deps, c, k !== 'framework' && k !== 'language')); if (it) items[k] = it; else unread.push({ layer: 'be', key: k, why: `${rel(root, f)} 에 후보 패키지 없음` }); }
  if (items.framework) items.framework.display = items.framework.value.map(v => `${v.name}${v.version ? ` ${major(v.version)}` : ''}`).join(', ');
  items.buildTool = { value: 'node', display: 'node', evidence: [rel(root, f)] };
  return { items, unread };
}

function analyzeBe(root, beDir) {
  const g = ['build.gradle', 'build.gradle.kts'].map(n => path.join(beDir, n)).find(isFile);
  if (g) return analyzeGradle(root, beDir, g);
  const p = path.join(beDir, 'pom.xml'); if (isFile(p)) return analyzePom(root, p);
  if (isFile(path.join(beDir, 'package.json'))) return analyzeNodeBe(root, beDir);
  return { items: {}, unread: [{ layer: 'be', key: '*', why: `${rel(root, beDir)} 에 build.gradle, pom.xml, package.json 없음` }] };
}

// BE 계층: java 소스 폴더 이름과 클래스 이름 끝말 건수
function beFolders(root, beDir) {
  const src = ['src/main/java', 'src/main/kotlin', 'src'].map(s => path.join(beDir, s)).find(isDir); if (!src) return null;
  const w = walk(src, n => /\.(java|kt|ts|js)$/.test(n));
  const roles = [['Controller', /Controller\.(java|kt|ts|js)$/], ['Service', /(?<!Base)Service\.(java|kt|ts|js)$/], ['ServiceImpl', /ServiceImpl\.(java|kt)$/], ['BaseService', /^Base\w*Service\.(java|kt)$/], ['Repository', /Repository\.(java|kt|ts)$/], ['Mapper', /(Mapper|Dao)\.(java|kt)$/]];
  const cnt = {}; for (const [k, re] of roles) { const n = w.files.filter(f => re.test(path.basename(f))).length; if (n) cnt[k] = n; }
  const res = path.join(beDir, 'src', 'main', 'resources'); let xml = 0, callable = 0, plainSql = 0, xmlCapped = false;
  if (isDir(res)) {
    const wx = walk(res, n => /\.xml$/i.test(n)); xmlCapped = wx.capped;
    for (const f of wx.files) { const t = readText(f) || ''; if (!/<mapper\b/.test(t)) continue; xml++; callable += (t.match(/statementType\s*=\s*["']CALLABLE["']/g) || []).length; plainSql += (t.match(/<(select|insert|update|delete)\b(?![^>]*statementType\s*=\s*["']CALLABLE)/g) || []).length; }
  }
  if (!Object.keys(cnt).length && !xml) return null;
  return {
    layers: { value: cnt, display: Object.entries(cnt).map(([k, n]) => `${k} ${n}`).join(', '), evidence: [`${rel(root, src)}/ 파일 ${w.files.length}개${w.capped ? `(상한 ${MAX_FILES} 도달)` : ''}`] },
    mapper: xml ? { value: { xml, callable, plainSql }, display: `MyBatis XML ${xml}개, SP 호출 ${callable}건, SQL 문 ${plainSql}건`, evidence: [`${rel(root, res)}/${xmlCapped ? `(상한 ${MAX_FILES} 도달)` : ''}`] } : null,
  };
}

// DB: BE 드라이버, 설정 파일 jdbc url, DB 폴더의 SP·패키지 파일
function analyzeDb(root, beDir, dbDir, be) {
  const items = {}; const unread = [];
  const kinds = new Map(); if (be && be.items.dbDriver) be.items.dbDriver.value.forEach((v, i) => { const name = typeof v === 'string' ? v : v.name; kinds.set(name, be.items.dbDriver.evidence[i] || be.items.dbDriver.evidence[0]); });
  const urlKinds = [[/jdbc:oracle/i, 'oracle'], [/jdbc:sqlserver/i, 'mssql'], [/jdbc:postgresql/i, 'postgresql'], [/jdbc:(mysql|mariadb)/i, 'mysql'], [/jdbc:log4jdbc:oracle/i, 'oracle'], [/jdbc:log4jdbc:sqlserver/i, 'mssql']];
  const cfgHits = [];
  if (beDir) {
    const res = path.join(beDir, 'src', 'main', 'resources');
    const cfgs = isDir(res) ? walk(res, n => /^application.*\.(ya?ml|properties)$/i.test(n), 3).files : [];
    for (const f of cfgs) { const t = readText(f) || ''; for (const [re, k] of urlKinds) { const ln = lineOf(t, re); if (ln) cfgHits.push({ k, ev: `${rel(root, f)}:${ln}` }); } }
  }
  for (const h of cfgHits) if (!kinds.has(h.k)) kinds.set(h.k, h.ev);
  if (kinds.size) items.kind = { value: [...kinds.keys()], display: [...kinds.keys()].join(', '), evidence: [...new Set([...kinds.values(), ...cfgHits.map(h => h.ev)])].slice(0, 6), ...(kinds.size > 1 ? { note: '드라이버 여러 종류. 주 DB 는 사람 확인' } : {}) };
  else unread.push({ layer: 'db', key: 'kind', why: 'BE 드라이버, 설정 파일 jdbc url 에 DB 종류 없음' });
  unread.push({ layer: 'db', key: 'version', why: 'DB 판은 소스 파일에 없음(DB 접속 조회 필요)' });
  let spFiles = 0, sqlFiles = 0; let capped = false;
  if (dbDir && isDir(dbDir)) { const w = walk(dbDir, n => /\.(sql|pks|pkb|prc|fnc)$/i.test(n)); capped = w.capped; sqlFiles = w.files.length; for (const f of w.files) { const t = readText(f) || ''; if (/create\s+(or\s+replace\s+)?(package|procedure|function)\b|create\s+(or\s+alter\s+)?proc(edure)?\b/i.test(t)) spFiles++; } }
  const mp = be && be.folders && be.folders.mapper && be.folders.mapper.value;
  if (spFiles || (mp && (mp.callable || mp.plainSql))) {
    const call = mp ? mp.callable : 0; const plain = mp ? mp.plainSql : 0;
    const v = call > plain ? 'SP 중심' : 'SQL 문 중심(앱)';
    items.logicLocation = { value: { decided: v, spFiles, sqlFiles, callable: call, plainSql: plain }, display: `${v}(SP 호출 ${call}건, SQL 문 ${plain}건${dbDir ? `, DB 폴더 SP·패키지 파일 ${spFiles}/${sqlFiles}${capped ? ' 상한 도달' : ''}` : ''})`, evidence: [...(mp ? be.folders.mapper.evidence : []), ...(dbDir ? [`${rel(root, dbDir)}/`] : [])], note: '판정 = MyBatis SP 호출 건수 > SQL 문 건수면 SP 중심' };
  } else unread.push({ layer: 'db', key: 'logicLocation', why: 'MyBatis XML, DB 폴더 SQL 파일 없음' });
  unread.push({ layer: 'db', key: 'naming', why: '명명 규칙은 소스 파일 규칙으로 읽지 않음(사람 확인)' });
  unread.push({ layer: 'db', key: 'commonColumns', why: '공통 칸은 DB 테이블 정의 조회 필요' });
  return { items, unread };
}

function detectPaths(root) {
  const res = { fe: null, be: null, db: null };
  const cand = [root, ...listDir(root).filter(e => e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith('.')).map(e => path.join(root, e.name))];
  for (const d of cand) {
    const pj = readJson(path.join(d, 'package.json'));
    const feLike = pj && Object.keys({ ...(pj.dependencies || {}), ...(pj.devDependencies || {}) }).some(n => /^(react|vue|@angular\/core|svelte|@types\/react|vite|next)$/.test(n));
    if (!res.fe && (feLike || isFile(path.join(d, 'pnpm-workspace.yaml')))) res.fe = d;
    if (!res.be && ['build.gradle', 'build.gradle.kts', 'pom.xml'].some(n => isFile(path.join(d, n)))) res.be = d;
  }
  if (res.be && isDir(path.join(res.be, 'db'))) res.db = path.join(res.be, 'db');
  return res;
}

function analyze(root, paths = {}, opts = {}) {
  root = path.resolve(root); const useWs = opts.workspaces !== false;
  const auto = (!paths.fe && !paths.be && !paths.db) ? detectPaths(root) : {};
  const abs = k => (paths[k] ? path.resolve(root, paths[k]) : auto[k] || null);
  const feDir = abs('fe'), beDir = abs('be'), dbDir = abs('db');
  const out = { at: new Date().toISOString(), root, paths: { fe: feDir && rel(root, feDir), be: beDir && rel(root, beDir), db: dbDir && rel(root, dbDir) }, present: { fe: false, be: false, db: false }, layers: { fe: {}, be: {}, db: {}, folders: {}, check: {}, deploy: {}, common: {}, dev: {} }, unread: [], needProposal: [] };
  let fe = null, be = null;
  if (feDir && isFile(path.join(feDir, 'package.json'))) {
    fe = analyzeFe(root, feDir, useWs); out.present.fe = true; out.layers.fe = fe.items; Object.assign(out.layers.check, fe.check); out.unread.push(...fe.unread);
    const ff = feFolders(root, feDir, fe); if (ff) for (const [k, v] of Object.entries(ff)) out.layers.folders[`fe.${k}`] = v; else out.unread.push({ layer: 'folders', key: 'fe.layers', why: useWs ? '작업 공간 package.json 없음' : '작업 공간 읽기 끔(workspaces=false)' });
  } else out.unread.push({ layer: 'fe', key: '*', why: feDir ? `${rel(root, feDir)}/package.json 없음` : 'FE 폴더 없음' });
  if (beDir && isDir(beDir)) {
    be = analyzeBe(root, beDir); if (Object.keys(be.items).length) { out.present.be = true; out.layers.be = be.items; } out.unread.push(...be.unread);
    be.folders = beFolders(root, beDir); if (be.folders) { out.layers.folders['be.layers'] = be.folders.layers; if (be.folders.mapper) out.layers.folders['be.mapper'] = be.folders.mapper; } else out.unread.push({ layer: 'folders', key: 'be.layers', why: 'BE 소스 폴더 없음' });
    const pf = path.join(beDir, 'build.gradle'); const bt = readText(pf);
    if (bt && /spotless/.test(bt)) out.layers.check['be.format'] = { value: 'spotless', display: 'spotless', evidence: [`${rel(root, pf)}:${lineOf(bt, /spotless/)}`] };
    if (bt && /useJUnitPlatform|junit/.test(bt)) out.layers.check['be.unitTest'] = { value: 'junit', display: 'junit', evidence: [`${rel(root, pf)}:${lineOf(bt, /junit/i)}`] };
    const logCfg = ['logback-spring.xml', 'logback.xml', 'log4j2.xml', 'log4j2-spring.xml'].map(n => path.join(beDir, 'src', 'main', 'resources', n)).find(isFile);
    if (logCfg) out.layers.common.log = { value: path.basename(logCfg).replace(/(-spring)?\.xml$/, ''), display: path.basename(logCfg), evidence: [rel(root, logCfg)] };
  } else out.unread.push({ layer: 'be', key: '*', why: 'BE 폴더 없음' });
  const db = analyzeDb(root, beDir, dbDir, be); out.layers.db = db.items; out.present.db = !!(db.items.kind || (dbDir && isDir(dbDir))); out.unread.push(...db.unread);
  // 배포: Dockerfile, compose, k8s, war
  const dep = [];
  for (const d of [root, feDir, beDir].filter(Boolean)) for (const n of ['Dockerfile', 'docker-compose.yml', 'docker-compose.yaml', 'compose.yml']) if (isFile(path.join(d, n))) dep.push({ v: 'container', ev: rel(root, path.join(d, n)) || n });
  for (const d of [root, beDir].filter(Boolean)) for (const n of ['k8s', 'helm', 'charts']) if (isDir(path.join(d, n))) dep.push({ v: 'kubernetes', ev: `${rel(root, path.join(d, n))}/` });
  if (out.layers.be.packaging && out.layers.be.packaging.value === 'war') dep.push({ v: 'war(WAS 배포)', ev: out.layers.be.packaging.evidence[0] });
  if (dep.length) out.layers.deploy.target = { value: [...new Set(dep.map(x => x.v))], display: [...new Set(dep.map(x => x.v))].join(', '), evidence: dep.map(x => x.ev) };
  else out.unread.push({ layer: 'deploy', key: 'target', why: 'Dockerfile, k8s, war 설정 없음' });
  out.unread.push({ layer: 'deploy', key: 'site', why: '사내 서버, 클라우드 구분은 소스에 없음(사람 확인)' });
  for (const k of ['response', 'error', 'forbidden', 'screenId']) out.unread.push({ layer: 'common', key: k, why: '공통 규칙은 소스 파일 규칙으로 읽지 않음(TO-BE RULE 초안에서 사람 확인)' });
  if (!out.layers.common.log) out.unread.push({ layer: 'common', key: 'log', why: '로그 설정 파일 없음' });
  for (const k of ['order', 'metaDriven', 'workMode']) out.unread.push({ layer: 'dev', key: k, why: '개발 방식은 소스에 없음(마법사에서 고름)' });
  for (const l of ['fe', 'be', 'db']) if (!out.present[l]) out.needProposal.push(l);
  return out;
}

// 제안 엔진 고정값: 읽은 항목만 '층.항목' → display
function toFixed(result) {
  const f = {};
  for (const [layer, items] of Object.entries(result.layers || {})) for (const [k, it] of Object.entries(items || {})) if (it && it.display) f[`${layer}.${k}`] = it.display;
  return f;
}
// 후보(같은 키 체계)가 고정값과 다른 항목. 이름과 판을 앞에서부터 비교('react' 는 'react 18' 과 맞음, 'react 19' 는 다름)
function fitsFixed(fixed, candidate) {
  const n = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); const bad = [];
  for (const [k, cv] of Object.entries(candidate || {})) {
    if (!(k in fixed) || cv == null || cv === '') continue;
    const a = n(fixed[k]).split(', '); const b = n(cv).split(', ');
    const same = (x, y) => x === y || y.startsWith(`${x} `) || y.startsWith(`${x}.`) || x.startsWith(`${y} `) || x.startsWith(`${y}.`);
    const ok = b.every(x => a.some(y => same(x, y)));
    if (!ok) bad.push({ key: k, fixed: fixed[k], candidate: cv });
  }
  return bad;
}

// 2026-12-13 개선안 20261204212631_SELF: 제안 항목 값(팩 이름) → 분석 표시값 대응표
//   값이 배열이면 그중 하나만 맞아도 맞음. 표에 없는 값(직접 입력, 다른 프로젝트 값)은 비교하지 않음
const PACK_VIEW = {
  fe: { 'react18-nscm': { 'fe.framework': 'react 18' }, 'react19-vite-tailwind': { 'fe.framework': 'react 19', 'fe.build': 'vite', 'fe.uiKit': 'tailwind' } },
  grid: { 'wijmo-flexgrid': { 'fe.grid': 'wijmo flexgrid' }, 'tanstack-table-v8': { 'fe.grid': 'tanstack table 8' }, 'ag-grid-enterprise': { 'fe.grid': 'ag-grid' }, 'ag-grid-community': { 'fe.grid': 'ag-grid' }, ibsheet8: { 'fe.grid': 'ibsheet 8' }, realgrid2: { 'fe.grid': 'realgrid 2' }, handsontable: { 'fe.grid': 'handsontable' } },
  be: { 'springboot35-mybatis': { 'be.framework': 'spring boot 3.5' }, 'express-mssql': { 'be.framework': 'express 5' } },
  db: { oracle19c: { 'db.kind': 'oracle' }, mssql: { 'db.kind': 'mssql' } },
  logic: { sp: { 'db.logicLocation': 'SP 중심' }, app: { 'db.logicLocation': 'SQL 문 중심(앱)' } },
  dataAccess: { mybatis: { 'be.dataAccess': 'mybatis' }, jpa: { 'be.dataAccess': 'jpa' }, sql: { 'be.dataAccess': ['jdbc', 'mssql', 'oracledb', 'pg', 'mysql2'] } },
};
// 업무 로직 위치 표시값은 판정 뒤에 건수가 붙음. 판정만 남기고, SP 호출과 SQL 문이 둘 다 0건이면 근거가 없어 비교하지 않음
function packFixed(fixed) {
  const f = Object.assign({}, fixed); const v = f['db.logicLocation']; if (v == null) return f;
  if (/\(SP 호출 0건, SQL 문 0건/.test(v)) delete f['db.logicLocation']; else f['db.logicLocation'] = String(v).replace(/\(SP 호출 .*$/, '');
  return f;
}
// fixed = toFixed 결과, items = { fe, grid, be, db, logic, dataAccess } → [{ item, pack, key, fixed, candidate }](빈 배열 = 맞음)
function fitsPack(fixed, items) {
  const f = packFixed(fixed); const bad = [];
  for (const [item, pack] of Object.entries(items || {})) {
    const view = (PACK_VIEW[item] || {})[pack] || {};
    for (const [key, want] of Object.entries(view)) {
      const cands = [].concat(want);
      if (cands.every(c => fitsFixed(f, { [key]: c }).length)) bad.push({ item, pack, key, fixed: f[key], candidate: cands.join(' 또는 ') });
    }
  }
  return bad;
}

module.exports = { analyze, toFixed, fitsFixed, fitsPack, PACK_VIEW, _internal: { verOf, stripGradleComments, detectPaths } };

if (require.main === module) {
  const a = process.argv.slice(2); const arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const root = a.find((x, i) => !x.startsWith('--') && !['--fe', '--be', '--db'].includes(a[i - 1])) || process.cwd();
  const r = analyze(root, { fe: arg('--fe'), be: arg('--be'), db: arg('--db') }, { workspaces: !a.includes('--no-workspaces') });
  if (a.includes('--json')) { process.stdout.write(JSON.stringify(r, null, 2) + '\n'); }
  else {
    console.log(`TO-BE 소스 분석 ${r.root}  있는 층: ${Object.entries(r.present).filter(([, v]) => v).map(([k]) => k).join(', ') || '없음'}  제안 대상: ${r.needProposal.join(', ') || '없음'}`);
    for (const [k, v] of Object.entries(toFixed(r))) console.log(`  ${k} = ${v}`);
    console.log(`못 읽은 항목 ${r.unread.length}건`); for (const u of r.unread) console.log(`  ${u.layer}.${u.key}: ${u.why}`);
  }
}
