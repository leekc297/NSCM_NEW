import { buildComboOptions } from 'features/master/src/components';

import type { ComboResponse } from '@foundation/models';
import commonStyles from '@foundation/styles/common-styles.module.scss';
import { clsx } from '@shared/clsx';
import { CustomDropdown } from '@shared/components';
import { Button, FormItem, InputField } from '@shared/lges';
import { FunctionSearchIcon } from '@shared/lges-icons';

import { EXRT_TYPE, LBL } from '../exchange-rate-report.constants';
import type { RateCondition } from '../exchange-rate-report.types';

import styles from './RateTypeBar.module.scss';

interface Props {
  condition: RateCondition;
  typeRows: ComboResponse[] | undefined;
  onTypeChange: (exrtType: string) => void;
  onOpenVersion: () => void;
}

// 그리드 제목 줄의 조회조건 (설계서 [개요] B12 ~ B15) — Exchange Rate Type 콤보(필수) + Version(입력창 + 돋보기).
//   Version 은 이동계획일 때만 열리고, 사업계획 · 실적이면 비활성 · 빈 값이다(설계서 [사업부별 분기] H5).
//   직접 입력은 받지 않고 버전 선택 창으로만 고른다.
export const RateTypeBar = ({ condition, typeRows, onTypeChange, onOpenVersion }: Props) => {
  const { t } = useTranslation();
  const isMove = condition.exrtType === EXRT_TYPE.MOVE;
  return (
    <div className={styles.bar}>
      <FormItem
        className={clsx(commonStyles.formItem, styles.typeItem)}
        label={t(LBL.EXRT_TYPE, '_Exchange Rate Type')}
        labelAlign='right'
        required
        render={() => (
          <CustomDropdown
            value={condition.exrtType}
            options={buildComboOptions(typeRows)}
            onChange={(_, picked) => onTypeChange(String(picked ?? ''))}
          />
        )}
      />
      <FormItem
        className={clsx(commonStyles.formItem, styles.versionItem)}
        label={t(LBL.VERSION, '_Version')}
        labelAlign='right'
        render={() => (
          <div className={styles.versionInput}>
            <InputField fullWidth readOnly disabled={!isMove} value={condition.versionNo} />
            <Button
              appearance='outlined'
              priority='normal'
              disabled={!isMove}
              iconComponent={<FunctionSearchIcon appearance='lined' />}
              onClick={() => {
                if (isMove) onOpenVersion();
              }}
            />
          </div>
        )}
      />
    </div>
  );
};
