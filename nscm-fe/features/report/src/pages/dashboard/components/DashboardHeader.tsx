import { Button } from '@lges/design-system';
import { FileExceluploadIcon, FunctionSearchIcon } from '@lges/design-system/icon';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import SyncIcon from '@mui/icons-material/Sync';
import IconButton from '@mui/material/IconButton';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { CustomDropdown } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';

import { AI_MODEL_ADJ_LABEL, COMBO, MENU_ID } from '../demand-as-dashboard.constants';
import { LBL } from '../demand-as-dashboard.labels';
import styles from '../DemandAsDashboard.module.scss';

import { useDivisionOptions } from './useDivisionOptions';

interface Option {
  label: string;
  value: string;
}

interface DashboardHeaderProps {
  div: string;
  bizType: string;
  oem: string;
  baseYear: string;
  baseYearOptions: Option[]; // 기준 주차 옵션에서 뽑은 연도 목록 — 부모가 만들어 내려준다
  baseMonth: string;
  baseMonthOptions: Option[]; // COMBO.BASE_WEEK(@year=기준년도) 옵션 — 부모가 로드/시드해 내려준다
  onDivChange: (value: string) => void;
  onBaseYearChange: (value: string) => void;
  onBizTypeChange: (value: string) => void;
  onOemChange: (value: string) => void;
  onBaseMonthChange: (value: string) => void;
  onSearch: () => void; // 조회 — draft 조회조건 반영 + 패키지 재조회
  onSync?: () => void; // 집계 새로고침(P_DMF0084_SET_SYNC). 미연결이면 버튼 비활성
  onAiModelAdj?: () => void; // AI Model 조정 팝업. 미전달(권한 없음)이면 버튼을 그리지 않는다
  lastUpdated: string; // 「최근 업데이트」 표시값 — 부모가 P_DMF0084_GET_LAST_UPDATE 로 조회해 내려준다
  // AI 결과 엑셀 — Excel Form(빈 3시트 양식 다운로드) · Excel Upload(3시트 업로드 모달). 권한 없으면 미노출.
  onExcelForm?: () => void;
  onExcelUpload?: () => void;
  // 과거 주차 선택 시 true — Excel Form·Excel Upload·Sync 를 비활성화한다(당주만 수정 가능).
  editDisabled?: boolean;
}

const str = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

export const DashboardHeader = ({
  div,
  bizType,
  oem,
  baseYear,
  baseYearOptions,
  baseMonth,
  baseMonthOptions,
  onDivChange,
  onBaseYearChange,
  onBizTypeChange,
  onOemChange,
  onBaseMonthChange,
  onSearch,
  onSync,
  onAiModelAdj,
  lastUpdated,
  onExcelForm,
  onExcelUpload,
  editDisabled = false,
}: DashboardHeaderProps) => {
  const { t } = useTranslation();

  // F5 = 조회 단축키(앱 전역 규약, SearchArea 와 동일). 보이는 탭에서만 — keep-alive 로 숨은 탭의
  //   리스너가 동시에 조회하지 않게 offsetParent 로 거른다. 브라우저 새로고침은 막는다.
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef(onSearch);
  searchRef.current = onSearch;
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'F5' || !rootRef.current?.offsetParent) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      searchRef.current();
    };
    globalThis.window.addEventListener('keydown', handler, true);
    return () => globalThis.window.removeEventListener('keydown', handler, true);
  }, []);
  // 조회조건 콤보 옵션은 콤보 SP 에서 로드(하드코딩 제거). mnuId 필수 — 미전달 시 권한군 ALL.
  //   Div = MyDivision(useDivisionOptions — 팝업과 공용) · Biz Type = DM_AS_FCST_BIZ_TYPE(파라미터 없음)
  //   · OEM = EndCustomerByDivisionDept(@divisionId=선택한 Div, @deptId=ALL).
  const divOptions = useDivisionOptions();
  const [bizTypes, endCustomers] = useTabComboQueries({
    filters: [
      { comboId: COMBO.BIZ_TYPE, mnuId: MENU_ID },
      { comboId: COMBO.END_CUSTOMER, mnuId: MENU_ID, divisionId: div, deptId: 'ALL' },
    ],
  });

  // 콤보 행만. '전체'는 다중 콤보의 allOption(SELECT ALL)이 제공하고, 미선택=ALL(무필터)로 내보낸다.
  //   value 는 CODE(proc 로 보내는 토큰 — 값 계약은 실 proc 확정 시 재점검).
  const bizTypeOptions = useMemo<Option[]>(
    () => (bizTypes ?? []).map(row => ({ label: str(row.NAME) || str(row.CODE), value: str(row.CODE) })),
    [bizTypes]
  );
  const oemOptions = useMemo<Option[]>(
    () =>
      (endCustomers ?? []).map(row => ({ label: str(row.NAME) || str(row.CODE), value: str(row.CODE) })),
    [endCustomers]
  );

  return (
    <div ref={rootRef} className={styles.header}>
      <div className={styles.field}>
        <label>{t(...LBL.div)}</label>
        <div className={styles.control}>
          {/* 단일 선택. 선택값이 조회·팝업의 Div 로 쓰인다(권한 없으면 옵션이 비어 공란). */}
          <CustomDropdown
            isInput={false}
            value={div}
            options={divOptions}
            onChange={(_, value) => onDivChange(value)}
          />
        </div>
      </div>
      <div className={styles.field}>
        <label>{t(...LBL.baseYear)}</label>
        <div className={styles.control}>
          <CustomDropdown
            isInput={false}
            value={baseYear}
            options={baseYearOptions}
            onChange={(_, value) => onBaseYearChange(value)}
          />
        </div>
      </div>
      <div className={`${styles.field} ${styles.baseMonth}`}>
        <label>{t(...LBL.baseMonth)}</label>
        <div className={styles.control}>
          <CustomDropdown
            isInput={false}
            value={baseMonth}
            options={baseMonthOptions}
            onChange={(_, value) => onBaseMonthChange(value)}
          />
        </div>
      </div>
      <div className={styles.field}>
        <label>{t(...LBL.bizType)}</label>
        <div className={styles.control}>
          {/* 다중선택 — 고른 CODE 를 콤마로 이어 proc 로 넘긴다(미선택=ALL=무필터). value 는
              콤마 문자열, onChange 도 콤마 문자열('ALL')로 돌아온다(표준 다중 콤보, 예: SCP
              warehouse-capacity Site/Plan Group). */}
          <CustomDropdown
            multiple
            allOption
            useClearIcon
            limitTags={1}
            value={bizType}
            options={bizTypeOptions}
            onChange={(_, value) => onBizTypeChange(value)}
          />
        </div>
      </div>
      <div className={styles.field}>
        <label>{t(...LBL.oem)}</label>
        <div className={styles.control}>
          <CustomDropdown
            multiple
            allOption
            useClearIcon
            limitTags={1}
            value={oem}
            options={oemOptions}
            onChange={(_, value) => onOemChange(value)}
          />
        </div>
      </div>
      <Button
        size='medium'
        appearance='contained'
        priority='normal'
        iconComponent={<FunctionSearchIcon appearance='lined' iconSize={20} />}
        // 좁은 화면에서 콤보 대신 버튼이 눌려 글자가 잘리지 않게 한다.
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        onClick={onSearch}
      >
        {t(...LBL.search)}
      </Button>
      {onAiModelAdj && (
        <Button
          size='medium'
          appearance='outlined'
          priority='normal'
          // 헤더 폭이 좁으면 버튼 글자가 두 줄로 꺾인다 — 한 줄 유지.
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          onClick={onAiModelAdj}
        >
          {AI_MODEL_ADJ_LABEL}
        </Button>
      )}
      <div className={styles.updated}>
        {/* AI 결과 엑셀 — Excel Form(빈 3시트 양식) · Excel Upload(3시트 업로드). 권한(UPLOAD) 있을 때만. */}
        {onExcelForm && (
          <Button
            size='medium'
            appearance='outlined'
            priority='normal'
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            disabled={editDisabled}
            onClick={onExcelForm}
          >
            {t('LBL00762', 'Excel Form')}
          </Button>
        )}
        {onExcelUpload && (
          <Button
            size='medium'
            appearance='outlined'
            priority='normal'
            iconComponent={<FileExceluploadIcon />}
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            disabled={editDisabled}
            onClick={onExcelUpload}
          >
            {t('LBL00346', 'Excel Upload')}
          </Button>
        )}
        {/* Sync — 집계 새로고침(P_DMF0084_SET_SYNC). 미연결이면 비활성. */}
        <IconButton
          size='small'
          aria-label={t(...LBL.refresh)}
          title={t(...LBL.refresh)}
          onClick={onSync}
          disabled={!onSync || editDisabled}
          sx={{
            border: '1px solid #cfd6e0',
            borderRadius: '6px',
            color: '#4b5563',
            padding: '5px',
            '&:hover': { backgroundColor: '#eef2f7', color: '#1565c0', borderColor: '#1565c0' },
          }}
        >
          <SyncIcon sx={{ fontSize: 18 }} />
        </IconButton>
        <InfoOutlined sx={{ fontSize: 14 }} />
        <span>{t(...LBL.lastUpdated)}</span>
        <strong>{lastUpdated}</strong>
      </div>
    </div>
  );
};
