// numguard 자기 시험(2026-12-01 T779) — 숫자 칸 비교 검증·수정 행 수 0 검증 해석. 실패 1건이라도 있으면 종료코드 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'numguard.ts'), 'utf8'); const mod = { exports: {} };
new Function('exports', 'module', 'require', ts.transpileModule(src, { compilerOptions: { module: 'CommonJS', target: 'ES2020' } }).outputText)(mod.exports, mod, require);
const N = mod.exports; const cases = []; const eq = (n, got, want) => cases.push([n, JSON.stringify(got), JSON.stringify(want)]);
const V = c => `Convert.ToInt64(si.GetValue(i, si.GetColumnIndex(DefColumns.${c})))`;
const code = (inc = 'n++;', decl = 'int n = 0;') => `
        private void SaveData()
        {
            ${decl}
            for (int i = 0; i <= max; i++)
            {
                string action = si.GetText(i, 0);
                if (action == CAppSetting.FlagM)
                {
                    ${inc}
                }
            }
            if (n==0)
            {
                MessageHelper.GMessageBox("MSG00001", null);
                return;
            }
        }
        private bool chk()
        {
            /* if (${V('X')} == 0) { MessageHelper.GMessageBox("MSG00009"); } */
            //if (${V('X')} == 0) { MessageHelper.GMessageBox("MSG00009"); }
            if (${V('A')} < ${V('B')}) {
                MessageHelper.GMessageBox("MSG00002", new object[] { "B" });
                return false;
            }
            if (${V('A')}==0 || ${V('B')} == 0) {
                //0 보다 커야 함
                MessageHelper.GMessageBox("MSG00003", null);
                return false;
            }
            if (si.GetText(i, 0) == "X") {
                MessageHelper.GMessageBox("MSG00004", null);
            }
        }`.split('\n');
const L = code(); const g2 = N.numGuard(L, 'chk', 'MSG00002'); const g3 = N.numGuard(L, 'chk', 'MSG00003');
eq('칸 < 칸', g2 && g2.cond.atoms, [{ l: { col: 'A' }, op: '<', r: { col: 'B' } }]);
eq('앞 조건 없음', g2 && g2.earlier.length, 0);
eq('0 비교 둘 중 하나', g3 && [g3.cond.join, g3.cond.atoms.length], ['||', 2]);
eq('앞 조건 1개', g3 && g3.earlier.map(z => z.msg), ['MSG00002']);
eq('글자 비교 = 대상 아님', N.numGuard(L, 'chk', 'MSG00004'), null);
eq('주석 안 검증 = 대상 아님', N.numGuard(L, 'chk', 'MSG00009'), null);
eq('없는 메서드', N.numGuard(L, 'none', 'MSG00002'), null);
eq('칸 < 칸 입력 후보', N.numPlans(g2.cond, { A: '10', B: '5' }), [{ col: 'B', value: 11 }, { col: 'A', value: 4 }]);
eq('0 비교 입력 후보', N.numPlans(g3.cond, { A: '1,000', B: '5' }), [{ col: 'A', value: 0 }, { col: 'B', value: 0 }]);
eq('계산 참', N.evalNum(g2.cond, { A: '4', B: '5' }), true);
eq('계산 거짓(쉼표)', N.evalNum(g2.cond, { A: '1,000', B: '5' }), false);
eq('빈 값 = 0', N.evalNum(g3.cond, { A: '', B: '5' }), true);
eq('숫자 아님 = 모름', N.evalNum(g3.cond, { A: 'x', B: '5' }), null);
eq('&& 여러 조건 = 후보 없음', N.numPlans({ join: '&&', atoms: g3.cond.atoms }, { A: '1', B: '1' }), []);
eq('&& 와 || 섞임 = 해석 안 함', N.parseNumCond(`${V('A')}==0 || ${V('B')}==0 && ${V('C')}==0`), null);
eq('칸 아닌 변수 = 해석 안 함', N.parseNumCond('cnt == 0'), null);
eq('글자 값 비교(숫자 변환 없음) = 해석 안 함', N.parseNumCond('si.GetValue(i, si.GetColumnIndex(DefColumns.A)).ToString() == 1'), null);
eq('수정 행 세기', N.countGuard(L, 'SaveData', 'if (s) ▸ if (n==0)'), { counter: 'n', declLine: 4, incLine: 10, flags: ['M'] });
eq('다른 대입 있음 = 아님', N.countGuard(code('n = rows;'), 'SaveData', 'if (n==0)'), null);
eq('더하기 2 = 아님', N.countGuard(code('n += 2;'), 'SaveData', 'if (n==0)'), null);
eq('0 시작 아님 = 아님', N.countGuard(code('n++;', 'int n = 1;'), 'SaveData', 'if (n==0)'), null);
eq('== 0 아님', N.countGuard(L, 'SaveData', 'if (n > 0)'), null);
let bad = 0; for (const [n, got, want] of cases) { const ok = got === want; if (!ok) bad++; console.log(`${ok ? 'OK ' : 'NG '} ${n}${ok ? '' : ` → ${got} (기대 ${want})`}`); }
console.log(`${cases.length - bad}/${cases.length}`); process.exit(bad ? 1 : 0);
