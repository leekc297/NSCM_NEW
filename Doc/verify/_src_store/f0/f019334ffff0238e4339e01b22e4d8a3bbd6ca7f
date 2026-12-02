// T771(2026-12-01 SSP0014 E4 MSG00251 3행 '위반 입력 자동 생성 불가 — guard if (iCnt > 0) (변수→컬럼 {})'):
//   저장 전에 칸 값을 조회 SP 로 확인해 '결과에 없는 값의 수 > 0' 이면 막는 AS-IS 검증 메서드. 조건 변수가 칸에서 오지 않아 위반 입력을 못 만들었다
//   → 메서드 인자 → 호출 문장의 인자 변수 → Split·foreach·누적 대입(AppendString) 을 거꾸로 따라가 검증 대상 칸을 찾는다(원문 사실만 · 이름 추정 없음)
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const code = (l: string) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? '' : l.replace(/\s\/\/.*$/, ''));
export type LookupGuard = { counter: string; param: string; endpoint: string; cols: { col: string; callLine: number }[] };

/** 메서드 선언 줄과 본문 끝(중괄호 짝) — 못 찾으면 null */
function methodBody(lines: string[], meth: string): { start: number; end: number; params: string[] } | null {
  const rx = new RegExp(`^\\s*(?:(?:private|public|protected|internal|static|virtual|override|async)\\s+)+[\\w<>\\[\\],.]+\\s+${escRe(meth)}\\s*\\(([^)]*)\\)\\s*\\{?\\s*$`);
  for (let i = 0; i < lines.length; i++) {
    const m = rx.exec(code(lines[i])); if (!m) continue;
    let d = 0; let opened = false;
    for (let j = i; j < lines.length; j++) { for (const ch of code(lines[j])) { if (ch === '{') { d++; opened = true; } else if (ch === '}') d--; } if (opened && d <= 0) return { start: i, end: j, params: m[1].split(',').map(x => (x.trim().split(/\s+/).pop() || '')).filter(Boolean) }; }
  }
  return null;
}

/** 변수 → 그 변수에 값이 들어오는 그리드 칸(호출 메서드 본문 안에서만) */
function colsOfVar(lines: string[], from: number, to: number, v: string, depth = 0): string[] {
  if (depth > 4) return [];
  const out = new Set<string>(); const V = escRe(v); const COL = 'Get(?:Value|Text)\\([^;]*?GetColumnIndex\\(\\s*Def\\w*\\.([A-Z0-9_]+)(?![a-z])\\s*\\)';
  for (let i = from; i <= to; i++) {
    const s = code(lines[i]); let m: RegExpExecArray | null;
    if ((m = new RegExp(`AppendString\\(\\s*ref\\s+${V}\\s*,[^;]*?${COL}`).exec(s))) { out.add(m[1]); continue; }
    if ((m = new RegExp(`\\b${V}\\s*\\+?=(?!=)[^;]*?${COL}`).exec(s))) { out.add(m[1]); continue; }
    if ((m = new RegExp(`foreach\\s*\\(\\s*\\w+\\s+${V}\\s+in\\s+(\\w+)`).exec(s)) && m[1] !== v) { for (const c of colsOfVar(lines, from, to, m[1], depth + 1)) out.add(c); continue; }
    if ((m = new RegExp(`\\b${V}\\s*=(?!=)\\s*(\\w+)\\.Split\\(`).exec(s)) && m[1] !== v) { for (const c of colsOfVar(lines, from, to, m[1], depth + 1)) out.add(c); }
  }
  return [...out];
}

/** 조회 결과에 없는 값을 세어 막는 검증 메서드면 검증 대상 칸 목록, 아니면 null.
 *  조건 = ① 가드가 '변수 > 0' ② 그 변수는 본문에서 0 으로 시작해 늘기만 함 ③ 늘리는 앞 조건이 '== null' 또는 결과 0행 분기 ④ 메서드 인자가 조회 요청 인자(request.Parameters)로 들어감 */
export function lookupGuard(lines: string[], meth: string, guard: string): LookupGuard | null {
  const g = /^\s*(?:if\s*)?\(?\s*(\w+)\s*>\s*0\s*\)?\s*$/.exec((guard.split('▸').pop() || '').trim()); if (!g) return null;
  const b = methodBody(lines, meth); if (!b || !b.params.length) return null;
  const body = lines.slice(b.start, b.end + 1).map(code); const cnt = escRe(g[1]);
  if (!body.some(l => new RegExp(`\\bint\\s+${cnt}\\s*=\\s*0\\s*;`).test(l))) return null;
  const incs = body.map((l, i) => (new RegExp(`\\b${cnt}\\s*(?:\\+=\\s*1\\b|\\+\\+)|\\+\\+\\s*${cnt}\\b`).test(l) ? i : -1)).filter(i => i >= 0); if (!incs.length) return null;
  if (body.some(l => new RegExp(`\\b${cnt}\\s*=(?!=)(?!\\s*0\\s*;)`).test(l))) return null;
  const nullInc = incs.some(i => body.slice(Math.max(0, i - 4), i + 1).some(l => /==\s*null/.test(l))); if (!nullInc) return null;
  let endpoint = ''; let param = '';
  for (const l of body) { const e = /new\s+FoxDataRequest\(\s*"([^"]+)"/.exec(l); if (e) endpoint = e[1]; const pm = /\.Parameters\[\s*"[^"]+"\s*\]\s*=\s*(\w+)\s*;/.exec(l); if (pm && b.params.includes(pm[1])) param = pm[1]; }
  if (!endpoint || !param) return null;
  const idx = b.params.indexOf(param); const cols: { col: string; callLine: number }[] = [];
  const call = new RegExp(`(?<![\\w.])${escRe(meth)}\\s*\\(([^()]*)\\)`);
  for (let i = 0; i < lines.length; i++) {
    if (i >= b.start && i <= b.end) continue;
    const m = call.exec(code(lines[i])); if (!m) continue;
    const a = (m[1].split(',')[idx] || '').trim(); if (!/^\w+$/.test(a)) continue;
    // 호출 메서드 시작 = 위쪽 가장 가까운 메서드 선언
    let st = i; while (st > 0 && !/^\s*(?:private|public|protected|internal)\s[^;=]*\([^;]*\)\s*\{?\s*$/.test(code(lines[st]))) st--;
    for (const c of colsOfVar(lines, st, i, a)) if (!cols.some(z => z.col === c)) cols.push({ col: c, callLine: i + 1 });
  }
  return cols.length ? { counter: g[1], param, endpoint, cols } : null;
}

/** 칸 하나의 실측 → 판정. 저장 요청이 나가면 FAIL · 기대 문구와 넣은 값이 알림에 있으면 PASS */
export function judgeLookup(s: { col: string; typed: boolean; how: string; value: string; attempted: boolean; shown: string; matched: boolean }): { res: 'PASS' | 'FAIL' | 'ERROR'; why: string } {
  if (!s.typed) return { res: 'ERROR', why: `${s.col} '${s.value}' 입력 실패(${s.how})` };
  const tail = `${s.col} '${s.value}' → 알림 '${s.shown.slice(0, 90) || '없음'}' · 저장 요청 ${s.attempted ? '나감(차단)' : '없음'}`;
  if (s.attempted) return { res: 'FAIL', why: `${tail} — 없는 값인데 저장 시도` };
  if (!s.shown) return { res: 'FAIL', why: `${tail} — 메시지 없음` };
  if (!s.matched) return { res: 'FAIL', why: `${tail} — 다른 메시지` };
  return s.shown.toUpperCase().includes(s.value.toUpperCase()) ? { res: 'PASS', why: tail } : { res: 'ERROR', why: `${tail} — 문구는 같으나 넣은 값이 없음(행의 다른 값이 막힘)` };
}
