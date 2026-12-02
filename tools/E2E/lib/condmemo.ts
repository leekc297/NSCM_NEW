// 2026-12-01 사용자 지시(SSP0005 차례 실행 18개 중 12개 시간 초과): 행이 나온 조회조건을 다음 시험이 다시 쓴다.
//   종전 메모(smoke-extra ENSURE_MEMO)는 프로세스 안에만 있어 시험이 실패해 작업자가 다시 뜨거나 다른 작업자가 돌면 사라졌다.
//   파일 Doc/verify/<ID>/e2e/_cond_memo.jsonl 에 한 줄씩 덧붙인다. 종류:
//     memo  행이 나온 조건. 7일 안이면 실행이 달라도 쓴다(다시 조회해 행이 나온 때만 채택)
//     zero  서버가 0행을 준 후보(Division, 조회조건). 같은 실행, 같은 계정에서만 건너뛴다
//     empty 60초 이상 기다려 0행이던 조회 응답 묶음(요청 본문과 응답 행 수). 같은 실행에서 응답 묶음이 같을 때만 대기를 줄인다
//   실행 번호 = VERIFY_RUN_ID, 없으면 COND_RUN_ID(2026-12-02 20261202065118_SELF: run_verify 가 eg_chain 에 넘김. 시험 기록 구분에 쓰는 VERIFY_RUN_ID 는 그대로)
//   실행 번호나 VERIFY_ID 가 없거나 변이 시험(CL_MUTATE)이면 쓰지 않는다
import fs from 'fs';
import path from 'path';

export type CondMemo = { via: string; years?: number; div?: string; none?: boolean; req?: { label: string; idx: number } };
type Row = { t: 'memo' | 'zero' | 'empty'; run: string; ms: number; user?: string; key?: string; memo?: CondMemo; cand?: string; sig?: string };
const KEEP_MS = 7 * 24 * 3600_000; const TAIL = 4000;

const env = () => ({ id: (process.env.VERIFY_ID || '').toUpperCase(), run: process.env.VERIFY_RUN_ID || process.env.COND_RUN_ID || '' });
const off = () => { const e = env(); return !e.id || !e.run || !!process.env.CL_MUTATE; };
export const memoFile = (id: string) => process.env.COND_MEMO_FILE || path.join(__dirname, '..', '..', '..', 'Doc', 'verify', id, 'e2e', '_cond_memo.jsonl');

function read(): Row[] {
  if (off()) return [];
  try {
    const out: Row[] = [];
    for (const l of fs.readFileSync(memoFile(env().id), 'utf8').split('\n').slice(-TAIL)) { if (!l.trim()) continue; try { out.push(JSON.parse(l) as Row); } catch { /* 쓰는 중이던 줄 */ } }
    return out;
  } catch { return []; }
}
function add(r: Omit<Row, 'run' | 'ms'>): void {
  if (off()) return;
  try { const f = memoFile(env().id); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify({ ...r, run: env().run, ms: Date.now() }) + '\n', 'utf8'); } catch { /* 폴더 없음 */ }
}

/** 행이 나온 조건 저장('대안 없음'은 파일에 쓰지 않는다: 계정마다 다를 수 있음) */
export function saveMemo(key: string, memo: CondMemo): void { if (!memo.none) add({ t: 'memo', key, memo }); }

/** 메모 찾기. keys = 화면|시트 후보(앞이 우선). 같은 실행의 가장 최근 것 먼저, 없으면 7일 안의 다른 실행. 화면 뒤 '#min2' 같은 최소 행 수 표시는 떼고 비교한 것을 다음으로 본다 */
export function findMemo(keys: string[]): CondMemo | null {
  const rows = read().filter(r => r.t === 'memo' && r.memo && r.key && Date.now() - r.ms < KEEP_MS); if (!rows.length) return null;
  const run = env().run; const base = (k: string) => k.replace(/#min\d+(?=\|)/, '');
  for (const same of [true, false]) for (const eq of [(a: string, b: string) => a === b, (a: string, b: string) => base(a) === base(b)]) for (const k of keys) {
    const hit = rows.filter(r => (r.run === run) === same && eq(r.key as string, k)).pop(); if (hit) return hit.memo as CondMemo;
  }
  return null;
}

/** 0행 후보 기록과 확인 */
export function noteZero(key: string, cand: string, user: string): void { add({ t: 'zero', key, cand, user }); }
export function zeroSet(keys: string[], user: string): Set<string> {
  const run = env().run; const base = (k: string) => k.replace(/#min\d+(?=\|)/, ''); const ks = new Set(keys.map(base));
  return new Set(read().filter(r => r.t === 'zero' && r.run === run && (r.user || '') === user && ks.has(base(r.key || ''))).map(r => r.cand as string));
}

export type CallLite = { menu?: string; sheet?: string; btn: string; body?: string; at?: string; rows: number | null; rowsSure?: boolean; done?: boolean; doneAt?: number };
/** 조회 응답 묶음의 지문. 전부 끝났고 행 수를 셌고 0행 응답이 1건 이상일 때만 만든다. 아니면 '' */
export function emptySig(calls: CallLite[], t0: number): string {
  const recent = calls.filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn) && c.at && Date.parse(c.at) >= t0 - 60_000);
  if (!recent.length || !recent.every(c => c.done === true && c.rowsSure === true && typeof c.rows === 'number') || !recent.some(c => c.rows === 0)) return '';
  return [...new Set(recent.map(c => `${c.menu || ''}|${c.sheet || ''}|${c.btn}|${(c.body || '').replace(/\s+/g, '')}|${c.rows}`))].sort().join('\n');
}
export function noteEmpty(sig: string): void { if (sig && !knownEmpty(sig)) add({ t: 'empty', sig }); }
export function knownEmpty(sig: string): boolean { if (!sig) return false; const run = env().run; return read().some(r => r.t === 'empty' && r.run === run && r.sig === sig); }
/** 서버가 0행을 준 조회인가(그리드가 늦게 차는 큰 조회 제외: 1000행 이상 응답이 섞이면 false) */
export function serverZero(calls: CallLite[]): boolean {
  const q = calls.filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn)); if (!q.length || !q.every(c => c.done === true && c.rowsSure === true && typeof c.rows === 'number')) return false;
  return q.some(c => c.rows === 0) && q.every(c => (c.rows as number) < 1000);
}
