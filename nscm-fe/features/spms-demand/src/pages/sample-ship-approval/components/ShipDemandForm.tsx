import { useTranslation } from 'react-i18next';

import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { LBL } from '../sample-ship-approval.constants';
import type { ShipInfoRow } from '../sample-ship-approval.types';

import styles from './ShipForm.module.scss';

// ⭐ SDM3010 [3. 샘플 요청정보] 상단 — 출하품의_20261027.xlsx [변경] 시트 고정 레이아웃 표 1행 (조회 전용).
//   프로젝트 명 / Nickname / SOP 생산지 / SOP 일정 (approval mid 커서 단건, SDM2050/2060 [3.] 1행과 같은 컬럼)
//   출하 정보(수량·포장·운송·출하처·출하일정·유/무상·비고)는 관리 No. 별이라 하단 그리드(ShipInfoGrid)가 편집한다.

interface Props {
  info?: ShipInfoRow;
}

export const ShipDemandForm = ({ info }: Props) => {
  const { t } = useTranslation();
  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th className={styles.label}>{t(LBL.PROJECT_NAME, '_프로젝트 명')}</th>
          <td className={styles.value}>{toText(info?.DPJT_NAME)}</td>
          <th className={styles.label}>{t(LBL.NICK_NAME, '_Nickname')}</th>
          <td className={styles.value}>{toText(info?.NICK_NAME)}</td>
          <th className={styles.label}>{t(LBL.SOP_PLANT, '_SOP 생산지')}</th>
          <td className={styles.value}>
            {toText(info?.SOP_PLANT_NAME) || toText(info?.SOP_PLANT_ID)}
          </td>
          <th className={styles.label}>{t(LBL.SOP_DATE, '_SOP 일정')}</th>
          <td className={styles.value}>{toDisplayDate(info?.SOP_DATE)}</td>
        </tr>
      </tbody>
    </table>
  );
};
