// 12-10 VMA 감시: 20261209221206_SELF 재시도 반영 결과(cpu-sampler.js 새 파일). 반영됨 또는 실패가 나오면 '확인 끝' 쓰고 종료. 4시간 상한
const fs = require('fs'), path = require('path'); const root = path.resolve(__dirname, '..', '..');
const F = path.join(__dirname, 'proposals', '20261209221206_SELF.json'); const L = path.join(__dirname, 'watch_retry_20261210.log');
const log = s => fs.appendFileSync(L, `${new Date().toLocaleString('sv-SE')} ${s}\n`); const t0 = Date.now(); let last = '';
log('시작 pid ' + process.pid);
const tick = () => {
  let p; try { p = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) { log('읽기 실패 ' + e.message); return; }
  const h = (p.history || []).slice(-1)[0] || {}; const k = `${p.status}|${h.at}`;
  if (k !== last) { last = k; log(`상태 ${p.status} | ${h.at} ${String(h.what || '').slice(0, 200)}`); }
  const sampler = fs.existsSync(path.join(root, 'tools/VibeManager/cpu-sampler.js'));
  if (/^(applied|apply-failed|rejected|superseded)$/.test(p.status)) { log(`확인 끝: 상태 ${p.status}, cpu-sampler.js ${sampler ? '있음' : '없음'}, 준비 확인 실패 문구 ${/대상 파일 없음/.test(String(h.what)) ? '있음' : '없음'}`); process.exit(0); }
  if (Date.now() - t0 > 4 * 3600e3) { log('확인 끝: 4시간 상한, 상태 ' + p.status); process.exit(0); }
};
tick(); setInterval(tick, 30000);
