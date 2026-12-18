import './immer-setup';
import './dayjs-setup';
import '@foundation/i18n';
import { Control, setLicenseKey } from '@mescius/wijmo';
import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './core/App';
import '@foundation/styles/wijmo/wijmo.scss';
import '@foundation/styles/date-picker.scss';
import '@foundation/styles/input-selection.scss';

setLicenseKey(import.meta.env.VITE_WIJMO_LICENSE_KEY ?? '');

// wijmo 값 필터(FlexGridFilter) 드롭다운의 검색창은 입력 후 Control._SEARCH_DELAY(ms) 뒤에
// 체크박스 목록을 다시 거른다(기본 500). 500ms 는 "검색어 입력 직후 Enter" 를 거의 항상 목록
// 재필터 전에 Apply 시켜 "필터가 안 먹는다" 는 체감을 준다(행 수 무관 전역 동작, SCP0120 신고
// 2026-12-16). 150 으로 낮춰 레이스 창을 줄인다 — 대용량 그리드의 키 입력당 재필터 비용을
// 완전히 0 으로 만들지 않도록 디바운스는 남긴다. underscore static 이라 공개 타입에 없어 캐스팅.
(Control as unknown as { _SEARCH_DELAY: number })._SEARCH_DELAY = 150;

// 빌드 환경(.env.* 의 VITE_ENV)을 <html data-env="..."> 로 새긴다.
// 레이어 색 등 환경별 테마 오버라이드(_global.scss 의 [data-env='stg'])의 기준이 된다.
document.documentElement.dataset.env = import.meta.env.VITE_ENV;

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<App />);
}

// TODO: remove, non-strict 테스트용
// if (root) {
//   ReactDOM.createRoot(root).render(<App />);
// }
 