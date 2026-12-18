// 개선안 20261209070509_INC: PULSE 진단 기록(pulse_diag.json) 쓰기의 잠금 실패는 5번 연속일 때만 vm_errors.jsonl 에 1건
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load;
Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const chk = (n, c, d) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (d || '')); if (!c) process.exitCode = 1; };
const { _jvDiagWrite: write } = require(path.join(dir, 'workbench.js'));
const errlog = require(path.join(dir, 'orch-errlog.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jvdiag_')); const realWrite = fs.writeFileSync;
try {
  const od = errlog.init(tmp); const diag = path.join(od, 'pulse_diag.json');
  const lines = f => { try { return fs.readFileSync(path.join(od, f), 'utf8').split('\n').filter(Boolean); } catch { return []; } };
  const recs = () => lines('vm_errors.jsonl').filter(l => JSON.parse(l).fn === 'jvDiag').length;
  // 60초 중복 제거(orch-errlog)에 걸리지 않게 code 마다 문구를 다르게 함
  const failWith = code => { fs.writeFileSync = (f, ...a) => { if (f !== diag) return realWrite(f, ...a); throw Object.assign(new Error(`${code}: unknown error, open '${f}'`), { code }); }; };
  const ok = () => { fs.writeFileSync = realWrite; };
  const wb = {};
  write(wb, od, { vis: true, ticks: 1 });
  chk('성공 = pulse_diag.json 값, pulse_diag.jsonl 1줄, 횟수 0', JSON.parse(fs.readFileSync(diag, 'utf8')).vis === true && lines('pulse_diag.jsonl').length === 1 && wb._jvDiagFail === 0);
  write(wb, od, { vis: true, ticks: 2 }); chk('조건 값이 같으면 jsonl 추가 없음', lines('pulse_diag.jsonl').length === 1);
  write(wb, od, { vis: false, ticks: 2 }); chk('조건 값이 바뀌면 jsonl 1줄 추가', lines('pulse_diag.jsonl').length === 2);
  { // 개선안 20261214041513_SELF: 상한(512000바이트) 넘은 파일 = 최근 절반 줄만 남기고 새 표본을 이어 씀
    const jf = path.join(od, 'pulse_diag.jsonl'); const pad = 'x'.repeat(200); let body = '';
    for (let i = 0; i < 3000; i++) body += JSON.stringify({ at: 'old', i, pad }) + '\n';
    realWrite(jf, body); const before = fs.statSync(jf).size;
    write(wb, od, { vis: true, ticks: 9, ask: 'rot' }); const ls = lines('pulse_diag.jsonl'); const last = JSON.parse(ls[ls.length - 1]); const size = fs.statSync(jf).size;
    chk('상한 넘은 파일 = 새 표본이 마지막 줄', last.ask === 'rot' && last.ticks === 9, `마지막 ${ls[ls.length - 1].slice(0, 60)}`);
    chk('상한 넘은 파일 = 크기 512000바이트 이하', before > 512000 && size <= 512000, `전 ${before} 뒤 ${size}`);
    chk('상한 넘은 파일 = 최근 절반 1500줄 + 새 표본 1줄', ls.length === 1501 && JSON.parse(ls[0]).i === 1500, `줄 ${ls.length} 첫 i ${JSON.parse(ls[0]).i}`);
  }
  for (const [i, code] of ['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES'].entries()) {
    failWith(code); let early = 0; for (let n = 0; n < 4; n++) { write(wb, od, {}); early += recs() - i; }
    chk(`${code} 1~4번 실패 = 기록 0건`, early === 0 && wb._jvDiagFail === 4, `기록 ${recs()} 횟수 ${wb._jvDiagFail}`);
    write(wb, od, {}); chk(`${code} 5번째 실패 = 기록 1건`, recs() === i + 1, `기록 ${recs()}`);
    ok(); write(wb, od, {}); chk(`${code} 뒤 성공 = 횟수 0`, wb._jvDiagFail === 0);
  }
  failWith('UNKNOWN'); for (let n = 0; n < 4; n++) write(wb, od, {}); ok(); write(wb, od, {}); failWith('UNKNOWN'); write(wb, od, {});
  chk('중간에 성공하면 다시 1번부터 셈', wb._jvDiagFail === 1 && recs() === 4, `횟수 ${wb._jvDiagFail} 기록 ${recs()}`);
  failWith('ENOSPC'); write(wb, od, {}); chk('다른 code(ENOSPC) = 첫 실패에 바로 기록', recs() === 5, `기록 ${recs()}`);
  chk('orch:jvDiag 메시지 = jvDiagWrite 호출', /case 'orch:jvDiag': jvDiagWrite\(wb, path\.join\(p\.vibeDir, 'orch'\), m\.d\); break;/.test(fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8')));
} finally { fs.writeFileSync = realWrite; fs.rmSync(tmp, { recursive: true, force: true }); }
