import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { PROD_OPERATION_DATE_ROW, PROD_OPERATION_TABLE } from '../sample-prod-approval.constants';
import type { ProdOperationRow } from '../sample-prod-approval.types';

import styles from './ProdOperationTable.module.scss';

// ⭐ SDM2060 [4. 샘플 제작 정보] 하단 공정표 — 설계서 [품의대상 GRID] R35~R38 고정 레이아웃 표 (조회 전용).
//   원천 = approval mid2 커서 1행 (P_SDM2060_GET_SAMPLE_PROD_APPROVAL O_CURSOR_MID2 — 관리 No. 마다 1행).
//   커서가 라벨까지 값으로 내린다('공정'/'양극'/'음극'/'PKG'/'모듈'/'팩', '법인', '라인', '생산요청일') → 4행 × 6칸으로 펴서 그대로 쓴다
//   (FE 다국어 라벨 없음). 첫 행·첫 열 = 라벨 칸 스타일. 생산요청일 행은 DATE 원형과 'YYYY.MM.DD'/'-' 문자열이 섞여 와 표시만 맞춘다.
//   행 = [4.] 상단 그리드에서 선택한 관리 No. 의 것 (페이지가 utils findProdOperationRow 로 골라 준다). 없으면 그리지 않는다.

interface Props {
  row?: ProdOperationRow;
}

/** 생산요청일 칸 — 날짜로 읽히면 'YYYY.MM.DD', '-' 등 나머지는 원문 */
const toDateCell = (value: unknown): string => {
  const text = toText(value).trim();
  return text === '' || text === '-' ? text : toDisplayDate(value);
};

export const ProdOperationTable = ({ row }: Props) => {
  if (!row) return null;
  return (
    <table className={styles.table}>
      <tbody>
        {PROD_OPERATION_TABLE.map((bindings, rowIndex) => (
          <tr key={bindings[0]}>
            {bindings.map((binding, colIndex) => {
              const isLabel = rowIndex === 0 || colIndex === 0;
              const text =
                rowIndex === PROD_OPERATION_DATE_ROW && colIndex > 0
                  ? toDateCell(row[binding])
                  : toText(row[binding]);
              return isLabel ? (
                <th key={binding} className={styles.label}>
                  {text}
                </th>
              ) : (
                <td key={binding} className={styles.value}>
                  {text}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
