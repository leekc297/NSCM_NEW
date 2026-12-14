'use strict';
// 2026-12-09 개선안 20261209160405_SELF: 소스 모양 검사(t_ai_gate, t_copilot_lm)가 함수 범위를 고정 글자 수(3000)나 선언 다음 줄 고정 정규식으로 잡아,
//   askClaudeCore 앞에 자동 압축 블록(workbench.js 1413~1416)이 들어오자 범위가 3144자로 늘어 두 시험이 실패함. 시작 키부터 끝 키까지 잘라 쓰는 공용 도우미
//   run_all.js 는 /^t_.*\.js$/ 만 돌리므로 이 파일은 시험으로 실행되지 않음
/**
 * startKey 위치부터 endKey 끝(+tail 글자)까지 자른 문자열. 둘 중 하나라도 없으면 ''
 * @param {string} src 소스 전문
 * @param {string} startKey 범위 시작 문자열(예: 함수 선언 줄)
 * @param {string} endKey 범위 끝 문자열(startKey 뒤에서 찾음)
 * @param {number} [tail=0] endKey 뒤로 더 포함할 글자 수
 */
function fnBody(src, startKey, endKey, tail = 0) {
  const s = String(src || '').indexOf(startKey); if (s < 0) return '';
  const e = src.indexOf(endKey, s + startKey.length); if (e < 0) return '';
  return src.slice(s, e + endKey.length + Math.max(0, tail | 0));
}

module.exports = { fnBody };
