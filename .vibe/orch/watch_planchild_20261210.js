const fs=require('fs');const ids=['20261209165117_SELF','20261209221206_SELF'];const end=Date.now()+3*3600000;
function chk(){let b={order:[]};try{b=JSON.parse(fs.readFileSync('C:/Projects/NSCM/.vibe/orch/batch.json','utf8'))}catch{}
const r=ids.map(id=>{try{const p=JSON.parse(fs.readFileSync('C:/Projects/NSCM/.vibe/orch/proposals/'+id+'.json','utf8'));return id+' park='+!!p.park+' inOrder='+(b.order||[]).includes(id)+' status='+p.status}catch(e){return id+' 읽기 실패'}});
const t=new Date().toLocaleString('sv-SE');const done=r.every(s=>/park=false inOrder=true/.test(s))||!fs.existsSync('C:/Projects/NSCM/.vibe/orch/batch.json');
fs.appendFileSync(process.argv[2],t+' '+r.join(' | ')+(done?' => 확인 끝':'')+'\n');if(done||Date.now()>end)process.exit(0);setTimeout(chk,60000)}chk();
