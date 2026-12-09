# UI 사용설명서(AS-ISvsTO-BE) 작업 매뉴얼

- 작성: 2026-12-08
- 근거: 2026-12-08 SSP (AS-IS VS TO-BE) 사용설명서 작성 작업(SSP0046, SSP0021)
- 산출물 예: [전체본](../UAT_화면변경안내/NSCM_사용설명서_SSP_AS-IS_VS_TO-BE_20261208.docx) 16쪽, [요약본](../UAT_화면변경안내/NSCM_사용설명서_SSP_AS-IS_VS_TO-BE_요약_20261208_r2.docx) 3쪽
- 용도: UAT 테스터 문의를 미리 정리해 배포하는 Word 문서
- 작업 모드: FE, BE 소스를 고치지 않음. 화면 실행과 캡처만 함

## 1. 입력 값

| 항목 | 내용 | 지난 예 |
|---|---|---|
| 업무 영역 | 부제와 작성처에 쓰는 이름 | SSP |
| 기준 화면 ID | 캡처하고 비교할 화면 | SSP0046(쉼표 조회, 펼치기, 우클릭 메뉴), SSP0021(Sum 체크박스) |
| 비교 항목 | 현업이 준 AS-IS, TO-BE 차이 목록 | 조회조건 Model/Nickname, Sum 위치, 4열 2행, 수정 모드, 엑셀 단축키, 메뉴 구성 |
| 만들 문서 | 전체본, 요약본 | 전체본 16쪽 + 요약본 3쪽 |

## 2. 순서

1. AS-IS 캡처를 찾음. Doc/asislive/<화면ID>/run_*/shots/<화면ID>_01_load.png, _02_find.png
2. TO-BE 근거를 공통 소스에서 확인함
   - 그리드 우클릭 메뉴: nscm-fe/packages/shared/src/components/organisms/data-grid/gridContextMenu.ts
   - 단축키, 권한별 버튼: nscm-fe/packages/shared/src/components/organisms/sub-title/SubTitle.tsx
   - 저장 권한 없을 때 그리드 잠김: data-grid/DataGrid.tsx(lacksSaveAuth)
   - 조회조건 4열 2행, 펼치기 버튼: search-area/SearchArea.tsx
   - 공통 버튼 설명 원문: Doc/UserManual/DM/content/_COMMON.json
3. FE 서버를 띄움. nscm-fe/apps/web 에서 node_modules\.bin\vite.cmd --port 5173 --host 127.0.0.1 을 PowerShell Start-Process 로 분리 실행함. BE 8080 은 실행 중인지만 확인함
4. TO-BE 캡처: node tools/Docs/uat_guide/capture.js Doc/UAT_화면변경안내/captures
   - 로그인 계정 minyonglee1, 브라우저 = 설치된 Chrome(channel chrome)
   - Home 공지 팝업은 오른쪽 위 × 로 닫음
   - 화면 하단 "Wijmo Evaluation Version" 표시는 캡처 전에 숨김
   - 쉼표 조회는 결과 행이 나올 때까지 최대 5분 기다림(2026-12-08 SSP0046 96.0초)
   - 다른 화면은 capture2.js 를 복사해 메뉴 이름만 바꿔 씀
5. 캡처가 끝나면 FE 서버를 taskkill /T 로 끔
6. 번호 표시: python tools/Docs/uat_guide/annotate.py Doc/UAT_화면변경안내 Doc/UAT_화면변경안내/annotated. 번호 위치가 글자를 가리면 좌표만 고쳐 다시 실행함
7. Word 생성
   - 전체본: node tools/Docs/uat_guide/build_doc.js <annotated 폴더> <docx>
   - 요약본: node tools/Docs/uat_guide/build_short.js <annotated 폴더> <docx>
   - docx 패키지는 tools/Docs/uat_guide/node_modules 에 있음
8. 문장 검사: docx 본문 글을 md 로 뽑아 python tools/Docs/doc_style.py 로 위반 0 확인
9. Word(PowerShell COM)로 열어 목차를 갱신하고 저장한 뒤 PDF 로 바꿔 쪽 수와 배치를 봄. 요약본은 3쪽 이하
10. 사용자가 파일을 Word 로 열어 두었으면 덮어쓰지 않고 _r2 를 붙여 새 이름으로 저장함

## 3. 문서 구성

| 문서 | 구성 |
|---|---|
| 전체본 | 표지(자료명, 부제, 작성처, 작성일, 기준 화면, 캡처 기준), 목차, 1 비교표, 2 TO-BE 화면 구성(번호 설명), 3 단축키 대조표, 4 항목별 상세(그림), 5 UAT 예상 문의 |
| 요약본 | 1쪽 바뀐 점 표, 2쪽 화면 그림 + 바뀐 단축키, 3쪽 화면 번호 설명 |

- 자료명 = NSCM 사용설명서, 부제 = <업무 영역> (AS-IS VS TO-BE), 작성 = <업무 영역>
- 2026-12-08 사용자 지시: 전체본에서 확인 필요 항목 장 뺌, 요약본에서 UAT 예상 문의 뺌

## 4. 확인한 사실(2026-12-08)

- Model/Nickname 에 "AMFMCC727-A1,E782-0K0" 입력 시 Model 3개 24행 조회. AMFMCC727-A1-021 처럼 입력값을 포함하는 Model 도 조회됨
- 엑셀 단축키 AS-IS F12 → TO-BE F2, 수정 모드 F2(Edit) 없음
- SSP0046 우클릭 메뉴에 Save Layout 등 레이아웃 항목 없음
