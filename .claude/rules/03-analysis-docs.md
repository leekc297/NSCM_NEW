---
paths:
  - "Doc/_analysis/**"
  - "_analysis/**"
  - "Doc/화면분석서/**"
  - "Doc/화면설계서/**"
  - "Doc/단위테스트/**"
  - "Doc/UI_CHECKLIST/**"
  - "Doc/documents/**"
  - "tools/Docs/**"
---
# 분석 산출물 규약 (분석서·설계서·테스트케이스를 만질 때 자동 로드) — 구 CLAUDE.md §11 / §12 / §13 승계

## A. 진입
- T02 (UI분석서·화면분석서·화면설계서 생성) → `hooks/screen-analysis-workbook-standard.md`(#105: UI분석서 10시트 / 설계서 8시트 / 단위테스트는 **별도 TestCases 산출물**) + `hooks/popup-asis-analysis.md`. 단위테스트는 `/단위테스트 <화면ID>` 커맨드.
- 모든 분석 작업은 anti-simplification 최우선: 원천 일부만 읽고 도출 ⛔, "대표 케이스만" 샘플링 ⛔, 추출 한계는 명시.

## A-1. 화면설계서 TO-BE 기준 작성(2026-12-16)
사용자 지시 2026-12-16 '화면 설계서는 TO-BE 기준의 화면설계서 작성이 되어야 합니다. 이 부분도 룰로 적용이 되어 있어야 합니다.'
1. 원천 = TO-BE 화면. 사내 ZIOUI1 메뉴, 버튼, 컬럼 메타(SCM_ADM_MNU_M, SCM_ADM_MNU_BTN_MPG_M, 컬럼 메타), TO-BE PKG, 프로시저, nscm-fe 화면 소스, Doc/tobefacts, Doc/UIDesign/<ID>/facts/tobe_*.csv 를 읽고 씀
2. 항목 이름 = TO-BE 화면에 보이는 라벨, 그리드 컬럼 머리글, 버튼 이름, 팝업 이름. 처리 = TO-BE 프로시저(PKG_<ID>.P_...) 이름
3. 캡처 = TO-BE 화면에서 Search 로 조회한 뒤 찍은 그림. 조회 전 그림, AS-IS 화면 그림은 넣지 않음
4. AS-IS 는 개요의 AS-IS 폼 1줄, 머리글에 AS-IS 가 들어간 대조 칸, 대조 시트에만 둠. AS-IS 컨트롤 이름(cbo, txt, lbl 같은 접두어 이름), 화면 클래스 이름, AS-IS 소스 경로(06.UIL, .Designer.cs), AS-IS SP 이름은 본문에 쓰지 않음
5. AS-IS 에만 있고 TO-BE 화면에 없는 항목은 본문에 넣지 않고 대조 칸에 제외, 미구현 사유와 함께 적음
6. 생성 뒤 보고 전에 python tools/Docs/doc_basis_check.py design <화면ID> <설계서 파일> 종료코드 0 확인(규칙 10_RULES_KEEP.md H25)

## A-2. 화면설계서 용어(2026-12-16)
사용자 지시 2026-12-16 'SSP, SCP 화면 설계서 관련 아래와 같이 수정 반영하도록 해주세요. 그리고 수정부분에 대해서 RULE 로 반영해주세요.'
1. 넣지 않음: (SP 배선 없음), (미배선) 문구. 6.EVENT 근거(파일:줄) 열, 7.VALIDATION 사용 위치 열, 8.API·SP 근거(파일:줄) 열
2. 용어 24개 = tools/Docs/design_doc_words.json(표는 tools/VibeManager/rules/50_DOC_STYLE.md '화면설계서 용어'). SP 배선 → SP 호출 관계, 게이트 → 실행 조건, 열쇠 → KEY, 판본 → 버전, 걸러 내기 → {조건} 기준으로 조회, 잠김 → 비활성화, 누르면 → 클릭하면 등
3. make_docs.py 가 저장 직전 바꾸고 저장 뒤 검사함. 손으로 고친 설계서도 보고 전 python tools/Docs/design_words.py check <설계서> 종료코드 0 확인(규칙 10_RULES_KEEP.md H26)

## A-3. 화면설계서 구성과 팝업 화면설계서(2026-12-17)
사용자 지시 2026-12-17 '화면설계서보완_20261217.xlsx 수정 의견', '화면설계서에 각 화면에서 사용하는 팝업을 추가하는 것은 반대합니다. 팝업에 대해서 모아서 SSP, SCP 팝업 화면 설계서로 생성'
1. 넣지 않음: 근거, 건수, 패키지 참조 테이블 수, 캡처 시점 값, AS-IS 대조 조건, 사용 위치 열. '메타에 등록됐고 캡처 시점 화면에 없는 버튼', '화면 소스에 정의한 열', 팝업 구역. 개요의 회색 주석, 화면 구성, SP 호출 관계 행. 본문 'TO-BE' 글
2. 이름: 화면 개요, 기능, 메인 그리드, 컬럼. 5.GRID = 그리드마다 컬럼 스펙 표
3. 팝업 = Doc/화면설계서/SCP_SSP_팝업_화면설계서_v1.0.xlsx. popup_doc.py scan → popup_capture.js → popup_book.py. 캡처를 못 한 팝업은 넣지 않음
4. 검사 python tools/Docs/design_words.py check <설계서> 종료코드 0(규칙 10_RULES_KEEP.md H27)

## B. ⭐ v7.4 룰 — 화면 분석서 정밀 작업 의무 (룰 19 §16 "메타 자동 생성도 일괄 자동화")
| # | 의무 | 위반 시 |
|---:|---|---|
| 1 | 화면별 `.cs` 전체 Read (처음~끝) | xlsx 빈칸 다수 = 즉시 재작업 |
| 2 | 화면별 `.Designer.cs` 전체 Read | 동일 |
| 3 | xlsx 13시트 모두 filled cells 30+ | 즉시 재작업 |
| 4 | Validation: 모든 `MessageHelper.GMessageBox` 추출 (Msg ID + 카테고리) | 누락 위반 |
| 5 | Expression: 모든 `LockColumn/LockRange` + `SetValue` Auto-Sync 추출 | 누락 위반 |
| 6 | 호출 POPUP: 모든 `new XxxPopup()` 추출 + 공통 영역 Link 또는 신규 분석서 | 누락 위반 |
| 7 | SP/Tables: 모든 호출 SP + 의존 테이블 인벤토리 (`_analysis/Screen_POPUP_SP_Tables_Matrix.xlsx` 기준) | 누락 위반 |

## C. Cowork 분석 산출물 폴더 매핑 (상세 `_analysis/_FOLDER_MAP.md`)
| 폴더 | 내용 |
|---|---|
| `_analysis/_phase1/` | 개요·인벤토리·아키텍처 (`00_INDEX.md`, `01_Overview.md`) |
| `_analysis/_phase2/` | DB/화면/Endpoint 정밀 인벤토리 (`02_DB_Inventory.xlsx`, `02_Oracle_Compat.xlsx`) |
| `_analysis/_phase3/` | 도메인별 상세 분석 `{04~09}_*_Analysis.*` |
| `_analysis/_phase4/` | To-Be 상세 스펙 `{11~13}_*.xlsx` (Screen/Field/Event/IA/BPF/Arch) |
| `_analysis/_screens/` | 화면 13시트 분석서 `{27_DM|28_Common|29_SCM|30_SCP|31_SSP|32_FP}_Screens/{prefix}{화면ID}.xlsx` (302 화면) |
| `_analysis/Screen_POPUP_SP_Tables_Matrix.xlsx` | ⭐ 통합 매트릭스 3,318행 / 395 화면 / 710 SP / 355 Tables (Anti-Simplification 11개 원천) |
| `Doc/_analysis/INDEX.md` | 도메인 분석 자료 진입점 · `domain_*/screens/{ID}/` 8 MD |

## D. 통합 통계 (2026-05-22 기준 — 수치는 재집계 시 갱신)
DM 84 xlsx / 83 analysis.md / 8MD 완비 49 · SCP 66/70/66 · SSP 56/58/56 · FP 95/112/95 · Common 32/57 · SCM 16/16 — 합계 349 xlsx / 396 analysis.md.

## E. 산출물 기록 정책
- CLAUDE.md 에 변경 이력 직접 추가 금지 (hook #77). 월별 1-line = `Doc/_archive/CLAUDE_changelog_YYYY-MM.md`, 상세 = `Doc/_archive/work_reports/{YYYY-MM-DD}_{topic}.md`.

## F. ⭐ 문장 규칙 (사용자 상시 지시 2026-11-13 — 문서·설명 문장 전부)
1. 수식어를 쓰지 않는다 — 매우·다소·실제로·모두·반드시·정확히·다양한·중요한·적절히·원활하게·효과적으로 같은 꾸밈말 삭제. 정도는 수치·조건으로 적는다.
2. 문맥으로 아는 주어는 뺀다 — '이 화면은', '본 기능은', '사용자는', '시스템은' 으로 문장을 시작하지 않는다. 주체가 둘 이상이라 헷갈릴 때만 주어를 적는다.
3. 번역투를 쓰지 않는다 — '~에 대한/관한', '~에 의해', '~로 인해', '~를 통해', '~에 있어서', '~의 경우', '~를 수행한다', '~를 가지고 있다', '~하는 것이 가능하다', '~되어진다', '~것으로 보인다', '~에서의' 금지. '조회 조건 검증', 'SP 가 저장한다', '조회한다', '~이 있다', '~할 수 있다' 처럼 쓴다.
4. 줄표(—), 장식 기호(⇒ ⭐ ✅ ⚠), 굵은 글씨 표시를 문장 안에 쓰지 않는다. 나열은 가운뎃점 대신 쉼표로, 이어지는 내용은 문장을 나눠 쓴다. 화살표는 순서·변경 전후 표기('조회 → 저장', 'Center → Left')에만 쓰고 문장을 잇는 데 쓰지 않는다.
5. 괄호 부연은 한 문장에 1개까지. 괄호 안에 문장을 넣지 않는다.
6. 영문 병기는 문서에서 처음 1회만. 이후는 현업에서 부르는 이름 하나로 쓴다.
7. 설계서·CheckList·분석서의 셀은 개조식으로 끝낸다('~함', '~임', '~없음', '확인 필요'). '~합니다'는 안내문·보고 본문에만 쓴다. 한 문서에서 어미를 섞지 않는다.
8. 'A가 아니라 B', '단순한 ~가 아닌', '~뿐만 아니라 ~도' 틀을 쓰지 않는다. B만 쓴다.
9. 셋씩 묶어 나열하지 않는다. 있는 만큼만 적는다.
10. 항목마다 같은 틀을 반복하지 않는다. 내용이 한 줄이면 한 줄로 끝낸다.
11. 접속 부사(또한, 따라서, 한편, 아울러, 더불어, 즉, 특히)로 문장을 시작하지 않는다.
12. 문서를 소개하는 문장을 쓰지 않는다('이 문서는 ~를 설명한다', '아래 표는 ~를 보여준다', '다음과 같다').
13. 맺음말을 쓰지 않는다('결론적으로', '요약하면', '참고 바랍니다', 앞 내용을 다시 말하는 마지막 문장).
14. 추측 어미를 쓰지 않는다('~일 수 있다', '~할 수도 있다', '~로 판단된다', '~것 같다', '필요 시'). 확인했으면 단정하고 못 했으면 '미확인'이라고 쓴다.
15. 추상어(정합성, 고도화, 효율화, 제고, 측면, 관점, 맥락) 대신 대상과 값을 쓴다. 예: 'PLAN_QTY 컬럼 AS-IS 12건, TO-BE 10건'.
16. 당연한 내용을 풀어 쓰지 않는다(조회 버튼이 조회한다는 설명, 용어 뜻풀이, 같은 말 반복).
17. 화면ID, 컬럼명, SP명, 건수, 일자를 적는다. '일부 컬럼', '여러 건', '특정 조건'이라고 쓰지 않는다.
18. 다 쓴 뒤 담당자가 회의에서 말하는 문장인지 본다. 아니면 고친다.
AS-IS 원문(라벨·메시지·코드·SP 본문) 인용은 고치지 않고 원문대로 둔다.
- 정본 `tools/VibeManager/rules/50_DOC_STYLE.md` · 검사 `python tools/Docs/doc_style.py <xlsx|md|py>` · 생성기 문장을 고치면 그 소스를 검사해 위반 0 확인.
