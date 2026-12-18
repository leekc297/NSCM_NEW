// AI Model 조정 팝업의 조정 사유 입력 팝업 — 'ADJ Reason' 행의 월 칸을 클릭(더블클릭)하면 연다.
//   사유 목록 = 콤보 DM_AS_FCST_ADJ_REASON(LOOKUP DMF0084_ADJ_REASON, DISPLAY_SEQ 순 — 기타(ETC)가 마지막).
//   저장 값 = '유형^Comment'(FCST_ADJ 행 ADJ_REASON, PKG_DMF0084 실측 2026-12-11). Comment 는 기타일 때만 받는다.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CustomDialog, CustomDropdown } from '@shared/components';
import { Button, InputField } from '@shared/lges';
import { Box } from '@shared/mui';

import { parseReason, REASON_ETC, type ReasonOption } from './adjReason';

const COMMENT_MAX = 200; // ADJ_REASON VARCHAR2(800 BYTE) — 한글 3byte 기준 여유를 둔 글자 수
const LABEL_SX = { fontSize: 13, fontWeight: 600, textAlign: 'left' } as const;

interface AdjReasonEditModalProps {
  title: string;
  options: ReasonOption[];
  initial: string; // 현재 '유형^Comment'
  onClose: () => void;
  onConfirm: (raw: string) => void;
}

export const AdjReasonEditModal = ({
  title,
  options,
  initial,
  onClose,
  onConfirm,
}: AdjReasonEditModalProps) => {
  const { t } = useTranslation();
  const [code, setCode] = useState(() => parseReason(initial).code);
  const [text, setText] = useState(() => parseReason(initial).text);
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (code === REASON_ETC && !text.trim()) {
      setError(t('MSG00013', '_필수 입력란을 입력해 주세요.'));
      return;
    }
    onConfirm(code === REASON_ETC ? `${code}^${text.trim()}` : code);
  };

  return (
    <CustomDialog
      size={300}
      height={180}
      position='basic'
      open
      title={title}
      handleClose={onClose}
      customContentArea={
        // 세로 배치 — 라벨을 칸 위 왼쪽에 두고 Reason 아래에 Comment 를 둔다(사용자 지시 2026-12-11).
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, p: 1, height: '100%' }}>
          <Box sx={LABEL_SX}>{t('LBL00625', 'Reason')}</Box>
          <CustomDropdown
            value={code}
            options={options}
            onChange={(_, value) => {
              setCode(value);
              setError('');
            }}
          />
          {code === REASON_ETC && (
            <>
              <Box sx={{ ...LABEL_SX, mt: 1 }}>Comment</Box>
              <InputField
                // 공통 InputField 는 기본이 한글 차단(영문 코드 입력용) — Comment 는 자유 문장이라 허용한다.
                allowHangul
                fullWidth
                autoFocus
                value={text}
                inputProps={{ maxLength: COMMENT_MAX }}
                error={!!error}
                helperText={error}
                onChange={e => {
                  setText(e.target.value);
                  setError('');
                }}
              />
            </>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 'auto' }}>
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t('LBL00108', 'Delete')}
              onClick={() => onConfirm('')}
            />
            <Button
              appearance='contained'
              priority='primary'
              size='medium'
              buttonLabel={t('LBL00716', 'OK')}
              onClick={handleConfirm}
            />
          </Box>
        </Box>
      }
    />
  );
};
