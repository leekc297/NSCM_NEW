// 2026-12-02 사용자 승인 S2(Doc/CHECKLIST_SPEED_ROOT_20261202.md): page.evaluate 1회 상한(E2E_EVAL_LIMIT_MS, 기본 60초, 0 = 끔).
//   종전에는 브라우저가 멈추면 evaluate 가 시험 제한(4~30분)까지 기다렸다(SSP0005 12-01 차례 단계 시간 초과 15건 122.4분, 전부 probe.ts evaluate).
//   상한을 넘으면 그 페이지를 '응답 없음'으로 표시하고 이후 evaluate 는 바로 실패. 시험은 fixtures/test.ts 끝 정리에서 실패로 끝냄(.catch 로 삼킨 경우도).
//   오류 문구는 Playwright 시간 초과와 같은 'Timeout Nms exceeded' 라 judge, mapping_trace 가 측정 실패(ERROR, 미검증)로 분류함. PASS 처리 없음
export type EvalGuard = { hung: string };
type EvalPage = { evaluate: (...a: never[]) => Promise<unknown> };

export const evalLimitMs = (env: Record<string, string | undefined> = process.env): number => {
  const v = Number(env.E2E_EVAL_LIMIT_MS ?? 60_000);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

export function guardEvaluate(page: EvalPage, limitMs = evalLimitMs()): EvalGuard {
  const g: EvalGuard = { hung: '' };
  if (!(limitMs > 0)) return g;
  const own = page as unknown as Record<string, unknown>;
  const orig = (page.evaluate as unknown as (...a: unknown[]) => Promise<unknown>).bind(page);
  const fail = () => { const e = new Error(g.hung); e.name = 'TimeoutError'; return e; };
  own.evaluate = (...a: unknown[]) => {
    if (g.hung) return Promise.reject(fail());
    const st = new Error().stack || '';
    let t: ReturnType<typeof setTimeout> | undefined;
    const lim = new Promise<never>((_, rej) => {
      t = setTimeout(() => {
        const ln = st.split(/\r?\n/).slice(2).find(l => /\.ts:\d+/.test(l) && !/evalguard\.ts|fixtures[\\/]test\.ts/.test(l)) || '';
        const at = /([A-Za-z0-9_.-]+\.ts):(\d+)/.exec(ln);
        g.hung = `page.evaluate: Timeout ${limitMs}ms exceeded. [페이지 응답 없음] ${at ? at[1] + ':' + at[2] : '?'} 에서 ${Math.round(limitMs / 1000)}초 무응답, 미측정(S2)`;
        rej(fail());
      }, limitMs);
    });
    const p = orig(...a); p.catch(() => undefined);
    return Promise.race([p, lim]).finally(() => clearTimeout(t));
  };
  return g;
}
