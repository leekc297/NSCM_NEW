// SDM 공통 승격분 (project-registration/ProjectGrid 원본 — SDM1010/1020/5010 그리드가
// page 경계를 넘어 import 하던 것을 화면군 공통 위치로 이동. 로직 변경 없음).
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Tag, type TagColorType } from '@shared/lges';

const TAG_COLOR_TYPES: TagColorType[] = [
  'confirmed',
  'error',
  'warning-minor',
  'warning-major',
  'done',
  'colorA',
  'colorB',
  'colorC',
  'colorD',
  'secondary',
  'primary',
];

/**
 * 서버에서 내려온 COLOR_TYPE이
 * TagColorType에 해당하는 값인지 검사한다.
 *
 * 잘못된 값이면 secondary 사용.
 */
const normalizeTagColorType = (value: unknown): TagColorType => {
  if (typeof value === 'string' && TAG_COLOR_TYPES.includes(value as TagColorType)) {
    return value as TagColorType;
  }

  return 'secondary';
};

/* =========================================================
 * Tag Layer
 * ========================================================= */

interface TagInfo {
  label: string;
  colorType: TagColorType;
  mount: HTMLDivElement;
}

export interface TagLayerHandle {
  apply: (cell: HTMLElement, label: string, colorType: unknown) => void;

  clear: (cell: HTMLElement) => void;
}

/**
 * Tag 전용 DOM 생성
 */
const createMount = (): HTMLDivElement => {
  const mount = document.createElement('div');

  mount.dataset.projectStatusTag = 'true';

  /**
   * 중요:
   *
   * cell.style.position은 절대로 변경하지 않는다.
   *
   * Wijmo Cell은 자체 position 값을 이용해
   * Row / Column 위치를 계산하기 때문에
   * relative로 변경하면 Grid Layout이 깨질 수 있다.
   */
  mount.style.position = 'absolute';
  mount.style.left = '0';
  mount.style.top = '0';
  mount.style.right = '0';
  mount.style.bottom = '0';

  mount.style.display = 'flex';
  mount.style.alignItems = 'center';
  mount.style.justifyContent = 'center';

  mount.style.boxSizing = 'border-box';

  mount.style.pointerEvents = 'none';

  /**
   * Wijmo 기본 문자열보다 위에 표시
   */
  mount.style.zIndex = '1';

  /**
   * 셀의 배경색을 사용해
   * Wijmo 원본 문자열을 가린다.
   *
   * cell.textContent = ''처럼 직접 지우지 않기 때문에
   * Wijmo가 Cell Layout을 다시 계산하는 문제를 피한다.
   *
   * 배경은 inherit — getComputedStyle 스냅샷은 apply 뒤에 붙는 셀 클래스
   * (행 강조 등 formatItem 후순위 토글)를 놓쳐 Tag 칸만 흰색으로 남는다.
   */
  mount.style.background = 'inherit';

  return mount;
};

/**
 * Wijmo Cell 안에 LGES Tag를 Portal로 렌더링한다.
 *
 * createRoot를 사용하지 않는 이유:
 * 별도 React Root를 생성하면 LGES Design System이 사용하는
 * Theme Context가 끊길 수 있다.
 *
 * createPortal은 현재 React Tree의 Context를 그대로 유지한다.
 *
 * DOM 부착/제거는 formatItem 안에서 **동기로** 끝낸다 (setState updater 안에서 하지 않는다):
 * Wijmo updateCell 은 셀에 element 자식이 있으면 textContent='' 로 비운 뒤 원문을 다시 쓴다
 * (드래그 선택 = selectionChanged → refresh 마다). setState updater 는 React 가 render 할 때
 * 실행되므로(첫 호출만 eager) 그 안에서 mount 를 만들면 commit 전까지 원문(COMPLETE 등)이
 * 노출되어 깜빡인다. 떨어져 나온 mount 는 React 가 그린 Tag DOM 을 그대로 품고 있으므로
 * 동기로 다시 붙이기만 하면 공백 구간이 없다. state 는 Portal 목록 재렌더 트리거로만 쓴다.
 */
export const TagLayer = forwardRef<TagLayerHandle>((_props, ref) => {
  const tagsRef = useRef(new Map<HTMLElement, TagInfo>());

  const [, setVersion] = useState(0);

  const rerender = () => setVersion(v => v + 1);

  /**
   * React Portal key용 Cell ID
   */
  const cellIdsRef = useRef(new WeakMap<HTMLElement, number>());

  const nextCellIdRef = useRef(0);

  const getCellId = (cell: HTMLElement) => {
    let id = cellIdsRef.current.get(cell);

    if (id === undefined) {
      id = nextCellIdRef.current++;

      cellIdsRef.current.set(cell, id);
    }

    return id;
  };

  useImperativeHandle(
    ref,
    () => ({
      apply: (cell: HTMLElement, label: string, colorTypeValue: unknown) => {
        const colorType = normalizeTagColorType(colorTypeValue);

        const tags = tagsRef.current;

        const current = tags.get(cell);

        if (current) {
          /**
           * Wijmo가 mount DOM을 셀에서 떼어낸 경우 — 같은 mount를 동기로 다시 붙인다.
           * (배경은 inherit 라 선택 상태 등 셀 배경 변화를 그대로 따른다)
           */
          if (current.mount.parentElement !== cell) {
            cell.appendChild(current.mount);
          }

          /**
           * 같은 데이터라면 다시 렌더하지 않는다.
           */
          if (current.label === label && current.colorType === colorType) {
            return;
          }

          current.label = label;
          current.colorType = colorType;

          rerender();

          return;
        }

        const mount = createMount();

        cell.appendChild(mount);

        tags.set(cell, { label, colorType, mount });

        rerender();
      },

      clear: (cell: HTMLElement) => {
        const tags = tagsRef.current;

        const current = tags.get(cell);

        if (!current) {
          return;
        }

        /**
         * mount가 아직 Cell 안에 존재하면 제거
         */
        if (current.mount.parentElement === cell) {
          current.mount.remove();
        }

        tags.delete(cell);

        rerender();
      },
    }),
    []
  );

  return (
    <>
      {[...tagsRef.current.entries()].map(([cell, tag]) =>
        createPortal(
          <Tag colorType={tag.colorType} appearance='boxing'>
            {tag.label}
          </Tag>,
          tag.mount,
          String(getCellId(cell))
        )
      )}
    </>
  );
});

TagLayer.displayName = 'TagLayer';
