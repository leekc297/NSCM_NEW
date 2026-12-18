// 2026-12-04 개선안 20261204194535_SELF 시험: TO-BE 소스 분석 vm-tobe-analyze.js
//   1) NSCM nscm-fe/package.json, nscm-be/build.gradle 만 읽어도 FE react 18, BE spring boot 3.5 (저장소에 두 파일이 없으면 건너뜀)
//   2) FE 만 있는 임시 프로젝트 = FE 분석, BE·DB 는 제안 대상 3) gradle 주석 줄 무시 4) pom.xml 5) Node BE(express, mssql)
//   6) 작업 공간 의존 방향 7) toFixed, fitsFixed 8) 소스 없음 = 전 층 제안 대상
//   사용: node test/t_tobe_analyze.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : typeof x === 'string' ? x : JSON.stringify(x)); if (!c) ok = false; };
const ta = require(path.join(dir, 'vm-tobe-analyze'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tobe_analyze_'));
const w = (p, t) => { const f = path.join(tmp, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof t === 'string' ? t : JSON.stringify(t, null, 2)); };
try {
  // 1) NSCM 실제 파일(작업 공간 읽기 끔 = 루트 package.json, build.gradle 만)
  const repo = path.resolve(dir, '..', '..');
  if (fs.existsSync(path.join(repo, 'nscm-fe', 'package.json')) && fs.existsSync(path.join(repo, 'nscm-be', 'build.gradle'))) {
    const r = ta.analyze(repo, { fe: 'nscm-fe', be: 'nscm-be' }, { workspaces: false });
    const fx = ta.toFixed(r);
    chk('NSCM FE react 18', fx['fe.framework'] === 'react 18', fx['fe.framework']);
    chk('NSCM FE 근거 = nscm-fe/package.json:줄', r.layers.fe.framework.evidence.every(e => /^nscm-fe\/package\.json:\d+$/.test(e)), r.layers.fe.framework.evidence);
    chk('NSCM BE spring boot 3.5', fx['be.framework'] === 'spring boot 3.5', fx['be.framework']);
    chk('NSCM BE 근거 = nscm-be/build.gradle:줄', /^nscm-be\/build\.gradle:\d+$/.test(r.layers.be.framework.evidence[0]), r.layers.be.framework.evidence);
    chk('NSCM 데이터 접근 mybatis', /mybatis/.test(fx['be.dataAccess'] || ''), fx['be.dataAccess']);
  } else console.log('SKIP NSCM 파일 없음', repo);

  // 2) FE 만 있음(작업 공간 2개)
  w('fe/package.json', { name: 'root', packageManager: 'pnpm@9.1.0', scripts: { build: 'vite build' }, devDependencies: { typescript: '^5.4.0', vite: '^5.2.0', eslint: '^9.0.0', '@playwright/test': '^1.44.0' } });
  w('fe/pnpm-workspace.yaml', "packages:\n  - 'apps/*'\n  - 'packages/*'\n");
  w('fe/apps/web/package.json', { name: '@x/web', dependencies: { react: '^19.0.0', 'react-router-dom': '^7.0.0', 'ag-grid-react': '^32.0.0', '@x/ui': 'workspace:*' } });
  w('fe/packages/ui/package.json', { name: '@x/ui', peerDependencies: { react: '>=18' }, dependencies: { recharts: '^2.12.0', 'react-hook-form': '^7.51.0', zod: '^3.23.0' } });
  fs.mkdirSync(path.join(tmp, 'fe/apps/web/src/pages/a'), { recursive: true });
  const r2 = ta.analyze(tmp, { fe: 'fe' }); const f2 = ta.toFixed(r2);
  chk('FE 만: present fe', r2.present.fe && !r2.present.be && !r2.present.db, r2.present);
  chk('FE 만: 제안 대상 be, db', JSON.stringify(r2.needProposal) === '["be","db"]', r2.needProposal);
  chk('FE react 19(peer 보다 dependencies 우선)', f2['fe.framework'] === 'react 19' && r2.layers.fe.framework.evidence[0] === 'fe/apps/web/package.json:4', [f2['fe.framework'], r2.layers.fe.framework.evidence]);
  chk('FE 그리드 ag-grid, 차트 recharts, 폼 react-hook-form·zod', f2['fe.grid'] === 'ag-grid 32' && f2['fe.chart'] === 'recharts 2' && f2['fe.form'] === 'react-hook-form 7, zod 3', [f2['fe.grid'], f2['fe.chart'], f2['fe.form']]);
  chk('FE 검사 e2e playwright, 빌드 스크립트', f2['check.fe.e2e'] === 'playwright 1' && f2['check.fe.build'] === 'vite build', [f2['check.fe.e2e'], f2['check.fe.build']]);
  chk('FE 작업 공간 의존 방향 apps → packages', f2['folders.fe.dependency'] === 'apps → packages', f2['folders.fe.dependency']);
  chk('FE 화면 폴더 1개', /하위 폴더 1개/.test(f2['folders.fe.screenFolders'] || ''), f2['folders.fe.screenFolders']);
  chk('BE 못 읽음 = unread 에 이유', r2.unread.some(u => u.layer === 'be' && u.key === '*'), r2.unread.filter(u => u.layer === 'be'));
  const r2n = ta.analyze(tmp, { fe: 'fe' }, { workspaces: false });
  chk('작업 공간 읽기 끔 = 루트만, react 못 읽음', !r2n.layers.fe.framework && r2n.unread.some(u => u.key === 'framework'), ta.toFixed(r2n)['fe.framework']);

  // 3) gradle 주석 줄 무시 + kotlin 없음 + toolchain
  w('be/build.gradle', "plugins {\n  id 'org.springframework.boot' version '3.3.4'\n  id 'java'\n}\njava { toolchain { languageVersion = JavaLanguageVersion.of(21) } }\ndependencies {\n  // implementation 'org.springframework.boot:spring-boot-starter-data-jpa'\n  /*\n  implementation 'org.quartz-scheduler:quartz'\n  */\n  implementation 'org.springframework.boot:spring-boot-starter-web'\n  implementation 'org.mybatis.spring.boot:mybatis-spring-boot-starter:3.0.3'\n  runtimeOnly 'org.postgresql:postgresql'\n}\n");
  w('be/src/main/java/a/AController.java', 'class AController {}'); w('be/src/main/java/a/AService.java', 'interface AService {}'); w('be/src/main/java/a/AServiceImpl.java', 'class AServiceImpl {}');
  w('be/src/main/resources/mapper/A.xml', '<mapper namespace="a"><select id="x" statementType="CALLABLE">{call P()}</select><select id="y">select 1</select><update id="z">update t</update></mapper>');
  w('be/src/main/resources/application.yml', 'spring:\n  datasource:\n    url: jdbc:postgresql://h/db\n');
  const r3 = ta.analyze(tmp, { be: 'be' }); const f3 = ta.toFixed(r3);
  chk('gradle spring boot 3.3, java 21', f3['be.framework'] === 'spring boot 3.3' && f3['be.language'] === 'java 21', [f3['be.framework'], f3['be.language']]);
  chk('gradle 주석 줄의 jpa, quartz 무시', f3['be.dataAccess'] === 'mybatis' && !f3['be.batch'], [f3['be.dataAccess'], f3['be.batch']]);
  chk('DB 종류 postgresql(드라이버, 설정 url)', f3['db.kind'] === 'postgresql' && r3.layers.db.kind.evidence.some(e => /application\.yml:3$/.test(e)), r3.layers.db.kind);
  chk('BE 계층 Controller 1, Service 1, ServiceImpl 1', f3['folders.be.layers'] === 'Controller 1, Service 1, ServiceImpl 1', f3['folders.be.layers']);
  chk('업무 로직 위치 = SP 호출 1건 < SQL 문 2건 = 앱', /^SQL 문 중심\(앱\)/.test(f3['db.logicLocation'] || ''), f3['db.logicLocation']);
  chk('BE 만: 제안 대상 fe', JSON.stringify(r3.needProposal) === '["fe"]', r3.needProposal);
  chk('패키징 jar', f3['be.packaging'] === 'jar', f3['be.packaging']);

  // 4) pom.xml
  w('mvn/pom.xml', '<project>\n<parent>\n<groupId>org.springframework.boot</groupId>\n<artifactId>spring-boot-starter-parent</artifactId>\n<version>3.5.0</version>\n</parent>\n<properties><java.version>21</java.version></properties>\n<packaging>war</packaging>\n<dependencies><dependency><artifactId>spring-boot-starter-data-jpa</artifactId></dependency><dependency><artifactId>ojdbc11</artifactId></dependency></dependencies>\n</project>\n');
  const f4 = ta.toFixed(ta.analyze(tmp, { be: 'mvn' }));
  chk('pom spring boot 3.5, java 21, jpa, oracle, war', f4['be.framework'] === 'spring boot 3.5' && f4['be.language'] === 'java 21' && f4['be.dataAccess'] === 'jpa' && f4['db.kind'] === 'oracle' && f4['be.packaging'] === 'war', f4);

  // 5) Node BE
  w('api/package.json', { dependencies: { express: '^4.19.0', mssql: '^11.0.0' }, devDependencies: { typescript: '^5.5.0' } });
  const f5 = ta.toFixed(ta.analyze(tmp, { be: 'api' }));
  chk('Node BE express 4, mssql', f5['be.framework'] === 'express 4' && /mssql/.test(f5['be.dataAccess'] || '') && f5['db.kind'] === 'mssql', [f5['be.framework'], f5['be.dataAccess'], f5['db.kind']]);

  // 7) toFixed, fitsFixed
  const fixed = { 'fe.framework': 'react 18', 'be.framework': 'spring boot 3.5', 'be.dataAccess': 'mybatis, jdbc' };
  chk('맞음: react, spring boot 3.5.5, mybatis', ta.fitsFixed(fixed, { 'fe.framework': 'react', 'be.framework': 'spring boot 3.5.5', 'be.dataAccess': 'mybatis' }).length === 0);
  const bad = ta.fitsFixed(fixed, { 'fe.framework': 'react 19', 'be.dataAccess': 'jpa', 'fe.grid': 'ag-grid' });
  chk('다름: react 19, jpa (고정값 없는 fe.grid 는 비교 안 함)', JSON.stringify(bad.map(b => b.key)) === '["fe.framework","be.dataAccess"]', bad);
  chk('react 1 은 react 18 과 다름', ta.fitsFixed(fixed, { 'fe.framework': 'react 1' }).length === 1);

  // 7-1) 2026-12-13 개선안 20261204212631_SELF: 팩 이름 ↔ 분석 표시값 대응표
  const nscm = { fe: 'react18-nscm', grid: 'wijmo-flexgrid', be: 'springboot35-mybatis', db: 'oracle19c', logic: 'sp', dataAccess: 'mybatis', feTemplate: 'meta' };
  const samwon = { fe: 'react19-vite-tailwind', grid: 'tanstack-table-v8', be: 'express-mssql', db: 'mssql', logic: 'app', dataAccess: 'sql', feTemplate: 'plain' };
  const fxN = { 'fe.framework': 'react 18', 'fe.build': 'vite 6', 'fe.uiKit': 'mui 7', 'fe.grid': 'wijmo flexgrid 5', 'be.framework': 'spring boot 3.5', 'be.dataAccess': 'mybatis, jdbc', 'db.kind': 'oracle, mssql', 'db.logicLocation': 'SP 중심(SP 호출 31건, SQL 문 22건, DB 폴더 SP·패키지 파일 0/0)' };
  const fxS = { 'fe.framework': 'react 19', 'fe.build': 'vite 6', 'fe.uiKit': 'tailwind 4', 'fe.grid': 'tanstack table 8', 'be.framework': 'express 5', 'be.dataAccess': 'mssql 11', 'db.kind': 'mssql' };
  chk('fitsPack 같은 구성 = 다른 항목 0', ta.fitsPack(fxN, nscm).length === 0 && ta.fitsPack(fxS, samwon).length === 0, [ta.fitsPack(fxN, nscm), ta.fitsPack(fxS, samwon)]);
  const off = [...new Set(ta.fitsPack(fxN, samwon).map(b => b.item))];
  chk('fitsPack 다른 구성 = fe, grid, be, logic(db 는 드라이버 2종, 데이터 접근은 jdbc 라 맞음)', off.join() === 'fe,grid,be,logic', off);
  chk('fitsPack 표에 없는 값, 읽지 못한 값은 비교 안 함', ta.fitsPack(fxN, { fe: 'my-fe-x', feTemplate: 'plain' }).length === 0 && ta.fitsPack({}, samwon).length === 0);
  chk('fitsPack SP 호출, SQL 문 0건 = 로직 위치 비교 안 함', ta.fitsPack({ 'db.logicLocation': 'SQL 문 중심(앱)(SP 호출 0건, SQL 문 0건, DB 폴더 SP·패키지 파일 9/9)' }, { logic: 'sp' }).length === 0 && ta.fitsPack({ 'db.logicLocation': 'SQL 문 중심(앱)(SP 호출 1건, SQL 문 2건)' }, { logic: 'sp' }).length === 1);

  // 8) 소스 없음
  fs.mkdirSync(path.join(tmp, 'empty'));
  const r8 = ta.analyze(path.join(tmp, 'empty'), {});
  chk('소스 없음 = 전 층 제안 대상', JSON.stringify(r8.needProposal) === '["fe","be","db"]' && Object.keys(ta.toFixed(r8)).length === 0, [r8.needProposal, ta.toFixed(r8)]);
  chk('자동 찾기: root 아래 fe, be', (() => { const p = ta._internal.detectPaths(tmp); return p.fe && path.basename(p.fe) === 'fe' && p.be && ['be', 'mvn'].includes(path.basename(p.be)); })(), ta._internal.detectPaths(tmp));
} catch (e) { chk('예외 없음', false, e && e.stack); }
finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
