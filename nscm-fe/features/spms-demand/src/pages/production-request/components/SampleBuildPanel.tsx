import { useTranslation } from 'react-i18next';

import { Button } from '@shared/lges';

import { FootnoteGuide, SDM2010_BUILD_SEQ_GUIDE } from '../../../components/footnote';
import { SampleBuildHeader } from '../../../components/sample-build-header';
import { SampleLeftPanel } from '../../../components/sample-left-panel';
import type { BuildFormState, BuildRow } from '../production-request.types';

import styles from './SampleBuildPanel.module.scss';

interface SampleBuildPanelProps {
  /** 조회 모드 표시값 — Tree 선택 빌드의 GET_PJT_SAMPLE_BUILD 첫 행 (미선택/미조회면 undefined) */
  build?: BuildRow;
  /** 신규(Insert View) 모드 여부 — §확인사항 1.1 (신규 진입/취소·저장 복귀) */
  insertMode: boolean;
  form: BuildFormState;
  onFormChange: (patch: Partial<BuildFormState>) => void;
  onInsert: () => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete: () => void;
  /** 수정·등록 권한 (ADMIN/WRITE). false = 버튼 disabled (READ 조회 전용) */
  isEditable: boolean;
  /** 버튼행 표시 여부 — 빌드/프로젝트 미선택이면 숨긴다 (SDM2020 계획수율과 같은 첫 화면) */
  showActions: boolean;
  /** 조회 모드 특이사항 편집 — 기존 빌드 + 수정 권한일 때만 넘긴다 (미지정 = 조회 전용) */
  noteEdit?: { value: string; onChange: (value: string) => void };
  /** 조회 모드 특이사항이 원본과 다른지 — true 면 신규 모드가 아니어도 [저장] 활성 */
  noteDirty: boolean;
  isDelete: boolean;
  picUserName?: string;
  picTitle?: string;
  authReadOnly: boolean;
  onOpenPicUserPopup: () => void;
}

// SDM2010 샘플 빌드 등록 패널 — 설계서 GRID LEFT 시트 (Default/Insert View).
//   ⭐ 4행 표 자체는 공용 components/sample-build-header 가 그린다 (SDM2020/SDM2030 과 같은 컴포넌트).
//     이 화면만 [신규] 로 편집이 열리므로 insertMode/form 을 넘겨 빌드 차수·특이사항을 편집 위젯으로 바꾼다.
//     D-PJT 코드 / 셀 타입 / 공법은 선택 프로젝트 값이라 어느 모드에서든 조회 전용.
//   ⭐ 헤더 = 제목행 / 버튼행 2행 — SDM2020 RequestPlantPanel 과 같은 구조·높이라
//     좌우 패널의 제목·버튼이 같은 선에 온다 (2026-09-08 사용자 요청).
export const SampleBuildPanel = ({
  build,
  insertMode,
  form,
  onFormChange,
  onInsert,
  onCancel,
  onSave,
  onDelete,
  isEditable,
  showActions,
  noteEdit,
  noteDirty,
  isDelete,
  picUserName,
  picTitle,
  authReadOnly,
  onOpenPicUserPopup,
}: SampleBuildPanelProps) => {
  const { t } = useTranslation();
  const numRows: number = 1;
  // 컨테이너(세로 골격 + 폭 = SDM2020 좌측과 동일) = 공용 SampleLeftPanel
  return (
    <SampleLeftPanel>
      <div className={styles.header}>
        {/* LBL 채번 = SDM2010_META_20260827/sql/03_META §[1] (LBL01020~01030) */}
        <div className={styles.title}>{`1. ${t('LBL01022', '_샘플 빌드 등록')}`}</div>
        {/* 버튼행 = 선택이 있을 때만 (미선택 첫 화면 = 숨김, 2026-09-09). 권한 READ = 보이되 disabled
            (커스텀 버튼은 disabled, 공통 툴바 버튼은 숨김 — 2026-09-10 사용자 확정, lib/sampleAuth) */}
        <div className={styles.actions}>
          {showActions && (
            <div>
              {insertMode ? (
                <Button size='small' appearance='outlined' priority='normal' onClick={onCancel}>
                  {t('LBL00394', '_취소')}
                </Button>
              ) : (
                // 권한 없음(READ) 또는 빌드 데이터 원본 없음 → [신규] disabled
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={onInsert}
                  disabled={!isEditable || !build?.DPJT_CODE}
                >
                  {t('LBL01028', '_신규')}
                </Button>
              )}
              {!isEditable ||
                (!insertMode && !noteDirty && isDelete && build?.DPJT_BUILD_NO && (
                  <Button size='small' appearance='contained' onClick={onDelete}>
                    {t('LBL00407', '_삭제')}
                  </Button>
                ))}
              <Button
                size='small'
                appearance='contained'
                onClick={onSave}
                disabled={!isEditable || (!insertMode && !noteDirty)}
              >
                {t('LBL00395', '_저장')}
              </Button>
            </div>
          )}
        </div>
      </div>

      <SampleBuildHeader
        build={build}
        insertMode={insertMode}
        form={form}
        onFormChange={onFormChange}
        noteEdit={noteEdit}
        onOpenPicUserPopup={onOpenPicUserPopup}
        picUserName={picUserName}
        picTitle={picTitle}
        authReadOnly={authReadOnly}
        numRows={numRows}
      />
      <FootnoteGuide note={SDM2010_BUILD_SEQ_GUIDE} />
    </SampleLeftPanel>
  );
};
