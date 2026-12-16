// 2026-12-16 07:20 VMA: 창 다시 로드(07:15:53) 뒤 host_block.jsonl 에 프로파일 붙은 첫 줄의 top 칸을 기록. 30초마다, 최대 2시간
const fs = require('fs'); const path = require('path');
const F = path.join(__dirname, '..', 'orch', 'host_block.jsonl'); const OUT = path.join(__dirname, 'hostlag_top_watch.log');
const SINCE = '2026-12-16T07:15:53'; const END = Date.now() + 2 * 3600000;
const log = s => fs.appendFileSync(OUT, `${new Date().toLocaleString('sv-SE')} ${s}\n`);
log('시작');
const tick = () => {
  let lines = []; try { lines = fs.readFileSync(F, 'utf8').trim().split('\n'); } catch (e) { log('읽기 실패 ' + e.message); }
  for (const l of lines) { let e; try { e = JSON.parse(l); } catch { continue; } if (!(String(e.at) >= SINCE) || !(e.profiles && e.profiles.length)) continue;
    log(`결과 at=${e.at} 멈춤ms=${e.ms} 프로파일=${e.profiles.length} top=${JSON.stringify(e.top || [])} topWhy=${e.topWhy || ''}`); process.exit(0); }
  if (Date.now() > END) { log('2시간 동안 프로파일 붙은 멈춤 기록 없음'); process.exit(0); }
  setTimeout(tick, 30000);
};
tick();
