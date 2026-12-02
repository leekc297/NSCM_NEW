// 건수 현황판 자동 표시 판별(workbench.js autoStatusHtml)
//   2026-11-30 사용자 '갑자기 건수현황이 나온 이유 · 버그로 보이는데 수정': 붙여 넣은 점검 결과 회신의 '프로시저 인자 등록 건수' 를 숫자 질문으로 셈.
//   글 전체에서 낱말을 찾던 것을 문장 단위로 바꿈: 붙여 넣은 줄은 빼고, 현황을 달라는 문장만 셈. 현황판 자체의 결함·변경 지시도 뺌.
const KEY = /건수|현황|대시보드|dashboard|몇\s*건|몇\s*개|개수|수치|진행\s*[율률]|\bcount\b(?!\s*\()/i;
const ASK = /보여|알려|알고\s*싶|주세요|줘|주십시오|부탁|바랍니다|몇|얼마|어떻게|어때|\?|나요|까요|인가|궁금|출력|표시|보고/;
const NOUN = /^.{0,40}(건수|현황|대시보드|dashboard|개수|수치|진행\s*[율률]|count)(은|는|을|를)?\s*(보고|확인|조회|요청|정리)?\s*[.!~]*$/i;
// 현황판이 나온 이유를 묻거나 고치라는 문장
const ABOUT = /(나온|나오는|나왔|나옴|뜬|뜨는|떴|표시된|표시되는)[^.]{0,20}(이유|원인|왜)|왜\s[^.]{0,30}(나오|나온|나왔|뜨|떴|표시)|버그|(수정|변경|삭제|제거|보완|추가|개선)\s*(을|를)?\s*(해|하|부탁|바랍)|고쳐|바꿔|않도록|않게/;
// 현황판 내용은 CheckList 건수다. CheckList 관련 말이 그 문장이나 바로 앞 문장에 있을 때만 그림(2026-11-30 사용자: CheckList 와 상관없는 작업 중에 현황판이 나옴)
const TOPIC = /check\s*list|체크\s*리스트|미검증|미판단|대조표|현황판|대시보드|dashboard/i;
const TABLE = /[A-Z0-9]+_[A-Z0-9_]+/i; // 테이블·객체 이름이 있으면 '건수 현황' 만으로는 CheckList 로 보지 않음
const aboutCheckList = (s, prev) => TOPIC.test(s) || TOPIC.test(prev || '') || (/건수\s*현황/.test(s) && !TABLE.test(s));
const REF = ' — 참고 후: ';
const SID = /\b([A-Z]{2,4}\d{4}[A-Z]?)\b/;

// 사람이 쓴 문장이 아닌 줄: 구분자 출력, 번호 머리글, SQL, 로그, 자동 덧붙임 문구, 경로
function pasted(line) {
  const t = line.trim();
  return /\|/.test(t) || /^\[[^\]]*\]/.test(t) || /^@\S+$/.test(t) || /^(--|\/\/|\/\*|>|#|```)/.test(t)
    || /\b(SELECT|INSERT|UPDATE|DELETE|MERGE|FROM|WHERE|GROUP BY|ORA-\d+|PL\/SQL|Exception)\b/.test(t)
    || /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d/.test(t) || /\t/.test(t);
}
function body(prompt) { let q = String(prompt || ''); const k = q.lastIndexOf(REF); if (k >= 0) q = q.slice(k + REF.length); return q; }

// 현황을 달라는 문장이 있으면 { sid }(문장 → 사람이 쓴 줄 순서로 찾은 화면 ID, 없으면 ''), 없으면 null
function statusAsk(prompt) {
  let fence = false; let cut = 0; const keep = [];
  for (const ln of body(prompt).split(/\r?\n/)) {
    if (/^\s*```/.test(ln)) { fence = !fence; cut++; continue; }
    if (!ln.trim()) continue;
    if (fence || pasted(ln)) { cut++; continue; }
    keep.push(ln.trim());
  }
  const sents = keep.join('\n').split(/\n|(?<=[.?!])\s+/).map(x => x.trim()).filter(Boolean);
  for (let i = 0; i < sents.length; i++) {
    const s = sents[i];
    if (!KEY.test(s) || s.length > 300 || ABOUT.test(s) || !aboutCheckList(s, sents[i - 1])) continue;
    // 붙여 넣은 줄이 3줄 이상이면 명사로 끝나는 줄은 회신 머리글로 보고 세지 않음
    if (!ASK.test(s) && !(cut < 3 && NOUN.test(s))) continue;
    const m = SID.exec(s.toUpperCase()) || SID.exec(keep.join('\n').toUpperCase());
    return { sid: m ? m[1] : '' };
  }
  return null;
}
module.exports = { statusAsk };
