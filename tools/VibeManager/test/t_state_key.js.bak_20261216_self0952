// 창 상태 키 함수 시험(2026-12-02 개선안 20261202171745_SELF)
//   NSCM 6키 = 종전 문자열과 같음, 다른 id = 접두 붙음, 제외 키 접두 없음
//   사용: node test/t_state_key.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const S = require(path.join(dir, 'vm-state-key'));

const OLD = ['vibeManager.runs', 'vibeManager.lastId', 'vibe.wb.state', 'vibe.wbfree.state', 'vibe.prompt.state', 'vibeManager.orch.logOn'];
chk('대상 키 6종', S.KEYS.length === 6 && OLD.every(n => S.KEYS.some(k => k.name === n)), S.KEYS.map(k => k.name).join(','));
for (const n of OLD) {
  chk(`NSCM ${n} = 종전 문자열`, S.key('NSCM', n) === n, S.key('NSCM', n));
  chk(`id 없음 ${n} = 종전 문자열`, S.key('', n) === n && S.key(undefined, n) === n);
  chk(`다른 id ${n} = 접두`, S.key('PartnerERP_SAMWON', n) === `PartnerERP_SAMWON:${n}`, S.key('PartnerERP_SAMWON', n));
}
chk('NSCM vibe.wb.state.2 = 종전 문자열', S.key('NSCM', 'vibe.wb.state.2') === 'vibe.wb.state.2');
chk('다른 id vibe.wb.state.2 = 접두', S.key('P2', 'vibe.wb.state.2') === 'P2:vibe.wb.state.2');
chk('제외 키 claudeVer 1건', S.EXCLUDE.length === 1 && S.EXCLUDE[0].name === 'vibeManager.claudeVer');
chk('제외 키 다른 id 에서 접두 없음', S.key('PartnerERP_SAMWON', 'vibeManager.claudeVer') === 'vibeManager.claudeVer');
chk('제외 키 NSCM 에서 그대로', S.key('NSCM', 'vibeManager.claudeVer') === 'vibeManager.claudeVer');
chk('대상 키와 제외 키 겹침 없음', !S.KEYS.some(k => S.isExcluded(k.name)));

console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
