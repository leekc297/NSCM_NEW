// SPMS 각주(ⓘ 툴팁) 정의 타입 — 화면별 정의는 footnotes.ts 한 곳에 모은다.

/** 각주 문구 — 화면에서는 t(id, fallback) 로 그린다. 미채번은 'LBL_TBD_*' 플레이스홀더 (fallback 이 그대로 보인다) */
export interface FootnoteText {
  id: string;
  fallback: string;
}

/** 그리드 본문 셀 각주 — binding 칸 중 match(row) 가 true 인 행에만 ⓘ 를 단다 */
export interface GridCellFootnote {
  binding: string;
  match: (row: Record<string, unknown>) => boolean;
  note: FootnoteText;
}

/** 그리드 하나의 각주 묶음 — headers = 컬럼 헤더(binding → 문구), cells = 본문 셀 */
export interface GridFootnoteSet {
  headers?: Readonly<Record<string, FootnoteText>>;
  cells?: readonly GridCellFootnote[];
}
