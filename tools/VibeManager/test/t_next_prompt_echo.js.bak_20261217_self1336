// 2026-12-10 사용자 지시 '방금 입력했던 프롬프트가 추천 프롬프트로 보임, 보완': next-prompt.js 가 보낸 글과 같거나 비슷한 추천을 버리는지 본다. Claude 호출 없음(vma-title.ai 가짜)
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const vt = require.resolve(path.join(dir, 'vma-title')); let reply = ''; let sent = null;
require.cache[vt] = { id: vt, filename: vt, loaded: true, exports: { ai: (p, body, o) => { sent = { body, o }; return Promise.resolve(o.clean(reply)); } } };
const np = require(path.join(dir, 'next-prompt'));
(async () => {
  const ask = 'PULSE 모드에서 부하 내역을 좌측 가운데 보이던 것을 예전과 같이 상단 바로 올려서 표기 하도록 할게요. 전체를 펼쳐서 한꺼번에 보이도록 해주세요.';
  chk('같은 뜻 다시 쓴 글 = 비슷함 0.6 이상', np.similar('PULSE 모드 부하 내역을 상단 바로 올려서 전체를 펼쳐 한꺼번에 보이도록 해 주세요', ask) >= np.ECHO_MIN);
  chk('다른 일 = 0.6 미만', np.similar('VMO 확인 필요 단추가 오른쪽 끝에 보이는지 점검해 주세요', ask) < np.ECHO_MIN);
  chk('VM 머리말 빼고 비교', np.similar('[화면 ID 없음 · VMA] 대상 = VM — 참고 후: Role 순서를 PM 먼저 바꿔 주세요', 'Role 순서를 PM 먼저 바꿔 주세요') === 1);
  const o = { force: true };
  reply = '부하 내역을 상단 바로 올려서 표기 하도록 해주세요'; chk('요청 글 되풀이 추천 = 버림(null)', (await np.make({}, ask, '결론', o)) === null);
  reply = 'Role 순서를 PM 을 제일먼저 나오도록 수정해주세요'; chk('최근 보낸 다른 글 되풀이 = 버림', (await np.make({}, ask, '결론', Object.assign({ recent: ['ROLE 의 순서를 PM 을 제일먼저 나오도록 수정해주세요.'] }, o))) === null);
  reply = 'VMO PULSE 모드 상단 부하 띠에서 TCP 값이 갱신되는지 점검해 주세요'; chk('새 지시 = 그대로', (await np.make({}, ask, '결론', o)) === reply);
  // 2026-12-12 R479: 결론이 링크한 산출물 문장 = [산출물 내용] 으로 보냄, 같은 문장 추천은 버림
  const os = require('os'); const top = fs.mkdtempSync(path.join(os.tmpdir(), 'np_art_')); const root = path.join(top, 'prj'); fs.mkdirSync(path.join(root, 'A_DB'), { recursive: true });
  fs.writeFileSync(path.join(top, 'out.sql'), 'SELECT 999 FROM DUAL;\n');
  fs.writeFileSync(path.join(root, 'A_DB', '10_PATCH.sql'), ['SET DEFINE OFF', '-- [1] 스키마 고정', 'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;', '', '-- [2] 블록', 'DECLARE', '  N NUMBER;', 'BEGIN', '  N := 1;', 'END;', '/', '-- [3] 옵티마이저 설정', 'ALTER SESSION SET optimizer_adaptive_plans = TRUE; -- 끝'].join('\r\n'));
  fs.writeFileSync(path.join(root, 'big.sql'), Array.from({ length: 200 }, (_, i) => 'SELECT ' + i + " AS C, '" + 'X'.repeat(200) + "' FROM DUAL;").join('\n'));
  fs.writeFileSync(path.join(root, 'README.md'), '# 적용 순서\n본문\n- SSP0045 조회 시간을 다시 재서 표로 정리해 주세요\n');
  const P = { root }; const res = '이관 파일 [10_PATCH.sql](A_DB/10_PATCH.sql), [README.md](README.md)';
  const sq = np.artifacts(P, res)[0].heads;
  chk('SQL 문장 나누기 = 3문장(PL/SQL 블록 1문장, SET 뺌), 앞 주석은 제목', sq.length === 3 && /^\[2\] 블록 \| DECLARE N NUMBER; BEGIN/.test(sq[1]) && /^\[3\] 옵티마이저 설정 \| ALTER SESSION SET optimizer_adaptive_plans/.test(sq[2]), JSON.stringify(sq));
  reply = 'SSP0045 조회 화면을 열어 컬럼 머리글을 점검해 주세요';
  chk('새 지시 = 그대로, 보낸 글에 [산출물 내용] 과 문장 번호', (await np.make(P, ask, res, o)) === reply && /\[산출물 내용\]\n10_PATCH\.sql\n1\. /.test(sent.body) && /\n3\. \[3\] 옵티마이저 설정/.test(sent.body) && /README\.md\n1\. # 적용 순서/.test(sent.body), sent.body);
  chk('지시문 = 산출물에 이미 든 설정을 다시 넣자는 글 금지', sent.o.prompt.includes('산출물 내용에 이미 든 설정이나 문장을 다른 객체에 다시 넣자는 지시문은 쓰지 않는다'));
  reply = '옵티마이저 설정 ALTER SESSION SET optimizer_adaptive_plans = TRUE 를 넣어 주세요'; chk('이관 파일 문장과 같은 추천 = 버림', (await np.make(P, ask, res, o)) === null);
  chk('같은 추천, 링크 없는 결론 = 그대로, [산출물 내용] 없음', (await np.make(P, ask, '결론', o)) === reply && !sent.body.includes('[산출물 내용]'));
  reply = '3번 문장의 옵티마이저 설정을 PR_A, PR_B 2개 SP 에 넣어 주세요'; chk("파일에 있는 'N번 문장' 을 다시 넣자는 추천(R479 원래 사례) = 버림", (await np.make(P, ask, res, o)) === null);
  reply = '12번 문장을 PR_A 에 추가해 주세요'; chk('파일에 없는 번호 = 그대로', (await np.make(P, ask, res, o)) === reply);
  reply = 'SSP0045 조회 시간을 다시 재서 표로 정리해 주세요'; chk('md 에 적힌 남은 일과 같은 추천 = 그대로', (await np.make(P, ask, res, o)) === reply);
  await np.make(P, 'ㄱ'.repeat(1500), 'ㄴ'.repeat(3400) + ' [big.sql](big.sql) [10_PATCH.sql](A_DB/10_PATCH.sql)', Object.assign({ id: 'SSP0045' }, o));
  const art = np.artText(np.artifacts(P, '[a](big.sql) [b](A_DB/10_PATCH.sql)'));
  chk('산출물 글 3000자 이하, 문장마다 120자 이하, 두 파일 들어감, 전체가 보내는 길이 안', art.length <= 3000 && art.split('\n').every(l => l.replace(/^\d+\. /, '').length <= 120) && art.includes('big.sql') && art.includes('10_PATCH.sql') && sent.body.length <= sent.o.maxIn && sent.body.endsWith('[화면ID] SSP0045'), art.length + ', ' + sent.body.length);
  chk('프로젝트 밖 파일, 없는 파일 = 건너뜀', np.artifacts(P, '[x](../out.sql) [y](none.sql) [z](' + path.join(top, 'out.sql') + ')').length === 0);
  fs.rmSync(top, { recursive: true, force: true });
  const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('웹뷰가 최근 보낸 글(Console, 입력 이력)을 넘기고 확장이 make 에 recent 로 줌', /recent:us\.slice\(-5\)/.test(wb) && /PH\.list\.slice\(-5\)/.test(wb) && /recent: Array\.isArray\(m\.recent\)/.test(wb));
  // 2026-12-17 R576: 기본 추천, 남은 항목, 추가 조치 추천도 보이기 전에 보낸 글과 대조함. 웹뷰 비교식이 next-prompt.js 와 같은 값을 내는지 봄
  const src = ['suggNorm', 'suggSim'].map(n => { const m = wb.match(new RegExp('function ' + n + '\\([\\s\\S]*?\\n(?=function )')); return m ? m[0] : ''; }).join('\n').replace(/\\\\/g, '\\');
  let wsim = null; try { wsim = new Function(src + '\nreturn suggSim;')(); } catch (e) { chk('웹뷰 비교식 읽기', false, e.message); }
  if (wsim) { const S = [['PULSE 모드 부하 내역을 상단 바로 올려서 전체를 펼쳐 한꺼번에 보이도록 해 주세요', ask], ['VMO 확인 필요 단추가 오른쪽 끝에 보이는지 점검해 주세요', ask], ['[화면 ID 없음 · VMA] 대상 = VM — 참고 후: Role 순서를 PM 먼저 바꿔 주세요', 'Role 순서를 PM 먼저 바꿔 주세요'], ['남은 항목 진행해 주세요. SCP0006 조회 확인', '[추가 요청 1] 남은 항목 진행해 주세요. SCP0006 조회 확인']];
    chk('웹뷰 suggSim = next-prompt similar(표본 4건)', S.every(([a, b]) => Math.abs(wsim(a, b) - np.similar(a, b)) < 1e-9), JSON.stringify(S.map(([a, b]) => [wsim(a, b), np.similar(a, b)]))); }
  const fr = (wb.match(/function suggFromRun\([\s\S]*?\nfunction suggAi/) || [''])[0];
  chk('회신, 남은 항목, 추가 조치, 기본 추천 4곳이 보낸 글과 대조(suggEcho)', (fr.match(/suggEcho\(/g) || []).length === 4 && /suggEcho\(\[rc\],''\)\?\[\]:\[rc\]/.test(fr) && /SUGG_REC=true;const us=/.test(fr), fr.slice(0, 200));
  // 2026-12-17 개선안 20261212183010_SELF: sugg:ask result 끝에 결론의 .sql, .md 링크(data-href)를 '[이름](경로)' 줄로 붙임(중복 없이 5개, 합계 3500자)
  const lsrc = ['suggLinks', 'suggResult'].map(n => { const m = wb.match(new RegExp('function ' + n + '\\([\\s\\S]*?\\n(?=function )')); return m ? m[0] : ''; }).join('\n').replace(/\\\\/g, '\\');
  let sres = null; try { sres = new Function(lsrc + '\nreturn suggResult;')(); } catch (e) { chk('웹뷰 suggResult 읽기', false, e.message); }
  if (sres) {
    const A = (h, t) => ({ getAttribute: k => k === 'data-href' ? h : null, textContent: t });
    const links = [A('A_DB/10_PATCH.sql', '10_PATCH.sql'), A('README.md#L3', 'README.md'), A('A_DB/10_PATCH.sql', '다시'), A('x.png', 'x.png'), A('a.sql', 'a'), A('b.md', 'b'), A('c.sql', 'c'), A('d.md', 'd'), A('e.sql', 'e')];
    const F = (body, ls) => ({ textContent: body, querySelectorAll: q => (q === 'a.mdl[data-href]' ? ls : []) });
    const r1 = sres(F('결론', links), ['- 남은 항목 1']);
    const lk = r1.split('\n').filter(l => /^\[.+\]\(.+\)$/.test(l));
    chk('sugg:ask result = 본문 뒤 .sql, .md 링크 줄(중복, 다른 확장자 뺌, 5개까지)', r1.startsWith('- 남은 항목 1\n') && lk.length === 5 && lk[0] === '[10_PATCH.sql](A_DB/10_PATCH.sql)' && lk[1] === '[README.md](README.md#L3)' && !r1.includes('x.png') && !r1.includes('[다시]') && !r1.includes('(d.md)'), r1);
    chk('링크 줄 형식 = next-prompt artifacts 가 찾는 [이름](경로)', /\[10_PATCH\.sql\]\(A_DB\/10_PATCH\.sql\)/.test(r1));
    const r2 = sres(F('', links.slice(0, 1)), ['ㄱ'.repeat(5000)]);
    chk('긴 본문 = 본문을 먼저 줄이고 링크 줄은 남김, 3500자 이하', r2.length <= 3500 && r2.endsWith('\n[10_PATCH.sql](A_DB/10_PATCH.sql)'), r2.length);
    chk('링크 없는 결론 = 종전 값', sres(F('결론 본문', []), []) === '결론 본문' && sres(null, ['a', 'b']) === 'a\nb');
  }
  chk('sugg:ask 가 suggResult 로 result 를 만듦', /result:suggResult\(f,L\)/.test(wb));
  chk('대조 기준 0.6 = ECHO_MIN', np.ECHO_MIN === 0.6 && /suggSim\(s,t\)>=0\.6/.test(wb));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
