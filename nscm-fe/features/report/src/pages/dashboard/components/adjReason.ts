// AI Model 조정 사유 값 — '유형^Comment'(FCST_ADJ 행 ADJ_REASON, PKG_DMF0084 실측 2026-12-11).
//   Comment 는 기타(ETC)일 때만 붙는다. 조회 SP 는 끝 '^' 를 떼고 돌려준다.

export const REASON_ETC = 'ETC';

export interface ReasonOption {
  value: string;
  label: string;
}

// '유형^Comment' → { code, text }. Comment 안의 '^' 를 살리려고 첫 '^' 에서만 나눈다.
export const parseReason = (raw: string): { code: string; text: string } => {
  const i = raw.indexOf('^');
  return i < 0 ? { code: raw, text: '' } : { code: raw.slice(0, i), text: raw.slice(i + 1) };
};

// 칸 표시 문구 — 유형 이름, Comment 가 있으면 '이름: Comment'. 목록에 없는 코드는 코드 그대로.
export const reasonDisplay = (raw: string, options: ReasonOption[]): string => {
  if (!raw) return '';
  const { code, text } = parseReason(raw);
  const name = options.find(o => o.value === code)?.label ?? code;
  return text ? `${name}: ${text}` : name;
};
