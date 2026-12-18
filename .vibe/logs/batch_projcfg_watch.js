// BATCH JOB B20261216_051801 마무리와 요청 BQ20261217_161711 진행 감시(2026-12-17 VMA). 상태가 바뀔 때만 한 줄 기록. 끝 조건 = proj_cfg/GATE_PASS 또는 24시간
const fs=require('fs'),path=require('path');const R='C:/Projects/NSCM';const O=R+'/.vibe/orch';const LOG=R+'/.vibe/logs/batch_projcfg_watch.log';
const rj=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return null}};const now=()=>new Date().toLocaleString('sv-SE');
const gate=R+'/Doc/vm_multi_project/proj_cfg/GATE_PASS';let last='';const t0=Date.now();
function tick(){const b=rj(O+'/batch.json')||{};const r=rj(O+'/batch_requests.json')||[];const m=rj(O+'/mem_state.json')||{};
 const s=`batch=${b.id||'없음'} 단계=${b.phase||''} 끝남=${b.endedN}/${(b.order||[]).length} 멈춤=${b.held?b.held.why:'없음'} 요청대기=${r.some(x=>x.id==='BQ20261217_161711')?'있음':'없음'} GATE=${fs.existsSync(gate)?'있음':'없음'}`;
 if(s!==last){fs.appendFileSync(LOG,`${now()} ${s} 메모리=${m.commitPct}%\n`);last=s;}
 if(fs.existsSync(gate)){fs.appendFileSync(LOG,`${now()} 끝: proj_cfg/GATE_PASS 생김\n`);process.exit(0);}
 if(Date.now()-t0>24*3600e3){fs.appendFileSync(LOG,`${now()} 끝: 24시간 지남\n`);process.exit(0);}}
fs.appendFileSync(LOG,`${now()} 감시 시작 pid ${process.pid}\n`);tick();setInterval(tick,60000);
