import { defineConfig } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
// 2026-11-12 T275: 결과 파일 쓰기가 간헐적으로 'UNKNOWN: unknown error, open …' 로 실패해 측정 결과가 사라졌다
//   (주기 1 시험 화면 SCP0028 17:12~17:50 실측 4건 — e2e_results.json 2 · combo_cascade.json 1 · popup_results.json 1 · 실패 원인 미확인).
//   설정 파일은 실행기·작업 프로세스 모두 스펙보다 먼저 읽으므로, 여기서 node:fs 의 쓰기 함수에 재시도를 건다(최대 8회 · 0.25초씩 늘림). 끝내 실패하면 원래 오류를 그대로 던진다.
{
  const realFs = require('node:fs') as Record<string, unknown>;
  const RETRY_CODES = new Set(['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES', 'EINVAL']);
  const nap = (ms: number) => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
  for (const name of ['writeFileSync', 'appendFileSync', 'renameSync', 'copyFileSync']) {
    const orig = realFs[name] as ((...a: unknown[]) => unknown) & { __nscmRetry?: boolean };
    if (typeof orig !== 'function' || orig.__nscmRetry) continue;
    const wrapped = function (this: unknown, ...a: unknown[]) {
      for (let i = 0; ; i++) {
        try { return orig.apply(this, a); } catch (e) {
          const code = String((e as { code?: string }).code || '');
          if (i >= 8 || !RETRY_CODES.has(code)) throw e;
          if (i === 0) console.log(`[파일 쓰기 재시도] ${name} ${String(a[0]).slice(-80)} — ${code}`);
          nap(250 * (i + 1));
        }
      }
    } as typeof orig;
    wrapped.__nscmRetry = true;
    realFs[name] = wrapped;
  }
  // 2026-12-02: Playwright JSON 보고서는 results.json 을 fs.promises.writeFile 로 쓴다(위 동기 함수 재시도가 걸리지 않음 · 11-30 22:11 SCP0005 crud 시험 통과 뒤 쓰기 실패). 코드 목록·횟수는 같고 대기만 await
  const realFsp = realFs.promises as Record<string, unknown>;
  for (const name of ['writeFile', 'copyFile']) {
    const orig = realFsp[name] as ((...a: unknown[]) => Promise<unknown>) & { __nscmRetry?: boolean };
    if (typeof orig !== 'function' || orig.__nscmRetry) continue;
    const wrapped = async function (this: unknown, ...a: unknown[]) {
      for (let i = 0; ; i++) {
        try { return await orig.apply(this, a); } catch (e) {
          const code = String((e as { code?: string }).code || '');
          if (i >= 8 || !RETRY_CODES.has(code)) throw e;
          if (i === 0) console.log(`[파일 쓰기 재시도] promises.${name} ${String(a[0]).slice(-80)} — ${code}`);
          await new Promise((r) => setTimeout(r, 250 * (i + 1)));
        }
      }
    } as typeof orig;
    wrapped.__nscmRetry = true;
    realFsp[name] = wrapped;
  }
}
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'e2e.config.json'), 'utf8').replace(/^\uFEFF/, ''));
const results = process.env.E2E_RESULTS || cfg.resultsDir;
// 2026-11-20 사용자 지시: TO-BE 실측 화면 방식(창 없이 실행·창 띄우기·녹화) — tools/Harness/harness.json e2eView = hidden|window|record (실행 한 번만 = 환경변수 E2E_VIEW)
//   window = Chrome 창을 띄우고 동작 사이 e2eSlowMoMs(기본 300ms) 지연 · 작업자 1개 / record = 창 없이 실행하고 시험마다 동영상(<results>/video/<시각>_<pid>/*.webm) / hidden = 종전
//   2026-12-03 VMO 20261202234726_SELF: harness.json = vibe-ctx.js loadHarness(NSCM = 종전 tools/Harness/harness.json 과 같은 파일) · 모듈 읽기 실패면 종전 경로
const harnessCfg = (() => { try { return (require(path.join(__dirname, '..', 'VibeManager', 'vibe-ctx.js')) as { loadHarness: () => Record<string, unknown> }).loadHarness(); } catch { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'Harness', 'harness.json'), 'utf8').replace(/^﻿/, '')); } catch { return {}; } } })() as Record<string, unknown>;
const VIEW = ['hidden', 'window', 'record'].includes(String(process.env.E2E_VIEW || harnessCfg.e2eView || '').toLowerCase()) ? String(process.env.E2E_VIEW || harnessCfg.e2eView).toLowerCase() : 'hidden';
const SLOWMO = Number(harnessCfg.e2eSlowMoMs ?? 300) || 0;
// 2026-12-03 VMO 20261202174937_SELF(규칙 R346): 작업자 수 = (여유 메모리 - max(입장 기준 verifyLoadMemFreeMinMB, 사용자 몫 예약 orch.memReserveMB)) / 작업자 1개 몫 e2eWorkerMemMB, 최소 1, 최대 2.
//   기준값은 e2e_shard.py cfg_mem·cfg_load 와 같은 값(기본 3072, 6144, 1721) · 여유 메모리를 못 재면 1 · 명령줄 --workers 가 있으면 그 값이 우선(Playwright 규칙)
const memWorkers = (() => {
  try {
    const freeMB = require('node:os').freemem() / 1048576;
    const num = (v: unknown, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
    const orch = (harnessCfg.orch || {}) as Record<string, unknown>;
    const need = Math.max(num(cfg.verifyLoadMemFreeMinMB, 3072), num(orch.memReserveMB, 6144));
    if (!Number.isFinite(freeMB) || freeMB <= 0) return 1;
    return Math.min(2, Math.max(1, Math.floor((freeMB - need) / num(harnessCfg.e2eWorkerMemMB, 1721))));
  } catch { return 1; }
})();
// 2026-11-20 사용자 지시 '중단된 실행도 녹화를 보관 폴더로': Playwright 는 전역 준비 전에 결과 폴더를 비우므로, 설정을 읽는 이 시점에 지난(중단) 실행의 녹화를 옮긴다.
//   실행 관리 프로세스에서만(작업자 프로세스는 TEST_WORKER_INDEX 가 있음 — 지금 실행 중인 녹화를 건드리지 않게)
if (VIEW === 'record' && !process.env.TEST_WORKER_INDEX) { try { require('./video_keep.js').rescue(path.join(results, 'artifacts')); } catch { /* 보관 실패 = 녹화만 잃음 · 실행은 계속 */ } }
// 2026-10-21: 경로 대소문자 통일 — VS Code(Vibe_Manager)가 'c:\…' 로 실행하면 설정의 'C:\…' 스펙 폴더와 드라이브 문자가 달라
//   @playwright/test 가 두 경로로 두 번 로드돼 "Requiring @playwright/test second time" 로 시작조차 못 했다(SCP0100 체인).
//   testDir 은 이 파일(__dirname) 기준 상대경로로 다시 만들어 같은 표기를 쓴다.
const sameCase = (abs: string) => { const repo = path.resolve(__dirname, '..', '..'); const rel = path.relative(repo, abs); return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? path.join(repo, rel) : abs; };
export default defineConfig({
  testDir: process.env.E2E_SPECS || sameCase(cfg.specsDir),
  timeout: 180_000,
  expect: { timeout: 20_000 },
  retries: 1,
  workers: VIEW === 'window' ? 1 : memWorkers,   // 창 띄우기 = 창 1개씩(2026-11-20) · 그 밖 = 여유 메모리 기준 1~2(2026-12-03)
  fullyParallel: false,
  reporter: [['list'], ['json', { outputFile: path.join(results, 'results.json') }], ['html', { outputFolder: path.join(results, 'html'), open: 'never' }]],
  use: {
    baseURL: process.env.E2E_FE || cfg.feUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // 녹화 = 시험마다 동영상(webm · Playwright 전용 ffmpeg — 2026-11-20 사용자 지시로 받음: node node_modules/playwright-core/cli.js install ffmpeg) · video_keep.js 가 실행 끝마다 보관
    video: VIEW === 'record' ? { mode: 'on', size: { width: 1280, height: 720 } } : 'off',
    headless: VIEW !== 'window',
    launchOptions: VIEW === 'window' && SLOWMO > 0 ? { slowMo: SLOWMO } : {},
    // 2026-10-31: 1600 폭에서는 SCP0111 처럼 메타 FIXED_FLAG 로 정적 컬럼 21개(1415px)가 전부 고정되는 그리드의 스크롤 영역이 0 에 가까워(client 1383)
    //   월 컬럼이 렌더되지 않아 D1/E1/H13 동적 컬럼 측정이 불가했다(viewRange c-1~-1). 사용자 모니터(FHD+)에 맞춰 넓게 — 고정 폭 ↔ 뷰포트 경고는 H12 가 따로 낸다
    //   2026-10-31 2560 은 그리드 프로브·K1·W4c 가 극단적으로 느려져 타임아웃 → FHD(1920×1080). 고정 영역이 가시 폭을 넘는 그리드는 probe.unfreezeIfNeeded 가 측정 동안 고정을 푼다
    viewport: { width: Number(process.env.E2E_VIEWPORT_W || 1920), height: Number(process.env.E2E_VIEWPORT_H || 1080) },
    locale: 'ko-KR',
    // 2026-11-06(SCP0131 smoke 2번 20분 타임아웃 2일 연속): timeout 없는 click()/fill() 이 가려진·불안정한 요소에서 테스트 타임아웃(20분)까지 매달리고 재시도로 2배 —
    //   모든 액션의 기본 상한을 둔다(명시한 timeout 이 우선). 긴 대기는 waitForResponse/waitFor 에 timeout 을 명시해 두었다.
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  outputDir: path.join(results, 'artifacts'),
  // 2026-11-20 녹화 보관: 실행마다 outputDir 가 비워지므로 끝날 때 동영상을 <results>/video/<시각>_<pid>/ 로 옮긴다(e2eView=record 일 때만)
  ...(VIEW === 'record' ? { globalTeardown: path.join(__dirname, 'video_keep.js') } : {}),
  // 2026-11-06 플랜 3-2: 스냅샷 골든 위치 — toHaveScreenshot('<ID>/snap/golden/<key>.png') → Doc/verify/<ID>/snap/golden/<key>.png (testDir=Doc/e2e/specs 기준 ../../verify)
  //   승인은 snap_approve.py 가 한다(--update-snapshots 금지 · 승인 게이트 우회)
  snapshotPathTemplate: '{testDir}/../../verify/{arg}{ext}',
  // 브라우저: 노트북에 설치된 Chrome(channel 'chrome')을 쓴다 — Playwright chromium 다운로드(외부망) 불필요. Edge 로 바꾸려면 E2E_CHANNEL=msedge
  projects: [{ name: 'chromium', use: { browserName: 'chromium', channel: process.env.E2E_CHANNEL || 'chrome' } }],
});
