import { describe, expect, it } from 'vitest';

import { sanitizeNoticeHtml } from './notice-setup.util';
import { createNoticeImageElement, getClipboardImageFile } from './notice-setup.util';

const queryImg = (html: string) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content.querySelector('img');
};

describe('sanitizeNoticeHtml - 이미지', () => {
  it('data-notice-image 가 있는 img 는 유지하고 src 를 fileId 로 재조립한다', () => {
    const out = sanitizeNoticeHtml(
      '<p>x</p><img data-notice-image="F123" src="http://evil/x" onerror="alert(1)" alt="cap">'
    );
    const img = queryImg(out);
    expect(img).not.toBeNull();
    expect(img!.getAttribute('data-notice-image')).toBe('F123');
    expect(img!.getAttribute('onerror')).toBeNull();
    expect(img!.getAttribute('alt')).toBe('cap');
    expect(img!.getAttribute('src')).toContain('/file/image/F123');
    expect(img!.getAttribute('src')).not.toContain('evil');
  });

  it('data-notice-image 가 없는 img 는 제거한다', () => {
    const out = sanitizeNoticeHtml('<img src="http://evil/x" onerror="alert(1)">');
    expect(queryImg(out)).toBeNull();
  });
});

describe('sanitizeNoticeHtml - 글자 색상', () => {
  const querySpan = (html: string) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content.querySelector('span');
  };

  it('유효한 hex data-notice-color 는 보존하고 inline color 로 재조립한다', () => {
    const el = querySpan(sanitizeNoticeHtml('<span data-notice-color="#ff0000">t</span>'));
    expect(el!.getAttribute('data-notice-color')).toBe('#ff0000');
    expect(el!.style.color).toBe('rgb(255, 0, 0)');
  });

  it('입력 style 은 신뢰하지 않고 제거 후 검증된 값으로만 재조립한다', () => {
    const el = querySpan(
      sanitizeNoticeHtml(
        '<span data-notice-color="#0000ff" style="color:red;background:url(x)">t</span>'
      )
    );
    expect(el!.style.color).toBe('rgb(0, 0, 255)');
    expect(el!.style.background).toBe('');
  });

  it('잘못된 색상 값은 속성과 색을 모두 제거한다', () => {
    const el = querySpan(sanitizeNoticeHtml('<span data-notice-color="red;}evil">t</span>'));
    expect(el!.getAttribute('data-notice-color')).toBeNull();
    expect(el!.style.color).toBe('');
  });
});

describe('getClipboardImageFile', () => {
  const makeFile = (type: string) => new File(['x'], 'f', { type });

  it('이미지 파일이 있으면 첫 이미지 File 을 반환한다', () => {
    const data = { files: [makeFile('text/plain'), makeFile('image/png')] } as unknown as DataTransfer;
    expect(getClipboardImageFile(data)?.type).toBe('image/png');
  });

  it('이미지가 없으면 null 을 반환한다', () => {
    const data = { files: [makeFile('text/plain')] } as unknown as DataTransfer;
    expect(getClipboardImageFile(data)).toBeNull();
  });

  it('clipboardData 가 null 이면 null 을 반환한다', () => {
    expect(getClipboardImageFile(null)).toBeNull();
  });
});

describe('createNoticeImageElement', () => {
  it('data-notice-image·alt·src 를 세팅한 img 를 만든다', () => {
    const img = createNoticeImageElement('F7', 'cap.png');
    expect(img.tagName).toBe('IMG');
    expect(img.getAttribute('data-notice-image')).toBe('F7');
    expect(img.getAttribute('alt')).toBe('cap.png');
    expect(img.getAttribute('src')).toContain('/file/image/F7');
  });
});
