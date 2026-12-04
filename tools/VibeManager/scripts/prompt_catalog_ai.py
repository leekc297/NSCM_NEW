# -*- coding: utf-8 -*-
"""VMA 작업 고르기 2단계 S1: 규칙 분류(prompt_catalog.py)를 AI 로 보정 (2026-12-04 사용자 지시 '남은 항목 진행')
  규칙 분류 표본 정확도 34/40 → 틀린 것만 AI 가 고침. 분류 목록(대분류 7, 중분류)은 prompt_catalog.TAXO 그대로 쓰고 새 이름을 만들지 않음
  입력 = .vibe/prompt_catalog/prompts.jsonl(모든 출처, 2026-12-04 부터) · 결과 = .vibe/prompt_catalog/ai_fix.json { id: {cat1, cat2, rule1, rule2, at} } + checked(본 id)
  이미 본 id 는 다시 보내지 않음(새 프롬프트만). 호출 = tools/Harness/verify/llm_call.ask(읽기 전용, 새 세션)
  사용: python tools/VibeManager/scripts/prompt_catalog_ai.py [--batch 80] [--par 4] [--max-batches N] [--selftest]
"""
import json, os, sys, time, hashlib, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'tools', 'Harness', 'verify'))
import prompt_catalog as pc

OUT = os.path.join(ROOT, '.vibe', 'prompt_catalog'); FIX = os.path.join(OUT, 'ai_fix.json')


def pairs():
    s = [(c1, c2) for c1, c2, _ in pc.TAXO]; s.append(('진행·회신', '짧은 답·결정 회신'))
    out = []
    for p in s:
        if p not in out: out.append(p)
    return out


def taxo_text():
    by = {}
    for c1, c2 in pairs(): by.setdefault(c1, []).append(c2)
    return '\n'.join(f'- {c1}: ' + ', '.join(v) for c1, v in by.items())


def build_prompt(items):
    rows = '\n'.join(f"{r['id']} | {r['cat1']} / {r['cat2']} | {pc.flat(r['text'])[:300]}" for r in items)
    return f"""아래는 사용자가 Claude Code 에 보낸 업무 프롬프트와 규칙으로 붙인 분류다. 분류가 틀린 것만 고친다.
분류 목록(이 이름만 쓴다. 새 이름 금지):
{taxo_text()}
- 미분류: 미분류 (위 어느 것에도 맞지 않을 때만)
판단 기준: 글이 요청하는 일의 대상. VM, VMA, VMU, VMW, VMO 창이나 기능 이야기는 VM 도구 또는 VMO·BATCH JOB. 화면ID(DMF, SCP, SSP 등) 화면의 오류·데이터·속도는 DB·화면 보완. 짧은 진행 지시·답은 진행·회신.
파일을 읽지 말고 글만 보고 판단한다.
출력은 JSON 1개만: {{"fix": [{{"id": "...", "cat1": "...", "cat2": "..."}}]}} (맞는 것은 넣지 않는다. 다 맞으면 빈 배열)

id | 규칙 분류 | 글
{rows}
"""


def valid(c1, c2):
    return (c1, c2) in pairs() or (c1 == '미분류' and c2 == '미분류')


def load():
    try: return json.load(open(FIX, encoding='utf-8'))
    except Exception: return {'fix': {}, 'checked': {}}


def main(argv):
    import llm_call
    bs = int(argv[argv.index('--batch') + 1]) if '--batch' in argv else 80
    par = int(argv[argv.index('--par') + 1]) if '--par' in argv else 4
    mx = int(argv[argv.index('--max-batches') + 1]) if '--max-batches' in argv else 0
    rs = [json.loads(l) for l in open(os.path.join(OUT, 'prompts.jsonl'), encoding='utf-8')]
    # 2026-12-04 '클로드 계정에서 사용했던 목록': NSCM 만이 아니라 모든 출처(다른 프로젝트, claude.ai). 이미 본 id 는 다시 안 보냄
    st = load(); todo = [r for r in rs if r['id'] not in st['checked']]
    batches = [todo[i:i + bs] for i in range(0, len(todo), bs)]
    if mx: batches = batches[:mx]
    print(f'전체 {len(rs)} · 이미 봄 {len(rs) - len(todo)} · 이번 {sum(len(b) for b in batches)}건 {len(batches)}묶음', flush=True)
    t0 = time.time(); bad = 0; fails = []; cost = 0.0
    def one(b):
        return b, llm_call.ask('_PROMPT_CATALOG', 'catalog', build_prompt(b), rows=len(b), use_cache=False)
    with cf.ThreadPoolExecutor(par) as ex:
        for b, res in ex.map(one, batches):
            if not res.get('ok'):
                fails.append(res.get('why')); print('실패', res.get('why'), flush=True); continue
            cost += res.get('cost') or 0
            ids = {r['id']: r for r in b}; n = 0
            for f in (res['data'] or {}).get('fix') or []:
                i = f.get('id'); c1 = f.get('cat1'); c2 = f.get('cat2')
                if i not in ids: continue
                if not valid(c1, c2): bad += 1; continue
                r = ids[i]
                if (c1, c2) != (r['cat1'], r['cat2']): st['fix'][i] = {'cat1': c1, 'cat2': c2, 'rule1': r['cat1'], 'rule2': r['cat2'], 'at': time.strftime('%Y-%m-%dT%H:%M:%S')}; n += 1
            for i in ids: st['checked'][i] = 1
            json.dump(st, open(FIX, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
            print(f'묶음 {len(b)}건 고침 {n} · {round(time.time() - t0)}초', flush=True)
    print(json.dumps({'checked': len(st['checked']), 'fix': len(st['fix']), 'badName': bad, 'fails': len(fails), 'sec': round(time.time() - t0, 1)}, ensure_ascii=False))
    return 0 if not fails else 2


def selftest():
    ok = True
    def chk(n, c):
        nonlocal ok; print('PASS' if c else 'FAIL', n); ok = ok and c
    p = build_prompt([{'id': 'a1', 'cat1': '진행·회신', 'cat2': '짧은 답·결정 회신', 'text': 'VMA 탭 색 바꿔줘'}])
    chk('프롬프트 = 분류 목록, 글, 출력 틀', '화면 검증: ' in p and 'a1 | 진행·회신 / 짧은 답·결정 회신 | VMA 탭 색 바꿔줘' in p and '"fix"' in p)
    chk('분류 이름 검사', valid('VM 도구', 'VM 화면·표시') and not valid('VM 도구', '새 이름') and valid('진행·회신', '짧은 답·결정 회신'))
    chk('대분류 7개', len({c1 for c1, _ in pairs()}) == 7)
    print('ALL PASS' if ok else 'SOME FAIL'); return ok


if __name__ == '__main__':
    if '--selftest' in sys.argv: sys.exit(0 if selftest() else 1)
    sys.exit(main(sys.argv[1:]))
