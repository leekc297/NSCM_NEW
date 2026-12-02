const fs=require('fs');
for(const l of fs.readFileSync('.vibe/orch/events.jsonl','utf8').split('\n')){ if(!/2026-11-30T2[12]/.test(l.slice(0,40)))continue; let e;try{e=JSON.parse(l)}catch{continue}
 if((e.type==='step.end'&&e.status!=='OK')||/^incident/.test(e.type)) console.log(JSON.stringify(e).slice(0,900)); }
for(const f of fs.readdirSync('.vibe/orch/incidents').filter(x=>/20261130_21|20261130_22/.test(x))) console.log(f, fs.readFileSync('.vibe/orch/incidents/'+f,'utf8').slice(0,3500));
