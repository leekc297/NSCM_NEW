import {
  InputField as BaseInputField,
  type InputFieldProps,
} from '@lges/design-system';
import { useEffect, useRef, type MutableRefObject, type Ref } from 'react';

/**
 * 공통 InputField — 기본으로 **한글 입력을 차단**하고, `allowHangul` 로 허용한다.
 *
 * 웹은 OS 키보드(IME)를 영문으로 "전환"할 수 없으므로(표준 API 없음, 구 ime-mode 는 Chromium 미지원),
 * 조합(IME)이 확정한 한글을 **제거**하는 방식으로 영문 전용을 흉내낸다 — 코드·ID 등 영문/숫자만 받는
 * 입력칸용. 조합 중엔 잠깐 보이다 확정(compositionend)/비조합 input 시점에 지워진다.
 *
 * `@shared/lges` 배럴이 이 래퍼를 `InputField` 로 export 하므로, 별도 수정 없이 모든 InputField 에
 * 적용된다. 한글이 필요한 칸(이름·비고·한글 검색 등)은 `<InputField allowHangul />`.
 *
 * 한글 범위: Jamo(1100-11FF)·호환 Jamo(3130-318F)·Jamo 확장A(A960-A97F)·음절(AC00-D7A3)·반각(FFA0-FFDC).
 */
const HANGUL = /[ᄀ-ᇿ㄰-㆏ꥠ-꥿가-힣ﾠ-ￜ]/g;

// 아래 strip 에서 .call(el, ...) 로 호출하므로 unbound 참조가 안전하다(React controlled input 값 강제 세팅용).
// eslint-disable-next-line @typescript-eslint/unbound-method
const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
  HTMLInputElement.prototype,
  'value'
)?.set;

export type InputFieldHangulProps = InputFieldProps & {
  /** 한글 입력 허용(기본 false = 한글 차단). 한글이 필요한 칸만 지정한다. */
  allowHangul?: boolean;
};

export const InputField = ({ allowHangul = false, ...rest }: InputFieldHangulProps) => {
  const inputElRef = useRef<HTMLInputElement | null>(null);
  // 폴리모픽(text/date/time) union 이라 inputRef 가 타입에 없을 수 있어 느슨히 꺼낸다.
  const userInputRef = (rest as { inputRef?: Ref<HTMLInputElement> }).inputRef;

  useEffect(() => {
    if (allowHangul) return;
    const el = inputElRef.current;
    if (!el) return;
    const strip = () => {
      const cleaned = el.value.replace(HANGUL, '');
      if (cleaned === el.value) return;
      const removed = el.value.length - cleaned.length;
      const caret = Math.max(0, (el.selectionStart ?? cleaned.length) - removed);
      // controlled input 은 DOM 값만 바꾸면 리렌더로 되돌아온다 → native setter + input 재발화로
      //   React onChange 를 태워 상태까지 정리한다(표준 방식).
      nativeInputValueSetter?.call(el, cleaned);
      el.setSelectionRange(caret, caret);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    // 조합 중(isComposing) input 은 건드리지 않고(조합 취소 방지), 확정/비조합 시점에만 지운다.
    const onInput = (e: Event) => {
      if (!(e as InputEvent).isComposing) strip();
    };
    const onCompositionEnd = () => strip();
    el.addEventListener('input', onInput);
    el.addEventListener('compositionend', onCompositionEnd);
    return () => {
      el.removeEventListener('input', onInput);
      el.removeEventListener('compositionend', onCompositionEnd);
    };
  }, [allowHangul]);

  // 내부 ref 로 DOM input 을 잡되, 화면이 넘긴 inputRef 도 함께 채운다(둘 다 유지).
  const setInputRef = (node: HTMLInputElement | null) => {
    inputElRef.current = node;
    if (typeof userInputRef === 'function') userInputRef(node);
    else if (userInputRef)
      (userInputRef as MutableRefObject<HTMLInputElement | null>).current = node;
  };

  // 폴리모픽 union 중 inputRef 가 없는 멤버(time 등) 때문에 inline prop 이 안 돼, 병합 후 캐스팅한다.
  const baseProps = { ...rest, inputRef: setInputRef } as unknown as InputFieldProps;
  return <BaseInputField {...baseProps} />;
};
