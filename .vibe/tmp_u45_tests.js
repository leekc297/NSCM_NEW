// U45 반영 확인용 임시 실행기: 대상 목록 시험 16개를 차례로 실행하고 종료 코드와 FAIL 줄 수를 적음
const { spawnSync } = require('child_process'); const path = require('path');
const vm = path.resolve(__dirname, '..', 'tools', 'VibeManager');
const names = ['t_fs_retry', 't_job_list', 't_json_retry', 't_orch_ccwork', 't_orch_history_kind', 't_orch_hotreload', 't_orch_ladder', 't_orch_ladder_recur_time', 't_orch_ledger', 't_orch_plans', 't_orch_propstate', 't_orch_selfcheck_eligible', 't_orch_userrule', 't_orch_vision', 't_u33_consult', 't_usercheck_u17_u28'];
for (const n of names) {
  const r = spawnSync(process.execPath, [path.join(vm, 'test', `${n}.js`), vm], { encoding: 'utf8', timeout: 120000 });
  const out = `${r.stdout || ''}${r.stderr || ''}`; const lines = out.trim().split('\n');
  console.log(`${n} rc=${r.status} FAIL줄=${lines.filter(l => /^FAIL/.test(l)).length} 끝=${(lines[lines.length - 1] || '').slice(0, 60)}`);
}
