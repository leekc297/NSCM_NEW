import { DatePickerCalendar } from '@shared/lges';

import { isYmd, ymdToDay } from '../../lib/date';

import styles from './DateRangeField.module.scss';

// ⭐ SPMS 공통 — 조회조건 기간(From ~ To) 필드. 값은 조회조건 저장 포맷 yyyymmdd 문자열 ('' = 미입력).
//   SDM1020 ProjectListForm 의 등록 완료일 JSX 를 그대로 옮긴 것 — To 의 mindate 는 From (역전 1차 방어,
//   최종 검증은 화면 validate 몫). 표시 포맷 'YYYY.MM.DD'.

interface DateRangeFieldProps {
  from: string;
  to: string;
  onChange: (next: { from: string; to: string }) => void;
  disabled?: boolean;
}

const toDay = (value: string) => (isYmd(value) ? ymdToDay(value) : null);

// DatePickerCalendar onChange 인자 (dayjs) — 저장 포맷 변환에 format 만 쓴다 (SDM1020 의 `as never` 캐스트 관례)
type PickedDate = { format: (template: string) => string } | null;

export const DateRangeField = ({ from, to, onChange, disabled }: DateRangeFieldProps) => (
  <div className={styles.periodSplit}>
    <div className={styles.datePickerFix}>
      <DatePickerCalendar
        usecase='date'
        elevation
        size='small'
        format='YYYY.MM.DD'
        disabled={disabled}
        value={toDay(from)}
        onChange={
          ((date: PickedDate) => {
            onChange({ from: date?.format('YYYYMMDD') ?? '', to });
          }) as never
        }
      />
    </div>
    <span className={styles.periodSep}>~</span>
    <div className={styles.datePickerFix}>
      <DatePickerCalendar
        usecase='date'
        elevation
        size='small'
        format='YYYY.MM.DD'
        disabled={disabled}
        value={toDay(to)}
        mindate={toDay(from) ?? undefined}
        onChange={
          ((date: PickedDate) => {
            onChange({ from, to: date?.format('YYYYMMDD') ?? '' });
          }) as never
        }
      />
    </div>
  </div>
);
