#!/usr/bin/env node
// Claude Code PreToolUse hook — 문구(MSG) 생성 사용자 확인 (2026-12-09 사용자 지시 'BATCH JOB, VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성')
// Input  : stdin JSON {"tool_name":"Bash|PowerShell|Write|Edit|MultiEdit","tool_input":{...},"cwd"}
// Output : stderr 사유 + exit 2(막음). 판정 불가(입력 해석 실패, 모듈 오류)는 통과
// 규칙   : tools/VibeManager/msg-guard.js hookCheck(같은 규칙 파이썬 판 tools/DbConn/msg_guard.py = run_sql.py --commit)
// 한계   : 명령 문자열과 명령에 이름이 나온 파일만 본다. 스크립트 안에서 다른 파일을 읽어 넣는 경우는 run_sql.py 를 거칠 때만 잡는다
'use strict';
const path = require('path');
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', c => { raw += c; });
process.stdin.on('end', () => {
  let payload; try { payload = JSON.parse(raw.replace(/^﻿/, '')); } catch { process.exit(0); }
  const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, '..', '..');
  let r = null; try { r = require(path.resolve(__dirname, '..', '..', 'tools', 'VibeManager', 'msg-guard.js')).hookCheck(payload, root); } catch { process.exit(0); }
  if (!r) process.exit(0);
  process.stderr.write(r.block + '\n'); process.exit(2);
});
