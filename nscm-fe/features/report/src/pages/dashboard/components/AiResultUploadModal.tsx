import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { apiClient } from '@foundation/apis';
import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomDialog, DataGrid } from '@shared/components';
import { Button, FileUploader, FormItem, Label, ProgressIndicator, TextField } from '@shared/lges';
import { ControlConfirmIcon } from '@shared/lges-icons';
import { useMessageStore } from '@shared/stores';

import styles from './AiResultUploadModal.module.scss';

// FileUploader onFileChange 항목 (@lges FileInfoType — file 원본 포함)
interface FileInfo {
  name: string;
  size: number;
  url: string;
  file?: File;
}

interface AiResultUploadModalProps {
  open: boolean;
  modalClose: () => void;
  // 업로드 체인 키 — FileController /{mnuId}/{mnuBtnCd}/excel-upload-multi (+ excel-save-multi)
  menuId: string;
  mnuBtnCd: string;
  // 처리할 시트명을 '순서대로' 전달한다 — BE 는 파일 내 시트 index 0..n 을 이 순서에 매핑한다
  //   (시트 라벨은 신뢰하지 않는다 — 사용자 지시). SCM_ADM_EXCEL_COLUMNS.SHEET_NAME 과 1:1.
  sheetNames: string[];
  // 화면 조회조건 Div — 고객 파일에 없는 DIVISION_ID 칸을 BE 가 이 값으로 채운다.
  divisionId: string;
  // 저장 성공 후 메인(위젯) 재조회 트리거
  onUploaded?: () => void;
}

interface UploadResultState {
  success: string;
  error: string;
  total: string;
}

// DMF0084 AI 결과 다중시트 업로드 — DMF0074 와 동일한 2단계 + 전량(all-or-nothing) 게이트.
//   [파일 선택] → 자동 검증(POST excel-upload-multi, mode=0): 시트별 공통 파이프라인으로
//     헤더검증 → 스테이징 → validProc mode=0 → 결과. 응답은 시트 합산 카운트 + 시트명 태그된 오류행.
//   [OK] → 저장(POST excel-save-multi, mode=1): 스테이징된 SUCCESS 행을 3테이블에 적재.
//   오류가 1건이라도 있으면 OK 비활성(전량 게이트). 오류 리스트는 Sheet·Row·메시지로 표시한다.
export const AiResultUploadModal = ({
  open,
  modalClose,
  menuId,
  mnuBtnCd,
  sheetNames,
  divisionId,
  onUploaded,
}: AiResultUploadModalProps) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;

  const [files, setFiles] = useState<FileInfo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [classified, setClassified] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  // 이중발사 동기 가드 — state disabled 는 리렌더 후 반영되므로 같은 tick 더블클릭 방지(ref 즉시 반영).
  const uploadingRef = useRef(false);
  const [result, setResult] = useState<UploadResultState>({ success: '', error: '', total: '' });
  const [errorRows, setErrorRows] = useState<WijmoRowItem[]>([]);

  // 오류 리스트 그리드 — 시트별로 ATTRIBUTE 의미가 달라, 공통 컬럼(Sheet·Row·메시지)만 보여준다.
  //   MESSAGE_TEXT 에 실패 사유와 컬럼명이 들어있다(예: 'PRODUCT_KEY is required.').
  const errorColumns: RawFlexGridColumnConfig[] = useMemo(() => {
    const col = (
      colNm: string,
      colLblNm: string,
      colWth: number
    ): RawFlexGridColumnConfig => ({
      colNm,
      colLblNm,
      colWth,
      horzAlgnCd: 'L',
      visible: true,
      display: true,
      inputTpCd: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
    });
    return [
      col('SHEET_NAME', 'Sheet', 160),
      col('EXCEL_ROW', 'Row', 60),
      col('MESSAGE_TEXT', t('LBL00758', '_Error Detail'), 620),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickCount = (row: Record<string, unknown>, key: string): string => {
    const v = row[key];
    return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
  };

  const resetResult = () => {
    setResult({ success: '', error: '', total: '' });
    setErrorRows([]);
    setClassified(false);
  };

  const handleUpload = async () => {
    if (uploadingRef.current) return; // 동기 가드
    const file = files[0]?.file;
    if (!file) {
      void setAlert({ type: 'alert', content: t('MSG00113', '_Required column not found.') });
      return;
    }
    uploadingRef.current = true;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      sheetNames.forEach(s => formData.append('sheetNames', s));
      formData.append('divisionId', divisionId);
      const res = await apiClient.post<Record<string, unknown>>(
        `/${menuId}/${mnuBtnCd}/excel-upload-multi`,
        formData
      );
      if (res.status >= 400 || Number(res.data?.code)) {
        const reason =
          (res.data as { message?: string })?.message?.trim() ||
          t('MSG00618', '_An error occurred while saving.');
        void setAlert({ type: 'alert', content: reason });
        return;
      }
      const r = res.data?.result ?? {};
      const cntRows = (r.O_CUR_CNT ?? r.o_cur_cnt ?? []) as Record<string, unknown>[];
      const listRows = (r.O_CUR_LIST ?? r.o_cur_list ?? []) as WijmoRowItem[];
      const cnt = cntRows[0] ?? {};
      const success = pickCount(cnt, 'SUCCESS_COUNT');
      const error = pickCount(cnt, 'ERROR_COUNT');
      const total = pickCount(cnt, 'TOTAL_COUNT') || String(listRows.length || '');
      setResult({ success, error, total });
      setErrorRows(listRows);
      setClassified(true);
      void setToast({
        message: t('MSG00659', '_Validation complete. Review results then press OK to save.'),
        type: 'default',
      });
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : t('MSG00618', '_An error occurred while saving.');
      void setAlert({ type: 'alert', content: msg });
    } finally {
      uploadingRef.current = false;
      setUploading(false);
    }
  };

  // 파일 선택 시 자동 검증(별도 Upload 버튼 없음) — 새 파일이면 1회 자동 호출.
  useEffect(() => {
    if (!files[0]?.file) return;
    if (classified || uploading || uploadingRef.current) return;
    void handleUpload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]);

  const doClose = () => {
    setFiles([]);
    resetResult();
    modalClose();
  };

  // 수동 닫기 — 검증 완료(오류 0)이고 저장 전이면 취소 confirm.
  const handleClose = async () => {
    if (classified && Number(result.error || 0) === 0) {
      const ok = await setAlert({ type: 'confirm', content: t('MSG00684', '_Do you want to cancel?') });
      if (!ok) return;
    }
    doClose();
  };

  // OK 저장 — 전량 게이트(Error>0 면 차단) 후 excel-save-multi(mode=1) 호출.
  const handleSave = async () => {
    if (savingRef.current) return;
    if (!classified) {
      void setAlert({ type: 'alert', content: t('MSG00658', '_Please upload and validate the file first.') });
      return;
    }
    if (Number(result.error || 0) > 0) {
      void setAlert({
        type: 'alert',
        content: t('MSG00657', '_Cannot save while error rows exist. Please fix the file and re-upload.'),
      });
      return;
    }
    if (Number(result.success || 0) === 0) {
      void setAlert({ type: 'alert', content: t('MSG00152', '_No data to save.') });
      return;
    }
    const ok = await setAlert({ type: 'confirm', content: t('MSG00001', '_Save the changes?') });
    if (!ok) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const res = await apiClient.post<Record<string, unknown>>(
        `/${menuId}/${mnuBtnCd}/excel-save-multi`,
        { sheetNames }
      );
      const code = Number((res.data as { code?: string })?.code ?? 0);
      if (res.status >= 400 || code) {
        const reason =
          (res.data as { message?: string })?.message?.trim() ||
          t('MSG00618', '_An error occurred while saving.');
        void setAlert({ type: 'alert', content: reason });
        return;
      }
      void setToast({ message: t('MSG00606', '_Saved.'), type: 'success' });
      onUploaded?.();
      doClose();
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : t('MSG00618', '_An error occurred while saving.');
      void setAlert({ type: 'alert', content: msg });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <CustomDialog
      size={1000}
      type='modaless'
      position='basic'
      open={open}
      handleClose={() => void handleClose()}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t('LBL00346', '_Excel Upload')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.contentWrap}>
          <ProgressIndicator
            shape='circular'
            apprearance='infinite'
            open={uploading || saving}
            placement='parent'
          />
          <div className={styles.inputContainer}>
            <FormItem
              label={t('LBL00759', '_Excel File')}
              labelAlign='right'
              render={() => (
                <div className={styles.uploadFile}>
                  <FileUploader
                    placeholder=''
                    acceptFiles={['.xlsx', '.xls']}
                    multiple={false}
                    selectedFiles={files}
                    onFileChange={value => {
                      // @lges FileUploader 는 multiple=false 여도 신규 파일을 기존에 append 한다 —
                      //   2개 이상이면 반려하고 기존(또는 최초 1개)만 유지한다.
                      if (value.length > 1) {
                        void setAlert({
                          type: 'alert',
                          content: t(
                            'FE_EXCEL_UPLOAD_SINGLE_FILE_ONLY',
                            '이미 업로드된 파일이 있습니다. 기존 파일을 삭제한 후 다시 업로드해 주세요.'
                          ),
                        });
                        setFiles(files.length > 0 ? files : value.slice(0, 1));
                        return;
                      }
                      setFiles(value);
                      resetResult(); // 파일 교체 시 이전 분류 결과 무효화(재검증 필요)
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
                disabled={uploading || saving || !classified || Number(result.error || 0) > 0}
                onClick={() => void handleSave()}
              >
                {t('LBL00716', '_OK')}
              </Button>
              <Button priority='normal' appearance='outlined' onClick={() => void handleClose()}>
                {t('LBL00107', '_Cancel')}
              </Button>
            </div>
          </div>
          <Label
            labelText={t('LBL00754', '_Upload Result')}
            sx={{ lineHeight: '150%', fontSize: '14px', marginBottom: '10px' }}
          />
          <div className={styles.statusContainer}>
            <FormItem
              label={t('LBL00755', '_Success')}
              labelAlign='left'
              render={() => <TextField className={styles.statusInput} value={result.success} fullWidth />}
              sx={{ marginLeft: '8px' }}
            />
            <FormItem
              label={t('LBL00756', '_Error')}
              labelAlign='left'
              render={() => <TextField className={styles.statusInput} value={result.error} fullWidth />}
              sx={{ marginLeft: '8px' }}
            />
            <FormItem
              label={t('LBL00757', '_Total')}
              labelAlign='left'
              render={() => <TextField className={styles.statusInput} value={result.total} fullWidth />}
              sx={{ marginLeft: '8px' }}
            />
          </div>
          <Label
            labelText={t('LBL00758', '_Error Detail')}
            sx={{ lineHeight: '150%', fontSize: '14px', marginBottom: '10px' }}
          />
          <div className={styles.errorGridWrap}>
            <DataGrid isReadOnly staticColumns={errorColumns} itemsSource={errorRows} />
          </div>
        </div>
      }
    />
  );
};
