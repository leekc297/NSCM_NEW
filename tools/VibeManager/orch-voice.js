// 2026-12-02 VMO ORBIT 모드 음성(사용자 지시 2026-12-02 '마우스 선택에 더해 음성 모드').
//   듣기 = voice/listen.ps1(Windows.Media.SpeechRecognition, Windows PowerShell 5.1), 말하기 = voice/say.ps1(System.Speech).
//   17:31 측정: 이 PC 인식 언어 0개(listen.ps1 -Probe 결과 langs []), 음성 출력 ko-KR Microsoft Heami. 언어 팩 설치 전 듣기 = {ok:false, why:'no-language'}
//   같은 때 듣기 1건, 말하기는 새 문장이 오면 앞 문장을 끊음.
'use strict';
const cp = require('./proc-registry').cp('orch-voice'); const fs = require('fs'); const os = require('os'); const path = require('path');
const PS = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const dir = () => path.join(__dirname, 'voice');
let listenCh = null, sayCh = null;

function runPs(file, args, timeoutMs, cb) {
  let done = false; const fin = r => { if (done) return; done = true; cb(r); };
  let ch;
  try { ch = cp.execFile(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(dir(), file), ...args], { windowsHide: true, timeout: timeoutMs, encoding: 'utf8', maxBuffer: 1024 * 1024 },
    (err, so) => { const line = String(so || '').trim().split(/\r?\n/).filter(Boolean).pop() || ''; let j = null; try { j = JSON.parse(line); } catch { j = null; }
      fin(j || { ok: false, why: err ? (err.killed ? 'timeout' : String(err.message || err).slice(0, 200)) : 'no-output' }); });
  } catch (e) { fin({ ok: false, why: String(e.message || e) }); return null; }
  return ch;
}

/** 한 마디 듣기. cb({ ok, text, why, status, lang }) */
function listen(lang, cb, o) {
  if (listenCh) return cb({ ok: false, why: 'busy' });
  const sec = Math.max(3, Math.min(15, (o && o.sec) || 8));
  listenCh = runPs('listen.ps1', ['-Lang', /^[a-z]{2}-[A-Z]{2}$/.test(lang) ? lang : 'ko-KR', '-Sec', String(sec)], (sec + 12) * 1000, r => { listenCh = null; cb(r); });
}

/** 인식 언어 확인. cb({ ok, langs, system }) */
function probe(cb) { runPs('listen.ps1', ['-Probe'], 15000, cb); }

/** 말하기. 앞 문장이 남았으면 끊음. o.wav = 소리 대신 파일로(시험용). cb 생략 가능 */
function say(text, lang, cb, o) {
  const t = String(text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 400); if (!t) return cb && cb({ ok: false, why: 'empty' });
  if (sayCh) { try { sayCh.kill(); } catch { } sayCh = null; }
  const tmp = path.join(os.tmpdir(), `vmo_say_${process.pid}.txt`);
  try { fs.writeFileSync(tmp, t, 'utf8'); } catch (e) { return cb && cb({ ok: false, why: e.message }); }
  const args = ['-File', tmp, '-Lang', /^[a-z]{2}-[A-Z]{2}$/.test(lang) ? lang : 'ko-KR']; if (o && o.wav) args.push('-Wav', o.wav);
  const ch = runPs('say.ps1', args, 60000, r => { if (sayCh === ch) sayCh = null; if (cb) cb(r); }); sayCh = ch;
}

function stop() { for (const c of [listenCh, sayCh]) { if (c) { try { c.kill(); } catch { } } } listenCh = sayCh = null; }

module.exports = { listen, probe, say, stop };
