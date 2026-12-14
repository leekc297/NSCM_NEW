import * as fs from 'node:fs';
import * as path from 'node:path';

const strip = (t: string): string => t.replace(/^\uFEFF/, '').replace(/\/\*[\s\S]*?\*\//g, '').split(/\r?\n/).map(l => l.replace(/\/\/.*$/, '')).join('\n');

/** 화면 원문에서 기간 컨트롤(names) 또는 그 값을 받은 변수를 크기 비교하는 문장이 있는가(순수 함수, 자기 시험 periodasis.selftest.js) */
export function comparesPeriod(src: string, names: string[]): boolean {
  const t = strip(src); const vars = new Set<string>();
  for (const n of names) for (const m of t.matchAll(new RegExp(`(\\w+)\\s*=\\s*[^;=\\n]*\\b${n}\\.`, 'g'))) vars.add(m[1]);
  const any = [...names.map(n => `\\b${n}\\.\\w+`), ...[...vars].map(v => `\\b${v}\\b`)].join('|'); if (!any) return false;
  return new RegExp(`(?:${any})[^;{\\n]{0,60}?(?:\\.CompareTo\\(|[^-=<>]\\s*[<>]=?\\s*[\\w"(])|[<>]=?\\s*(?:${any})|Compare\\([^;\\n]*(?:${any})`).test(t);
}
/** 기간 컨트롤 원문에 시작, 끝 값 비교가 있는가 */
export function controlCompares(src: string): boolean {
  const v = '(?:Value1|Value2|dp1|dp2|Text1|Text2)';
  return new RegExp(`${v}[^\\n;]{0,60}(?:CompareTo|[^=]>|<[^\\w])[^\\n;]{0,60}${v}|DateTime\\.Compare`).test(strip(src));
}
/** 2026-12-02 T814(SSP0005 V-ce2c787d 'AS-IS 기간 검사 근거 못 찾음'): AS-IS 화면 원문과 기간 컨트롤 원문 둘 다에 시작, 끝 비교가 없음을 확인한 때만 근거 글. 하나라도 못 확인하면 '' */
export function asisPeriodNoCheck(root: string, id: string): string {
  try {
    // VMO 20261205185345_SELF: 사실 폴더 = 맥락 해석기 expectDir. AS-IS 단계 대상 아님(신규 프로젝트) = AS-IS 근거 글 없음(글을 돌려주면 judgePeriodReverse 가 'AS-IS 와 같음' PASS 로 판정)
    const { factsCtx, screenFact } = require('./condeval') as typeof import('./condeval');
    if (factsCtx().na) return '';
    const rd = (f: string) => fs.readFileSync(f, 'utf8');
    const ctl = rd(screenFact(id, 'controls.csv')).split(/\r?\n/).map(l => l.split('","').map(z => z.replace(/^"|"$/g, ''))).filter(c => /(DateRange|PeriodPicker|MonthRange|DayRange)\w*$/i.test(c[4] || ''));
    if (!ctl.length) return '';
    const names = ctl.map(c => c[3].replace(/[^\w]/g, '')); const out: string[] = [];
    for (const f of new Set(ctl.map(c => (c[1] || '').split('\\').join('/').replace(/\.Designer\.cs$/i, '.cs')))) {
      const fp = path.join(root, 'GSCM', f); if (!fs.existsSync(fp) || comparesPeriod(rd(fp), names)) return '';
      out.push(`${path.basename(fp)} 기간 비교 문장 0`);
    }
    const dirs = ['01.Framework/GSCM.Windows.Forms/Controls', '06.UIL/GSCM.FP.Common.UIL/Controls'].map(d => path.join(root, 'GSCM', d));
    for (const t of new Set(ctl.map(c => c[4].split('.').pop() || ''))) {
      const f = dirs.map(d => path.join(d, `${t}.cs`)).find(x => fs.existsSync(x)); if (!f || controlCompares(rd(f))) return '';
      out.push(`${t}.cs 시작, 끝 비교 0`);
    }
    return `AS-IS ${out.join(', ')}`;
  } catch { return ''; }
}
