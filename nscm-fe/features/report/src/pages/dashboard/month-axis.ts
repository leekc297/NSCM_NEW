// 월별 꺾은선 차트(수요 예측 추이·재고 전망) 공용 — 'YYYY-MM' 카테고리 축 유틸.

// 'YYYY-MM' 을 연속 월 번호로 — 형식이 다르면 null.
export const monthIndex = (text: string): number | null => {
  const m = /^(\d{4})-(\d{2})/.exec(text);
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
};

// 기준일(YYYYMMDD)의 달을 당월로 보고, 당월 기준 [from, to] 오프셋 범위의 'YYYY-MM' 목록.
//   예) from=-11, to=12 → 과거 12개월(당월 포함) ~ 미래 12개월. 기준일이 형식에 안 맞으면 빈 배열.
export const buildMonths = (yyyymmdd: string, from: number, to: number): string[] => {
  const base = monthIndex(`${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}`);
  const mm = Number(yyyymmdd.slice(4, 6));
  if (base === null || mm < 1 || mm > 12) return [];
  const months: string[] = [];
  for (let i = base + from; i <= base + to; i++) {
    months.push(`${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`);
  }
  return months;
};

// X축 라벨을 시작 달(first)부터 3개월 간격인 달과 끝 달(last)만 'YY-MM' 으로 표시하는 axisX.itemFormatter.
//   끝 달과 1개월 차이인 3개월 간격 라벨은 겹치므로 숨긴다. first·last 가 null 이면 라벨을 모두 숨긴다.
export const quarterLabelFormatter =
  (first: number | null, last: number | null) =>
  (_engine: unknown, label: { text: string }) => {
    const m = monthIndex(label.text);
    const show =
      m !== null &&
      first !== null &&
      last !== null &&
      (m === first || m === last || ((m - first) % 3 === 0 && last - m > 1));
    if (!show) label.text = '';
    // 라벨이 겹치지 않도록 'YYYY-MM' → 'YY-MM' 으로 줄인다.
    else label.text = label.text.slice(2);
    return label;
  };
