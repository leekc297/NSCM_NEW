import commonStyles from '@foundation/styles/common-styles.module.scss';
import { Button, InputField } from '@shared/lges';
import { FunctionSearchIcon } from '@shared/lges-icons';
import { createMultilinePasteHandler } from '@shared/paste';

// AS-IS 조회조건 Project/Model/Requestor 는 "텍스트 + 돋보기 팝업버튼"(design 02 §4.6).
//   SSP0015 ShipmentPsiDetailBar 디자인 참고 — 별도 sibling 버튼이 아니라 InputField 의
//   endAdornment 로 돋보기 버튼을 넣는 공용 popupSearchField 스타일. 직접입력도 되고 버튼으로
//   팝업 선택도 된다 — 단일값.
interface Props {
  value: string;
  onChange: (v: string) => void;
  onOpen: () => void;
  /** 한글 입력 허용(기본 false). 요청자명처럼 한글로 검색하는 칸에만 켠다. */
  allowHangul?: boolean;
}

export const PopupInput = ({ value, onChange, onOpen, allowHangul = false }: Props) => (
  <InputField
    fullWidth
    allowHangul={allowHangul}
    className={commonStyles.popupSearchField}
    value={value}
    InputProps={{
      endAdornment: (
        <Button
          appearance='outlined'
          priority='normal'
          iconComponent={<FunctionSearchIcon appearance='lined' />}
          onClick={onOpen}
        />
      ),
    }}
    inputProps={{
      onPaste: createMultilinePasteHandler(() => value, onChange),
    }}
    onChange={e => onChange(e.target.value)}
  />
);
