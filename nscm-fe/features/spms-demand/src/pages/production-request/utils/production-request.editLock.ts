// ⭐ SDM2010 샘플 수요 등록 그리드 — 편집 게이트 순수함수 (beginningEdit/pastingCell 공용 단일 원천).
//   plan-yield.editLock/project-list.editLock 과 동일 관례 — grid.isReadOnly 토글은 wijmo native
//   레벨에서 편집을 막는 값이라 rows 재조회 시점에 되돌아가는 사례가 있었다(조회모드 고착 버그).
//   그 대신 이 화면 권한(isEditable) × 컬럼 축(INPUT_TP_CD 메타) × 행 축(CRUD_TYPE)을 매 편집 시도마다 판정한다.
import { isEditableInputTp } from '../../../lib/grid';

/** 신규행 표식 (CRUD_TYPE) */
const INSERT = 'I';

/**
 * 수요 그리드 셀 편집 게이트 — 프로젝트 쓰기 권한 × 컬럼 메타(INPUT_TP_CD) × 행 CRUD_TYPE.
 *
 * ⭐ 'I' 로 시작하는 INPUT_TP_CD(IM/IO)는 **신규행 전용**이다 — 공용 formatEditableColumns 와 같은 규칙
 *   (@shared dataGridUtils: `_inputEditType.startsWith('I') && crudType === CRUD_TYPE.INSERT`).
 *   생산코드/PIC 를 'IO'(신규행만 팝업 입력)로 등재하면서 이 축이 필요해졌다 — 없으면 조회행의 그 두 칸도
 *   편집색(wj-cell-editable)으로 칠해진다 (2026-09-08, 메타 = sdm2010/sql/01).
 *
 * @param isEditable 프로젝트 쓰기 권한 (부모 isEditable prop)
 * @param inputTpCd  컬럼 메타 INPUT_TP_CD
 * @param crudType   행의 CRUD_TYPE ('I' = 신규행). 미지정이면 기존행으로 본다.
 */
export const isDemandCellEditable = (
  isEditable: boolean,
  inputTpCd: string | undefined,
  crudType?: string
): boolean => {
  if (!isEditable || !isEditableInputTp(inputTpCd)) return false;
  // IM/IO = 신규행에서만 편집. M/O = 행 무관.
  return inputTpCd?.startsWith(INSERT) ? crudType === INSERT : true;
};
