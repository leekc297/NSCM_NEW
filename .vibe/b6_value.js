// 묶음6 NSCM 값 비교: 종전 고정 경로 = harnessFileOf 결과
const path = require('path'); const vc = require('../tools/VibeManager/vibe-ctx');
const R = path.resolve(__dirname, '..'); const old = path.join(R, 'tools', 'Harness', 'harness.json');
const cases = { rootStr: vc.harnessFileOf(R), rootObj: vc.harnessFileOf({ root: R }), withHarnessDir: vc.harnessFileOf({ root: R, harnessDir: path.join(R, 'tools', 'Harness') }), noRoot: vc.harnessFileOf(null) };
for (const [k, v] of Object.entries(cases)) console.log(k, v.toLowerCase() === old.toLowerCase() ? 'SAME' : 'DIFF', v);
console.log('old', old);
