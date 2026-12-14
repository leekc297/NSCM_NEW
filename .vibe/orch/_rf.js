const fs=require('fs');
const ed=(f,a,b)=>{ let s=fs.readFileSync(f,'utf8'); const n=s.split(a).length-1; if(n!==1) throw new Error(f+' '+n+' '+a.slice(0,50)); fs.writeFileSync(f,s.replace(a,b)); };
const S='tools/VibeManager/steps.json';
ed(S,'        {\n          "id": "S8.flagR14Enabled",',
`        {
          "id": "S8.flagRoleEnabled",
          "title": "VMO Role 적용 켜고 끄기 (harness.json orch.roleEnabled, orch.roleBatchPark)",
          "title_en": "VMO roles on/off",
          "kind": "python",
          "script": "\${harnessDir}/verify/set_harness_flag.py",
          "splitArgs": true,
          "args": ["orch.roleEnabled", "\${input:flag}"],
          "inputs": [
            {
              "name": "flag",
              "prompt": "VMO Role 적용 — Role 이 역할 작업, 스스로 점검, Role BATCH JOB 을 실행할지",
              "options": [
                { "value": "ON", "description": "켜기 — Role 작업 실행, 보관한 Role BATCH JOB 요청을 줄 끝으로 되돌림" },
                { "value": "OFF", "description": "끄기 — Role 작업 멈춤, 줄의 Role BATCH JOB 요청을 보관 파일로 옮김" },
                { "value": "STATUS", "description": "현재 값만 표시" }
              ]
            }
          ]
        },
        {
          "id": "S8.flagR14Enabled",`);
const Q='tools/VibeManager/quick.json';
ed(Q,'        {\n          "label": "🛑 VMO 중지 뒤 계속 실행 감시 (켜기 / 끄기)",',
`        {
          "label": "🎭 VMO Role 적용 (켜기 / 끄기)",
          "kind": "task",
          "task": "S8.flagRoleEnabled",
          "label_en": "🎭 VMO Roles (On / Off)",
          "hint": "Role 이 역할 작업, 스스로 점검, Role BATCH JOB 을 실행할지 정한다. 켜면 보관 파일(.vibe/orch/roles/batch_parked.json)의 Role 요청을 BATCH JOB 줄 끝으로 되돌리고, 끄면 줄의 Role 요청을 보관 파일로 옮긴다. 값은 tools/Harness/harness.json orch.roleEnabled, orch.roleBatchPark · 기본 켬"
        },
        {
          "label": "🛑 VMO 중지 뒤 계속 실행 감시 (켜기 / 끄기)",`);
console.log('ok');
