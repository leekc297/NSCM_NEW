// lookupguard 자기 시험(2026-12-01 T771) — 조회 SP 확인형 검증의 대상 칸 찾기와 판정. 실패 1건이라도 있으면 종료코드 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'lookupguard.ts'), 'utf8'); const mod = { exports: {} };
new Function('exports', 'module', 'require', ts.transpileModule(src, { compilerOptions: { module: 'CommonJS', target: 'ES2020' } }).outputText)(mod.exports, mod, require);
const L = mod.exports; const cases = []; const eq = (n, got, want) => cases.push([n, JSON.stringify(got), JSON.stringify(want)]);
const cs = (o = {}) => `
        private void SaveData()
        {
            CString.AppendString(ref p_a, si.GetValue(i, si.GetColumnIndex(DefColumns.COL_A)).ToString(), n);
            CString.AppendString(ref p_b, si.GetValue(i, si.GetColumnIndex(DefColumns.COL_B)).ToString(), n);
            CString.AppendString(ref p_c, si.GetValue(i, si.GetColumnIndex(DefColumns.COL_C)).ToString(), n);
            if (!Chk(p_a)) return;
            string[] arr = p_b.Split('^');
            foreach (string one in arr)
            {
                if (!Chk(one)) return;
            }
            //if (!Chk(p_c)) return;
        }
        private bool Chk(string v)
        {
            int cnt = 0;
            var request = new FoxDataRequest("X.GET_CHECK");
            request.Parameters["p_v"] = ${o.param || 'v'};
            foreach (string u in v.Split('^'))
            {
                DataRow dr = find(u);
                ${o.cond || 'if (dr == null)'}
                {
                    cnt += 1;
                }
            }
            if (cnt > 0)
            {
                Msg("MSG1");
            }
            return true;
        }`.split('\n');
const r = L.lookupGuard(cs(), 'Chk', 'try ▸ if (cnt > 0)');
eq('인자 → 누적 대입 · Split·foreach 경유 칸', r && r.cols.map(c => c.col), ['COL_A', 'COL_B']);
eq('조회 요청 이름', r && r.endpoint, 'X.GET_CHECK');
eq('주석 처리된 호출은 세지 않음', r && r.cols.some(c => c.col === 'COL_C'), false);
eq('가드가 다른 형태면 대상 아님', L.lookupGuard(cs(), 'Chk', 'if (cnt == 3)'), null);
eq('조회 인자가 메서드 인자가 아니면 대상 아님', L.lookupGuard(cs({ param: 'other' }), 'Chk', 'if (cnt > 0)'), null);
eq('없는 값(null) 조건이 없으면 대상 아님', L.lookupGuard(cs({ cond: 'if (dr.X > 1)' }), 'Chk', 'if (cnt > 0)'), null);
const j = (o) => L.judgeLookup({ col: 'A', typed: true, how: '', value: 'ZZNONE', attempted: false, shown: 'no user : ZZNONE', matched: true, ...o }).res;
eq('문구·값 일치', j({}), 'PASS'); eq('저장 요청 나감', j({ attempted: true }), 'FAIL'); eq('메시지 없음', j({ shown: '', matched: false }), 'FAIL');
eq('다른 메시지', j({ matched: false }), 'FAIL'); eq('값이 문구에 없음 = 미측정', j({ shown: 'no user : kim' }), 'ERROR'); eq('입력 실패 = 미측정', j({ typed: false }), 'ERROR');
let bad = 0; for (const [n, g, w] of cases) { const ok = g === w; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${n}${ok ? '' : ` got ${g} want ${w}`}`); }
console.log(`lookupguard selftest ${cases.length - bad}/${cases.length}`); process.exit(bad ? 1 : 0);
