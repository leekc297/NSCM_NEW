import { useEffect, useState } from 'react';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDialog } from '@shared/components';
import { Button, FormItem, InputField } from '@shared/lges';
import { ControlConfirmIcon } from '@shared/lges-icons';
import { Grid } from '@shared/mui';

import { LBL, MSG, REASON_BINDING, REASON_MAX_LENGTH } from '../../sales-price-scheme.constants';
import { numberOf, showAlert } from '../../utils/sales-price-scheme.util';

import styles from './ProjectInputModal.module.scss';

// 입력 칸 하나 — binding = 그리드 칸, label = 컬럼 메타 라벨(양극재 관세는 룩업 이름).
export interface ProjectInputField {
  binding: string;
  label: string;
}

interface Props {
  open: boolean;
  modalClose: () => void;
  projectCode: string;
  projectName: string;
  fields: readonly ProjectInputField[];
  // 값을 넣은 칸만 넘긴다(빈 칸은 그리드 값을 바꾸지 않음). 숫자 칸은 number, 기타 사유는 string.
  onApply: (values: Record<string, number | string>) => void;
}

// Project Input (설계서 [개요] 팝업 목록 2 · popup-2). 서버 호출 없음 — 고른 행의 Project 에 넣을 입력 칸 값을 받아
//   그리드에 보이는 같은 Project 행에 한 번에 넣는다(넣는 일은 호출부 onApply). 저장은 그리드 Save.
//   입력 칸 순서 = 설계서 popup-2 B59 ~ B68, 양극재 관세 칸은 룩업 순서로 뒤에 붙는다(B69).
export const ProjectInputModal = ({
  open,
  modalClose,
  projectCode,
  projectName,
  fields,
  onApply,
}: Props) => {
  const { t } = useTranslation();
  const [values, setValues] = useState<Record<string, string>>({});

  // 열 때마다 빈 칸에서 시작한다 — 빈 칸은 "바꾸지 않음"이다.
  useEffect(() => {
    if (open) setValues({});
  }, [open]);

  const handleApply = () => {
    const picked: Record<string, number | string> = {};
    for (const { binding } of fields) {
      const raw = (values[binding] ?? '').trim();
      if (raw === '') continue;
      if (binding === REASON_BINDING) {
        if (raw.length > REASON_MAX_LENGTH) {
          showAlert(t(MSG.REASON_TOO_LONG, '_기타 사유는 200자를 넘을 수 없습니다.'));
          return;
        }
        picked[binding] = raw;
        continue;
      }
      const n = numberOf(raw);
      if (n === null) {
        showAlert(t(MSG.INVALID_NUMBER, '_유효한 숫자 형식이 아닙니다. {0}').replace('{0}', raw));
        return;
      }
      picked[binding] = n;
    }
    onApply(picked);
    modalClose();
  };

  const readOnlyField = (label: string, value: string) => (
    <Grid size={3}>
      <FormItem
        className={commonStyles.formItem}
        label={label}
        labelAlign='right'
        render={() => <InputField fullWidth readOnly value={value} />}
      />
    </Grid>
  );

  return (
    <CustomDialog
      size={1100}
      type='modaless'
      position='basic'
      open={open}
      handleClose={modalClose}
      disableEnforceFocus
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t(LBL.PROJECT_INPUT, '_Project Input')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.dialogContentWrapper}>
          <Grid container spacing={1}>
            {readOnlyField(t(LBL.PJT_CODE, '_PJT Code'), projectCode)}
            {readOnlyField(t(LBL.PROJECT, '_Project'), projectName)}
          </Grid>
          <Grid container spacing={1} className={styles.inputArea}>
            {fields.map(({ binding, label }) => (
              <Grid key={binding} size={binding === REASON_BINDING ? 6 : 3}>
                <FormItem
                  className={commonStyles.formItem}
                  label={label}
                  labelAlign='right'
                  render={() => (
                    <InputField
                      fullWidth
                      value={values[binding] ?? ''}
                      onChange={event =>
                        setValues(prev => ({ ...prev, [binding]: event.target.value }))
                      }
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
          <div className={styles.buttonWrapper}>
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel='Close'
              onClick={modalClose}
            />
            <Button
              appearance='contained'
              buttonLabel='Apply'
              iconComponent={<ControlConfirmIcon size='small' />}
              iconPosition='leading'
              priority='primary'
              size='medium'
              onClick={handleApply}
            />
          </div>
        </div>
      }
    />
  );
};
