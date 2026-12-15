import { Workbook } from '@mescius/wijmo.xlsx';
import { useEffect, useRef, useState } from 'react';

import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomDialog } from '@shared/components';
import { Button, FileUploader, FormItem, Label, ProgressIndicator, TextField } from '@shared/lges';
import { ControlConfirmIcon } from '@shared/lges-icons';
import { useMessageStore } from '@shared/stores';

import { DataGrid } from '../../../lib/grid';
import { LBL, MSG } from '../plan-yield.constants';
import {
  type Cell,
  matchUploadRows,
  parseUploadSheet,
  type UploadColumn,
  type UploadError,
  type UploadUpdate,
} from '../utils/plan-yield.excel';

import styles from './YieldExcelUploadModal.module.scss';

// ⭐ SDM2020 Excel Upload 모달 — DMF0014 FcstUploadModal 의 2-Step UX 를 따른다 (SDM 은 features/demand import 금지 → 로컬).
//   파일 선택 = 즉시 검증 (파일 헤더 = 그리드 컬럼 라벨, 행 = 정보 컬럼 값으로 그리드 행 매칭) → Success/Error/Total +
//   오류행 그리드 → OK = **그리드의 편집 가능 컬럼(선택 / Delta (조정) / 비고)에 값 반영** (저장 아님 — 사용자가 확인 후 [확정]).
//   Error > 0 이면 반영 차단. 파싱·매칭은 FE(wijmo.xlsx Workbook.loadAsync + utils/plan-yield.excel 순수 함수).

interface FileInfo {
  name: string;
  size: number;
  url: string;
  file?: File;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** 그리드 현재 컬럼(보이는 순서) — 파일 헤더 판정 + 편집/정보 구분 */
  getColumns: () => UploadColumn[];
  /** 그리드 현재 행(보이는 순서 — Excel Download 와 같은 순서) — 행 매칭 원천 */
  getRows: () => Cell[];
  /** 검증 통과 값을 그리드에 반영 (EditTracker 경유) — 반영한 셀 수 */
  onApply: (updates: UploadUpdate[]) => number;
}

// 오류행 그리드 컬럼 — 모듈 상수 (lib/grid DataGrid memo 계약: 참조 고정)
const ERROR_COLUMNS: RawFlexGridColumnConfig[] = [
  {
    colNm: 'EXCEL_ROW',
    colLblNm: 'Row',
    colWth: 70,
    horzAlgnCd: 'C',
    visible: true,
    display: true,
    inputTpCd: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
  },
  {
    colNm: 'MESSAGE',
    colLblNm: 'Error',
    colWth: 520,
    horzAlgnCd: 'L',
    visible: true,
    display: true,
    inputTpCd: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
  },
];

// 첫 시트 → 셀 값 행렬 (1행 = 헤더). 빈 행/셀은 undefined. 값은 원시값(문자열/숫자/Date) — 정규화는 순수 함수 몫
const readSheetCells = (file: File): Promise<unknown[][]> =>
  file.arrayBuffer().then(
    buffer =>
      new Promise<unknown[][]>((resolve, reject) => {
        const workbook = new Workbook();
        workbook.loadAsync(
          buffer,
          loaded => {
            const rows = loaded.sheets[0]?.rows ?? [];
            resolve(rows.map(r => (r?.cells ?? []).map(c => c?.value as unknown)));
          },
          reason => reject(reason instanceof Error ? reason : new Error(String(reason)))
        );
      })
  );

const toErrorRows = (errors: UploadError[]): WijmoRowItem[] =>
  errors.map(e => ({ EXCEL_ROW: e.row, MESSAGE: e.message }) as unknown as WijmoRowItem);

export const YieldExcelUploadModal = ({ open, onClose, getColumns, getRows, onApply }: Props) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;

  const [files, setFiles] = useState<FileInfo[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false); // 이중발사 동기 가드 (state 는 리렌더 뒤 반영)
  const [classified, setClassified] = useState(false);
  const [result, setResult] = useState({ success: '', error: '', total: '' });
  const [errorRows, setErrorRows] = useState<WijmoRowItem[]>([]);
  const updatesRef = useRef<UploadUpdate[]>([]);

  const resetResult = () => {
    setClassified(false);
    setResult({ success: '', error: '', total: '' });
    setErrorRows([]);
    updatesRef.current = [];
  };

  const handleClose = () => {
    setFiles([]);
    resetResult();
    onClose();
  };

  const validate = async (file: File) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const columns = getColumns();
      const cells = await readSheetCells(file);
      const parsed = parseUploadSheet(cells, columns);
      if (columns.length === 0 || parsed.missing.length > 0) {
        void setAlert({
          type: 'alert',
          content: `${t(MSG.UPLOAD_HEADER_MISSING, '_필수 컬럼이 없습니다.')} (${parsed.missing.join(', ')})`,
        });
        return;
      }
      const matched = matchUploadRows(parsed.records, getRows(), columns);
      updatesRef.current = matched.updates;
      setResult({
        success: String(matched.matched),
        error: String(matched.errors.length),
        total: String(matched.total),
      });
      setErrorRows(toErrorRows(matched.errors));
      setClassified(true);
      void setToast({
        message: t(
          MSG.UPLOAD_VALIDATED,
          '_검증이 끝났습니다. 결과 확인 후 OK 를 누르면 그리드에 반영됩니다.'
        ),
        type: 'default',
      });
    } catch (e) {
      void setAlert({
        type: 'alert',
        content:
          e instanceof Error ? e.message : t(MSG.PROCESS_ERROR, '_처리 중 오류가 발생했습니다.'),
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  // 파일 선택 = 즉시 검증 (Upload 버튼 없음 — FcstUploadModal 2-Step 동일)
  useEffect(() => {
    const file = files[0]?.file;
    if (!open || !file || classified || busyRef.current) return;
    void validate(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, open]);

  const handleApply = () => {
    if (busyRef.current) return;
    if (!classified) {
      void setAlert({
        type: 'alert',
        content: t(MSG.UPLOAD_NOT_VALIDATED, '_파일을 먼저 업로드해 검증하세요.'),
      });
      return;
    }
    if (Number(result.error || 0) > 0) {
      void setAlert({
        type: 'alert',
        content: t(
          MSG.UPLOAD_HAS_ERRORS,
          '_오류 행이 있으면 반영할 수 없습니다. 파일을 고쳐 다시 올리세요.'
        ),
      });
      return;
    }
    if (Number(result.total || 0) === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_DATA, '_반영할 데이터가 없습니다.') });
      return;
    }
    if (updatesRef.current.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
      return;
    }
    onApply(updatesRef.current);
    void setToast({
      type: 'success',
      message: t(
        MSG.UPLOAD_APPLIED,
        '_엑셀 값을 그리드에 반영했습니다. [확정]을 누르면 저장됩니다.'
      ),
    });
    handleClose();
  };

  const canApply = classified && !busy && Number(result.error || 0) === 0;

  return (
    <CustomDialog
      size={1000}
      type='modaless'
      position='basic'
      open={open}
      handleClose={handleClose}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t(LBL.EXCEL_UPLOAD, '_Excel Upload')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.contentWrap}>
          <ProgressIndicator
            shape='circular'
            apprearance='infinite'
            open={busy}
            placement='parent'
          />
          <div className={styles.inputContainer}>
            <FormItem
              label={t(LBL.EXCEL_FILE, '_Excel File')}
              labelAlign='right'
              render={() => (
                <div className={styles.uploadFile}>
                  <FileUploader
                    placeholder=''
                    acceptFiles={['.xlsx', '.xls']}
                    selectedFiles={files}
                    onFileChange={value => {
                      setFiles(value);
                      resetResult(); // 파일 교체 = 재검증
                    }}
                    containerBoxProps={{ width: '480px' }}
                  />
                </div>
              )}
            />
            <div className={styles.buttonGroup}>
              <Button
                iconComponent={<ControlConfirmIcon size='default' />}
                priority='normal'
                disabled={!canApply}
                onClick={handleApply}
              >
                {t(LBL.OK, '_OK')}
              </Button>
              <Button priority='normal' appearance='outlined' onClick={handleClose}>
                {t(LBL.CANCEL, '_Cancel')}
              </Button>
            </div>
          </div>
          <Label
            labelText={t(LBL.UPLOAD_RESULT, '_Upload Result')}
            sx={{ lineHeight: '150%', fontSize: '14px', marginBottom: '10px' }}
          />
          <div className={styles.statusContainer}>
            <FormItem
              label={t(LBL.SUCCESS, '_Success')}
              labelAlign='left'
              render={() => (
                <TextField className={styles.statusInput} value={result.success} fullWidth />
              )}
              sx={{ marginLeft: '8px' }}
            />
            <FormItem
              label={t(LBL.ERROR, '_Error')}
              labelAlign='left'
              render={() => (
                <TextField className={styles.statusInput} value={result.error} fullWidth />
              )}
              sx={{ marginLeft: '8px' }}
            />
            <FormItem
              label={t(LBL.TOTAL, '_Total')}
              labelAlign='left'
              render={() => (
                <TextField className={styles.statusInput} value={result.total} fullWidth />
              )}
              sx={{ marginLeft: '8px' }}
            />
          </div>
          <Label
            labelText={t(LBL.ERROR_DETAIL, '_Error Detail')}
            sx={{ lineHeight: '150%', fontSize: '14px', marginBottom: '10px' }}
          />
          <div className={styles.errorGridWrap}>
            <DataGrid
              isReadOnly
              excludeFromDirtyCheck
              staticColumns={ERROR_COLUMNS}
              itemsSource={errorRows}
            />
          </div>
        </div>
      }
    />
  );
};
