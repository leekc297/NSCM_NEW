// periodasis 순수 함수(2026-12-02 T814) 자기 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join(__dirname, '..', '..', '..', 'nscm-fe', 'node_modules', 'typescript'));
const m = { exports: {} }; new Function('module', 'exports', 'require', ts.transpileModule(fs.readFileSync(path.join(__dirname, 'periodasis.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, require);
const { comparesPeriod, controlCompares } = m.exports; let fail = 0; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fail++; };
const base = 'object a = drp.Text1.Replace("-", "");\nobject b = drp.Text2.Replace("-", "");\nrequest.Parameters["p"] = a;\nif (dt.Rows.Count > 0) { drp.Text1 = dt.Rows[0]["F"].ToString(); }';
chk('값 전달만 = 비교 없음', comparesPeriod(base, ['drp']) === false);
chk('변수 비교 = 있음', comparesPeriod(base + '\nif (int.Parse(a) > int.Parse(b)) return;', ['drp']) === true);
chk('컨트롤 값 비교 = 있음', comparesPeriod(base + '\nif (drp.Value1 > drp.Value2) return;', ['drp']) === true);
chk('CompareTo = 있음', comparesPeriod(base + '\nif (a.CompareTo(b) == 1) return;', ['drp']) === true);
chk('DateTime.Compare = 있음', comparesPeriod(base + '\nif (DateTime.Compare(drp.Value1, drp.Value2) == 1) return;', ['drp']) === true);
chk('주석 안 비교 = 없음', comparesPeriod(base + '\n// if (a > b) return;', ['drp']) === false);
chk('컨트롤 원문 비교 없음', controlCompares('public DateTime Value1 { get { return this.dp1.Value; } }') === false);
chk('컨트롤 원문 비교 있음', controlCompares('if (dp1.Value > dp2.Value) dp2.Value = dp1.Value;') === true);
console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
