import type { MENU_ID, SHEETS } from './sample-prod-plan.constants';

export interface SearchCondition {
  boardTitle: string;
  regDateFr: string; // yyyymmdd
  regDateTo: string; // yyyymmdd
}

export type MainRow = ResponseData<MENU_ID, SHEETS.MAIN, 'data'>;
