// btnmodal 순수 함수(2026-12-02 T793) 자기 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const load = (f, req) => { const m = { exports: {} }; new Function('module', 'exports', 'require', ts.transpileModule(fs.readFileSync(path.join(__dirname, f), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, req); return m.exports; };
const sv = load('saveerr.ts', n => { try { return load(n.replace('./', '') + '.ts', () => ({})); } catch { return {}; } });
const { guardKind, judgeModalGuard } = load('btnmodal.ts', n => n === './saveerr' ? sv : {});
let fail = 0; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fail++; };
chk('편집 모드 가드 = pre', guardKind('if (siMain.ActiveSheet.Columns.Get(0).Visible == false)') === 'pre');
chk('콤보 값 null = noval', guardKind('if (cboInputValue.SelectedValue == null)') === 'noval');
chk('선택 영역 0 = nosel', guardKind('if (pDayWeekCode == "SelectDay") ▸ if (selCells.Length < 1)') === 'nosel');
chk('그 밖 = 빈 값', guardKind('catch (FormatException fe)') === '');
const R = (o) => Object.assign({ btn: 'B', opened: true, alertAtOpen: '', okLabel: 'OK', alertAtOk: '', closed: false, empties: ['V'], filled: [], picked: 'SelectDay', rows: 3, note: '' }, o);
const T = ['{0}을(를) 선택하십시오.', 'Select {0}.'];
chk('문구 일치 = PASS', judgeModalGuard('M', 'noval', R({ alertAtOk: 'Input Value을(를) 선택하십시오. Confirm' }), T, true).result === 'PASS');
chk('다른 문구 = FAIL', judgeModalGuard('M', 'nosel', R({ alertAtOk: 'Input Value을(를) 선택하십시오.' }), ['날짜 선택 후 입력하세요.'], true).result === 'FAIL');
chk('알림 없이 닫힘 = FAIL', judgeModalGuard('M', 'noval', R({ closed: true }), T, true).result === 'FAIL');
chk('알림 없음, 팝업 그대로 = FAIL', judgeModalGuard('M', 'noval', R({}), T, true).result === 'FAIL');
chk('조회 전 차단(문구 비교 안 함) = PASS', judgeModalGuard('M', 'pre', R({ alertAtOk: '조회된 데이터가 없습니다.' }), [], false).result === 'PASS');
chk('팝업도 알림도 없음 = ERROR', judgeModalGuard('M', 'pre', R({ opened: false }), [], false).result === 'ERROR');
chk('전제 미충족 = ERROR', judgeModalGuard('M', 'nosel', R({ note: '조회 0행' }), T, true).result === 'ERROR');
chk('문구 미상 = ERROR', judgeModalGuard('M', 'noval', R({ alertAtOk: 'x' }), [], true).result === 'ERROR');
console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
