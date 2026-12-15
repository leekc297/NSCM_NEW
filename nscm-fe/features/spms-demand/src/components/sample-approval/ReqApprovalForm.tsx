import { type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';

import { ApprovalFileBox } from './ApprovalFileBox';
import { ReadonlyMetaGrid } from './ReadonlyMetaGrid';
import styles from './ReqApprovalForm.module.scss';
import { APPROVAL_LBL as LBL, type SampleApprovalMenuId } from './sampleApproval.constants';
import type { ApprovalUserRow, ReqApprovalDraft, ReqApprovalRow } from './sampleApproval.types';

// ⭐ SDM 샘플 품의 공용 [결재의뢰] (SDM2050 [4.] / SDM2060 [6.]) — 설계서 [품의대상 GRID] 시트 결재의뢰 고정 레이아웃 표.
//   제목 / 작성자 / 작성일 / 내용(여러 줄) = approval down 커서 단건 + 결재자 정보 / 통보자 정보 = approver / notifier 커서 그리드.
//   제목·내용은 편집 초안(ReqApprovalDraft) — 임시저장·결재요청 SP IN P_APPR_TITLE / P_FORM_EDITOR_DATA 로 보낸다
//   (sampleApproval.api ApprovalKeyPayload).
//   결재자·통보자 그리드는 admin 메타('Approval User List' — 두 커서가 같은 시트명) 100% 주도, 조회 전용.
//   결재자·통보자 변경은 [결재자지정]/[통보자지정] 팝업 저장 → 페이지 재조회로 반영된다.
//   첨부파일 = ApprovalFileBox — BE /approval-file 로 바로 업로드·삭제 (임시저장과 별개, 서버 품의 행이 있는 작성중 품의만) — 결재요청 때 전자결재 링크로 나간다.

interface Props {
  /** 첨부 API 메뉴 — 화면 메뉴의 approval 시트 SEARCH / SAVE 권한으로 호출 */
  menuId: SampleApprovalMenuId;
  req?: ReqApprovalRow;
  draft: ReqApprovalDraft;
  onDraftChange: (patch: Partial<ReqApprovalDraft>) => void;
  approverRows: ApprovalUserRow[];
  notifierRows: ApprovalUserRow[];
  /** 'Approval User List' 메타 — 결재자/통보자 그리드 공용 */
  staticColumns?: RawFlexGridColumnConfig[];
  /** 'Approval File List' 메타 — 첨부파일 목록 그리드 */
  fileColumns?: RawFlexGridColumnConfig[];
  /** 편집 권한 — 없으면 제목·내용 잠금 */
  canEdit: boolean;
}

export const ReqApprovalForm = ({
  menuId,
  req,
  draft,
  onDraftChange,
  approverRows,
  notifierRows,
  staticColumns,
  fileColumns,
  canEdit,
}: Props) => {
  const editing = !!req && canEdit;
  // ⚠ 입력칸이 있는 셀은 **항상** position:relative(.inputCell) — 편집 여부는 배경색(.editable)만 바꾼다.
  //   relative 를 편집 때만 붙이면 absolute 입력칸이 화면 전체로 늘어나 투명하게 덮어 클릭을 전부 삼킨다 (2026-09-22 실사고)
  const inputCell = `${styles.value} ${styles.inputCell} ${editing ? styles.editable : ''}`;
  const { t } = useTranslation();
  // 첨부 = 서버 품의 행(req) 기준. 신규품의 임시 행(TEMP Key)은 req 가 없어 첨부 불가
  const aprId = toText(req?.APR_ID).trim();

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th className={styles.label}>{t(LBL.APR_TITLE, '_제목')}</th>
          <td className={inputCell} colSpan={3}>
            <input
              className={styles.editInput}
              value={draft.aprTitNm}
              disabled={!editing}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onDraftChange({ aprTitNm: event.target.value })
              }
            />
          </td>
          <th className={styles.label}>{t(LBL.WRITER, '_작성자')}</th>
          <td className={styles.value}>{toText(req?.WRT_USER_NM)}</td>
          <th className={styles.label}>{t(LBL.WRITE_DATE, '_작성일')}</th>
          <td className={styles.value}>{toDisplayDate(req?.WRT_DTM)}</td>
        </tr>
        <tr>
          <th className={`${styles.label} ${styles.tallLabel}`}>{t(LBL.CONTENT, '_내용')}</th>
          <td className={`${inputCell} ${styles.contentCell}`} colSpan={7}>
            <textarea
              className={`${styles.editInput} ${styles.contentInput}`}
              rows={9}
              value={draft.ctn}
              disabled={!editing}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                onDraftChange({ ctn: event.target.value })
              }
            />
          </td>
        </tr>
        <tr>
          <th className={styles.label}>{t(LBL.ATTACH_FILE, '_첨부파일')}</th>
          <td className={`${styles.value} ${styles.attachCell}`} colSpan={7}>
            <ApprovalFileBox
              menuId={menuId}
              aprId={aprId}
              editing={editing}
              staticColumns={fileColumns}
            />
          </td>
        </tr>
        <tr>
          <th className={`${styles.label} ${styles.tallLabel}`}>
            {t(LBL.APPROVER_INFO, '_결재자 정보')}
          </th>
          <td className={`${styles.value} ${styles.gridCell}`} colSpan={7}>
            <div className={styles.gridBox}>
              <ReadonlyMetaGrid
                rows={approverRows}
                staticColumns={staticColumns}
                className={styles.userGrid}
              />
            </div>
          </td>
        </tr>
        <tr>
          <th className={`${styles.label} ${styles.tallLabel}`}>
            {t(LBL.NOTIFIER_INFO, '_통보자 정보')}
          </th>
          <td className={`${styles.value} ${styles.gridCell}`} colSpan={7}>
            <div className={styles.gridBox}>
              <ReadonlyMetaGrid
                rows={notifierRows}
                staticColumns={staticColumns}
                className={styles.userGrid}
              />
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  );
};
