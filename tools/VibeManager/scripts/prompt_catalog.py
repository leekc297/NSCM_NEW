# -*- coding: utf-8 -*-
"""VMA 작업 선택 1단계: Claude Code 로 작업한 프롬프트 취합·분류 (2026-12-04 사용자 지시)
'현재까지 클로드코드를 통해서 작업했던 프롬프트의 목록을 취합해서 사용자가 직접 입력하지 않아도 되도록 작업을 선택.
 자주 했던 작업은 답을 얻기까지의 과정을 기억해서 바로 답을 낼 수 있도록'

출처
  1) ~/.claude/projects/<프로젝트 폴더>/*.jsonl (맨 위 폴더 파일만. 하위 에이전트 기록 제외)
     - entrypoint claude-vscode, cli = 사람이 VS Code 에 쓴 글(그대로)
     - entrypoint sdk-cli = VM 이 보낸 글. ' — 참고 후: ' 뒤가 사람 글(orch-usercheck.js wbMatch 와 같은 기준). 없으면 VMO, BATCH JOB 자동 글
     - attachment queued_command = 응답 중 끼워 넣은 글('[추가 요청: ...]' 머리말 뒤)
  2) .vibe/history/*/*/meta.json source = menu, chain (VM 메뉴, 연속 실행) = 횟수만
결과 = .vibe/prompt_catalog/prompts.jsonl, catalog.json, Doc/VM_PROMPT_CATALOG_<날짜>.md
사용: python tools/VibeManager/scripts/prompt_catalog.py [--root C:/Projects/NSCM] [--no-cache] [--no-md] [--selftest] [--refresh [--ai]] (refresh = 당일 글 추가 취합, Doc md 안 씀, 끝에 pick.json)
"""
import json, os, re, sys, glob, time, hashlib, collections, statistics

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
REF = ' — 참고 후: '
ADD_HEAD = '[추가 요청: 진행 중인 작업에 합침]'
SID = re.compile(r'\b(?:DMF|SCP|SSP|FP|SCM|SYS|DM|COM|CMN|EG|POP)[A-Z]?\d{3,4}[A-Z]?\b')
SKIP_HEAD = ('<task-notification>', '<local-command', '<command-message>', 'Caveat:', '[Image', 'Continue from where you left off',
             'This session is being continued', '[Request interrupted', '<system-reminder>', '<bash-input>', '<bash-stdout>', '<user-prompt-submit-hook>')

# 3단계 분류(2026-12-04 사용자 지시 '대분류 5~7개, 하위 중분류 최대 5~7개, 그 하위에 실제 프롬프트의 상세 분류')
#   대분류 7개 · 대분류마다 중분류 5개 이하 · 상세 = 프롬프트마다(화면ID + 첫 문장 요지, detail_of)
#   위에서부터 첫 일치. 순서 = 좁은 뜻이 먼저(예: '조회 속도' 가 'PKG·SP' 보다 먼저)
TAXO = [
    ('진행·회신', '남은 항목 진행', r'\A(?:(?:남은|잔여) ?(?:항목|작업|분)|작업 ?재개|재개|진행해 ?주세요|계속|네[ ,.]|진행$|\d+ ?번 진행|권장대로|그 방식으로)|\A.{0,40}(?:남은 항목 진행|남은 작업 진행|이어서 진행|계속 진행|진행 ?바랍니다)'),
    ('DB·화면 보완', '조회 속도', r'속도|느리|느려|오래 걸|오래 수행|성능|TIMEOUT|타임아웃|time ?out|지연|5분'),
    ('이관·검증 쿼리', '검증 쿼리 회신', r'검증 ?쿼리|점검 ?쿼리|쿼리 결과|결과 회신|회신 ?(?:합니다|드립니다)|실행 결과(?:입니다|를 붙)|<pasted_content[^>]*>[^<]{0,4000}?(?:SELECT|ORA-|ROWS? |COUNT|건수)'),
    ('이관·검증 쿼리', '클라우드 이관 패키지', r'클라우드|이관|MIGRATE|deploy|배포 ?패키지|cloud'),
    ('이관·검증 쿼리', '사내 DB 적용', r'사내 ?(?:DB|적용|PKG|ZIOUI1)|ZIOUI1|적용해 ?주세요'),
    ('화면 검증', '미검증 해소', r'미검증|미판단|해소'),
    ('화면 검증', 'CheckList 실행·재수행', r'check ?list|체크 ?리스트|run_verify|재수행|재점검'),
    ('화면 검증', '판정·결함 판단', r'판정|결함|오류 ?아님|해당 ?없음|FAIL|PASS|사용자 ?의견|TO-BE ?RULE'),
    ('화면 검증', 'E2E·AS-IS 실측', r'E2E|단위 ?테스트|playwright|시나리오|런처|AS-IS ?(?:실측|실행|화면)|asis ?live|스냅샷|대조표'),
    ('DB·화면 보완', 'PKG·SP 오류 보완', r'PKG|\bSP\b|프로시저|패키지|ORA-\d|SQL ?ERROR|Sql Error|오라클|Oracle'),
    ('DB·화면 보완', '화면 동작 오류', r'(?:DMF|SCP|SSP|SYS|FP)\d{4}[\s\S]{0,200}(?:오류|에러|error|안 ?됩|안 ?보|이상)'),
    ('DB·화면 보완', '데이터·메타 확인', r'테이블|TABLE|GTT|컬럼|쿼리|QUERY|SQL|\bDB\b|메타|데이터 ?(?:가|를|는|이|확인|건)|건수|LOOKUP|권한'),
    ('DB·화면 보완', '화면 동작 오류', r'가이드|nscm-fe|nscm-be|화면 ?(?:오류|에러|수정|보완)|버튼|버턴|그리드|팝업|콤보|조회 ?조건|저장|\bFE\b|\bBE\b|UI\b'),
    ('VMO·BATCH JOB', 'BATCH JOB 운영', r'BATCH ?JOB|병렬|묶음|대기열|park'),
    ('VMO·BATCH JOB', '개선안·자가진단', r'개선안|자가 ?진단|자가 ?보완|보완 ?대상|Overall ?Review|컨설팅|사람 ?(?:승인|판단)|권장안으로|개선 ?항목'),
    # 2026-12-07 사용자 지시 'JARVIS 용어를 모두 ORBIT 으로 변경': 분류 이름은 ORBIT, 지난 글을 찾으려고 옛 이름(자비스, JARVIS)도 그대로 찾음
    ('VMO·BATCH JOB', 'PULSE·상황판', r'상황판|PULSE|ORBIT|자비스|JARVIS|JAVIS'),
    ('VMO·BATCH JOB', '사건·감시', r'사건|감시|모니터링|GATE|멈춤|중단|재실행|실패'),
    ('VMO·BATCH JOB', 'PULSE·상황판', r'PULSE|ORBIT|자비스|JARVIS|JAVIS|상황판|3D|회전'),
    ('VMO·BATCH JOB', 'VMO 일반', r'VMO|오케스트라'),
    ('VM 도구', 'VMW 업무', r'VMW|솔루션|[매메]뉴얼|소개 ?자료|설계서|분석서|LOOKUP 이관|속도 ?점검'),
    ('VM 도구', 'VM 화면·표시', r'박스|리로드|다시 ?로드|VMA|VMU|\bVM\b|워크벤치|Workbench|탭|TABPAGE|콘솔|Console|HISTORY|프롬프트|스피너|툴팁|TOOLTIP|아이콘|테마|THEME|창|메뉴|버튼 ?색|글자|표시'),
    ('VM 도구', 'VM 설정·도구', r'Vibe ?Manager|환경 ?설정|harness|하네스|생성기|검사기|검사 ?엔진|도구|스크립트|CLI'),
    ('문서·룰', '문서·산출물', r'HTML|문서|PPT|pptx|엑셀|xlsx|Excel|보고서|README|시트'),
    ('문서·룰', '룰·메모리', r'룰|규칙|rule|hook|훅|메모리에 ?(?:저장|기록|남)|기억|CLAUDE\.md|문장'),
    ('진행·회신', '서버·환경·백업', r'컴파일|install|서버|기동|재기동|포트|vite|bootRun|VPN|설치|CPU|프로세스|재시작|재부팅|로그인|git|커밋|commit|push|백업|BACKUP|빌드'),
    ('진행·회신', '질의·상태 확인', r'\?$|？$|인가요|나요|까요|있나|맞나|확인해 ?주세요|알려 ?주세요|현황|상태|몇 ?건|얼마|원인'),
]
TAXO = [(c1, c2, re.compile(p, re.I | re.M)) for c1, c2, p in TAXO]
CAT1 = ['화면 검증', 'DB·화면 보완', '이관·검증 쿼리', 'VM 도구', 'VMO·BATCH JOB', '문서·룰', '진행·회신']


VM_WORD = re.compile(r'Vibe ?Manager|하네스|harness|\bVM[AOUW]?\b|VM#|워크벤치|Workbench|PULSE|ORBIT|자비스|JARVIS|JAVIS|오케스트라', re.I)


def classify2(t):
    s = t[:600]
    # VM 창 이야기(화면ID 없음)는 '버튼', '표시' 같은 낱말이 있어도 VM 쪽 분류를 먼저 봄
    if VM_WORD.search(s) and not SID.search(s):
        for c1, c2, rx in TAXO:
            if c1 in ('VMO·BATCH JOB', 'VM 도구') and rx.search(s): return c1, c2
    if len(t.strip()) <= 25 and not SID.search(s):  # 짧은 글(25자 이하, 화면ID 없음)은 진행·회신 안에서만 봄
        for c1, c2, rx in TAXO:
            if c1 == '진행·회신' and c2 != '질의·상태 확인' and rx.search(s): return c1, c2
        for c1, c2, rx in TAXO:  # 짧아도 업무 낱말(메타데이터, 상황판 등)이 있으면 그 분류
            if c1 not in ('진행·회신',) and rx.search(s) and len(rx.search(s).group(0)) >= 2: return c1, c2
        for c1, c2, rx in TAXO:
            if c2 == '질의·상태 확인' and rx.search(s): return c1, c2
        return '진행·회신', '짧은 답·결정 회신'
    for c1, c2, rx in TAXO:
        if rx.search(s): return c1, c2
    if len(t.strip()) <= 40: return '진행·회신', '짧은 답·결정 회신'
    return '미분류', '미분류'


def classify(t):
    return classify2(t)[1]


def detail_of(t, sid=''):
    """상세 분류 = 화면ID + 첫 문장 요지(앞 50자, 머리 인사·군더더기 제거)"""
    s = re.sub(r'<pasted_content[\s\S]*?</pasted_content>', ' [붙여 넣은 글] ', t)
    s = re.sub(r'^(?:(?:그리고|그럼|네|예|음|아|추가로|또)[ ,.…]+)+', '', s.strip()).strip() or s.strip()  # 머리 인사 먼저 빼고 첫 문장
    s = re.split(r'(?<=[.!?。])\s|\n', s, maxsplit=1)[0]
    s = re.sub(r'\s+', ' ', s)[:50]
    return (sid + ' · ' if sid and sid not in s else '') + s


def norm_key(t):
    s = SID.sub('{ID}', t.split('\n', 1)[0])
    s = re.sub(r'\d+', '#', s)
    s = re.sub(r'[^\w{}#가-힣 ]+', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s[:40]


SKIP_TOOL = re.compile(r'^(?:mcp__ccd_turn__|TodoWrite|ToolSearch|ScheduleWakeup|Monitor|TaskStop|SendMessage|ListAgents|ReportFindings)')
PROG = re.compile(r'(?:^|[\s;&|(])((?:python3?|py|node|powershell|pwsh|sqlplus|git|npx|gradlew(?:\.bat)?|vite(?:\.cmd)?)\b(?:\s+-[a-zA-Z]+)*\s*([^\s;&|]+\.(?:py|js|ps1|sql|mjs|cjs|ts))?)')


PATHS = re.compile(r'(?:tools|Doc|nscm-fe|nscm-be|\.vibe|_analysis|_artifacts|GSCM)/[\w./{}가-힣-]+\.(?:jsonl|json|js|py|ps1|sql|csv|md|xlsx|tsx|ts|log|txt|html)\b')


def norm_step(s):
    """단계 비교용 모양: 명령 = 프로그램 + 스크립트 경로, 파일 = 경로(화면ID → {ID}, 숫자 → #). 턴 관리 도구는 '' (빼기)"""
    n, _, tgt = s.partition(': ')
    if SKIP_TOOL.match(n): return ''
    if n in ('Bash', 'PowerShell'):
        c = tgt.replace('\\', '/')
        cdm = re.match(r'^\s*(?:cd|Set-Location)\s+"?([^\s";&]+)"?\s*(?:&&|;)\s*', c)
        base = ''
        if cdm:
            base = re.sub(r'^(?:/c|[Cc]:)/Projects/NSCM/?', '', cdm.group(1)).strip('/')
            c = c[cdm.end():]  # 앞의 폴더 이동 빼기
        if base and not PATHS.search(c):  # 폴더 이동 뒤 파일 이름만 쓴 명령 = 폴더 + 파일 이름
            fm = re.search(r'(?<![\w/.-])([\w{}가-힣-]+(?:/[\w{}가-힣.-]+)*\.(?:py|js|ps1|sql|json|jsonl|csv|md|xlsx|ts|tsx|log|txt|html))\b', c)
            if fm: c = base + '/' + fm.group(1) + ' ' + c
        c = re.sub(r'^\s*(?:timeout\s+\d+\s+|date\s*\S*\s*(?:&&|;)\s*)+', '', c)
        fp = PATHS.search(c)
        if fp: tgt = fp.group(0)  # 명령이 쓰는 첫 프로젝트 파일(스크립트, 읽는 파일)
        else:
            m = PROG.search(c)
            tgt = (m.group(1).split(' ')[0] + (' ' + m.group(2) if m.group(2) else '')) if m else ' '.join(c.split()[:2])
    elif n == 'Grep': tgt = tgt.split(' @ ', 1)[-1]
    elif n == 'Glob': tgt = tgt.split(' @ ', 1)[-1] or tgt
    s = f'{n}: {tgt}'.strip()
    s = SID.sub('{ID}', s)
    s = re.sub(r'\d{4}-?\d\d-?\d\d[_T ]?\d{0,6}', '{DATE}', s)
    s = re.sub(r'\d{3,}', '#', s)  # 3자리 이상 숫자만(e2e 같은 경로 이름은 그대로)
    return s[:140]


def step_of(c):
    n = c.get('name') or '?'; i = c.get('input') or {}
    if n in ('Bash', 'PowerShell'): tgt = (i.get('command') or '').replace('\n', ' ')[:400]
    elif n in ('Read', 'Edit', 'Write', 'NotebookEdit'): tgt = i.get('file_path') or i.get('notebook_path') or ''
    elif n == 'Grep': tgt = f"{i.get('pattern', '')} @ {i.get('path') or i.get('glob') or ''}"
    elif n == 'Glob': tgt = f"{i.get('pattern', '')} @ {i.get('path') or ''}"
    elif n == 'Agent': tgt = i.get('description') or ''
    elif n == 'Skill': tgt = i.get('skill') or ''
    else: tgt = ''
    tgt = str(tgt).replace('\\', '/')
    tgt = re.sub(r'^[Cc]:/Projects/NSCM/', '', tgt)
    return f'{n}: {tgt}'[:420]


def text_of(content):
    if isinstance(content, str): return content
    if isinstance(content, list):
        if any(isinstance(x, dict) and x.get('type') == 'tool_result' for x in content): return None
        return '\n'.join(x.get('text', '') for x in content if isinstance(x, dict) and x.get('type') == 'text')
    return None


def split_vm(t):
    """sdk-cli 글 → (창, 화면ID, 사람 글) 또는 None(자동 글)"""
    k = t.find(REF)
    if k < 0: return None
    head = t[:k]; body = t[k + len(REF):]
    v = body.find(' [검증 쿼리 자동 회신 결과 ')
    if v >= 0: body = body[:v]
    m = re.search(r'\[화면 ID 없음 · ([^\]]+)\]', head)
    if m: return ('vma', '', body.strip())
    m = re.search(r'\[화면 ([A-Z]{2,4}\d{3,4}[A-Z]?)', head) or SID.search(head)
    return ('vmu', m.group(1) if m and m.groups() else (m.group(0) if m else ''), body.strip())


def human_text(t):
    t = t.strip()
    if t.startswith(ADD_HEAD):
        p = t.find('\n\n'); t = t[p + 2:].strip() if p >= 0 else ''
    return t


def scan_file(f, proj):
    recs = []; cur = None; sess = os.path.basename(f)[:-6]; auto = collections.Counter()
    def close():
        if cur is not None: recs.append(cur)
    with open(f, encoding='utf-8', errors='replace') as fh:
        for ln in fh:
            isu = '"type":"user"' in ln; isa = '"type":"assistant"' in ln; isq = '"queued_command"' in ln
            if not (isu or isa or isq): continue
            if isu and not isq and '"tool_result"' in ln[:3000]: continue
            try: j = json.loads(ln)
            except Exception: continue
            ty = j.get('type'); ts = j.get('timestamp') or ''
            if ty == 'assistant':
                if cur is None: continue
                cur['last'] = ts or cur['last']
                for c in (j.get('message') or {}).get('content') or []:
                    if isinstance(c, dict) and c.get('type') == 'tool_use' and len(cur['steps']) < 300: cur['steps'].append(step_of(c))
                continue
            if j.get('isSidechain') or j.get('isMeta'): continue
            ent = j.get('entrypoint') or ''
            if ty == 'attachment' or (j.get('attachment') or {}).get('type') == 'queued_command':
                a = j.get('attachment') or {}
                if a.get('type') != 'queued_command': continue
                t = text_of(a.get('prompt'));
                if not t: continue
                kind = 'mid'
            elif ty == 'user':
                t = text_of((j.get('message') or {}).get('content'))
                if not t: continue
                kind = 'prompt'
            else: continue
            # VS Code 가 붙이는 선택 영역, 열린 파일 안내는 사람 글이 아님 → 떼어 냄
            t = re.sub(r'<ide_(?:selection|opened_file)>[\s\S]*?</ide_(?:selection|opened_file)>', '', t).strip()
            if not t or t.startswith(SKIP_HEAD): continue
            if t.startswith('<command-name>'): auto['[Claude 명령] ' + (re.search(r'<command-name>([^<]*)', t) or [None, ''])[1]] += 1; continue
            if t.startswith('<cross-session-message'): auto['[다른 세션 메시지]'] += 1; continue
            if t.startswith('<agent-message'): auto['[하위 에이전트 메시지]'] += 1; continue
            if re.match(r'^\.?claude/agents/|^\.claude[/\\]agents', t) or '.claude/agents/vm-orchestra.md' in t[:200]: auto['[VMO 에이전트 글]'] += 1; close(); cur = None; continue
            win, sid, origin = '', '', 'vscode'
            if ent == 'sdk-cli' or REF in t[:6000]:
                r = split_vm(t)
                if r is None:
                    # VMO·BATCH JOB 자동 글 = 사람 글 아님. 단 옛 VM 입력 칸 글은 '참고 후' 표지 없이 머리말 뒤에 붙음 → 후보(origin auto)로 남겨 runs.log 와 짝 맞춤
                    auto[norm_key(t)[:30]] += 1; close()
                    cur = {'ts': ts, 'last': ts, 'session': sess, 'proj': proj, 'entry': ent, 'origin': 'auto', 'kind': kind, 'win': '', 'screen': '', 'text': t[:20000], 'steps': []}
                    continue
                win, sid, t = r; origin = 'vm'
            t = human_text(t)
            if len(t) < 2: continue
            if not sid:
                m = SID.search(t[:300]); sid = m.group(0) if m else ''
            if kind == 'mid' and cur is not None:  # 끼워 넣은 글은 앞 프롬프트의 과정과 이어짐 → 별도 행 + 과정은 앞 행에 남김
                recs.append({'ts': ts, 'last': ts, 'session': sess, 'proj': proj, 'entry': ent, 'origin': origin, 'kind': 'mid', 'win': win, 'screen': sid, 'text': t[:4000], 'steps': []})
                continue
            close()
            cur = {'ts': ts, 'last': ts, 'session': sess, 'proj': proj, 'entry': ent, 'origin': origin, 'kind': kind, 'win': win, 'screen': sid, 'text': t[:4000], 'steps': []}
    close()
    return recs, dict(auto)


def flat(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def ms_of(s):
    try:
        from datetime import datetime
        return int(datetime.fromisoformat(str(s).replace('Z', '+00:00')).timestamp() * 1000)
    except Exception: return None


RUNS_LINE = re.compile(r'^(\d{4}-\d\d-\d\dT\S+)\tworkbench\tstart\t[^\t]*\tprompt(:inject)?: (.*)$')


def runs_inputs(f):
    """runs.log 워크벤치 입력 줄 → [(ms, 앞 글, 'inject'|'', 글)]. 첫 줄 6자 미만은 뺌(orch-usercheck.js wbInputs 와 같은 기준)"""
    out = []
    try: lines = open(f, encoding='utf-8', errors='replace').read().splitlines()
    except Exception: return out
    for ln in lines:
        m = RUNS_LINE.match(ln)
        if not m: continue
        ms = ms_of(m.group(1)); t = m.group(3)
        if ms is None or len(flat(t)) < 6: continue
        out.append((ms, t, 'inject' if m.group(2) else '', t))
    return out


def secs(a, b):
    try:
        from datetime import datetime
        f = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00'))
        return max(0, int((f(b) - f(a)).total_seconds()))
    except Exception: return None


def common_steps(items, ratio=0.5, top=40):
    """묶음 안 실행들의 절반 넘게 나온 단계(정규화) → 평균 위치 순"""
    n = len(items); cnt = collections.Counter(); pos = collections.defaultdict(list)
    for it in items:
        seen = set(); L = max(1, len(it['steps']))
        for i, s in enumerate(it['steps']):
            k = norm_step(s)
            if not k or k in seen or ('/' not in k and '.' not in k.split(': ', 1)[-1]): continue  # 파일 없는 명령(python, grep -n)은 과정 비교에서 뺌
            seen.add(k); cnt[k] += 1; pos[k].append(i / L)
    out = [(k, c) for k, c in cnt.items() if c > n * ratio]
    out.sort(key=lambda kc: statistics.mean(pos[kc[0]]))
    out = sorted(out, key=lambda kc: -kc[1])[:top]; out.sort(key=lambda kc: statistics.mean(pos[kc[0]]))
    return [{'step': k, 'runs': c} for k, c in out]


def recipe_of(runs):
    """답까지 과정 기억(2단계 S2): 과정 기록 있는 실행 → {runs, medianSec, steps[모양, 실행 수]}.
       2번 이상 실행 = 절반 넘게 나온 단계(평균 위치 순), 1번 = 그 실행의 파일 단계 순서(같은 단계 1번). 단계 모양 = norm_step(화면ID → {ID})"""
    ws = [r for r in runs if r.get('steps')]
    if not ws: return None
    sl = [r['sec'] for r in ws if r.get('sec') is not None]
    if len(ws) >= 2: st = common_steps(ws, 0.5, 15)
    else:
        seen = []; st = []
        for s in ws[0]['steps']:
            k = norm_step(s)
            if not k or k in seen or ('/' not in k and '.' not in k.split(': ', 1)[-1]): continue
            seen.append(k); st.append({'step': k, 'runs': 1})
            if len(st) >= 15: break
    return {'runs': len(ws), 'medianSec': int(statistics.median(sl)) if sl else None, 'steps': st}


def _kst(ts):
    ms = ms_of(ts)
    return time.strftime('%Y-%m-%d %H:%M', time.localtime(ms / 1000)) if ms else ''


def _cell(s):
    return str(s).replace('|', '/').replace('\n', ' ').strip()


def write_md(cat, path):
    """사람이 읽는 요약. 다시 돌리면 새로 씀(손으로 고치지 않음)"""
    L = []; a = L.append
    a('# VMA 작업 선택용 프롬프트 취합·분류 (' + cat['at'][:16].replace('T', ' ') + ' 생성)')
    a('')
    a('생성 도구 tools/VibeManager/scripts/prompt_catalog.py · 원장 .vibe/prompt_catalog/prompts.jsonl, catalog.json · 플랜 Doc/VM_PROMPT_CATALOG_PLAN_20261204.md')
    a('')
    a('## 1. 취합 범위')
    a('')
    a('| 항목 | 값 |'); a('|---|---|')
    a(f"| 기간 | {_kst(cat['range'][0])} ~ {_kst(cat['range'][1])} |")
    a(f"| 대화 기록 파일 | {cat['files']}개 |")
    a(f"| 사람 프롬프트(NSCM) | {cat['nscm']}건 |")
    names = {'vscode/-/prompt': 'VS Code 입력', 'vscode/-/mid': 'VS Code 응답 중 끼워 넣은 글', 'vm/vmu/prompt': 'VMU 입력 칸', 'vm/vma/prompt': 'VMA 입력 칸',
             'vm/old/prompt': 'VM 입력 칸(옛 형식, 과정 있음)', 'vm/old/mid': 'VM 끼워 넣은 글(옛 형식, 과정 있음)', 'vm-runslog/-/prompt': 'VM 입력 칸(runs.log 글만, 과정 없음)', 'vm-runslog/-/mid': 'VM 끼워 넣은 글(runs.log 글만, 과정 없음)'}
    for k, v in sorted(cat['byOrigin'].items(), key=lambda kv: -kv[1]): a(f'| └ {names.get(k, k)} | {v}건 |')
    rl = cat['runslog']
    a(f"| VM 입력 기록(runs.log) 대조 | {rl['inputs']}건 중 대화 기록과 짝 {rl['matched']}건(옛 형식 찾아냄 {rl['promoted']}건), 대화 기록 없음 {rl['added']}건 |")
    a(f"| 뺀 글(사람 글 아님) | {cat['autoPrompts']}건 |")
    for k, v in cat['autoTop']:
        if k.startswith('['): a(f'| └ {k[1:].split("]")[0]}{k.split("]", 1)[1]} | {v}건 |')
    a(f"| 그 밖의 자동 글(VMO, BATCH JOB, VMW 단계) | {cat['autoPrompts'] - sum(v for k, v in cat['autoTop'] if k.startswith('['))}건 |")
    a('')
    a('## 2. 분류 나무(대분류 → 중분류)')
    a('')
    a('| 대분류 | 중분류 | 건수 | 과정 기록 있음 | 걸린 시간 중앙값 | 많이 다룬 화면 |'); a('|---|---|---|---|---|---|')
    for t in cat['tree']:
        for i, s in enumerate(t['subs']):
            sec = s.get('medianSec'); st = f'{sec // 60}분 {sec % 60}초' if sec is not None else '-'
            scr = ', '.join(f'{k} {v}' for k, v in (s.get('screens') or [])[:4]) or '-'
            a(f"| {t['cat1'] + ' ' + str(t['n']) + '건' if i == 0 else ''} | {s['cat2']} | {s['n']} | {s.get('withSteps', 0)} | {st} | {scr} |")
    a('')
    a('## 3. 중분류별 상세 분류와 자주 쓴 파일')
    a('')
    for t in cat['tree']:
        a(f"### {t['cat1']} ({t['n']}건)")
        a('')
        for s in t['subs']:
            a(f"#### {s['cat2']} ({s['n']}건)")
            a('')
            com = s.get('common') or []
            if com:
                a('자주 쓴 파일, 명령(과정 기록 ' + str(s.get('withSteps', 0)) + '건 중 실행 수): ' + ', '.join(f"{_cell(c['step'])} {c['runs']}" for c in com[:8]))
                a('')
            a('| 상세 분류(최근 글) | 건수 | 마지막 |'); a('|---|---|---|')
            for d in s['details'][:12]: a(f"| {_cell(d['detail'])} | {d['n']} | {_kst(d['last'])} |")
            if len(s['details']) > 12: a(f"| 그 밖 {len(s['details']) - 12}종 | {sum(d['n'] for d in s['details'][12:])} | |")
            a('')
    a('## 4. 같은 글로 3번 이상 입력한 작업')
    a('')
    a('| 대분류 | 중분류 | 묶음(화면ID·숫자 뺀 앞 40자) | 건수 | 걸린 시간 중앙값 | 마지막 |'); a('|---|---|---|---|---|---|')
    for g in cat['freq'][:40]:
        sec = g.get('medianSec'); st = f'{sec // 60}분 {sec % 60}초' if sec is not None else '-'
        a(f"| {g['cat1']} | {g['cat']} | {_cell(g['key'])} | {g['n']} | {st} | {_kst(g['lastTs'])} |")
    a('')
    a('## 5. VM 메뉴, 연속 실행(이미 고를 수 있는 작업)')
    a('')
    a('| 구분 | 작업 | 이름 | 횟수 |'); a('|---|---|---|---|')
    for m in cat['menu'][:30]: a(f"| {'메뉴' if m['source'] == 'menu' else '연속 실행'} | {_cell(m['task'])} | {_cell(m['label']) or '-'} | {m['n']} |")
    a('')
    open(path, 'w', encoding='utf-8', newline='\n').write('\n'.join(L))


# 2026-12-04 사용자 지시 '이 PC 의 클로드코드로만 한정하지 말고 제 클로드 계정에서 사용했던 목록을 모아주세요'
#   claude.ai 채팅(웹, 데스크톱, 모바일)은 PC 에 파일로 남지 않음 → claude.ai 설정 > 개인정보 > 데이터 내보내기로 받은 파일을 읽음
#   찾는 곳 = .vibe/prompt_catalog/import/ 안 *.zip, *.json  +  내려받기 폴더 data-*.zip, conversations.json
#   zip 안 conversations.json = [{uuid, name, created_at, chat_messages: [{sender: human|assistant, text, content: [{type: text, text}], created_at}]}]
def export_paths(out):
    ps = glob.glob(os.path.join(out, 'import', '*.zip')) + glob.glob(os.path.join(out, 'import', '*.json'))
    dl = os.path.join(os.path.expanduser('~'), 'Downloads')
    ps += glob.glob(os.path.join(dl, 'data-*.zip')) + glob.glob(os.path.join(dl, 'conversations.json'))
    return sorted(set(ps))


def _export_convs(p):
    import zipfile
    if p.lower().endswith('.zip'):
        with zipfile.ZipFile(p) as z:
            names = [n for n in z.namelist() if os.path.basename(n) == 'conversations.json']
            return json.loads(z.read(names[0]).decode('utf-8')) if names else []
    return json.load(open(p, encoding='utf-8'))


def export_recs(paths):
    """claude.ai 내보내기 파일 → 사람 글 기록(proj = claude.ai). 반환 (기록, 파일별 {path, conversations, prompts, error})"""
    recs = []; info = []
    for p in paths:
        try: convs = _export_convs(p)
        except Exception as e: info.append({'path': p, 'conversations': 0, 'prompts': 0, 'error': str(e)[:200]}); continue
        if not isinstance(convs, list): info.append({'path': p, 'conversations': 0, 'prompts': 0, 'error': 'conversations.json 형식 아님'}); continue
        n = 0
        for c in convs:
            if not isinstance(c, dict): continue
            for m in c.get('chat_messages') or []:
                if not isinstance(m, dict) or m.get('sender') != 'human': continue
                t = m.get('text') or ''
                if not t.strip():
                    t = '\n'.join(x.get('text') or '' for x in (m.get('content') or []) if isinstance(x, dict) and x.get('type') == 'text')
                t = t.strip()
                if not t: continue
                ts = m.get('created_at') or c.get('created_at') or ''
                sid = SID.search(t[:300])
                recs.append({'ts': ts, 'last': '', 'session': c.get('uuid') or '', 'proj': 'claude.ai', 'entry': 'claude.ai', 'origin': 'claudeai', 'kind': 'prompt',
                             'win': '', 'screen': sid.group(0) if sid else '', 'text': t[:4000], 'steps': [], 'conv': (c.get('name') or '')[:80]})
                n += 1
        info.append({'path': p, 'conversations': len(convs), 'prompts': n, 'error': ''})
    return recs, info


def main(argv):
    root = ROOT; use_cache = '--no-cache' not in argv
    if '--root' in argv: root = argv[argv.index('--root') + 1]
    t0 = time.time(); home = os.path.expanduser('~/.claude/projects')
    out = os.path.join(root, '.vibe', 'prompt_catalog'); cdir = os.path.join(out, 'cache'); os.makedirs(cdir, exist_ok=True)
    pdirs = [d for d in glob.glob(os.path.join(home, '*')) if os.path.isdir(d)]
    files = []
    for d in pdirs:
        b = os.path.basename(d).lower()
        proj = 'NSCM' if b == 'c--projects-nscm' else ('NSCM-AsisFacts' if 'nscm-tools-asisfacts' in b else ('SAMWON' if 'samwon' in b else 'etc'))
        for f in glob.glob(os.path.join(d, '*.jsonl')): files.append((f, proj))
    recs = []; auto = collections.Counter(); hit = 0; mb = 0.0
    for f, proj in files:
        st = os.stat(f); key = hashlib.md5(f'{f}|{st.st_size}|{int(st.st_mtime)}'.encode()).hexdigest()
        cp = os.path.join(cdir, os.path.basename(f) + '.json')
        if use_cache and os.path.exists(cp):
            try:
                c = json.load(open(cp, encoding='utf-8'))
                if c.get('key') == key: recs += c['recs']; auto.update(c['auto']); hit += 1; continue
            except Exception: pass
        r, a = scan_file(f, proj); mb += st.st_size / 1048576
        json.dump({'key': key, 'recs': r, 'auto': a}, open(cp, 'w', encoding='utf-8'), ensure_ascii=False)
        recs += r; auto.update(a)
    # claude.ai 계정 채팅(내보내기 파일이 있을 때만)
    xps = export_paths(out); xr, xinfo = export_recs(xps); recs += xr
    # 같은 글이 기록 두 곳(재개 세션 복사)에 있으면 1건
    seen = set(); uniq = []
    for r in sorted(recs, key=lambda r: r['ts']):
        k = (r['ts'][:19], r['text'][:200])
        if k in seen: continue
        seen.add(k); uniq.append(r)
    # runs.log 의 VM 입력 칸 글(앞 130자)과 짝 맞춤. 대화 기록에 짝이 없으면(기록 보관 기간 지남 등) runs.log 글로 1건 추가(과정 없음)
    #   1) '참고 후' 표지 글(origin vm) 첫머리와 같음 = 짝  2) 자동 후보 글(origin auto) 안에 그 글이 있음 = 사람 글로 바꿈(그 뒤 글만, 과정 유지)  3) 없음 = runs.log 글로 추가
    #   A-SLOW 같은 시험 입력(영문 대문자, 하이픈만)은 뺌
    #   머리말만 남은 줄('답변, 진행 보고', '[작업 모드', '[화면' 으로 시작하고 '참고 후' 없음)은 사람 글이 잘려 없어 뺌(preambleOnly)
    rl0 = [x for x in runs_inputs(os.path.join(root, '.vibe', 'runs.log')) if not re.fullmatch(r'[A-Z0-9_-]+', flat(x[3]))]
    pre = lambda s: re.match(r'^(?:답변, 진행 보고|\[작업 모드|\[화면 |\[실행 룰)', s) and REF.strip() not in s
    rl = [x for x in rl0 if not pre(x[3])]; preonly = len(rl0) - len(rl)
    vm = [r for r in uniq if r['origin'] == 'vm']; added = 0; matched = 0; promoted = 0
    vm_ms = [(ms_of(r['ts']), flat(r['text'])[:30], r) for r in vm]
    au = [(ms_of(r['ts']), r) for r in uniq if r['origin'] == 'auto']
    for ms, head, kind, raw in rl:
        h = flat(head)[:30]
        if any(abs(m - ms) <= 600000 and (t.startswith(h[:20]) or h.startswith(t[:20])) for m, t, _ in vm_ms if m is not None): matched += 1; continue
        got = None
        for m, r in au:
            if m is None or abs(m - ms) > 600000 or r['origin'] != 'auto': continue
            ft = flat(r['text']); k = ft.find(h[:20])
            if k >= 0: got = (r, ft[k:]); break
        if got:
            r, body = got; r['origin'] = 'vm'; r['win'] = 'old'; r['text'] = body[:4000]
            m2 = SID.search(body[:300]); r['screen'] = m2.group(0) if m2 else ''; promoted += 1; matched += 1; continue
        uniq.append({'ts': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(ms / 1000)), 'last': '', 'session': '', 'proj': 'NSCM', 'entry': 'runs.log', 'origin': 'vm-runslog',
                     'kind': 'mid' if kind == 'inject' else 'prompt', 'win': '', 'screen': (SID.search(raw) or [''])[0] if SID.search(raw) else '', 'text': raw.strip(), 'steps': []}); added += 1
    uniq = [r for r in uniq if r['origin'] != 'auto']
    uniq.sort(key=lambda r: r['ts'])
    # 2단계 S1: AI 보정(prompt_catalog_ai.py → ai_fix.json)이 있으면 그 분류를 씀(by = ai). 없으면 규칙 분류(by = rule)
    try: aifix = (json.load(open(os.path.join(out, 'ai_fix.json'), encoding='utf-8')) or {}).get('fix') or {}
    except Exception: aifix = {}
    for r in uniq:
        r['id'] = hashlib.md5((r['ts'][:19] + '|' + r['text'][:200]).encode('utf-8')).hexdigest()[:12]
        r['cat1'], r['cat2'] = classify2(r['text']); r['by'] = 'rule'
        f = aifix.get(r['id'])
        if f and f.get('rule1') == r['cat1'] and f.get('rule2') == r['cat2']: r['cat1'], r['cat2'], r['by'] = f['cat1'], f['cat2'], 'ai'  # 규칙이 바뀌어 다른 분류가 됐으면 AI 답을 쓰지 않음
        r['cat'] = r['cat2']; r['detail'] = detail_of(r['text'], r['screen'])
        r['key'] = norm_key(r['text']); r['sec'] = secs(r['ts'], r['last']) if r['last'] else None; r['nsteps'] = len(r['steps'])
    # VM 메뉴·연속 실행
    menu = collections.Counter()
    for m in glob.glob(os.path.join(root, '.vibe', 'history', '*', '*', 'meta.json')):
        try: j = json.load(open(m, encoding='utf-8'))
        except Exception: continue
        if j.get('source') in ('menu', 'chain'): menu[(j.get('source'), j.get('task') or '', (j.get('label') or '')[:60])] += 1
    # 묶음
    groups = collections.defaultdict(list)
    for r in uniq:
        if r['proj'] == 'NSCM': groups[(r['cat1'], r['cat2'], r['key'])].append(r)
    freq = []
    for (c1, cat, key), items in groups.items():
        if len(items) < 3: continue
        withs = [i for i in items if i['steps']]
        sl = [i['sec'] for i in withs if i['sec'] is not None]
        freq.append({'cat1': c1, 'cat': cat, 'key': key, 'n': len(items), 'withSteps': len(withs), 'first': items[0]['ts'], 'lastTs': items[-1]['ts'],
                     'sample': [i['text'][:200] for i in items[-3:]], 'screens': collections.Counter(i['screen'] for i in items if i['screen']).most_common(8),
                     'medianSec': int(statistics.median(sl)) if sl else None, 'common': common_steps(withs) if len(withs) >= 3 else []})
    freq.sort(key=lambda g: -g['n'])
    nscm = [r for r in uniq if r['proj'] == 'NSCM']
    cats = collections.Counter(r['cat'] for r in nscm)
    # 분류 나무: 대분류 → 중분류 → 상세(묶음 키별 건수, 대표 상세 글)
    # 2026-12-04 '클로드 계정에서 사용했던 목록': 분류 나무 = 모든 출처(NSCM, 다른 프로젝트, claude.ai). 통계(byCat 등)는 종전대로 NSCM
    tree = []
    for c1 in CAT1 + ['미분류']:
        rs1 = [r for r in uniq if r['cat1'] == c1]
        if not rs1: continue
        subs = []
        for c2, n2 in collections.Counter(r['cat2'] for r in rs1).most_common():
            rs2 = [r for r in rs1 if r['cat2'] == c2]; dk = collections.defaultdict(list)
            for r in rs2: dk[r['key']].append(r)
            # 2단계 S2: 상세 묶음마다 다시 쓸 글(마지막 글 전문) + 답까지 과정(실행마다 쓴 파일 순서, 절반 넘게 나온 것 → 없으면 마지막 실행 순서)
            details = sorted(({'key': k, 'n': len(v), 'detail': v[-1]['detail'], 'last': v[-1]['ts'], 'text': v[-1]['text'][:3000], 'ids': [x['id'] for x in v][-20:],
                               'screens': [s for s, _ in collections.Counter(x['screen'] for x in v if x['screen']).most_common(5)],
                               # 2026-12-04 '반복이 거의 없던 작업 제거': 같은 날 다시 보낸 글(재시도)과 다른 날 반복을 나누려고 보낸 날(PC 시각 일자)을 남김
                               'days': sorted({_kst(x['ts'])[:10] for x in v if _kst(x['ts'])})[-30:],
                               'projs': [q for q, _ in collections.Counter(x['proj'] for x in v).most_common()],
                               'recipe': recipe_of(v)} for k, v in dk.items()), key=lambda d: (-d['n'], d['last']), reverse=False)
            ws = [r for r in rs2 if r['steps']]; sl = [r['sec'] for r in ws if r['sec'] is not None]
            subs.append({'cat2': c2, 'n': n2, 'withSteps': len(ws), 'medianSec': int(statistics.median(sl)) if sl else None,
                         'screens': collections.Counter(r['screen'] for r in rs2 if r['screen']).most_common(10),
                         'common': common_steps(ws, 0.1, 10) if len(ws) >= 3 else [], 'details': details})
        tree.append({'cat1': c1, 'n': len(rs1), 'subs': subs})
    cat = {'at': time.strftime('%Y-%m-%dT%H:%M:%S'), 'files': len(files), 'cacheHit': hit, 'readMB': round(mb, 1), 'sec': round(time.time() - t0, 1),
           'prompts': len(uniq), 'byProj': collections.Counter(r['proj'] for r in uniq), 'nscm': len(nscm),
           'runslog': {'inputs': len(rl), 'matched': matched, 'promoted': promoted, 'added': added, 'preambleOnly': preonly},
           'byOrigin': collections.Counter(f"{r['origin']}/{r['win'] or '-'}/{r['kind']}" for r in nscm), 'byCat': cats.most_common(),
           'byCat1': collections.Counter(r['cat1'] for r in nscm).most_common(), 'tree': tree, 'byAi': sum(1 for r in nscm if r.get('by') == 'ai'),
           'autoPrompts': sum(auto.values()), 'autoTop': auto.most_common(30),
           'menu': [{'source': s, 'task': t, 'label': l, 'n': n} for (s, t, l), n in menu.most_common()],
           'freq': freq, 'range': [nscm[0]['ts'] if nscm else '', nscm[-1]['ts'] if nscm else ''],
           'allRange': [uniq[0]['ts'] if uniq else '', uniq[-1]['ts'] if uniq else ''],
           'sources': {'claudeCode': {'files': len(files), 'prompts': sum(1 for r in uniq if r['proj'] != 'claude.ai')}, 'claudeAi': xinfo}}
    with open(os.path.join(out, 'prompts.jsonl'), 'w', encoding='utf-8') as fh:
        for r in uniq: fh.write(json.dumps(r, ensure_ascii=False) + '\n')
    cf = os.path.join(out, 'catalog.json')  # 2026-12-04 VM 이 읽는 중에 반쯤 쓴 파일을 보지 않게 임시 파일 뒤 바꿔치기
    with open(cf + '.tmp', 'w', encoding='utf-8') as fh: json.dump(cat, fh, ensure_ascii=False, indent=1)
    os.replace(cf + '.tmp', cf)
    print(json.dumps({k: cat[k] for k in ('files', 'cacheHit', 'readMB', 'sec', 'prompts', 'nscm', 'runslog', 'byOrigin', 'byCat1', 'byCat', 'autoPrompts')}, ensure_ascii=False))
    if '--no-md' not in argv:
        md = os.path.join(root, 'Doc', 'VM_PROMPT_CATALOG_' + time.strftime('%Y%m%d') + '.md'); write_md(cat, md)
        print('freq groups', len(freq), 'menu kinds', len(menu), 'md', md)
    build_pick(root)
    return cat


def build_pick(root):
    """2026-12-04 사용자 '목록 읽는 중 시간이 많이 소요 → 사전에 JSON 파일로': VMA POPUP 자료 pick.json 을 만듦(분류 묶음 규칙은 task-pick.js 하나)"""
    import subprocess
    tp = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'task-pick.js')
    try:
        r = subprocess.run(['node', tp, '--build', root], capture_output=True, text=True, encoding='utf-8', timeout=120)
        print((r.stdout or r.stderr or '').strip()[-200:]); return r.returncode == 0
    except Exception as e:
        print('pick.json 만들기 실패', e); return False


def unchecked(root):
    """AI 보정을 아직 안 본 글 수(prompt_catalog_ai.py 의 checked 기준)"""
    out = os.path.join(root, '.vibe', 'prompt_catalog')
    try: seen = json.load(open(os.path.join(out, 'ai_fix.json'), encoding='utf-8')).get('checked') or {}
    except Exception: seen = {}
    n = 0
    try:
        for l in open(os.path.join(out, 'prompts.jsonl'), encoding='utf-8'):
            if json.loads(l)['id'] not in seen: n += 1
    except Exception: return 0
    return n


def refresh(root, argv):
    """당일 글 추가 취합(VM 이 백그라운드로 부름). 대화 파일은 크기, 수정 시각이 같으면 cache 를 써서 바뀐 파일만 다시 읽음.
    --ai: 새 글이 있으면 AI 보정(prompt_catalog_ai.py, 새 id 만) 뒤 한 번 더 취합해 보정 값을 반영"""
    main(argv + ['--no-md'])
    n = unchecked(root)
    if '--ai' not in argv or not n:
        print(json.dumps({'refresh': 'rule', 'newForAi': n}, ensure_ascii=False)); return 0
    import subprocess
    ai = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prompt_catalog_ai.py')
    r = subprocess.run([sys.executable, '-u', ai], cwd=root, timeout=900)
    main(argv + ['--no-md'])
    print(json.dumps({'refresh': 'ai', 'newForAi': n, 'aiCode': r.returncode}, ensure_ascii=False)); return 0 if r.returncode == 0 else 2


def selftest():
    ok = True
    def chk(n, c):
        nonlocal ok; print('PASS' if c else 'FAIL', n); ok = ok and c
    t = '[작업 모드 = DB MODE] ... [화면 ID 없음 · VMA] 대상 = VM ... (H22) — 참고 후: 남은 항목 진행해 주세요'
    chk('VM 글 → VMA, 사람 글', split_vm(t) == ('vma', '', '남은 항목 진행해 주세요'))
    chk('VM 글 → VMU 화면ID', split_vm('[화면 SSP0046] 룰 — 참고 후: 조회 오류 확인')[0:2] == ('vmu', 'SSP0046'))
    chk('자동 글 = None', split_vm('VMO 사건 R5 SCP0005 원인 확인') is None)
    chk('추가 요청 머리말 제거', human_text(ADD_HEAD + ' 규칙...\n\nVMA 탭 고쳐줘') == 'VMA 탭 고쳐줘')
    chk('묶음 키 화면ID·숫자', norm_key('SSP0046 CheckList 3번 재수행') == norm_key('DMF0082 CheckList 12번 재수행'))
    chk('분류 남은 항목', classify('남은 항목 진행해 주세요') == '남은 항목 진행')
    chk('분류 CheckList', classify('SCP0104 CheckList 실행해줘') == 'CheckList 실행·재수행')
    chk('분류 VM 화면', classify('VMA 탭 이름에 종료 표시') == 'VM 화면·표시')
    subs = collections.defaultdict(set)
    for c1, c2, _ in TAXO: subs[c1].add(c2)
    subs['진행·회신'].add('짧은 답·결정 회신')
    chk('대분류 5~7개, 중분류 대분류마다 5개 이하', 5 <= len(subs) <= 7 and set(subs) == set(CAT1) and all(len(v) <= 5 for v in subs.values()))
    chk('3단계 분류 = 대분류, 중분류', classify2('SSP0046 조회가 너무 느려요') == ('DB·화면 보완', '조회 속도') and classify2('5번 진행') == ('진행·회신', '남은 항목 진행'))
    chk('짧은 글 = 짧은 답·결정 회신', classify2('두 가지 다 넣어주세요') == ('진행·회신', '짧은 답·결정 회신'))
    chk('상세 = 화면ID + 첫 문장', detail_of('그리고 저장 버튼이 안 보입니다. 원인 확인', 'DMF0021') == 'DMF0021 · 저장 버튼이 안 보입니다.')
    st = [{'steps': ['Read: Doc/verify/SSP0046/a.md', 'Bash: python x.py 1']}, {'steps': ['Read: Doc/verify/DMF0082/a.md', 'Bash: python x.py 2']}, {'steps': ['Bash: ls']}]
    chk('공통 과정 = 절반 넘게', [c['step'] for c in common_steps(st)] == ['Read: Doc/verify/{ID}/a.md', 'Bash: python x.py'])
    chk('단계 모양 = 프로그램 + 스크립트, 턴 관리 도구 뺌', norm_step('Bash: cd C:/Projects/NSCM && timeout 300 python -u tools/Harness/verify/run_verify.py SSP0046') == 'Bash: tools/Harness/verify/run_verify.py' and norm_step('mcp__ccd_turn__wrap_up: ') == '')
    rc = recipe_of([{'steps': ['Read: Doc/verify/SSP0046/a.md', 'Bash: git status', 'Read: Doc/verify/SSP0046/a.md', 'Edit: tools/x.py'], 'sec': 60}])
    chk('과정 기억 1번 실행 = 파일 단계 순서, 같은 단계 1번', rc and [x['step'] for x in rc['steps']] == ['Read: Doc/verify/{ID}/a.md', 'Edit: tools/x.py'] and rc['medianSec'] == 60)
    # claude.ai 내보내기(zip 안 conversations.json): 사람 글만, text 없으면 content 의 text, 빈 글 뺌, 깨진 파일 = 오류 기록
    import tempfile, zipfile, shutil
    td = tempfile.mkdtemp(prefix='pcexp-')
    try:
        conv = [{'uuid': 'c1', 'name': '대화 1', 'created_at': '2026-11-01T01:00:00Z', 'chat_messages': [
            {'sender': 'human', 'text': 'SSP0046 조회 속도 점검해줘', 'created_at': '2026-11-01T01:00:00.123456+00:00'},
            {'sender': 'assistant', 'text': '답'},
            {'sender': 'human', 'text': '', 'content': [{'type': 'text', 'text': '본문 글'}, {'type': 'image'}], 'created_at': '2026-11-02T01:00:00Z'},
            {'sender': 'human', 'text': '   '}]}]
        zp = os.path.join(td, 'data-2026-12-04.zip')
        with zipfile.ZipFile(zp, 'w') as z: z.writestr('conversations.json', json.dumps(conv, ensure_ascii=False))
        bad = os.path.join(td, 'bad.json'); open(bad, 'w').write('{')
        xr, xi = export_recs([zp, bad])
        chk('claude.ai 내보내기 = 사람 글 2건, 출처 claude.ai, 화면ID', len(xr) == 2 and all(r['proj'] == 'claude.ai' for r in xr) and xr[0]['screen'] == 'SSP0046' and xr[1]['text'] == '본문 글' and xr[0]['conv'] == '대화 1')
        chk('claude.ai 내보내기 파일별 기록(대화 수, 글 수, 깨진 파일 오류)', xi[0]['conversations'] == 1 and xi[0]['prompts'] == 2 and xi[1]['error'] != '' and _kst(xr[0]['ts'])[:10] in ('2026-11-01', '2026-10-31'))
        os.makedirs(os.path.join(td, 'import')); shutil.copy(zp, os.path.join(td, 'import', 'x.zip'))
        chk('찾는 곳 = import 폴더 zip', os.path.join(td, 'import', 'x.zip') in export_paths(td))
    finally: shutil.rmtree(td, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return ok


if __name__ == '__main__':
    a = sys.argv[1:]
    bad = [x for x in a if x.startswith('-') and x not in ('--selftest', '--refresh', '--root', '--no-cache', '--no-md', '--ai')]
    if bad: print('모르는 옵션', ' '.join(bad)); print(__doc__); sys.exit(2)  # 취합, Doc md 쓰기 전에 끝냄
    if '--selftest' in a: sys.exit(0 if selftest() else 1)
    if '--refresh' in a:
        sys.exit(refresh(a[a.index('--root') + 1] if '--root' in a else ROOT, [x for x in a if x != '--refresh']))
    main(a)
