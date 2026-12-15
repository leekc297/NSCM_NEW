import { describe, expect, it } from 'vitest';

import { sanitizeNoticeHtml } from './noticeContent';

const queryImg = (html: string) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content.querySelector('img');
};

describe('noticeContent sanitizeNoticeHtml - 이미지', () => {
  it('data-notice-image 가 있는 img 는 유지하고 src 를 fileId 로 재조립한다', () => {
    const out = sanitizeNoticeHtml('<img data-notice-image="F9" src="http://evil/x" onerror="x()">');
    const img = queryImg(out);
    expect(img).not.toBeNull();
    expect(img!.getAttribute('data-notice-image')).toBe('F9');
    expect(img!.getAttribute('onerror')).toBeNull();
    expect(img!.getAttribute('src')).toContain('/file/image/F9');
    expect(img!.getAttribute('src')).not.toContain('evil');
  });

  it('data-notice-image 가 없는 img 는 제거한다', () => {
    expect(queryImg(sanitizeNoticeHtml('<img src="http://evil/x">'))).toBeNull();
  });
});

describe('noticeContent sanitizeNoticeHtml - 굵게/기울임/밑줄 스타일 속성', () => {
  const span = (html: string) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content.querySelector('span');
  };

  it('data-notice-bold/italic/underline(on|off) 속성은 span 에 보존한다', () => {
    const out = sanitizeNoticeHtml(
      '<span data-notice-bold="on" data-notice-italic="off" data-notice-underline="on">t</span>'
    );
    const el = span(out);
    expect(el!.getAttribute('data-notice-bold')).toBe('on');
    expect(el!.getAttribute('data-notice-italic')).toBe('off');
    expect(el!.getAttribute('data-notice-underline')).toBe('on');
  });

  it('허용되지 않는 값은 속성을 제거한다', () => {
    const el = span(sanitizeNoticeHtml('<span data-notice-bold="evil">t</span>'));
    expect(el!.getAttribute('data-notice-bold')).toBeNull();
  });
});

describe('noticeContent sanitizeNoticeHtml - 글자 색상', () => {
  const span = (html: string) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content.querySelector('span');
  };

  it('유효한 hex data-notice-color 는 보존하고 inline color 로 재조립한다', () => {
    const el = span(sanitizeNoticeHtml('<span data-notice-color="#ff0000">t</span>'));
    expect(el!.getAttribute('data-notice-color')).toBe('#ff0000');
    expect(el!.style.color).toBe('rgb(255, 0, 0)');
  });

  it('입력 style(color 외 포함)은 신뢰하지 않고 제거 후 값으로만 재조립한다', () => {
    const el = span(
      sanitizeNoticeHtml(
        '<span data-notice-color="#0000ff" style="color:red;background:url(x)">t</span>'
      )
    );
    expect(el!.style.color).toBe('rgb(0, 0, 255)');
    expect(el!.style.background).toBe('');
  });

  it('잘못된 색상 값은 속성과 색을 모두 제거한다', () => {
    const el = span(sanitizeNoticeHtml('<span data-notice-color="red;}evil">t</span>'));
    expect(el!.getAttribute('data-notice-color')).toBeNull();
    expect(el!.style.color).toBe('');
  });
});
