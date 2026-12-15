import { toText } from '../../lib/call-proc';

import type { FootnoteText, GridFootnoteSet } from './footnote.types';

// ⭐ SPMS 각주 정의 — 원천 = C:\NSCM\261026_SPMS 각주 정의 1.pptx (2026-10-28)
//   각주 추가 방법:
//     ① 이 파일에 문구를 한 줄 추가한다 (헤더 = binding 키, 본문 셀 = binding + 행 판정 match)
//     ② 그 그리드에 <GridFootnotes grid={gridControl} footnotes={…} /> 가 아직 없으면 한 줄 붙인다
//     ③ 그리드 밖 라벨이면 라벨 옆에 <Footnote note={…} /> 를 둔다 (영역 밑 문단이면 <FootnoteGuide note={…} />)
//   동작: ⓘ hover = 미리보기, ⓘ 클릭 = 고정(바깥 클릭까지 유지) — useFootnoteTooltip
//   binding 은 admin 메타 colNm(= 커서 컬럼명) 그대로. 문구 ID 는 미채번 'LBL_TBD_FN_*' (채번은 사용자).

/** SDM2010 생산요청 — [2. 샘플 수요 등록] 그리드 헤더 */
export const SDM2010_DEMAND_FOOTNOTES: GridFootnoteSet = {
  headers: {
    REQ_QTY: { id: 'LBL01207', fallback: '_코팅의 경우 표준폭 기준으로 작성' },
    ITEM_ID: { id: 'LBL01210', fallback: '_미정일 경우 TBD로 수기 작성' },
    PRDN_REQ_DTM: {
      id: 'LBL01209',
      fallback: '_해당 요청 공정의 시작일 기준으로 작성',
    },
  },
};

/** SDM2010 생산요청 — [1. 샘플 빌드 등록] 아래 빌드 차수 가이드 (다국어 1개 — 줄바꿈·들여쓰기 공백 그대로 표시) */
export const SDM2010_BUILD_SEQ_GUIDE: FootnoteText = {
  id: 'LBL01206',
  fallback: [
    '_* 빌드 차수 가이드',
    '  1) 변경이 있는 차수 구분  A1, A2, A3',
    '     - 공정 변경 : 공법 / Spec / CTP 변경, 공정 추가',
    '     - 설계 변경 : 조성 / 원부자재 / 셀치수 변경 (설계 관련 BOM, 제품 규격 변경시)',
    '  2) 변경이 없는 차수 구분  A1-1, A1-2, A1-3',
    '  (출처 : GPLM 샘플제작요청 품의 내 빌드 차수 입력 기준)',
  ].join('\n'),
};

/** SDM2020 계획수율 — [2. 수율/Loss 계획 점검] 그리드 헤더 (원천 = sdm2020/261023_수율 양식_업로드양식 변경.xlsx '버전 ⓘ') */
export const SDM2020_YIELD_FOOTNOTES: GridFootnoteSet = {
  headers: {
    YIELD_VER: { id: 'LBL01219', fallback: '_수율 시뮬레이터 최신 버전 기준 입력' },
  },
};

/** SDM2030 생산량 점검 — [4. 샘플별 생산 수량 점검] 그리드 '생산 배치수' 행 (PKG 가 UOM='Batch' 로 내려주는 행) */
export const SDM2030_QTY_FOOTNOTES: GridFootnoteSet = {
  cells: [
    {
      binding: 'OPERATION_NAME',
      match: row => toText(row.UOM).trim().toUpperCase() === 'BATCH',
      note: {
        id: 'LBL01208',
        fallback: '_필요 코팅 In[m] X 전극 로딩[kg/m2] X 코팅폭[m] / 고형분량[kg]',
      },
    },
  ],
};
