import { CellType, type FlexGrid as FlexGridType, type HitTestInfo } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';

import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import { t } from '@foundation/i18n';
import _ from '@foundation/lodash';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { attachRowNoHeader } from '@foundation/utils';
import { CustomDialog, CustomDropdown, DataGrid, ResultArea, SearchArea } from '@shared/components';
import { useTabComboQueries, useTabLookupQueries, useTabProcQuery } from '@shared/hooks';
import { Button, FormItem, InputField, ProgressIndicator } from '@shared/lges';
import { ControlConfirmIcon } from '@shared/lges-icons';
import { Grid } from '@shared/mui';
import { useMessageStore } from '@shared/stores';

import { PeriodField } from '../../../../components';
import { MENU_ID, SHEETS } from '../../contribute-view.constants';

import styles from './ContributeVersionModal.module.scss';
import { useContributeVersionModalStore } from './contributeVersionModalStore';

// AS-IS DMF0043_Contribute_View.cs btnSPVer_Click (.cs L453~471):
//   DMF0043_VersionPopup popVersion = new DMF0043_VersionPopup();
//   popVersion.Form_Load(true, "SP", sDivision, sStartDate, sEndDate);
//   popVersion.ShowDialog();
//   if (popVersion.sVersions != "") txtVersion.Text = popVersion.sVersions;
//
// AS-IS DMF0043_VersionPopup.cs (Doc/_legacy_source/06_UIL/domain_DM/GSCM.DM.Plan.UIL/POPUP/):
//   - InitControls (.cs L113): clbDivision (MyDivision), clbType (MDF_TYPE lookup)
//   - FindData (.cs L206): "DM.DMF0043_GET_CONT_VIEW_VERSIONPOPUP" 호출. 6 인자:
//       p_start_yyyymmdd / p_end_yyyymmdd / p_division_id / p_version_type / p_description
//       (p_created_by 주석 처리됨 — BE 자동 채움)
//   - SetItem (.cs L331): 선택 row 의 VERSION_NO 만 sVersions 변수로 전달
//
// SP body (PKG_DMF0043.P_DMF0043_GET_CONT_VIEW_VERSIONPOPUP) WHERE 절 분석:
//   - DIVISION_ID = P_DIVISION_ID            (정확 일치)
//   - YYYYMMDD BETWEEN P_START AND P_END     (범위)
//   - VERSION_TYPE = P_VERSION_TYPE          (정확 일치! LIKE 아님 — 빈값 시 0건 위험)
//   - VERSION_DESCRIPTION LIKE '%' || P_DESCRIPTION || '%'  (빈값 OK)
//   - SEND_YN <> 'D'
// 결과 컬럼 (SP SELECT): VERSION_NO/VERSION_DESCRIPTION/VERSION_TYPE/VER_CRE_SEQ/YYYYMMDD/CREATED_BY/CREATION_DATE/EDIT_YN

// 룰 #70 P3: extends WijmoRowItem + 모든 fields non-optional
interface VersionPopupRow extends WijmoRowItem {
  CODE: string; // = VERSION_NO
  VERSION_NO: string;
  VERSION_DESCRIPTION: string;
  VERSION_TYPE: string;
  VER_CRE_SEQ: string | number;
  YYYYMMDD: string;
  CREATED_BY: string;
  CREATION_DATE: string;
  EDIT_YN: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (versionNo: string) => void; // AS-IS L468: txtVersion.Text = popVersion.sVersions
}

// AS-IS clbType (MDF_TYPE) lookup — DB 실제 값 (2026-06-01 진단 결과 반영)
// SCM_MGR.DM_MDF_VERSION 의 DIVISION_ID='40' VERSION_TYPE 분포:
//   REPORT_BP_M (Sales Plan Week)  : 176건
//   REPORT_BP_M (Business Plan Mon): 139건
//   REPORT_MF_D (MDF Daily)         : (다른 DIVISION_ID)
// SP body 의 VERSION_TYPE 정확 일치 필터 — 정확값 사용 의무
const VERSION_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'REPORT_SP_W', label: 'REPORT_SP_W (Sales Plan Week)' },
  { value: 'REPORT_BP_M', label: 'REPORT_BP_M (Business Plan Month)' },
  { value: 'REPORT_MF_D', label: 'REPORT_MF_D (MDF Daily)' },
];

// AS-IS clbDivision (.cs L116, MyDivision lookup) — 정적 옵션 → 동적 lookup (사용자 요구 2026-06-02)
// `useTabComboQueries(['MyDivision'])` 로 사용자 권한 기반 전체 Division 동적 lookup
// (ItemByDivisionModal / ProjectByDivisionModal / customer-fcst-upload 등 공용 패턴)
// SP 호출 실패 시 fallback 4개 옵션
const DIVISION_FALLBACK: Array<{ value: string; label: string }> = [
  { value: '40', label: '40 (해외법인)' },
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '30', label: '30' },
];

// AS-IS .cs L161~168 의 8 컬럼 중 표기 5 컬럼 (DIVISION_ID/VER_CRE_SEQ/YYYYMMDD 은 visible=false)
const VERSION_COLUMNS: RawFlexGridColumnConfig[] = [
  { colNm: 'VERSION_NO', colLblNm: 'Version', colWth: 220 },
  { colNm: 'VERSION_DESCRIPTION', colLblNm: 'Description', colWth: 300 },
  { colNm: 'VERSION_TYPE', colLblNm: 'Type', colWth: 117 },
  { colNm: 'MAX(CREATED_BY)', colLblNm: 'Create By', colWth: 120 },
  { colNm: 'MAX(CREATION_DATE)', colLblNm: 'Create Date', colWth: 150 },
].map(c => ({
  ...c,
  fixed: false,
  visible: true,
  display: true,
  inputTpCd: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
})) as RawFlexGridColumnConfig[];

export const ContributeVersionModal = ({ open, onClose, onSelect }: Props) => {
  const setAlert = useMessageStore(s => s.setAlert);
  const gridRef = useRef<FlexGridType<VersionPopupRow> | undefined>(undefined);
  // F3(Sort)/F4(Filter) 핫키가 팝업 내부에서 동작하려면 DataGrid 가 CustomDialog scope 안에서
  // FlexGridFilter 를 직접 소유해야 한다 (raw FlexGrid 는 이 배선이 없어 핫키가 무효였다).
  const gridFilterRef = useRef<FlexGridFilter | undefined>();

  // 사용자 권한 기반 전체 Division lookup (사용자 요구 2026-06-02)
  const [myDivisions] = useTabComboQueries({ filters: ['MyDivision'] });
  const divisionOptions = useMemo<Array<{ value: string; label: string }>>(() => {
    const arr = (myDivisions ?? []) as Array<{ CODE?: string; NAME?: string }>;
    if (arr.length === 0) return DIVISION_FALLBACK;
    return arr.map(r => {
      const code = String(r.CODE ?? '');
      const name = String(r.NAME ?? code);
      const label = code === name || name === '' ? code : `${code} (${name})`;
      return { value: code, label };
    });
  }, [myDivisions]);

  const [myMdfTypes] = useTabLookupQueries({ filters: ['MDF_TYPE'] });
  const dmfTypeOptions = useMemo<Array<{ value: string; label: string }>>(() => {
    const arr = (myMdfTypes ?? []) as Array<{ CODE?: string; NAME?: string }>;
    if (arr.length === 0) return VERSION_TYPE_OPTIONS;
    return arr.map(r => {
      const code = String(r.CODE ?? '');
      const name = String(r.NAME ?? code);
      const label = code === name || name === '' ? code : `${code} (${name})`;
      return { value: code, label };
    });
  }, [myMdfTypes]);

  // AS-IS L457~459: 현재 시각 -3M ~ +3M (DatePickerCalendar date-range-multi)
  const [period, setPeriod] = useState<[Dayjs, Dayjs]>(() => [
    dayjs().subtract(3, 'month'),
    dayjs().add(3, 'month'),
  ]);
  // AS-IS clbDivision.ControlValues — Division dropdown (As-IS btnSPVer_Click 은 '40' 고정 전달)
  const [divisionId, setDivisionId] = useState<string>('40');
  // AS-IS clbType.ControlValues — Type dropdown (정확 일치 필터)
  // 'SP' default (View 화면이 Form_Load(true, "SP", ...) 로 호출하나, AS-IS InitControls 는 sCode 미사용 → 사용자 선택)
  const [versionType, setVersionType] = useState<string>('REPORT_BP_M');
  // AS-IS txtDes.Text — Description 자유 입력 (LIKE 검색)
  const [description, setDescription] = useState<string>('');

  const filters = useContributeVersionModalStore(state => state.filters);
  const setFilters = useContributeVersionModalStore(state => state.setFilters);

  const { data, isLoading, isFetching } = useTabProcQuery({
    menuId: MENU_ID,
    sheetName: SHEETS.VERSION_POPUP,
    tabId: MENU_ID,
    filters,
    enabled: open && !!filters,
  });

  const loading = isLoading || isFetching;

  const rows = useMemo<VersionPopupRow[]>(
    () => (data?.o_rc1 ?? []) as unknown as VersionPopupRow[],
    [data]
  );

  const onSearch = () => {
    if (_.isEmpty(period[1])) {
      void setAlert({ type: 'alert', content: '검색 기간 종료일을 선택해주세요.' });
      return;
    }
    setFilters({
      startYyyymmdd: period[0].format('YYYYMMDD'),
      endYyyymmdd: period[1]?.format('YYYYMMDD'),
      divisionId,
      versionType,
      description,
    });
  };

  // popup close 시 상태 초기화
  useEffect(() => {
    if (!open) {
      setPeriod([dayjs().subtract(3, 'month'), dayjs().add(3, 'month')]);
      setDivisionId('40');
      setVersionType('REPORT_SP_W');
      setDescription('');
      setFilters(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // popup open 시 기본 조건으로 자동 조회
  useEffect(() => {
    if (!open) return;
    onSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // AS-IS L331~353 SetItem: 선택 row 의 VERSION_NO 만 sVersions 로 전달
  const handleConfirm = () => {
    const g = gridRef.current;
    if (!g) return;
    const selected = (g.selectedItems[0] ?? null) as VersionPopupRow | null;
    if (!selected) {
      // AS-IS MSG00279 (.cs L340): 버전은 1개만 선택해 주세요.
      //   MSG00279 는 TO-BE 다국어 테이블에 없어 한국어 고정 문자열로 떠 있었다(갭분석 F-11). 같은 문구가 KO/EN/CN
      //   으로 등록된 MSG00701 을 쓴다 (2026-10-16).
      void setAlert({ type: 'alert', content: t('MSG00701', '_버전은 1개만 선택해 주세요.') });
      return;
    }
    // ⛔ NUMBER → String cast 의무 (메모: feedback_no_type_cast_around_runtime)
    const versionNo = String(selected.VERSION_NO ?? selected.CODE ?? '');
    if (!versionNo) {
      void setAlert({ type: 'alert', content: '유효한 Version No 가 없습니다.' });
      return;
    }
    onSelect(versionNo);
    onClose();
  };

  // ⭐ #70 — DataGrid `initialized` prop deprecated → useEffect + gridRef. isReadOnly/dblclick 적용.
  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;
    g.isReadOnly = true;
    attachRowNoHeader(g, t('LBL00674', 'No'));

    const onDbl = (e: MouseEvent) => {
      // hitTest 메서드를 사용하여 마우스 클릭 위치의 가상 좌표 정보(HitTestInfo) 추출
      const ht: HitTestInfo = g.hitTest(e);
      // 사용자가 헤더가 아닌 '일반 데이터 셀(Cell)'을 더블클릭했는지 검증
      if (ht.cellType !== CellType.Cell) return;
      const selectedRowData = g.rows[ht.row].dataItem as VersionPopupRow | null;
      const versionNo = String(selectedRowData?.VERSION_NO ?? selectedRowData?.CODE ?? '');
      onSelect(versionNo);
      onClose();
    };
    g.hostElement?.addEventListener('dblclick', onDbl);
    return () => g.hostElement?.removeEventListener('dblclick', onDbl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const headerTitle = (
    <div className={styles.headerContainer}>
      <div className={styles.headerDot} />
      <h2 className={styles.headerTitle}>{t('MNU00179', '_Version Popup')}</h2>
    </div>
  );

  return (
    <CustomDialog
      open={open}
      size={1000}
      type='modal'
      position='basic'
      handleClose={onClose}
      disableButtonCancel
      // 컬럼 필터 팝업(FlexGridFilter)이 MuiDialog-container 밖에 append 돼 MUI FocusTrap 과
      // 충돌한다 — 필터 팝업의 Search 입력이 클릭/타이핑해도 반응 없어 보이는 원인. CustomDialog.tsx
      // 상단 주석(DMF0082 ExchangeRateModal) 과 동일 원인.
      disableEnforceFocus
      customHeaderTitle={headerTitle}
      customContentArea={
        <div className={styles.dialogContentWrapper}>
          {/* AS-IS 조회 조건 영역: Division (.cs L116), Period (drpPeriod), Type (clbType), Description (txtDes) */}
          <SearchArea
            searchButtonLabel={t('LBL00664', 'Search')}
            onSearch={onSearch}
            conditions={
              <>
                {/* ⭐ 조회조건 폭 축소 (사용자 요청) — 6(2열) → 4(3열).
                    · 라벨 트랙은 전 항목 labelSize 기본값('short', 100px)로 통일한다.
                      'middle'(140px) 을 섞으면 항목마다 입력박스 시작 x 가 40px 씩 어긋나고,
                      PeriodField(공용 카탈로그)는 labelSize 를 받지 않아 항상 short 라 맞출 수도 없다.
                    · size 하한은 PeriodField 가 잡는다: datepicker 110px×2 + gap/구분자(≈18px)
                      = 238px 고정폭(SearchFields.module.scss .periodSplit) + 라벨 100px ≈ 350px.
                      3열(size=4)까지는 여유가 있으나 4열(size=3)로 더 줄이면 datepicker 가 잘린다. */}
                <Grid size={4}>
                  <FormItem
                    // 사업부 콤보인데 라벨 코드가 Year(LBL00086) 로 잘못 걸려 있었다(2026-10-08 사용자 지적).
                    //   메인 화면 Year 콤보 라벨을 그대로 가져온 흔적. AS-IS DMF0043_VersionPopup 의 lblDivision 과 같이 Div.
                    label={t('LBL00001', '_Div.')}
                    labelAlign='right'
                    render={() => (
                      <CustomDropdown disabled value={divisionId} options={divisionOptions} />
                    )}
                  />
                </Grid>
                <Grid size={4}>
                  <FormItem
                    label={t('LBL00795', '_Report Type')}
                    labelAlign='right'
                    render={() => (
                      <CustomDropdown
                        value={versionType}
                        options={dmfTypeOptions}
                        onChange={(_, option) => {
                          setVersionType(option);
                        }}
                      />
                    )}
                  />
                </Grid>
                {/* 공용 카탈로그 PeriodField(@master/searchFields) — state 는 [Dayjs, Dayjs] 유지. */}
                <PeriodField
                  gridSize={4}
                  start={period[0]?.format('YYYYMMDD') ?? ''}
                  end={period[1]?.format('YYYYMMDD') ?? ''}
                  onChange={(start, end) =>
                    setPeriod([
                      dayjs(`${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`),
                      dayjs(`${end.slice(0, 4)}-${end.slice(4, 6)}-${end.slice(6, 8)}`),
                    ])
                  }
                />
                <Grid size={4}>
                  <FormItem
                    label={t('LBL00608', '_Description')}
                    labelAlign='right'
                    render={() => (
                      <InputField
                        fullWidth
                        allowHangul
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                      />
                    )}
                  />
                </Grid>
              </>
            }
          />
          {/* 버전 리스트 grid — AS-IS InitSpread_X (.cs L156) 의 8 컬럼 매핑 */}
          <div className={styles.gridWrapper}>
            <ProgressIndicator
              shape='circular'
              apprearance='infinite'
              open={loading}
              placement='parent'
            />
            <ResultArea title='' count={rows.length} gridRef={gridRef} gridFilterRef={gridFilterRef}>
              <DataGrid<VersionPopupRow>
                gridRef={gridRef}
                gridFilterRef={gridFilterRef}
                isReadOnly
                itemsSource={rows}
                staticColumns={VERSION_COLUMNS}
                autoGenerateColumns={false}
                className={styles.grid}
              />
            </ResultArea>
          </div>

          <div className={styles.buttonWrapper}>
            <Button
              appearance='contained'
              buttonLabel={t('LBL00716', '_OK')}
              iconComponent={<ControlConfirmIcon size='small' />}
              iconPosition='leading'
              priority='primary'
              size='medium'
              onClick={handleConfirm}
            />
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t('LBL00627', '_Close')}
              onClick={onClose}
            />
          </div>
        </div>
      }
    />
  );
};
