import { type CSSProperties, useEffect, useRef, useState } from 'react';

import { Button, InputField } from '@shared/lges';
import { FunctionSearchIcon } from '@shared/lges-icons';

// ⭐ SPMS 공통 — 조회조건 "텍스트 박스 + 우측 팝업 조회 버튼" (features/master searchFields PopupSearchInput 이식본).
//   spms-demand 는 features/master 를 import 할 수 없어 그대로 옮겼다 (SDM 로컬 공통 원칙).
//   포커스 중에는 로컬 텍스트를 그대로 보여주고, blur/외부 값 변경 시에만 부모 값으로 동기화한다
//   — 부모가 값을 정리(콤마 split 등)해 되돌려 줄 때 방금 친 글자가 사라지는 걸 막는다.

interface PopupSearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onOpenPopup: () => void;
  disabled?: boolean;
  onFocus?: () => void;
}

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'stretch',
  gap: 4,
  width: '100%',
};

export const PopupSearchInput = ({
  value,
  onValueChange,
  onOpenPopup,
  disabled,
  onFocus,
}: PopupSearchInputProps) => {
  const [text, setText] = useState(value);
  const focusedRef = useRef(false);
  useEffect(() => {
    if (!focusedRef.current) setText(value);
  }, [value]);

  return (
    <div style={rowStyle}>
      <InputField
        fullWidth
        allowHangul
        disabled={disabled}
        value={text}
        onFocus={() => {
          focusedRef.current = true;
          onFocus?.();
        }}
        onBlur={() => {
          focusedRef.current = false;
          setText(value);
        }}
        onChange={e => {
          const next = (e.target as HTMLInputElement).value;
          setText(next);
          onValueChange(next);
        }}
      />
      <Button
        appearance='outlined'
        priority='normal'
        disabled={disabled}
        iconComponent={<FunctionSearchIcon appearance='lined' />}
        onClick={() => {
          if (!disabled) onOpenPopup();
        }}
      />
    </div>
  );
};
