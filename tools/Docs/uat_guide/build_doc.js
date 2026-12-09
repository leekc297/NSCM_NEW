// NSCM 사용설명서 SSP (AS-IS VS TO-BE) Word 문서 생성
// 실행: node build_doc.js <annotated 폴더> <출력 docx>
const fs = require('fs');
const path = require('path');
const sizeOf = (p) => { const b = fs.readFileSync(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, HeadingLevel,
  AlignmentType, WidthType, ShadingType, BorderStyle, PageOrientation, LevelFormat, Footer, Header,
  PageNumber, TableOfContents, PageBreak,
} = require('docx');

const IMG = process.argv[2];
const OUT = process.argv[3];
const FONT = '맑은 고딕';
const PAGE_W = 16838, PAGE_H = 11906, MARGIN = 1080;
const CW = PAGE_W - MARGIN * 2; // 14678
const MAX_PX = Math.floor(CW / 1440 * 96) - 4;

const border = { style: BorderStyle.SINGLE, size: 4, color: 'A6A6A6' };
const borders = { top: border, bottom: border, left: border, right: border };

const p = (text, opt = {}) => new Paragraph({
  spacing: { before: 40, after: 80 }, ...opt.para,
  children: [new TextRun({ text, font: FONT, size: opt.size || 20, bold: opt.bold, color: opt.color })],
});
const bullet = (text, level = 0) => new Paragraph({
  numbering: { reference: 'bul', level }, spacing: { before: 20, after: 40 },
  children: [new TextRun({ text, font: FONT, size: 20 })],
});
const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text })] });
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text })] });
const caption = (text) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 40, after: 200 },
  children: [new TextRun({ text, font: FONT, size: 18, color: '555555' })],
});
const img = (file, maxPx = MAX_PX) => {
  const f = path.join(IMG, file);
  const { w, h } = sizeOf(f);
  const scale = Math.min(1, maxPx / w);
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 80, after: 40 },
    children: [new ImageRun({ type: 'png', data: fs.readFileSync(f), transformation: { width: Math.round(w * scale), height: Math.round(h * scale) } })],
  });
};

const cell = (text, width, opt = {}) => new TableCell({
  borders, width: { size: width, type: WidthType.DXA },
  shading: opt.head ? { fill: 'D9E2F3', type: ShadingType.CLEAR, color: 'auto' } : (opt.fill ? { fill: opt.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined),
  margins: { top: 60, bottom: 60, left: 100, right: 100 },
  children: String(text).split('\n').map(t => new Paragraph({
    alignment: opt.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    children: [new TextRun({ text: t, font: FONT, size: opt.size || 18, bold: !!opt.head })],
  })),
});
const table = (widths, head, rows, opt = {}) => new Table({
  width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
  columnWidths: widths,
  rows: [
    new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, widths[i], { head: true, center: true })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, widths[i], { center: opt.centerCols && opt.centerCols.includes(i) })) })),
  ],
});

// ---------------------------------------------------------------- 내용
const children = [];

// 표지
children.push(
  new Paragraph({ spacing: { before: 2200, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'NSCM 사용설명서', font: FONT, size: 64, bold: true, color: '1F3864' })] }),
  new Paragraph({ spacing: { before: 0, after: 1200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'SSP (AS-IS VS TO-BE)', font: FONT, size: 40, color: '2E74B5' })] }),
);
const infoW = [3000, 8000];
children.push(new Table({
  alignment: AlignmentType.CENTER,
  width: { size: 11000, type: WidthType.DXA }, columnWidths: infoW,
  rows: [
    ['작성', 'SSP'],
    ['작성일', '2026-12-08'],
    ['용도', 'UAT 테스터 문의 사전 안내(화면 레이아웃, 조작 방법 변경)'],
    ['기준 화면', 'SSP0046 SSP Request(Auto&ESS), SSP0021 SSP Plan(Auto & ESS)'],
    ['캡처 기준', 'TO-BE 개발 환경 2026-12-08 캡처, AS-IS 개발 환경 2026-12-03(SSP0046), 2026-11-12(SSP0021) 캡처'],
  ].map(r => new TableRow({ children: [cell(r[0], infoW[0], { head: true, center: true, size: 20 }), cell(r[1], infoW[1], { size: 20 })] })),
}));
children.push(new Paragraph({ children: [new PageBreak()] }));

// 목차
children.push(h1('목차'));
children.push(new TableOfContents('목차', { hyperlink: true, headingStyleRange: '1-2' }));
children.push(p('목차가 비어 있으면 Word 에서 목차 영역을 오른쪽 클릭한 뒤 필드 업데이트를 누름', { size: 18, color: '808080' }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// 1. 비교표
children.push(h1('1. AS-IS VS TO-BE 비교표'));
const cw1 = [600, 2000, 4300, 5978, 1800];
children.push(table(cw1, ['No', '구분', 'AS-IS', 'TO-BE', '그림'], [
  ['1', '조회조건 Model, Nickname', 'Model 칸에 Model 입력(SSP0046, SSP0021)', 'Model/Nickname 칸 1개에 Model 또는 Nickname 입력\n쉼표(,)로 값 2개 이상을 한 번에 입력\n입력값을 포함하는 Model 도 조회됨', '그림 4'],
  ['2', '조회용 체크박스(Sum)', '조회조건 영역 Bucket 오른쪽에 있음(SSP0021)', '그리드 위 건수 줄 왼쪽(공통 영역)으로 옮김', '그림 5, 6'],
  ['3', '조회조건 배치', '화면마다 열, 행 수가 다름\nSSP0046 조회조건 9개를 3행으로 배치', '4열 2행으로 배치\n8개를 넘는 조건은 Search(F5) 오른쪽 펼치기 버튼을 눌러야 보임', '그림 2, 3'],
  ['4', '수정 모드', 'F2(Edit)로 수정 모드에 들어간 뒤 행 추가, 수정', '수정 모드 없음\n저장 권한이 있으면 화면을 열 때부터 수정 가능\n저장 권한이 없으면 그리드가 잠기고 Insert, Delete, Save 버튼이 보이지 않음', '4.4'],
  ['5', '엑셀 다운로드', 'F12(Excel)', 'F2 또는 툴바 Excel(F2) 버튼\n그리드 우클릭 Export, Export with Colors', '그림 1, 8'],
  ['6', '메뉴 구성', '상단 메뉴 9개(Master, Demand, Supply, Factory, Shipping, Report, Authority, Admin, Spread)\n상단 아이콘 버튼(Demand Master 등)\n왼쪽 My Info, My Menu, Favorite', '상단 메뉴 6개(Demand, Supply, Shipping, Report, Authority, Admin)\n상단 메뉴를 누르면 왼쪽에 하위 메뉴 트리 표시\n즐겨찾기 = 화면 제목 앞 별', '그림 9, 10'],
  ['7', '조회조건 이름', 'SSP0046: Project, Plant Site, Model', 'SSP0046: PJT, From Site, Model/Nickname', '그림 2'],
  ['8', '조회조건 영역 숨기기', 'F11(Hide)', '화면 오른쪽 위 Search Area 스위치\nF11 단축키 없음', '그림 1'],
  ['9', '매뉴얼', 'F1(Manual)', '툴바에 Manual 버튼 없음\nF1 키 동작 미확인', '-'],
  ['10', '그리드 우클릭 메뉴', '미확인', '컬럼 제목 우클릭: 고정, 필터, 정렬, 폭 맞춤, 컬럼 숨기기\n셀 우클릭: 복사, 제목 포함 복사, Export', '그림 7, 8'],
  ['11', '화면 탭', '화면 탭, × 닫기', '화면 탭, × 닫기, Close others, Close All', '그림 1'],
  ['12', '메뉴 경로, 전체 화면', '없음', '화면 제목 오른쪽에 메뉴 경로, 전체 화면 버튼', '그림 1'],
  ['13', '조회 건수', '하단 상태줄에 조회 시간 표시(DB, UI 초)', '그리드 위 "총 N 건" 표시\nFilter 를 걸면 걸린 행 수로 바뀜', '그림 1'],
  ['14', '화면별 버튼(SSP0046)', 'Model 돋보기 오른쪽 Measure 버튼', '툴바 왼쪽 Column Setting, Measure 버튼', '그림 1'],
  ['15', '언어', '미확인', '오른쪽 위 KOR 선택', '그림 1'],
], { centerCols: [0, 4] }));

// 2. 화면 설명
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(h1('2. TO-BE 화면 구성'));
children.push(img('T01_ssp0046_overview.png'));
children.push(caption('그림 1. SSP0046 SSP Request(Auto&ESS) TO-BE 화면(Model/Nickname 쉼표 조회 결과)'));
const cw2 = [700, 3200, 10778];
children.push(table(cw2, ['번호', '영역', '설명'], [
  ['1', '상단 메뉴', 'Demand, Supply, Shipping, Report, Authority, Admin 중 선택. 누르면 왼쪽 메뉴 트리가 바뀜'],
  ['2', '왼쪽 메뉴 트리', '+ 로 펼치고 − 로 접음. 화면 이름을 누르면 화면이 열림'],
  ['3', '화면 탭', '연 화면이 탭으로 쌓임. 탭 이름 옆 × 로 닫음'],
  ['4', 'Close others, Close All', 'Close others 는 지금 탭만 남기고 닫음. Close All 은 열린 탭을 전부 닫음'],
  ['5', '즐겨찾기(별)', '누르면 즐겨찾기에 등록되고 Home 화면 Favorite Screens 에 표시됨. 다시 누르면 해제됨'],
  ['6', '메뉴 경로', 'Shipping > Shipping Schedule > 화면 이름 순으로 표시'],
  ['7', 'Search Area 스위치, 전체 화면', '스위치를 끄면 조회조건 영역이 접혀 그리드가 넓어짐. 오른쪽 아이콘은 화면을 전체 화면으로 키움(AS-IS F11 Hide 대응)'],
  ['8', '조회조건 영역', '4열 2행 배치. 제목 앞 빨간 * 는 필수 입력'],
  ['9', 'Model/Nickname', 'Model, Nickname 을 한 칸에 입력. 쉼표(,)로 값 2개 이상 입력. 돋보기는 Model 선택 팝업'],
  ['10', '펼치기 버튼', '8개를 넘는 조회조건(SSP0046 은 Bucket)을 펼치고 접음'],
  ['11', 'Search(F5)', '조회. F5 를 눌러도 브라우저 새로고침은 하지 않음'],
  ['12', '총 건수', '조회된 행 수. Filter 를 걸면 걸린 행 수로 바뀜'],
  ['13', 'Column Setting, Measure', 'SSP0046 화면 전용 버튼. 마우스를 올리면 버튼 이름이 표시됨'],
  ['14', '공통 버튼', 'Insert(F8), Delete(F9), Save(F7), Sort(F3), Filter(F4), Condition(F6), Reset Condition(F10)'],
  ['15', 'Excel(F2)', '그리드 내용을 Excel 파일로 내려받음(AS-IS F12)'],
  ['16', '시트 탭', 'Pack Biz, Cell Biz 전환(AS-IS 시트 탭과 같음)'],
  ['17', 'Sum 행', '그리드 맨 아래 합계 행'],
  ['18', '언어 선택', 'KOR 등 화면 표시 언어 선택'],
], { centerCols: [0] }));

// 3. 공통 버튼과 단축키
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(h1('3. 단축키 대조표'));
const cw3 = [1000, 3200, 4200, 6278];
children.push(table(cw3, ['키', 'AS-IS', 'TO-BE', '비고'], [
  ['F1', 'Manual', '미확인', 'TO-BE 툴바에 Manual 버튼 없음'],
  ['F2', 'Edit(수정 모드)', 'Excel 다운로드', 'TO-BE 는 수정 모드 없음. 그리드에 커서가 있을 때 동작'],
  ['F3', 'Sort', 'Sort', '컬럼 제목을 눌러 정렬하는 기능을 켜고 끔'],
  ['F4', 'Filter', 'Filter', '컬럼 제목에 필터 표시를 켜고 끔'],
  ['F5', 'Find', 'Search', '조회. 브라우저 새로고침 안 함. 커서 위치와 무관하게 동작'],
  ['F6', 'Condition', 'Condition', '지금 조회조건을 저장함. 다음에 화면을 열면 저장한 조건이 채워짐'],
  ['F7', 'Save', 'Save', '저장 권한이 없으면 동작하지 않음'],
  ['F8', 'Insert', 'Insert', '커서가 있는 그리드에 빈 행 추가'],
  ['F9', 'Delete', 'Delete', '고른 행을 삭제 대상으로 표시. 고른 행이 없으면 "행이 선택되지 않았습니다." 메시지'],
  ['F10', 'Reset Condition', 'Reset Condition', '저장해 둔 조회조건만 지움. 지금 화면에 입력한 조건은 그대로 둠'],
  ['F11', 'Hide', '없음', '화면 오른쪽 위 Search Area 스위치 사용'],
  ['F12', 'Excel', '없음', 'F2 사용'],
], { centerCols: [0] }));
children.push(p('F2, F3, F4, F7, F8, F9 는 그리드에 커서가 있을 때 동작함. F5, F6, F10 은 커서 위치와 무관하게 동작함', { size: 18 }));

// 4. 항목별 상세
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(h1('4. 항목별 상세'));

children.push(h2('4.1 조회조건 배치와 펼치기'));
children.push(img('A02_search_asis.png'));
children.push(caption('그림 2-1. AS-IS SSP0046 조회조건(9개, 3행)'));
children.push(img('T02_search_folded.png'));
children.push(caption('그림 2. TO-BE SSP0046 조회조건 접힌 상태(4열 2행 = 8개)'));
children.push(img('T03_search_expanded.png'));
children.push(caption('그림 3. 펼치기 버튼을 누른 상태(3행에 Bucket 표시)'));
children.push(bullet('화면을 처음 열면 조회조건 8개(4열 2행)만 보임'));
children.push(bullet('9번째 조건부터는 Search(F5) 오른쪽 펼치기 버튼(그림 2의 2)을 누르면 아래 행에 표시됨. 다시 누르면 접힘'));
children.push(bullet('접힌 조건도 기본값으로 조회에 들어감(SSP0046 Bucket 기본값 Daily)'));

children.push(h2('4.2 Model/Nickname 쉼표 다중 조회'));
children.push(img('T04_comma_search.png'));
children.push(caption('그림 4. Model/Nickname 에 "AMFMCC727-A1,E782-0K0" 입력 후 조회한 결과'));
const cw4 = [700, 3000, 10978];
children.push(table(cw4, ['번호', '항목', '결과(2026-12-08 개발 환경 조회)'], [
  ['1', '입력값', 'AMFMCC727-A1,E782-0K0 (Model 1개, Nickname 1개를 쉼표로 이어 입력)'],
  ['2', 'AMCOME782-A1-0K0', 'Nickname E782-0K0 과 일치해 조회됨'],
  ['3', 'AMFMCC727-A1', 'Model 입력값과 일치해 조회됨'],
  ['4', 'AMFMCC727-A1-021', 'Model 이 입력값 AMFMCC727-A1 을 포함해 함께 조회됨'],
], { centerCols: [0] }));
children.push(bullet('Model 3개, 24행 조회됨(화면 표시 "총 24 건")'));
children.push(bullet('Model 과 Nickname 을 섞어 입력할 수 있음'));
children.push(bullet('특정 Model 1개만 보려면 결과에서 Filter(F4) 또는 컬럼 제목 우클릭 Filter 를 사용'));

children.push(h2('4.3 조회용 체크박스(Sum) 위치'));
children.push(img('A05_sum_asis.png'));
children.push(caption('그림 5. AS-IS SSP0021 Sum 체크박스(조회조건 영역 Bucket 오른쪽)'));
children.push(img('T05_sum_tobe.png'));
children.push(caption('그림 6. TO-BE SSP0021 Sum 체크박스(그리드 위 공통 영역 왼쪽)'));
children.push(bullet('조회조건 영역에서 그리드 위 줄 왼쪽으로 옮김. 체크하면 SUM 컬럼을 표시함'));
children.push(bullet('SSP0046 은 AS-IS 에서 Sum 체크박스가 숨김 처리되어 있어 TO-BE 에도 표시하지 않음'));

children.push(h2('4.4 수정 모드와 권한'));
const cw5 = [3200, 5700, 5778];
children.push(table(cw5, ['구분', 'AS-IS', 'TO-BE'], [
  ['수정 시작', 'F2(Edit)를 눌러 수정 모드에 들어감', '화면을 열면 바로 셀 수정, 행 추가 가능'],
  ['저장 권한 있음', 'F2 뒤 Insert, Delete, Save 사용', 'Insert(F8), Delete(F9), Save(F7) 버튼 표시. 그리드 수정 가능'],
  ['저장 권한 없음', '미확인', 'Insert, Delete, Save 버튼이 보이지 않음. 그리드 전체 잠김(조회, Excel 은 가능)'],
  ['저장하지 않고 조회', '미확인', '저장하지 않은 변경이 있으면 조회 전에 확인 창 표시'],
]));
children.push(bullet('내 권한은 Home 화면 My Authorities 에서 확인함'));
children.push(bullet('저장 권한이 없는 계정 화면은 이번 캡처에 없음. 위 동작은 공통 그리드 소스 기준으로 작성함'));

children.push(h2('4.5 엑셀 다운로드'));
children.push(bullet('툴바 오른쪽 Excel(F2) 버튼 또는 그리드에 커서를 두고 F2'));
children.push(bullet('그리드 셀 우클릭 Export: 그리드 내용을 색 없이 내려받음'));
children.push(bullet('그리드 셀 우클릭 Export with Colors: 화면에 보이는 셀 배경색, 글자색을 유지해 내려받음'));
children.push(bullet('AS-IS F12 는 TO-BE 에서 동작하지 않음'));

children.push(h2('4.6 그리드 우클릭 메뉴'));
children.push(img('T06_ctx_header.png', 620));
children.push(caption('그림 7. 컬럼 제목 우클릭 메뉴(Model 컬럼, 필수 컬럼이라 Hide Column 비활성)'));
children.push(img('T07_ctx_body.png', 620));
children.push(caption('그림 8. 셀 우클릭 메뉴'));
const cw6 = [2000, 3600, 9078];
children.push(table(cw6, ['위치', '메뉴', '동작'], [
  ['컬럼 제목', 'Pin Column', '우클릭한 컬럼까지 왼쪽에 고정. 가로 스크롤해도 고정 컬럼은 보임'],
  ['컬럼 제목', 'Unpin Columns', '고정 해제. 고정한 컬럼이 없으면 비활성'],
  ['컬럼 제목', 'Filter', '그 컬럼 필터 창을 바로 엶'],
  ['컬럼 제목', 'Sort Ascending, Sort Descending', '그 컬럼 기준 오름차순, 내림차순 정렬. 조회 기간에 따라 생기는 일자, 주차 컬럼은 비활성'],
  ['컬럼 제목', 'Autosize This Column, Autosize All Columns', '내용 길이에 맞춰 컬럼 폭 조정(한 컬럼, 전체 컬럼)'],
  ['컬럼 제목', 'Hide Column', '컬럼 숨김. 컬럼 2개 이상을 드래그로 고른 뒤 누르면 함께 숨김. 필수(*) 컬럼과 마지막 1개 컬럼은 숨길 수 없음'],
  ['컬럼 제목', 'Unhide All Columns', '숨긴 컬럼을 다시 표시. 숨긴 컬럼이 없으면 비활성'],
  ['셀', 'Copy', '고른 셀 복사(Ctrl+C 와 같음)'],
  ['셀', 'Copy with Headers (Copy All)', '전체 행을 컬럼 제목과 함께 복사'],
  ['셀', 'Copy with Headers (Line)', '고른 행의 전체 컬럼을 컬럼 제목과 함께 복사'],
  ['셀', 'Export', '그리드 내용을 Excel 로 내려받음'],
  ['셀', 'Export with Colors', '셀 배경색, 글자색을 유지해 Excel 로 내려받음'],
  ['컬럼 제목, 셀', 'Column Settings…, Save Layout, Load Layout, Reset Layout (Default)', '레이아웃 저장 기능을 켠 화면에만 표시. SSP0046 에는 없음'],
]));
children.push(bullet('No 칸, 행 상태 칸, 빈 영역을 우클릭하면 브라우저 기본 메뉴가 뜸'));
children.push(bullet('메뉴는 바깥 클릭, Esc, 마우스 휠로 닫힘'));

children.push(h2('4.7 메뉴 구성'));
children.push(img('A08_menu_asis.png'));
children.push(caption('그림 9. AS-IS 메뉴 구성'));
const cw7 = [700, 3000, 10978];
children.push(table(cw7, ['번호', '영역', '설명'], [
  ['1', '상단 메뉴', 'Master, Demand, Supply, Factory, Shipping, Report, Authority, Admin, Spread'],
  ['2', '아이콘 버튼', '고른 상단 메뉴의 하위 메뉴(Master 는 Demand, Supply, Factory, Shipping Master)'],
  ['3', '단축키 안내', '(F5) Find ~ (F1) Manual 단축키 목록'],
  ['4', '왼쪽 영역', 'My Info(Change Role, Personal Setting, Log Out), My Menu, Favorite'],
], { centerCols: [0] }));
children.push(img('T08_menu_tobe.png'));
children.push(caption('그림 10. TO-BE 메뉴 구성'));
children.push(table(cw7, ['번호', '영역', '설명'], [
  ['1', '상단 메뉴', 'Demand, Supply, Shipping, Report, Authority, Admin'],
  ['2', '왼쪽 메뉴 트리', '고른 상단 메뉴의 하위 메뉴(Shipping 은 Shipping Master, Shipping Schedule)'],
  ['3', 'Home 탭', 'Favorite Screens, Announcements, My Authorities, System Administrators, Logout 버튼'],
  ['4', 'Close others, Close All', '열린 탭 정리'],
], { centerCols: [0] }));
children.push(bullet('AS-IS Master > Shipping Master 는 TO-BE Shipping > Shipping Master 아래에 있음'));
children.push(bullet('단축키 안내 줄은 없고 버튼 이름에 단축키를 붙여 표시함(예: Save(F7))'));
children.push(bullet('Home 화면 공지 팝업은 "오늘 하루 열지 않기" 를 체크하면 그날은 다시 뜨지 않음'));

// 5. 예상 문의
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(h1('5. UAT 예상 문의'));
const cw8 = [700, 5200, 8778];
children.push(table(cw8, ['No', '문의', '답변'], [
  ['1', 'F2 를 눌렀는데 수정 모드로 바뀌지 않음', 'TO-BE 는 수정 모드가 없음. 저장 권한이 있으면 바로 수정됨. F2 는 Excel 다운로드임'],
  ['2', 'F12 를 눌러도 Excel 이 내려받아지지 않음', 'F2 또는 Excel(F2) 버튼을 사용'],
  ['3', '셀이 수정되지 않고 Save 버튼이 없음', '저장 권한이 없는 계정임. Home 화면 My Authorities 에서 권한을 확인하고 권한 담당자에게 요청'],
  ['4', 'Bucket 조건이 보이지 않음', 'Search(F5) 오른쪽 펼치기 버튼을 누름'],
  ['5', 'Nickname 조회 칸이 없음', 'Model/Nickname 칸에 Nickname 을 입력'],
  ['6', 'Model 2개 이상을 한 번에 조회하고 싶음', 'Model/Nickname 칸에 쉼표로 이어 입력(예: AMFMCC727-A1,E782-0K0)'],
  ['7', '입력하지 않은 Model 도 조회됨', '입력값을 포함하는 Model 도 조회됨(AMFMCC727-A1 입력 시 AMFMCC727-A1-021 포함). 결과에서 Filter 로 거름'],
  ['8', 'Sum 체크박스가 조회조건에서 없어짐', '그리드 위 건수 줄 왼쪽으로 옮김(SSP0021)'],
  ['9', '조회조건 영역이 그리드를 가림', '오른쪽 위 Search Area 스위치를 끄거나 전체 화면 버튼을 누름'],
  ['10', '컬럼을 숨기거나 되살리고 싶음', '컬럼 제목 우클릭 Hide Column, Unhide All Columns'],
  ['11', '셀 색까지 Excel 로 받고 싶음', '셀 우클릭 Export with Colors'],
  ['12', '컬럼 제목까지 복사하고 싶음', '셀 우클릭 Copy with Headers (Copy All) 또는 (Line)'],
  ['13', 'F5 를 누르면 화면이 새로고침되는지', '새로고침하지 않고 조회함. 열린 탭과 입력값은 유지됨'],
  ['14', '조회조건을 저장해 두고 싶음', 'Condition(F6)으로 저장. 지우려면 Reset Condition(F10)'],
  ['15', 'Reset Condition(F10)을 눌렀는데 화면 조건이 그대로임', 'F10 은 저장해 둔 조건만 지움. 화면 입력값은 바꾸지 않음(AS-IS 와 같음)'],
  ['16', 'Master 메뉴가 없음', 'Shipping Master 는 Shipping 메뉴 아래에 있음'],
  ['17', 'Project, Plant Site 조회조건이 없음(SSP0046)', 'PJT, From Site 로 이름이 바뀜'],
  ['18', '열린 탭이 많아 정리하고 싶음', 'Close others(지금 탭만 남김), Close All(열린 탭 닫음)'],
], { centerCols: [0] }));

// ---------------------------------------------------------------- 문서
const doc = new Document({
  creator: 'SSP', title: 'NSCM 사용설명서', subject: 'SSP (AS-IS VS TO-BE)',
  styles: {
    default: { document: { run: { font: FONT, size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: '1F3864' }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: '2E74B5' }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: 'bul', levels: [
    { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 260 } } } },
    { level: 1, format: LevelFormat.BULLET, text: '-', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 900, hanging: 260 } } } },
  ] }] },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'NSCM 사용설명서  SSP (AS-IS VS TO-BE)  작성: SSP', font: FONT, size: 16, color: '808080' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '808080' })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('written', OUT, b.length); });
