#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""원천 문서(Markdown 표와 절) → 요구 원장 중간 행.

2026-12-05 VMO 20261205161943_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1절, 결정 D14.

  python -u tools/packs/spec/doc-spec/gen/spec_md.py <원천.md> [--out 중간행.jsonl]
  python -u tools/packs/spec/doc-spec/gen/spec_md.py --selftest

중간 행 형식과 판독 규칙은 spec_xlsx.py 와 같다(공용 엔진 SpecEngine).
위치 표기: page = 빈 값, section = 절 제목 경로('A > B'), row = 줄 번호(1부터).
Markdown 판독
  - 제목(#~######): 첫 낱말이 화면ID 꼴이면 화면 시작. 같거나 높은 단계 제목이 나오면 화면 끝
    제목 글은 Excel 제목 줄과 같이 원장 파일 힌트('조회조건', '그리드: 메인' 등)
  - 표(| 로 시작하는 줄): 칸 = 셀. 구분 줄(|---|)은 건너뜀
  - 목록·문단 줄: '키: 값' 이면 셀 2개, 아니면 셀 1개
  - 코드 블록 안 줄: 셀 1개(대부분 미해결로 남음)
  - HTML 주석(<!-- ... -->, 여러 줄 포함): 건너뜀. 같은 줄의 주석 밖 글은 읽음
"""
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
sys.dont_write_bytecode = True  # gen 폴더에 __pycache__ 를 남기지 않음
import spec_xlsx as core  # noqa: E402

HEAD_RE = re.compile(r'^(#{1,6})\s+(.*?)\s*#*\s*$')
SEP_RE = re.compile(r'^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$')
LIST_RE = re.compile(r'^\s*(?:[-*+]|\d+[.)])\s+(.*)$')
KV_RE = re.compile(r'^([^:：]{1,20})[:：]\s*(.+)$')


def strip_md(s):
    s = s.strip()
    s = re.sub(r'^\*\*(.*)\*\*$', r'\1', s)
    s = re.sub(r'^`(.*)`$', r'\1', s)
    return s.strip()


def split_row(line):
    s = line.strip()
    if s.startswith('|'):
        s = s[1:]
    if s.endswith('|') and not s.endswith('\\|'):
        s = s[:-1]
    parts = re.split(r'(?<!\\)\|', s)
    return [strip_md(p.replace('\\|', '|')) for p in parts]


def line_cells(text):
    t = strip_md(text)
    m = KV_RE.match(t)
    if m and m.group(2).strip():
        return [(0, strip_md(m.group(1))), (1, strip_md(m.group(2)))]
    return [(0, t)]


def drop_comments(lines):
    """HTML 주석을 뺀 줄 목록(줄 수 같음). 주석만 있던 줄은 None.
    코드 블록, 백틱 안과 닫는 표시가 없는 주석은 원문 그대로 둠"""
    out = []
    in_code = in_comment = False
    for i, line in enumerate(lines):
        if not in_comment:
            s = line.strip()
            if s.startswith('```') or s.startswith('~~~'):
                in_code = not in_code
                out.append(line)
                continue
            if in_code or '<!--' not in line:
                out.append(line)
                continue
        keep, pos = '', 0
        while True:
            if in_comment:
                end = line.find('-->', pos)
                if end < 0:
                    break
                in_comment, pos = False, end + 3
            start = line.find('<!--', pos)
            if start < 0:
                keep += line[pos:]
                break
            if (keep + line[pos:start]).count('`') % 2:
                keep += line[pos:start + 4]
                pos = start + 4
                continue
            if '-->' not in line[start + 4:] and not any('-->' in x for x in lines[i + 1:]):
                keep += line[pos:]
                break
            keep += line[pos:start]
            in_comment, pos = True, start + 4
        out.append(keep if keep.strip() else None)
    return out


def read_md(path, rel=None):
    rel = rel or os.path.relpath(path, core.ROOT).replace('\\', '/')
    with open(path, encoding='utf-8-sig') as f:
        lines = drop_comments(f.read().splitlines())
    eng = core.SpecEngine(rel, core.file_sha256(path))
    heads = []            # [(단계, 글)]
    screen_level = None
    in_code = False
    in_table = False

    def section():
        return ' > '.join(t for _, t in heads)

    for no, line in enumerate(lines, 1):
        if line is None:      # 주석만 있던 줄
            continue
        pos ={'page': '', 'section': section(), 'row': no}
        s = line.strip()
        if s.startswith('```') or s.startswith('~~~'):
            in_code = not in_code
            eng.blank()
            in_table = False
            continue
        if in_code:
            if s:
                eng.cells([(0, s)], pos)
            continue
        m = HEAD_RE.match(line)
        if m:
            level, text = len(m.group(1)), strip_md(m.group(2))
            while heads and heads[-1][0] >= level:
                heads.pop()
            heads.append((level, text))
            pos['section'] = section()
            in_table = False
            first = text.split()[0] if text.split() else ''
            if core.SCREEN_ID_RE.match(first):
                eng.scope_reset()
                eng.screen_start(first, pos, '절 제목')
                screen_level = level
                rest = text[len(first):].strip()
                eng.title(rest, pos)
            else:
                if screen_level is not None and level <= screen_level:
                    eng.scope_reset()
                    eng.screen_end()
                    screen_level = None
                eng.title(text, pos)
            continue
        if not s:
            eng.blank()
            in_table = False
            continue
        if s.startswith('|'):
            if SEP_RE.match(s):
                continue
            if not in_table:
                eng.blank()
                in_table = True
            eng.cells(list(enumerate(split_row(s))), pos)
            continue
        if in_table:
            eng.blank()
            in_table = False
        if re.match(r'^(-{3,}|\*{3,}|_{3,})$', s):
            eng.blank()
            continue
        lm = LIST_RE.match(line)
        body = lm.group(1) if lm else s
        if body.startswith('>'):
            body = body.lstrip('>').strip()
        eng.cells(line_cells(body), pos)
    return eng.finish()


def write_sample_md(path):
    out = ['# 화면 설계 시험 표본', '']
    for s in core.SAMPLE:
        if s['id']:
            name = next((v for k, v in s['info'] if k == '화면명'), '')
            out += ['## %s %s' % (s['id'], name), '']
        else:
            out += ['## %s' % s['sheet'], '']
        if s['info']:
            out += ['### 화면 정보', '']
            out += ['- %s: %s' % (k, v) for k, v in s['info']]
            out.append('')
        for title, head, rows in s['blocks']:
            out += ['### %s' % title, '']
            out.append('| ' + ' | '.join(head) + ' |')
            out.append('|' + '|'.join(['---'] * len(head)) + '|')
            for r in rows:
                out.append('| ' + ' | '.join(r) + ' |')
            out.append('')
        for t in s['text']:
            out += [t, '']
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(out) + '\n')


def selftest():
    tmp = tempfile.mkdtemp(prefix='spec_md_')
    path = os.path.join(tmp, 'sample_spec.md')
    write_sample_md(path)
    rows = read_md(path, rel='sample_spec.md')
    with open(path, encoding='utf-8') as f:
        lines = f.read().splitlines()

    def pos_ok(x):
        r = x['row']
        if not r or r > len(lines):
            return False
        return bool(x['cells']) and all(c in lines[r - 1] for c in x['cells'])
    res = core.check_rows(rows, 'md', pos_ok)
    sec_bad = [x for x in rows if not x['section'] or x['page'] != '']
    res.append(('md 절 경로 표기', not sec_bad, '어긋남 %d' % len(sec_bad)))
    # Excel 판독과 같은 표본 → 대상·상태별 행 수와 값이 같아야 함
    xpath = os.path.join(tmp, 'sample_spec.xlsx')
    core.write_sample_xlsx(xpath)
    xrows = core.read_xlsx(xpath, rel='sample_spec.xlsx')
    key = lambda x: (x['target'], x['row_status'], tuple(sorted(x['values'].items())))
    same = sorted(map(key, rows)) == sorted(map(key, xrows))
    res.append(('md·xlsx 같은 표본 값 일치 %d/%d행' % (len(rows), len(xrows)), same, '대상·상태·값 비교'))
    # HTML 주석 → 행 없음, 주석 밖 글과 코드 블록·백틱·닫히지 않은 주석은 그대로
    src = ['<!-- 한 줄 | 주석 -->', '앞 <!-- 가 --> 뒤', '<!-- 여러', '## 제목', '줄 --> 끝 글', '`<!-- 코드 -->`',
           '```', '<!-- 블록 -->', '```', '<!-- 안 닫힘']
    exp = [None, '앞  뒤', None, None, ' 끝 글', '`<!-- 코드 -->`', '```', '<!-- 블록 -->', '```', '<!-- 안 닫힘']
    got = drop_comments(src)
    res.append(('md HTML 주석만 뺌, 줄 수 유지', got == exp, '%d줄 → %d줄' % (len(src), len(got))))
    cpath = os.path.join(tmp, 'sample_comment.md')
    with open(cpath, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(['<!-- 시험 | 주석 -->'] + lines) + '\n')
    crows = read_md(cpath, rel='sample_spec.md')
    ok = [(x['row'] - 1, key(x)) for x in crows] == [(x['row'], key(x)) for x in rows]
    res.append(('md 첫 줄 주석 넣음 → 행 수·값 같고 줄 번호 1 밀림', ok, '%d행 → %d행' % (len(rows), len(crows))))
    # 화면 절 안 테이블 표('형식' 머리글, PK Y/N) → 초안, 화면ID, PK 순서
    dpath = os.path.join(tmp, 'sample_data.md')
    tbl = ['| ' + ' | '.join(r) + ' |' for r in core.DATA_SAMPLE]
    tbl.insert(1, '|' + '---|' * len(core.DATA_SAMPLE[0]))
    with open(dpath, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(['# %s 시험 화면' % core.DATA_SAMPLE_SCREEN, '', '## 데이터', ''] + tbl) + '\n')
    res.append(core.check_data_rows(read_md(dpath, rel='sample_data.md'), 'md'))
    return res, rows, tmp


if __name__ == '__main__':
    sys.exit(core.run_cli(sys.argv[1:], read_md, selftest, 'spec_md'))
