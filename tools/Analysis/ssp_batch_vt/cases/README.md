# 케이스 작성 규격

파일 = cases/<묶음>.py, 변수 CASES = dict 목록. 예시 = cases/CUTOFF.py. 엔진 = engine.sql(ZZ_SSPVT), 도구 = vt.py.

필수 칸: id('<묶음>-NN'), sp(배치 SP 이름, 원문 지문 비교에 씀), kind(1 건너뜀, 2 오류, 3 알림, 4 제외), title(한국어), line(원문 줄), cond(조건 원문), force(데이터 변경 설명), expect(기대 결과), steps.

선택 칸: mode('BK' 기본, SP 나 그 하위가 COMMIT 함. 'TXN' = COMMIT 하지 않음, 끝에서 ROLLBACK), v12(사전점검 No), when(실행 가능 시각 조건), sends(외부 송신 설명), jobs, inhouse='N' + why(사내에서 실행하지 않는 이유), skip='발생 불가' 또는 '강제 방법 없음' + why(steps 는 [] 로 둠).

steps 단계
- ('var','이름',"select ...") 조회 1값을 {이름} 으로 씀. 0행이면 '대상 없음'으로 끝남. 세 번째 값 'N' 이면 빈 값 허용
- ('backup','테이블','where') 변경 전에 전부. 원복 = where 범위를 지우고 백업 행을 다시 넣음. where 는 바뀌지 않는 키(또는 변경 전후 값을 다 포함하는 조건)로 쓰고 범위를 좁힘. SP 가 쓰는 산출 테이블의 당일 키, SP 가 지우는 오래된 자료(30~90일 DELETE 범위), XIF 테이블의 시험 행도 backup 에 넣음. 건수 100만 초과면 멈춤
- ('snap','이름',sql) / ('same','이름',sql) / ('changed','이름',sql) 실행 전후 비교(같은 sql 을 두 번 씀)
- ('dml', sql [, 최소 건수 기본 1]) 최소 건수 미만이면 '대상 없음'으로 끝나고 원복됨
- ('run','BEGIN SP(...); END;') 예외는 받아서 남김. OUT 인자는 ZZ_SSPVT.G_OUT 에 대입: "DECLARE V VARCHAR2(4000); BEGIN SP('A', V); ZZ_SSPVT.G_OUT := V; END;"
- ('raised', None 또는 '%ORA-20001%') ('outlike', None 또는 like) ('log','PROGRAM_NAME','LOG_TYPE',최소,최대 또는 None,'%like%') 실행 시작 뒤 SCM_SYS_LOG_BATCH 건수
- ('sms',최소,최대) 문자 배치 호출 수(SCM_ADM_SMS_SEND_BATCH START 로그). 발송은 막혀 있음
- ('eq','이름',sql,'기대') ('ge','이름',sql,숫자) ('info','이름',sql)

자리표시: {D} 시험일(YYYYMMDD, SYSDATE) {D-1} {D+21} {d} YYMMDD {var이름}. sql 문구 안에서만 씀.

규칙
1. 테이블, 컬럼, 길이, NOT NULL, PK 는 facts/columns.csv, facts/keys.csv 로 확인하고 씀. 초안(facts/draft_*.md)의 [AS-IS], [M], unverified 는 믿지 말고 원문(facts/src)과 DB 로 다시 확인. 시노님은 facts/synonyms.csv(XIF_*_SN = INF_MGR). 문구에는 시노님 이름을 씀
2. 건너뜀 판정은 로그만으로 하지 않음. 산출 테이블, PROC_FLAG, 진행 표시가 변하지 않음을 같이 봄
3. 시험 데이터는 사내와 클라우드 양쪽에서 되게 스스로 만듦. 가능하면 가짜 키(법인 ZZZZ 등) 행을 INSERT 해서 씀. 오류는 시험 행 1건으로 냄. 실제 대상을 골라야 하면 var 로 자동 선택
4. 격리: 여러 법인, 여러 대기 행을 한 번에 처리하는 SP 는 시험 대상만 처리되게 나머지를 막음(예: 당일 진행 표시 Y, 대기 PROC_FLAG 를 'T'). 막은 행도 backup 에 포함
5. 원복이 어려운 부작용(외부 송신, 100만 건 초과 삭제)이 있으면 sends 에 적고 kind 4 로 두거나 inhouse='N'
6. DDL, COMMIT, TRUNCATE 를 쓰지 않음. 테이블 전체 UPDATE, DELETE 를 쓰지 않음
7. 수정하지 않는 것: SP, 패키지, 잡, engine.sql, vt.py, 다른 묶음 파일. 엔진 결함은 보고만 함
8. 한국어 칸은 짧은 개조식. 수식어, 줄표, 추측 표현을 쓰지 않음
9. 종류 4 는 같은 SP 안에서 서로 다른 행을 바꿔 한 실행에 묶을 수 있음. 정상 행은 산출되고 바꾼 행만 빠짐을 eq 로 확인. COMMIT 하지 않는 SP 는 TXN 으로. 사내에서는 실행하지 않고 parse 만 함
10. 같은 세션 GTT 잔존 주의. WHEN OTHERS 케이스는 SP 마다 1건 이상
11. SCM_DNM_STOCK_V, SCM_ 대형 뷰 직접 조회는 2분 넘게 걸림. 조건 없이 조회하지 않음
12. 메일 SP: 사내 DB 이름은 ZIO 라 PKG_SEND_MAIL.P_SEND_MAIL_CLOB 이 실제 SMTP 를 시도함. 사내 실행 케이스는 수신자가 0명이 되도록 시험 데이터에서 막고(P_BLOCK 이 이미 공통 코드를 막음), 안 되면 inhouse='N'

커버리지: cases/<묶음>_cover.csv(열 sp,line,text,verdict,case_id,reason). facts/branch_lines.txt 의 자기 SP 줄 전부 + 초안에 적힌 지점 전부. verdict = CASE / 업무분기 / 발생불가 / 강제불가.

명령(폴더 tools/Analysis/ssp_batch_vt 에서)
- PYTHONIOENCODING=utf8 python vt.py parse <묶음>
- PYTHONIOENCODING=utf8 python vt.py run <케이스 또는 묶음> (종류 1~3 만, 실행 뒤 자동 원복. 다른 실행이 있으면 기다림)
- 조회는 vt.db() 로 SELECT 만
