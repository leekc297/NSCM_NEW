"""SSP 화면 사용현황 대시보드 생성.
결과 저장 SQL 의 OUT_DIR 을 이 폴더의 data 로 맞추고, CSV 6개를 검사해 history/<DB>_<시작일>_<종료일>_<저장시각>/ 에 보관하고,
history/ 에 있는 저장 결과 전부를 SSP_사용현황_DASHBOARD.html 에 넣는다.
실행: python build_dashboard.py [--open]
"""
import csv
import io
import json
import os
import re
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
DATA, HIST = os.path.join(BASE, 'data'), os.path.join(BASE, 'history')
SQL = os.path.join(BASE, 'SSP_사용현황_결과저장_ORACLE.sql')
FIRST_DIR = 'C:/Projects/NSCM/Doc/SSP_USAGE/data'
OUT = os.path.join(BASE, 'SSP_사용현황_DASHBOARD.html')
CNT = ['OPEN_CNT', 'SEARCH_CNT', 'SAVE_CNT', 'UPLOAD_CNT', 'ETC_CNT', 'TOTAL_CNT', 'USE_DAYS', 'FIRST_TIME', 'LAST_TIME']
COLS = {
    'U0': ['DB_NAME', 'D_FROM', 'D_TO', 'SAVED_AT'],
    'U1': ['PERIOD', 'SCREEN_ID', 'SCREEN_NAME', 'USER_CNT'] + CNT,
    'U2': ['SCREEN_ID', 'SCREEN_NAME', 'USER_ID', 'USER_NM', 'DEPT_ID'] + CNT,
    'U3': ['PERIOD', 'USER_ID', 'USER_NM', 'DEPT_ID', 'SCREEN_CNT'] + CNT,
    'U4': ['USER_ID', 'USER_NM', 'DEPT_ID', 'SCREEN_ID', 'SCREEN_NAME'] + CNT,
    'U5': ['USE_DATE', 'USE_HOUR', 'SCREEN_ID', 'USER_ID'] + CNT,
}


def fail(msg):
    print('[멈춤] ' + msg)
    sys.exit(1)


def read_set(folder):
    """폴더의 CSV 6개를 읽는다. 첫 칸이 파일 번호(U0 ~ U5)와 같은 행만 자료로 본다."""
    res = {}
    for tag, cols in COLS.items():
        path = os.path.join(folder, f'SSP_USAGE_{tag}.csv')
        if not os.path.exists(path):
            fail(f'{path} 파일이 없음. 결과 저장 SQL 을 다시 실행')
        with open(path, 'rb') as f:
            raw = f.read()
        try:
            text = raw.decode('utf-8-sig')
        except UnicodeDecodeError:
            text = raw.decode('cp949')
        err = re.search(r'(?:ORA|SP2)-\d+[^\n]*', text)
        if err:
            fail(f'{os.path.basename(path)} 에 DB 오류가 있음: {err.group(0)}')
        rows = [r[1:] for r in csv.reader(io.StringIO(text)) if r and r[0] == tag]
        bad = [r for r in rows if len(r) != len(cols)]
        if bad:
            fail(f'{os.path.basename(path)} 칸 수가 {len(cols)} 이 아닌 행 {len(bad)}건: {bad[0]}')
        res[tag] = rows
    if len(res['U0']) != 1:
        fail(f"SSP_USAGE_U0.csv 자료가 {len(res['U0'])}행. 1행이어야 함")
    return res


def check(s):
    t = {k: sum(int(r[COLS[k].index('TOTAL_CNT')]) for r in s[k]) for k in ('U1', 'U2', 'U3', 'U4', 'U5')}
    if len({t['U2'], t['U3'], t['U4'], t['U5']}) != 1:
        fail(f'파일별 전체 호출 합계가 다름 {t}. 저장 파일이 잘렸거나 서로 다른 회차임. 결과 저장 SQL 을 다시 실행')
    if t['U1'] != t['U2']:
        print(f"[확인] U1 합계 {t['U1']:,}건, U2 합계 {t['U2']:,}건. 메뉴 목록에 없는 SSP 화면의 로그가 {t['U2'] - t['U1']:,}건 있음")
    return t


def find_data():
    """SQL 이 저장하는 폴더와 이 폴더의 data 중 CSV 가 있고 가장 나중에 저장된 폴더. SQL 의 저장 폴더는 data 로 맞춘다."""
    dirs = [DATA, FIRST_DIR]
    if os.path.exists(SQL):
        with open(SQL, encoding='utf-8-sig', newline='') as f:
            text = f.read()
        want = DATA.replace('\\', '/')
        m = re.search(r"(?m)^DEFINE OUT_DIR = '([^'\r\n]*)'", text)
        if m and m.group(1) != want:
            dirs.append(m.group(1))
            with open(SQL, 'w', encoding='utf-8', newline='') as f:
                f.write(text[:m.start(1)] + want + text[m.end(1):])
            print(f'[설정] 결과 저장 SQL 의 저장 폴더를 {want} 로 바꿈. SQL Developer 에 열려 있는 SQL 은 닫고 다시 열기')
    u0 = [p for p in {os.path.normcase(os.path.abspath(os.path.join(d, 'SSP_USAGE_U0.csv'))) for d in dirs} if os.path.exists(p)]
    return os.path.dirname(max(u0, key=os.path.getmtime)) if u0 else None


def archive(s):
    db, d1, d2, at = s['U0'][0]
    name = re.sub(r'[^\w]', '', db) + f'_{d1}_{d2}_' + re.sub(r'\D', '', at)
    folder = os.path.join(HIST, name)
    new = not os.path.isdir(folder)
    os.makedirs(folder, exist_ok=True)
    for tag, cols in COLS.items():
        with open(os.path.join(folder, f'SSP_USAGE_{tag}.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(['TAG'] + cols)
            w.writerows([tag] + r for r in s[tag])
    return folder, new


def main():
    sys.stdout.reconfigure(errors='replace')
    os.makedirs(HIST, exist_ok=True)
    os.makedirs(DATA, exist_ok=True)
    cur, src = None, find_data()
    if src:
        s = read_set(src)
        t = check(s)
        folder, new = archive(s)
        cur = s['U0'][0]
        print(f'[읽음] {src} DB {cur[0]}, 대상 기간 {cur[1]} ~ {cur[2]}, 저장 시각 {cur[3]}')
        if not new:
            print('[확인] 앞에서 이미 읽은 자료와 같음. 결과 저장 SQL 을 다시 실행했다면 CSV 가 다른 폴더에 저장됨. SQL 의 OUT_DIR 확인')
        print(f"[저장] {os.path.relpath(folder, BASE)} 전체 호출 {t['U5']:,}건, 화면 {len(s['U1'])}개, 사용자 {len(s['U3'])}명")
    sets = []
    for name in sorted(os.listdir(HIST)):
        if os.path.isdir(os.path.join(HIST, name)):
            s = read_set(os.path.join(HIST, name))
            check(s)
            sets.append(s)
    if not sets:
        print('[확인] 저장 결과가 없음. 결과 저장 SQL 을 실행한 뒤 이 파일을 다시 실행')
    # 방금 읽은 자료를 맨 앞에 둔다. 저장 시각은 DB 시각이라 DB 마다 시차가 있다
    sets.sort(key=lambda s: (s['U0'][0] == cur, s['U0'][0][3]), reverse=True)
    with open(os.path.join(BASE, 'dashboard_template.html'), encoding='utf-8') as f:
        tpl = f.read()
    blob = json.dumps(sets, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    html = tpl.replace('/*__COLS__*/{}', json.dumps(COLS)).replace('[/*__SETS__*/]', blob)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print(f'[생성] {os.path.basename(OUT)} 저장 결과 {len(sets)}개, {os.path.getsize(OUT):,} 바이트')
    if '--open' in sys.argv:
        os.startfile(OUT)


if __name__ == '__main__':
    main()
