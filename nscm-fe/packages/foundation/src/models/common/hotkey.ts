export enum Hotkeys {
  F1 = 'manual',
  /**
   * Excel 다운로드 단축키. 값이 툴바 Excel 버튼 키('excel')와 같아 F2 키·Excel 버튼·화면의
   * `excel`(handler/false) override 가 한 키를 공유한다 — 단축키·버튼·권한숨김이 항상 함께 동작.
   */
  F2 = 'excel',
  F3 = 'sort',
  F4 = 'filter',
  F5 = 'search',
  F6 = 'condition',
  F7 = 'save',
  F8 = 'insert',
  F9 = 'delete',
  F10 = 'resetCondition',
  /**
   * 단축키 등록은 안 하지만 일괄 관리를 위해 등록.
   */
  _Upload = 'upload',
}

export type HotkeyConfig = Partial<Record<Hotkeys, false | (() => void)>>;
