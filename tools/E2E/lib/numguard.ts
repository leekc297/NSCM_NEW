// T779(2026-12-01 SCP0028 E4 MSG00084·MSG00099·MSG00133 9행 '위반 입력 자동 생성 불가 (변수→컬럼 {})'):
//   ① 저장 전 검증이 그리드 칸 값을 변수 없이 숫자로 바꿔 비교한다(Convert.ToInt64(GetValue(… DefColumns.X)) < Convert.ToInt64(…) · == 0 ||  == 0)
//   ② 수정 표시 행을 센 변수가 0 이면 막는다(int n = 0; … FlagM 행에서 n++; if (n==0) 메시지)
//   원장 가드는 '…' 로 잘리므로 조건은 AS-IS 원문 줄에서 읽는다. 이름 추정 없음 · 해석 못 하면 null(종전 미검증)
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 줄 주석·블록 주석을 지운 원문(줄 수 유지 · 문자열 안 // 는 남김) */
export function stripComments(lines: string[]): string[] {
  let blk = false;
  return lines.map(l => {
    let out = ''; let q = false;
    for (let i = 0; i < l.length; i++) {
      if (blk) { if (l.startsWith('*/', i)) { blk = false; i++; } continue; }
      if (!q && l.startsWith('//', i)) break;
      if (!q && l.startsWith('/*', i)) { blk = true; i++; continue; }
      if (l[i] === '"' && l[i - 1] !== '\\') q = !q;
      out += l[i];
    }
    return out;
  });
}

function methodRange(L: string[], meth: string): { s: number; e: number } | null {
  const hr = new RegExp(`^\\s*(?:(?:private|public|protected|internal|static|override|virtual|async)\\s+)+[\\w<>\\[\\],.]+\\s+${escRe(meth)}\\s*\\([^;]*$`);
  const s = L.findIndex(l => hr.test(l)); if (s < 0) return null;
  let d = 0; let open = false;
  for (let i = s; i < L.length; i++) { for (const ch of L[i].replace(/"(?:[^"\\]|\\.)*"/g, '""')) { if (ch === '{') { d++; open = true; } else if (ch === '}') d--; } if (open && d <= 0) return { s, e: i }; }
  return null;
}

export type Side = { col?: string; num?: number };
export type Atom = { l: Side; op: string; r: Side };
export type NumCond = { join: '&&' | '||' | ''; atoms: Atom[]; line: number; msg: string };

/** if 조건 식 → 칸·숫자 비교 목록. 다른 식이 섞이면 null */
export function parseNumCond(expr: string): { join: '&&' | '||' | ''; atoms: Atom[] } | null {
  let t = String(expr || '').replace(/\b\w+\.Get(?:Value|Text)\(\s*\w+\s*,\s*\w+\.GetColumnIndex\(\s*Def\w*\.([A-Z0-9_]+)\s*\)\s*\)(?:\.ToString\(\s*\))?(?:\.Trim\(\s*\))?/g, '@$1@');
  t = t.replace(/(?:Convert\.To(?:Int16|Int32|Int64|Decimal|Double)|(?:[Dd]ecimal|[Ii]nt(?:16|32|64)?|[Dd]ouble|[Ll]ong)\.Parse)\(\s*(@\w+@)\s*\)/g, '$1#').trim();
  if (/&&/.test(t) && /\|\|/.test(t)) return null;
  const join: '&&' | '||' | '' = /&&/.test(t) ? '&&' : /\|\|/.test(t) ? '||' : '';
  const side = (s: string): Side | null => { const c = /^@(\w+)@#$/.exec(s); if (c) return { col: c[1] }; return /^-?\d+(?:\.\d+)?$/.test(s) ? { num: Number(s) } : null; };
  const atoms: Atom[] = [];
  for (const p of join ? t.split(join) : [t]) {
    const m = /^\(?\s*([^\s<>=!()]+)\s*(<=|>=|==|!=|<|>)\s*([^\s<>=!()]+)\s*\)?$/.exec(p.trim()); if (!m) return null;
    const l = side(m[1]); const r = side(m[3]); if (!l || !r || (l.col === undefined && r.col === undefined)) return null;
    atoms.push({ l, op: m[2], r });
  }
  return { join, atoms };
}

/** 'if ( … )' 한 줄에서 조건 식(괄호 짝) */
function ifExpr(l: string): string | null {
  const m = /\bif\s*\(/.exec(l); if (!m || /\belse\s+if\s*\(/.test(l)) return null;
  let d = 1; for (let i = m.index + m[0].length; i < l.length; i++) { if (l[i] === '(') d++; else if (l[i] === ')') { d--; if (!d) return l.slice(m.index + m[0].length, i); } }
  return null;
}

/** 메서드 안 '숫자 조건 → 메시지' 검증을 원문 순서대로. 조건 뒤 4줄 안의 첫 메시지만 그 조건의 메시지로 본다 */
export function numConds(lines: string[], meth: string): NumCond[] {
  const L = stripComments(lines); const b = methodRange(L, meth); if (!b) return [];
  const out: NumCond[] = [];
  for (let i = b.s; i <= b.e; i++) {
    const ex = ifExpr(L[i]); if (!ex) continue;
    const c = parseNumCond(ex); if (!c) continue;
    let msg = ''; for (let j = i; j <= Math.min(b.e, i + 4) && !msg; j++) { if (j > i && /\bif\s*\(/.test(L[j])) break; msg = (/MessageBox\w*\(\s*"(MSG\d+)"/.exec(L[j]) || [])[1] || ''; }
    if (msg) out.push({ ...c, line: i + 1, msg });
  }
  return out;
}

/** 이 메시지의 숫자 조건(줄이 주어지면 그 줄 바로 앞 조건) + 같은 메서드에서 먼저 걸리는 숫자 조건 */
export function numGuard(lines: string[], meth: string, msg: string): { cond: NumCond; earlier: NumCond[] } | null {
  const cs = numConds(lines, meth); const i = cs.findIndex(c => c.msg === msg);
  return i < 0 || cs.filter(c => c.msg === msg).length !== 1 ? null : { cond: cs[i], earlier: cs.slice(0, i) };
}

const val = (s: Side, row: Record<string, string>): number | null => { if (s.num !== undefined) return s.num; const t = String(row[s.col as string] ?? '').replace(/,/g, '').trim(); return t === '' ? 0 : isNaN(Number(t)) ? null : Number(t); };  // AS-IS Convert.ToXxx(빈 값) = 0
/** 행 값으로 조건 계산 — 숫자 아님이 섞이면 null */
export function evalNum(c: { join: string; atoms: Atom[] }, row: Record<string, string>): boolean | null {
  const rs = c.atoms.map(a => { const l = val(a.l, row); const r = val(a.r, row); if (l === null || r === null) return null; return a.op === '<' ? l < r : a.op === '>' ? l > r : a.op === '<=' ? l <= r : a.op === '>=' ? l >= r : a.op === '==' ? l === r : l !== r; });
  if (rs.some(z => z === null)) return null;
  return c.join === '||' ? rs.some(Boolean) : rs.every(Boolean);
}

/** 조건을 참으로 만드는 한 칸 입력 후보(행 값 기준). '&&' 여러 조건은 다루지 않음 */
export function numPlans(c: { join: string; atoms: Atom[] }, row: Record<string, string>): { col: string; value: number }[] {
  if (c.join === '&&') return [];
  const out: { col: string; value: number }[] = []; const add = (col: string | undefined, v: number) => { if (col !== undefined && !out.some(z => z.col === col && z.value === v)) out.push({ col, value: v }); };
  for (const a of c.atoms) {
    const l = val(a.l, row); const r = val(a.r, row); if (l === null || r === null) continue;
    // 오른쪽 칸을 바꾸는 값(왼쪽 고정) · 왼쪽 칸을 바꾸는 값(오른쪽 고정)
    const right = a.op === '<' ? l + 1 : a.op === '>' ? l - 1 : a.op === '!=' ? l + 1 : l; const left = a.op === '<' ? r - 1 : a.op === '>' ? r + 1 : a.op === '!=' ? r + 1 : r;
    if (a.r.col !== undefined && right >= 0) add(a.r.col, right);
    if (a.l.col !== undefined && left >= 0) add(a.l.col, left);
  }
  return out;
}

/** 수정 표시 행을 센 변수 == 0 이면 막는 검증이면 원문 줄, 아니면 null.
 *  조건 = 가드가 '변수 == 0' · 같은 메서드에 'int 변수 = 0' · 대입은 ++ 또는 += 1 뿐 · 그 앞 15줄 안에 CAppSetting.Flag 비교 */
export function countGuard(lines: string[], meth: string, guard: string): { counter: string; declLine: number; incLine: number; flags: string[] } | null {
  const g = /^\s*(?:if\s*)?\(?\s*(\w+)\s*==\s*0\s*\)?\s*$/.exec((String(guard || '').split('▸').pop() || '').trim()); if (!g) return null;
  const L = stripComments(lines); const b = methodRange(L, meth); if (!b) return null; const v = escRe(g[1]);
  const idx = (rx: RegExp) => { const o: number[] = []; for (let i = b.s; i <= b.e; i++) if (rx.test(L[i])) o.push(i); return o; };
  const decl = idx(new RegExp(`\\bint\\s+${v}\\s*=\\s*0\\s*;`)); if (decl.length !== 1) return null;
  const inc = idx(new RegExp(`\\b${v}\\s*(?:\\+\\+|\\+=\\s*1\\b)|\\+\\+\\s*${v}\\b`)); if (!inc.length) return null;
  if (idx(new RegExp(`(?<!int\\s)\\b${v}\\s*(?:=(?!=)|-=|--|\\*=)`)).length) return null;
  const flags = new Set<string>();
  for (const i of inc) { const f = L.slice(Math.max(b.s, i - 15), i + 1).join('\n').matchAll(/==\s*CAppSetting\.Flag([IMUD])\b/g); let n = 0; for (const m of f) { flags.add(m[1]); n++; } if (!n) return null; }
  return { counter: g[1], declLine: decl[0] + 1, incLine: inc[0] + 1, flags: [...flags] };
}
