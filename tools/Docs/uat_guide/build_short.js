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
  margins: { top: opt.size && opt.size < 18 ? 25 : 60, bottom: opt.size && opt.size < 18 ? 25 : 60, left: 100, right: 100 },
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

// ---------------------------------------------------------------- 내용(요약본 2~3쪽)
const children = [];
const small = (rowsW, head, rows, center = []) => new Table({
  width: { size: rowsW.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: rowsW,
  rows: [
    new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, rowsW[i], { head: true, center: true, size: 17 })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, rowsW[i], { center: center.includes(i), size: 17 })) })),
  ],
});

// 1쪽: 제목 + 비교표
children.push(
  new Paragraph({ spacing: { before: 0, after: 40 }, children: [new TextRun({ text: 'NSCM 사용설명서', font: FONT, size: 40, bold: true, color: '1F3864' })] }),
  new Paragraph({ spacing: { before: 0, after: 80 }, children: [new TextRun({ text: 'SSP (AS-IS VS TO-BE) 요약', font: FONT, size: 26, color: '2E74B5' })] }),
  p('작성 SSP  |  2026-12-08  |  UAT 테스터 안내용  |  기준 화면 SSP0046 SSP Request(Auto&ESS), SSP0021 SSP Plan(Auto & ESS)', { size: 17, color: '555555' }),
);
children.push(h2('1. 바뀐 점'));
children.push(small([500, 2300, 4300, 7578], ['No', '구분', 'AS-IS', 'TO-BE'], [
  ['1', '조회조건 Model, Nickname', 'Model 칸에 Model 입력', 'Model/Nickname 칸 1개에 Model 또는 Nickname 입력. 쉼표(,)로 값 2개 이상 입력(예: AMFMCC727-A1,E782-0K0). 입력값을 포함하는 Model 도 조회됨'],
  ['2', '조회용 체크박스(Sum)', '조회조건 영역 Bucket 오른쪽(SSP0021)', '그리드 위 건수 줄 왼쪽(공통 영역)'],
  ['3', '조회조건 배치', '화면마다 열, 행 수가 다름', '4열 2행. 8개를 넘는 조건(SSP0046 Bucket)은 Search(F5) 오른쪽 펼치기 버튼을 눌러야 보임'],
  ['4', '수정 모드', 'F2(Edit)로 수정 모드에 들어간 뒤 수정', '수정 모드 없음. 저장 권한이 있으면 화면을 열 때부터 수정 가능. 권한이 없으면 그리드가 잠기고 Insert, Delete, Save 버튼이 보이지 않음'],
  ['5', '엑셀 다운로드', 'F12(Excel)', 'F2 또는 Excel(F2) 버튼. 그리드 우클릭 Export, Export with Colors'],
  ['6', '메뉴 구성', '상단 메뉴 9개 + 아이콘 버튼 + 왼쪽 My Info, My Menu, Favorite', '상단 메뉴 6개(Demand, Supply, Shipping, Report, Authority, Admin). 누르면 왼쪽에 하위 메뉴 트리. Shipping Master 는 Shipping 아래'],
  ['7', '조회조건 영역 숨기기', 'F11(Hide)', '화면 오른쪽 위 Search Area 스위치'],
  ['8', '조회조건 이름(SSP0046)', 'Project, Plant Site, Model', 'PJT, From Site, Model/Nickname'],
  ['9', '그리드 우클릭 메뉴', '-', '컬럼 제목: Pin Column, Filter, Sort, Autosize, Hide Column, Unhide All Columns\n셀: Copy, Copy with Headers, Export, Export with Colors'],
  ['10', '화면 탭', '화면 탭, × 닫기', '화면 탭, × 닫기, Close others, Close All'],
], [0]));
// 2쪽: TO-BE 화면
children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, children: [new TextRun({ text: '2. TO-BE 화면 구성(SSP0046)' })] }));
children.push(img('T01_ssp0046_overview.png', 690));
children.push(caption('Model/Nickname 에 "AMFMCC727-A1,E782-0K0" 입력 후 조회한 화면'));
children.push(h2('3. 단축키'));
children.push(small([900, 2400, 2400, 8978], ['키', 'AS-IS', 'TO-BE', '비고'], [
  ['F2', 'Edit(수정 모드)', 'Excel 다운로드', '그리드에 커서가 있을 때 동작'],
  ['F5', 'Find', 'Search', '조회. 브라우저 새로고침은 하지 않음'],
  ['F11', 'Hide', '없음', 'Search Area 스위치 사용'],
  ['F12', 'Excel', '없음', 'F2 사용'],
], [0]));
children.push(p('F3, F4, F6~F10 은 AS-IS 와 같음. 버튼 이름 옆에 단축키를 표시함(예: Save(F7))', { size: 17 }));


// 3쪽: 번호 설명 + 예상 문의
const items = [
  ['1', '상단 메뉴', '누르면 왼쪽 메뉴 트리가 바뀜'],
  ['2', '왼쪽 메뉴 트리', '+ 펼침, − 접음'],
  ['3', '화면 탭', '연 화면이 탭으로 쌓임'],
  ['4', 'Close others, Close All', '지금 탭만 남김, 열린 탭 닫음'],
  ['5', '즐겨찾기(별)', 'Home 화면 Favorite Screens 에 등록'],
  ['6', '메뉴 경로', '상단 메뉴 > 하위 메뉴 > 화면'],
  ['7', 'Search Area, 전체 화면', '조회조건 접기, 화면 키우기'],
  ['8', '조회조건 영역', '4열 2행. 빨간 * 는 필수'],
  ['9', 'Model/Nickname', '쉼표로 값 2개 이상 입력'],
  ['10', '펼치기 버튼', '9번째 조건부터 펼침, 접음'],
  ['11', 'Search(F5)', '조회'],
  ['12', '총 건수', 'Filter 를 걸면 걸린 행 수'],
  ['13', 'Column Setting, Measure', 'SSP0046 전용 버튼'],
  ['14', '공통 버튼', 'Insert(F8) ~ Reset Condition(F10)'],
  ['15', 'Excel(F2)', 'Excel 다운로드(AS-IS F12)'],
  ['16', '시트 탭', 'Pack Biz, Cell Biz'],
  ['17', 'Sum 행', '그리드 맨 아래 합계'],
  ['18', '언어 선택', 'KOR 등 표시 언어'],
];
const half = [];
for (let i = 0; i < 9; i++) half.push([...items[i], ...items[i + 9]]);
children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, children: [new TextRun({ text: '4. 화면 번호 설명' })] }));
children.push(small([600, 2300, 4439, 600, 2300, 4439], ['번호', '영역', '설명', '번호', '영역', '설명'], half, [0, 3]));

// ---------------------------------------------------------------- 문서
const doc = new Document({
  creator: 'SSP', title: 'NSCM 사용설명서', subject: 'SSP (AS-IS VS TO-BE) 요약',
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
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'NSCM 사용설명서  SSP (AS-IS VS TO-BE) 요약  작성: SSP', font: FONT, size: 16, color: '808080' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '808080' })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('written', OUT, b.length); });
