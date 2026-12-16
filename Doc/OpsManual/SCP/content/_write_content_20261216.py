# -*- coding: utf-8 -*-
"""SCP 운영자 매뉴얼 내용(TO-BE 기준, 2026-12-16). DM 판(_write_content_20261124.py)과 같은 방식으로 content/chapters.json 을 씀

근거
  - facts/*.csv(jobs, batch, screens, tables, sp_tables, timeline, columns, admin_screens, tobe_rules)
  - Doc/화면분석서/SCP_FLOW/SCP_OVERVIEW.md, SCP_ENGINE_FLOW.md
  - 사내 TO-BE DB 읽기(2026-12-16): ALL_SCHEDULER_JOBS.JOB_ACTION, ALL_SOURCE 머리 주석, SCM_MST_MODELING, ALL_TAB_COMMENTS(SCM_MGR, 동의어 대상 FP_MGR, OPT_MGR, INF_MGR)
  - 화면 업무 뜻: Doc/asisfacts/agent/<화면>/business_analysis.md 1절
"""
import csv, json, os, re

D = r'c:\Projects\NSCM\Doc\OpsManual\SCP'
F = lambda n: f'Doc/OpsManual/SCP/facts/{n}'
FLOW = 'Doc/화면분석서/SCP_FLOW/'
rd = lambda n: list(csv.DictReader(open(os.path.join(D, 'facts', n), encoding='utf-8-sig')))
J = rd('jobs.csv'); S = rd('screens.csv'); T = rd('tables.csv'); B = rd('batch.csv'); TL = rd('timeline.csv'); SP = rd('sp_tables.csv')
jobs = [j['job'] for j in J]
JS = {j['job']: j for j in J}

# ───────── 스케줄 줄이기(jobs.csv schedule 이 길면 timeline.csv 로 요일 + 횟수)
def sch(job):
    s = JS[job]['schedule'].strip()
    if len(s) <= 40:
        return s
    parts = []
    for t in [x for x in TL if x['job'] == job]:
        tm = t['times'].split()
        parts.append(f"{t['days']} {t['every']}".strip() if t['every'] else (f"{t['days']} {' '.join(tm)}" if len(tm) <= 3 else f"{t['days']} {len(tm)}회({tm[0]}~{tm[-1]})"))
    out = []
    for p in parts:
        if p not in out:
            out.append(p)
    return ' / '.join(out)


# ───────── 프로세스 묶음(TO-BE 잡 125개, 위에서부터 첫 일치)
P_ORDER = ['기준 정보 동기화', '인터페이스 수신', '계획 엔진 실행', '계획 결과 보정', '인터페이스 송신', '분석과 리포트', '데이터 정리', '메일과 SMS 알림']
RULE = [
    ('데이터 정리', r'PLN_TABLE_DELETE|OPT_ENG_DAILY_DELETE'),
    ('메일과 SMS 알림', r'SMS_SEND'),
    ('계획 엔진 실행', r'^JOB_SCMPROD_|ENG_DONE_BALANCE|OPT_ENG_AI_AGENT'),
    ('계획 결과 보정', r'ALLO_TARGET|PRODUCTION_PLAN_OSP_U|PSI_PRODUCTION_AMEND|SHIPMENT_PLAN_FIX_DEL'),
    ('인터페이스 송신', r'IF_BPS|IF_SCS|XIF_SCP_EUMP'),
    ('인터페이스 수신', r'XIF_MMD|RFC_ERP|MONTH_END_STOCK_R$'),
    ('기준 정보 동기화', r'_MST_'),
    ('분석과 리포트', r'_ANL_|_RPT|_BI_'),
]
processOf = {j: next(p for p, rx in RULE if re.search(rx, j)) for j in jobs}
cnt = {p: sum(1 for v in processOf.values() if v == p) for p in P_ORDER}
assert sum(cnt.values()) == len(jobs) == 125, cnt

# ───────── 잡 설명(설명 없는 TO-BE 잡 전부)
# 엔진 잡 job_action 인자(ALL_SCHEDULER_JOBS 2026-12-16 조회). modeling_id → 사업부 = SCM_MST_MODELING
MODEL = {'1': '40', '2': '81', '3': '82', '4': 'EE', '5': '81_UC', '6': 'EE_UC', '7': '81_HM', '8': 'EE_HM', '9': '81_ST', '10': 'EE_ST', '11': '81_HD', '12': 'EE_HD', '13': '81_HG', '14': 'EE_HG'}
ENG = {
    'FINAL_81_HD': ('11', 'FN'), 'FINAL_81_HG': ('13', 'FN'), 'FINAL_81_HM': ('7', 'FN'), 'FINAL_81_ST': ('9', 'FN'), 'FINAL_81_UC': ('5', 'FN'),
    'FINAL_82': ('3', 'FN'), 'FINAL_EE': ('4', 'FN'), 'FINAL_EE_HD': ('12', 'FN'), 'FINAL_EE_HG': ('14', 'FN'), 'FINAL_EE_HM': ('8', 'FN'),
    'FINAL_EE_ST': ('10', 'FN'), 'FINAL_EE_UC': ('6', 'FN'),
    'MAIN_40': ('1', 'MA'), 'MAIN_81': ('2', 'MA'), 'MAIN_81_HG': ('13', 'MA'), 'MAIN_81_HM': ('7', 'MA'), 'MAIN_81_ST': ('9', 'MA'),
    'MAIN_82': ('3', 'MA'), 'MAIN_EE': ('4', 'MA'), 'MAIN_EE_HG': ('14', 'MA'), 'MAIN_EE_HM': ('8', 'MA'), 'MAIN_EE_ST': ('10', 'MA'),
    'PRE_40': ('1', 'PR'), 'PRE_81': ('2', 'PR'), 'PRE_81_HD': ('11', 'PR'), 'PRE_81_HG': ('13', 'PR'), 'PRE_81_HM': ('7', 'PR'),
    'PRE_81_ST': ('9', 'PR'), 'PRE_81_UC': ('5', 'PR'), 'PRE_82': ('3', 'PR'), 'PRE_EE': ('4', 'PR'), 'PRE_EE_HD': ('12', 'PR'),
    'PRE_EE_HG': ('14', 'PR'), 'PRE_EE_HM': ('8', 'PR'), 'PRE_EE_ST': ('10', 'PR'), 'PRE_EE_UC': ('6', 'PR'),
    'SEMI_40': ('1', 'SE'), 'SEMI_82': ('3', 'SE'), 'SEMI_EE': ('4', 'SE'),
    'TEST_40': ('1', 'TE'), 'TEST_81': ('2', 'TE'), 'TEST_81_HG': ('13', 'TE'), 'TEST_EE': ('4', 'TE'),
}
PT = {'PR': 'Pre', 'MA': 'Main', 'SE': 'Semi', 'FN': 'Final', 'TE': 'Test'}
DEL = {  # PR_SCP_ANL_PLN_TABLE_DELETE P_DELETE_TYPE 별 테이블, 보관 기간(본문 176~274줄)
    '1': ('SCP_ANL_PSI_PRODUCTION', '6M'), '2': ('SCP_ANL_SHIPMENT_PLAN_FG', '1M'), '3': ('SCP_ANL_PRODUCTION_PLAN', '1M'),
    '4': ('SCP_ANL_SHIPMENT_PLAN_SEMI', '1M'), '5': ('HIST_SCP_ANL_SHIPMENT_PLAN_SEMI, HIST_SCP_ANL_SHIPMENT_PLAN_FG', '6M'),
    '6': ('SCP_ANL_PSI_GLOBAL, HIST_SCP_ANL_PRODUCTION_PLAN', '6M'), '7': ('SCP_PLN_PLANT_ONHAND', '1M'),
    '8': ('SCP_PLN_SALES_ONHAND, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_ALLOCATION, SCP_PLN_ELEC_DEMAND_CELL_PLAN', '1M'),
    '9': ('SCP_PLN_SHIPMENT_PLAN, SCP_PLN_PRODUCTION_PLAN, SCP_PLN_BOH_ASSIGN, SCP_PLN_MATERIAL_PLAN, SCP_PLN_PRODUCTION_PLAN_PEGGING', '1M'),
    'A': ('SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_PSI_ELECTRODE, SCP_ANL_PSI_GLOBAL_ESS', '6M'),
    'B': ('SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_DEMAND', '6M'),
    'C': ('SCP_ANL_PRODUCTION_PLAN_C, SCP_ANL_SHIPMENT_PLAN_FG_C, SCP_ANL_SHIPMENT_PLAN_SEMI_C', '6M'),
    'D': ('HIST_SCP_ANL_SHIPMENT_PLAN_SEMI, HIST_SCP_ANL_SHIPMENT_PLAN_FG', '3Y'), 'E': ('SCP_ANL_PSI_GLOBAL, HIST_SCP_ANL_PRODUCTION_PLAN', '3Y'),
    'F': ('SCP_ANL_PSI_PRODUCTION', '3Y'), 'G': ('SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_PSI_ELECTRODE, SCP_ANL_PSI_GLOBAL_ESS', '3Y'),
}
KEEP = {'1M': '6주 전 월요일 이전', '6M': '26주 전 월요일 이전', '3Y': '156주 전 월요일 이전'}

JN = {
    # 기준 정보 동기화
    'JOB_PR_SCP_MST_ALTER_BOM_BATCH': f'대체 BOM 생성. 하위 6개 SP(CELL_PROD_ASSY_MAP, ALTER_BOM, MODEL_BOM 외 3개) 순서 실행. {sch("JOB_PR_SCP_MST_ALTER_BOM_BATCH")}',
    'JOB_PR_SCP_MST_BOD_ITEM': f'SCP_MST_BOD, SCM_MST_SITE_ITEM 기준 BOD 품목 SCP_MST_BOD_ITEM 생성. {sch("JOB_PR_SCP_MST_BOD_ITEM")}',
    'JOB_PR_SCP_MST_BOM_ELEC': '전극 BOM SCP_MST_BOM_ELEC 적재. 원천 SCM_MST_BOM_ENG_SN. 월 07:01',
    'JOB_PR_SCP_MST_CAPA_ALL': 'FP 라인, 품목 기준으로 CAPA 라인, 품목 근본 정보, 모델 전극 수량, 모델 설비 속도 적재. SCP_MST_CAPA_LINE, SCP_MST_ITEM_BSI_IFO, SCP_MST_MDL_ELTR_QTY, SCP_MST_MDL_EQP_SPED 저장. 매일 01:01',
    'JOB_PR_SCP_MST_CAPA_CUT': 'CAPA 1차, 2차 컷오프. SCP_MST_CAPA_VERSION 과 *_CUTF 테이블 저장. 일 23:05',
    'JOB_PR_SCP_MST_CAPA_LOSS_BASE_INIT': '실적 마감 뒤 Loss Plan Current 실적, Base 값을 최근 3개월 평균으로 초기화. SCP_MST_CAPA_VERSION 갱신. 매월 1~10일 05:00',
    'JOB_PR_SCP_MST_COPY_FROM_FP_FORMATION': 'FP 다음 달 데이터로 활성화 기본값 생성. SCP_MST_FORMATION, 이력 SCP_MST_FORMATION_H 저장. 매일 20:00',
    'JOB_PR_SCP_MST_COPY_FROM_FP_TACT_TIME_FINAL_ITEM': 'FP 품목, Tact Time 기준으로 SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT 생성. 매일 13:20, 23:00 / 수 19:00',
    'JOB_PR_SCP_MST_GROUP_MODEL_MAPPING': f'통합 PSI 기초 정보. SCM_MST_SITE_ITEM 기준 SCP_MST_ITEM_GROUP_DETAIL 생성. {sch("JOB_PR_SCP_MST_GROUP_MODEL_MAPPING")}',
    'JOB_PR_SCP_MST_ITEM_CELL_CF': 'GPLM 환산 계수 XIF_PLM_BOM_CF_GSCM_IF_R_SN 수신 뒤 SCP_MST_ITEM_CELL_CF 저장. 화 06:01',
    'JOB_PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE': 'SCM_MST_ITEM_SN SCP_EXTRA_SPEC 빈 품목 갱신. 매일 04:01',
    'JOB_PR_SCP_MST_LOSS_TIME_GET_BIG_DATA': 'Loss Time Big Data SCP_MST_LOSS_TIME_BIG 생성, 이관 이력 SCP_MST_LOSS_TIME_BIG_TRANSFER_H. 매일 01:00',
    'JOB_PR_SCP_MST_NO_USE_3M': 'MRP 3개월 미사용 자재 XIF_MRP_NO_USE_3M_OUT_IF_R_SN 수신 뒤 SCP_MST_NO_USE_3M 저장. 매월 8일, 20일 01:50',
    'JOB_PR_SCP_MST_PIC_INFO': 'MRP PIC 정보 XIF_MRP_PIC_INFO_OUT_IF_R_SN 수신 뒤 SCP_MST_PIC_INFO 저장. 매월 8일, 20일 01:45',
    'JOB_PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH': '40 사업부 Pack Plant 가 외주이고 TCO Cell 이 있는 품목의 Plant 정보를 TCO Cell 로 추가. SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 저장. 매일 03:00, 12:00',
    'JOB_PR_SCP_MST_TACT_TIME_GET_BIG_DATA': 'Tact Time Big Data SCP_MST_TACT_TIME_BIG 생성, 이관 이력 SCP_MST_TACT_TIME_BIG_TRANSFER_H. 매일 01:00',
    'JOB_PR_SCP_MST_WORKING_TIME_BATCH': '오늘부터 380일치 Working Time 생성. SCP_MST_WORKING_TIME, SCP_MST_LOSS_TIME_EXCEPT, SCP_MST_SHIPMENT_WORKING_DAY_OSP 저장. 매일 01:00',
    # 인터페이스 수신
    'JOB_PR_SCP_XIF_MMD_ALL_R': 'MMD 기준 정보 XIF_MMD_BAS_ITEM_DATA_R_SN 수신 뒤 KPI 예외 설비 공정 SCP_MST_MMD_KPI_EXCT 저장. 매일 01:10',
    'JOB_RFC_ERP_GSCM_END_STOCK_D': f'NERP RFC 호출 뒤 당월 기말 재고 SCP_ANL_MONTH_END_STOCK_R_D 저장. 잡 안에서 SMS 적재 SCM_ADM_SMS_SEND_BATCH 호출. {sch("JOB_RFC_ERP_GSCM_END_STOCK_D")}',
    'JOB_PR_SCP_ANL_MONTH_END_STOCK_R': 'ERP 기말 재고 XIF_ERP_ZMM_GSCM_END_STOCK_R_SN 기준 월 마감 재고 SCP_ANL_MONTH_END_STOCK_R 생성. 매월 3~7일 04:40',
    # 계획 엔진 실행
    'JOB_SCMPROD_OPMZ_ACTV_DAILY_CREATION': '월요일 주간분, 매일 사업부별 일간분 Plan Control Activity 생성. PR_SCP_OPMZ_PLAN_CTRL_ACTV_M 이 SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 저장. 매일 00:10',
    'JOB_PR_SCP_OPT_ENG_AI_AGENT_EXEC': f'단계 PR_SCP_OPT_ENG_AI_AGENT_EXEC 호출. TO-BE SCM_MGR 에 프로시저 없음(2026-12-16 ALL_OBJECTS 조회). 하는 일 미확인. {sch("JOB_PR_SCP_OPT_ENG_AI_AGENT_EXEC")}',
    'JOB_SCMPROD_PLAN_FINAL_40_CREATION': "40 사업부 Final. job_action 실행문 = PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE('40') 1건(PR_SCP_ENG_CONTROL('1', 'FN') 은 주석). DM_PLN_MKT_FCST, DM_PLN_SALES_PLAN, DM_PLN_CFM_MKT_DEMAND_PLAN 저장. 화 15:30, 목 01:30",
    'JOB_SCMPROD_PLAN_FINAL_81_CREATION': "81 사업부 Final. job_action 실행문 = PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE('81') 1건. 결과 없음 ORA-20011, 실패 ORA-20012 발생. DM_PLN_MKT_FCST, DM_PLN_SALES_PLAN 저장. 수 06:20",
    # 계획 결과 보정
    'JOB_PR_SCP_ANL_SHIPMENT_PLAN_FIX_DEL': 'Pre 계획 전 자동차 사업부 To Site SALES FG향 출하 Fix SCP_ANL_SHIPMENT_PLAN_FIX 삭제. 월 00:31',
    'JOB_PR_SCP_SHIPMENT_ALLO_TARGET_40': 'Model Allocation 결과 데이터 수집. SSP_ANL_SHIP_CONFIRM, SCM_DNM_EXFACTORY_RESULT 읽어 SCP_ANL_ALLO_TARGET 생성(40). 월 08:00',
    'JOB_PR_SCP_SHIPMENT_ALLO_TARGET_40_PLAN': '당주 월요일 Allo Target Plan 삭제 뒤 당주 MA 출하 계획 Amend 수량으로 SCP_ANL_ALLO_TARGET 재생성. 금 06:00',
    'JOB_PR_SCP_ANL_PRODUCTION_PLAN_OSP_U': '외주 OSP SCS 생산 계획을 Final 전 Prod. Plan Amend 에 반영. SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX 와 이력 저장. 수 16:30',
    'JOB_PR_SCP_ANL_PSI_PRODUCTION_AMEND': "주간(WEEKLY) Amend 정보로 생산 물동 SCP_ANL_PSI_PRODUCTION 생성. 수 01:01",
    # 인터페이스 송신
    'JOB_PR_SCP_IF_SCS': 'Packer 생산, 출하 TARGET 송신(전 사업부). XIF_SCS_PROD_TARGET_S_SN, XIF_SCS_PACK_SHIP_PLAN_S_SN, 이력 SCP_PLN_INTERFACE_SEND_H 저장. 화 09:01, 수 03:01',
    'JOB_PR_SCP_IF_SCS_40': '40 사업부 Packer 생산, 출하 TARGET 송신. JOB_PR_SCP_IF_SCS 와 같은 테이블 저장. 월 23:30',
    'JOB_PR_SCP_IF_BPS_PROD_PSI_D_S': '통합 PSI SCP_ANL_PSI_INTEGRATION 을 BPS 송신 테이블 XIF_BPS_PROD_PSI_D_S_SN 으로 보냄. 토 00:01',
    'JOB_PR_XIF_SCP_EUMP_PLAN_S': '생산 계획 SCP_ANL_PRODUCTION_PLAN 을 EUMP 송신 테이블 XIF_SCP_EUMP_PLAN_S 로 보냄(주 단위). 잡 안에서 SCM_ADM_SMS_SEND_BATCH 호출. 일 10:00',
    # 분석과 리포트
    'JOB_PR_SCP_ANL_LONG_TERM_STOCK_REPORT': 'ERP 장기 재고, 환율 수신 뒤 장기 진부화 재고 SCP_ANL_LONG_TERM_STOCK, 환율 SCP_MST_EXCHANGE_RATE 저장. 매월 3~7일 08:00',
    'JOB_PR_SCP_ANL_MAT_SUPPLY': "자재 제약 가시화 집계. PR_SCP_ANL_MAT_SUPPLY_BATCH('', '') 호출, SCP_ANL_MAT_SUPPLY 저장. 화, 금 08:01",
    'JOB_PR_SCP_ANL_PRODUCTION_PLAN_CUT_HIST': '주차 생산 계획을 HIST_SCP_ANL_PRODUCTION_PLAN 으로 이관. 토 22:01',
    'JOB_PR_SCP_ANL_SHIPMENT_PLAN_FG_CUT_HIST': '주차 FG 출하 계획을 HIST_SCP_ANL_SHIPMENT_PLAN_FG 로 이관. 토 22:01',
    'JOB_PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUT_HIST': '주차 SEMI 출하 계획을 HIST_SCP_ANL_SHIPMENT_PLAN_SEMI 로 이관. 토 22:02',
    'JOB_PR_SCP_ANL_PSI_INTEGRATION': '재료비 통합 PSI. 사업부별 PR_SCP_ANL_PSI_INTEGRATION 실행, SCP_ANL_PSI_INTEGRATION 저장. 수 08:00',
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_40': "40 사업부 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_SMALL('40'), SCP_ANL_PSI_INTEGRATION 저장. 수 08:00, 16:30 / 목 08:05",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_40_EE': "40 사업부 전극 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_SMALL_ELEC_ONLY('40'). 금 08:05",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_81_UC': "81_UC, 81_HD 사업부 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION 2회 호출. 수 14:00",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_81_UC_EE': "81_UC 사업부 전극 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_ELEC_ONLY('81_UC'). 목 14:00",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_82': "82 사업부 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_ESS('82'), SCP_ANL_PSI_INTEGRATION, SCP_ANL_PSI_INTEGRATION_ESS 저장. 목 08:00",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_82_EE': "82 사업부 전극 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_ESS_ELEC_ONLY('82'). 금 08:00",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_82_MA': "82 사업부 Main 기준 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_ESS('82'). 수 08:00",
    'JOB_PR_SCP_ANL_PSI_INTEGRATION_EE': '사업부별 전극 통합 PSI. PR_SCP_ANL_PSI_INTEGRATION_ELEC_ONLY 실행. 금 08:05',
    'JOB_PR_SCP_BI_FP_RESULT': 'FP 생산 실적 BI 데이터 SCP_BI_FP_RESULT, 일별 SCP_BI_FP_RESULT_DAILY 생성. 매일 07:01 / 월 11:00',
    'JOB_PR_SCP_BI_FP_RESULT_999952': '999952 생산 실적 BI 데이터 SCP_BI_FP_RESULT 생성. 매일 07:31, 11:31',
    'JOB_PR_SCP_BI_FP_RESULT_P5200': 'P5200 생산 실적 BI 데이터 SCP_BI_FP_RESULT_P5200 생성. 매일 06:31 / 월 11:05',
    'JOB_PR_SCP_RPT': '생산 실적 SCP_RPT_PRODUCTION(조립, 전극), 출하 실적 SCP_RPT_SHIPMENT, SCP_RPT_SHIPMENT_DETAIL 생성. 매일 08:01, 11:01, 16:01, 23:01',
    'JOB_PR_SCP_RPT_LAST_WEEK': f'지난 주 기준 생산, 출하 실적 리포트 생성. JOB_PR_SCP_RPT 와 같은 SP 3개. {sch("JOB_PR_SCP_RPT_LAST_WEEK")}',
    'JOB_PR_SCP_RPT_ELEC_PSI': "81, 82, 40 사업부 전극 PSI. PR_SCP_RPT_ELEC_PSI_FOR_IF 3회 호출, SCP_RPT_ELEC_PSI 저장. 수 10:01 / 금 09:01",
    'JOB_PR_SCP_RPT_ELEC_PSI_FOR_IF_FRI': "81, EE 세부 사업부 4쌍(HM, ST, UC, HD) 전극 PSI SCP_RPT_ELEC_PSI 생성. 금 09:31",
    'JOB_PR_SCP_RPT_ELEC_PSI_FOR_IF_WED': "81, EE 세부 사업부(HM, ST 외) 전극 PSI SCP_RPT_ELEC_PSI 생성. 수 14:40",
    # 데이터 정리
    'JOB_PR_SCP_ANL_PLN_TABLE_DELETE_KILL': '실행 중 PR_SCP_ANL_PLN_TABLE_DELETE 잡 DBMS_SCHEDULER.STOP_JOB, DELETE 세션 ALTER SYSTEM KILL SESSION. 매일 23:30',
    'JOB_PR_SCP_OPT_ENG_DAILY_DELETE': '최적화 엔진 테이블(SCP_OPT_ENG_*_SN 51개)에서 UPDATE_TIME 3개월 지난 PLAN_ID 1건 삭제. 평일 08:30',
    # 메일과 SMS
    'JOB_PR_SCP_CHECK_BEFOREHAND_SMS_SEND': 'SCP 배치 미실행 잡 확인 뒤 SMS(1단계), 오류 잡 확인 뒤 SMS(2단계 PR_SCP_CHECK_JOB_ERROR_SMS_SEND). 매일 5분마다',
    'JOB_PR_SCP_IF_CHECK_SMS_SEND': 'ERP I/F 수신 테이블 6개(출고 실적, 미착, 고객 위탁 재고 외) 수신 여부 확인, SCM_SYS_LOG_BATCH 기록. 매일 08:50',
}
for j in jobs:
    m = re.match(r'JOB_SCMPROD_PLAN_(PRE|MAIN|SEMI|FINAL|TEST)_(.+)_CREATION$', j)
    if m and j not in JN:
        mid, pt = ENG[f'{m.group(1)}_{m.group(2)}']
        tail = ', FN 컷오프 3개(PR_SCP_ANL_*_CUTOFF) 실행' if pt == 'FN' else ''
        JN[j] = f"{MODEL[mid]} 사업부 {PT[pt]} 계획 수립. PR_SCP_ENG_CONTROL('{mid}', '{pt}') 이 SCM_MST_PLAN_DETAIL, SCP_OPMZ_PLAN_M 저장 뒤 엔진 실행{tail}. {sch(j)}"
    m = re.match(r'JOB_PR_SCP_ANL_PLN_TABLE_DELETE_([0-9A-G])$', j)
    if m:
        t, k = DEL[m.group(1)]
        JN[j] = f"보관 기간 지난 계획 데이터 삭제(P_DELETE_TYPE '{m.group(1)}'). {t}. {KEEP[k]} 5만 건씩 반복 삭제. 일 08:30, 09:00 시작"
    m = re.match(r'JOB_PR_SCP_RPT_GLOBAL_PSI_MD_MM_(.+)$', j)
    if m:
        JN[j] = f"{m.group(1)} 사업부 자동차 Global PSI 월별, 주별 집계와 STD DIO 반영. SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW 와 DETAIL 저장. {sch(j)}"
need = [j['job'] for j in J if not j['desc'].strip()]
miss = [j for j in need if j not in JN]
assert not miss, miss
JN = {k: v for k, v in JN.items() if k in need}

# ───────── 화면 역할(TO-BE 저장 테이블 기준, 사용 메뉴 57개)
n49 = len([t for t in next(s for s in S if s['id'] == 'SCP0049')['writes'].split() if t not in ('SCM_SYS_LOG_BATCH', 'SCM_ADM_EXCEL_UPLOAD')])
SN = {
    'SCP0006': 'Project Route 등록. 모델별 BOM 품목의 Plant Site, 우선순위, 적용 기간 지정. SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 저장, 이력 SCM_MST_SITE_ITEM_H',
    'SCP0027': '전극 Project Route 등록. SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 저장',
    'SCP0048': 'Warranty Project Route 등록. SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 저장',
    'SCP0053': 'SCP 대치 BOM(Cell~Pack) 조회, 수정. SCM_MST_ALTER_BOM 저장',
    'SCP0097': '전극 BOM 조회, 수정. SCP_MST_BOM_ELEC 저장',
    'SCP0007': 'BOD(배송 경로) 등록. SCP_MST_BOD, SCP_MST_BOD_ITEM 저장',
    'SCP0098': 'Mobility IT 라인, 품목별 기간 Capa 등록, 전 주 또는 전 월 Capa 복사. SCP_MST_CAPA, SCP_MST_CAPA_WORK 저장',
    'SCP0022': 'Formation 기준, 예외, 예외 LT 등록. SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCP_OPMZ_MST_FORMATION_EXCEPT_LT 저장',
    'SCP0030': 'BOD 품목, 최적화 엔진 제외 품목 등록. SCP_MST_BOD_ITEM, SCP_OPMZ_BOD_EXCLUDED_ITEM 저장',
    'SCP0110': 'Demand Group 마스터 등록, 모델 연결. SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL 저장',
    'SCP0020': '모델, Plant Site, 라인별 Tact Time 과 예외, 외주 Tact Time 등록. SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT, SCP_MST_TACT_TIME_OSP, SCP_MST_TACT_TIME_EXCEPT_OSP 저장, 이력 _H 4개',
    'SCP0023': '외주 생산 Capacity 등록. SCP_MST_OUTSOURCING_CAPA 저장',
    'SCP0019': 'Division, Plant Site, Line 단위 일자별 Working Time 등록. SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT 저장',
    'SCP0096': '외주 출하 Working Day 등록. SCP_MST_SHIPMENT_WORKING_DAY_OSP, SCP_MST_SHIPMENT_WORKING_DAY_DEFAULT 저장',
    'SCP0001': 'Plant Site, 위치, 외주 저장 위치 등록. SCM_MST_SITE, SCM_MST_SITE_CUSTOMER, SCM_MST_LOCATION, SCM_MST_OSP_SLOC 저장',
    'SCP0041': '외주 재고 엑셀 업로드, Packer 보류 재고 등록. SCM_DNM_STOCK_OSP, SCM_DNM_STOCK_LOT_CONTROL 저장',
    'SCP0002': '외주 라인 마스터 등록. SCM_MST_LINE_OSP 저장, 이력 SCM_MST_LINE_OSP_H',
    'SCP0080': '최종 품목 그룹 코드(GROUP_CODE1~9), 담당자 등록. SCP_MST_FINAL_ITEM 저장, 이력 SCP_MST_FINAL_ITEM_H',
    'SCP0087': 'MDM Class별 품목 유형, 공정 그룹, 사용 여부 등록. SCM_MST_ITEM_CLASS_M 저장',
    'SCP0037': 'Plant Site, 자재, 공정별 LT(Day) 등록. SCP_MST_OPERATION_LT 저장, 이력 SCP_MST_OPERATION_LT_H',
    'SCP0049': f'FP CAPA 기준값(라인 배정, Tact Time, 수율, Loss, 작업 달력) 편집, 버전 생성, 담당자 메일 요청. SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_SN, SCM_MST_ITEM_LINE_ASSIGN_SN 외 FP 테이블 {n49}개 저장',
    'SCP0134': '계획 버전 생성(A02 PR_SCP_ENG_CONTROL), 엔진 재수립(A01 PR_SCP_ENG_CONTROL_OPTRUN), 버전 취소(A03). SCM_MST_PLAN_DETAIL 저장',
    'SCP0013': '라인별 생산 계획 수정, Fix/Unfix 지정, 라인 부하율 조회. SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX 저장, 이력 SCP_ANL_PRODUCTION_PLAN_H',
    'SCP0011': '계획 버전별 생산 계획 Model, Line 단위 조회, Line 수량 수정과 재계산. SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX 저장, 이력 _H 2개',
    'SCP0009': 'FG 출하 계획 조회, 수정, RTF Simulation 실행. SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI 저장, 이력 _H 2개',
    'SCP0010': 'SEMI 출하 계획 날짜별 수량 수정. SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX 저장',
    'SCP0031': 'Global PSI 조회. 저장 버튼 없음',
    'SCP0095': '전극 Material 단위 Global PSI 조회. 저장 버튼 없음',
    'SCP0100': 'Global PSI Report 조회. 저장 버튼 없음',
    'SCP0111': '통합 PSI 조회, 수정. SCP_ANL_PSI_INTEGRATION 저장',
    'SCP0024': '생산 계획 Fix 조회, Unfix. SCP_ANL_PRODUCTION_PLAN_FIX 저장',
    'SCP0025': '출하 계획 Fix 조회, Unfix. SCP_ANL_SHIPMENT_PLAN_FIX 저장, 이력 SCP_ANL_SHIPMENT_PLAN_FIX_H',
    'SCP0123': 'Plan Group별 Activity 진행 조회, Activity 실행, Plan ID 생성. SCP_OPMZ_PLAN_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 저장',
    'SCP0126': '최적화 CAPA 기준(일별 Capa, 비조업, 준비율, Ramp-up 2종, SOP/EOP, 사용률, 전극 수율) 등록. SCP_OPMZ_DDLY_CAPA 외 SCP_OPMZ_ 테이블 8개 저장',
    'SCP0125': '최적화 Workbench. 수요 조정, 전극 수요, 재고 조정, 2nd OCV 재고 입력. SCP_OPMZ_DMD_ADJ, SCP_OPMZ_DMD_ELEC, SCP_OPMZ_INV_ADJ, SCP_OPMZ_INV_SECOND_OCV 저장',
    'SCP0120': '최적화 엔진 제약 룩업 유형, 값 등록. SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 저장',
    'SCP0124': 'Plan Group별 진행 상태 조회. 저장 버튼 없음',
    'SCP0121': 'Plan Group 마스터 등록, 라인별 Plan Group 지정. SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_GR_LINE_M 저장',
    'SCP0122': 'Plan Group별 Activity 마스터 등록. SCP_OPMZ_PLAN_GR_ACTV_M 저장',
    'SCP0127': 'Plan Group, Site, Stage, Model별 선행, 안전 재고 일수와 유효 기간 등록. SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 저장',
    'SCP0128': '선행, 안전 재고 수량 등록. SCP_OPMZ_SAFETY_STOCK 저장',
    'SCP0129': '최적화 수요 예외 등록. SCP_OPMZ_DEMAND_EXCEPTION 저장',
    'SCP0130': '입고 예정 정보, 가상 BOM 등록. SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM 저장',
    'SCP0131': 'Model, SCM Site별 Sales Site 우선순위와 유효 기간 등록. SCP_OPMZ_SALES_SITE_PRIORITY 저장',
    'SCP0132': '출하 수량 제약 등록. SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 저장',
    'SCP0133': '창고 Capa 제약, 창고 품목 매핑 등록. SCP_OPMZ_WAREHOUSE_CAPACITY, SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 저장',
    'SCP0039': '기준 정보 검증 12항목(BOD, BOM, Project Route, Tact Time, 수율, 라인 배정, 외주 재고 외) 결과 조회. 저장 버튼 없음',
    'SCM0014': '출하 실적, 미착 재고 검증 결과 조회. 저장 버튼 없음',
    'SCP0114': 'CAPA 라인 마스터(조립, 전극) 등록. SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE 저장',
    'SCP0104': 'CAPA 라인 모델 배정, 조업 시작일, 모델 Loss 계획 등록(조립, 전극). SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_MDL, SCP_MST_CAPA_LINE_SOP 와 전극 테이블 저장',
    'SCP0105': 'CAPA Speed Plan 조회, 저장. PKG_SCP0105 가 SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_ELTR_SPEED_PLAN 저장(facts 저장 테이블 칸 빈 값, TO-BE 본문 확인)',
    'SCP0106': '라인별, 모델별 CAPA Loss 계획 등록. SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL 과 전극, 컷오프 테이블 저장',
    'SCP0108': 'CAPA LOB(라인 편성 효율) 리포트 조회. 저장 버튼 없음',
    'SCP0107': 'CAPA TEEP 리포트(조립, 전극) 조회. 저장 버튼 없음',
    'SCP0016': 'FG 출하 계획 버전별 변동 조회. 저장 버튼 없음',
    'SCP0017': '생산 계획 모델 버전별 변동 조회. 저장 버튼 없음',
    'SCP0018': 'SEMI 출하 계획 버전별 변동 조회. 저장 버튼 없음',
}
assert set(SN) == {s['id'] for s in S}, set(s['id'] for s in S) ^ set(SN)

# ───────── 테이블 역할(쓰는 곳 있는 테이블 239개)
# TC = ALL_TAB_COMMENTS(SCM_MGR, 동의어 대상 FP_MGR, OPT_MGR, INF_MGR) 2026-12-16 조회값
TC = {
    'BUF_ITEM_CONV_CALC_M': 'ITEM 환산계수 엑셀 업로드 버퍼',
    'DM_PLN_CFM_MKT_DEMAND_PLAN': '확정마케팅수요계획기본',
    'DM_PLN_MKT_FCST': '매출수요계획기본',
    'DM_PLN_SALES_PLAN': '매출계획기본',
    'FP_AUTH_REQUEST_INFO_M_SN': '권한요청기본',
    'HIST_SCP_ANL_PRODUCTION_PLAN': 'SCP생산계획기본',
    'HIST_SCP_ANL_SHIPMENT_PLAN_FG': '판매대응출하계획기본',
    'HIST_SCP_ANL_SHIPMENT_PLAN_SEMI': '계획대응출하계획기본',
    'HIS_ITEM_CONV_CALC_M': 'ITEM 환산계수 변경 이력',
    'SCM_CAPA_MAIL_SEND_H_SN': '생산능력이메일전송이력',
    'SCM_DNM_STOCK_LOT_CONTROL': 'OSP 보류 재고',
    'SCM_DNM_STOCK_OSP': '외주생산업체재고기본',
    'SCM_ITEM_CONV_CALC_M': '전극환산계산기본',
    'SCM_ITEM_LANE_M_SN': '품목레인기본',
    'SCM_ITEM_LINE_ASSIGN_VER_H_SN': '품목라인할당버전이력',
    'SCM_LINE_ASSIGN_EXCT_VER_H_SN': '라인할당예외버전이력',
    'SCM_LOSS_M_SN': '손실기본',
    'SCM_LOSS_REPORT_VER_H_SN': '손실보고서버전이력',
    'SCM_LOSS_VER_H_SN': '손실버전이력',
    'SCM_MASTER_MANAGER_M_SN': '기준정보담당자기본',
    'SCM_MASTER_MANAGER_VER_H_SN': '기준정보담당자버전이력',
    'SCM_MASTER_VERSION_INFO_H_SN': '기준정보버전정보이력',
    'SCM_MST_ALTER_BOM': 'SCP 대치BOM 마스터',
    'SCM_MST_ITEM_CONV_CALC_USE_SN': '생산 라인별 사용 가능한 전극 생산 버전 관리',
    'SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN': '품목라인할당예외기본',
    'SCM_MST_ITEM_LINE_ASSIGN_SN': '품목라인할당기본',
    'SCM_MST_ITEM_SN': '품목기본',
    'SCM_MST_LINE_OSP': '외주라인기본',
    'SCM_MST_LINE_OSP_H': '외주라인이력',
    'SCM_MST_LOCATION': '위치기본',
    'SCM_MST_OSP_SLOC': '외주업체저장위치기본',
    'SCM_MST_PLAN_DETAIL': '계획상세',
    'SCM_MST_SITE': 'SCM사이트기본',
    'SCM_MST_SITE_CUSTOMER': '사이트고객기본',
    'SCM_MST_SITE_ITEM': '사이트품목기본',
    'SCM_MST_SITE_ITEM_H': '사이트품목이력',
    'SCM_MST_SITE_ITEM_PRIORITY': '사이트품목우선순위기본',
    'SCM_MST_TACT_TIME_EXCEPT_SN': '택트타임예외기본',
    'SCM_MST_TACT_TIME_SN': '택트타임기본',
    'SCM_MST_YIELD_EXCEPT_SN': '수율예외기본',
    'SCM_MST_YIELD_SN': '수율기본',
    'SCM_TACT_TIME_EXCT_VER_H_SN': '택트타임예외버전기본',
    'SCM_TACT_TIME_VER_H_SN': '택트타임버전이력',
    'SCM_WORK_CALENDAR_M_SN': '작업달력기본',
    'SCM_WORK_CAL_VER_H_SN': '작업달력버전이력',
    'SCM_YIELD_EXCT_VER_H_SN': '수율예외버전이력',
    'SCM_YIELD_VER_H_SN': '수율버전이력',
    'SCP_ANL_ALLO_TARGET': 'Allocation Target설정',
    'SCP_ANL_LONG_TERM_STOCK': '장기진부화재고',
    'SCP_ANL_MONTH_END_STOCK_R': '기말 재고 정보',
    'SCP_ANL_MONTH_END_STOCK_R_D': '기말 재고 당월 정보',
    'SCP_ANL_PRODUCTION_PLAN': 'SCP생산계획기본',
    'SCP_ANL_PRODUCTION_PLAN_FIX': '사용자확정생산계획기본',
    'SCP_ANL_PRODUCTION_PLAN_FIX_H': '사용자확정생산계획이력',
    'SCP_ANL_PRODUCTION_PLAN_H': '생산계획이력',
    'SCP_ANL_PSI_INTEGRATION': '통합PSI',
    'SCP_ANL_PSI_INTEGRATION_ESS': '통합PSI_ESS',
    'SCP_ANL_PSI_PRODUCTION': '생산물동기본',
    'SCP_ANL_SHIPMENT_PLAN_FG': '판매대응출하계획기본',
    'SCP_ANL_SHIPMENT_PLAN_FG_H': '판매대응출하계획이력',
    'SCP_ANL_SHIPMENT_PLAN_FIX': '사용자확정출하계획기본',
    'SCP_ANL_SHIPMENT_PLAN_FIX_H': '사용자확정출하계획이력',
    'SCP_ANL_SHIPMENT_PLAN_SEMI': '계획대응출하계획기본',
    'SCP_ANL_SHIPMENT_PLAN_SEMI_H': '계획대응출하계획이력',
    'SCP_BI_FP_RESULT': 'BI용 생산 Report',
    'SCP_BI_FP_RESULT_P5200': 'BI용 P5200 생산 Report',
    'SCP_MST_BOD': '배송기본',
    'SCP_MST_BOD_ITEM': '배송품목기본',
    'SCP_MST_BOM_ELEC': 'SPC BOM(Elec)',
    'SCP_MST_CAPA': 'CAPA WORK 관리',
    'SCP_MST_CAPA_DUMMY_CODE': 'Capa더미코드기본',
    'SCP_MST_CAPA_ELTR_LINE': 'CAPA전극라인기본',
    'SCP_MST_CAPA_ELTR_LINE_ASSIGN': 'CAPA라인할당기본',
    'SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF': 'CAPA라인할당컷오프',
    'SCP_MST_CAPA_ELTR_LINE_SOP': 'CAPA조업시작일기본전극',
    'SCP_MST_CAPA_ELTR_LINE_SOP_B': '전극CAPA조업시작일백업',
    'SCP_MST_CAPA_ELTR_LOSS_PLAN_LN': '전극라인별손실계획기본',
    'SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF': '전극손실계획라인별컷오프기본',
    'SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL': '전극모델별손실계획기본',
    'SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF': '전극손실계획모델별컷오프기본',
    'SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF': 'CAPA속도계획컷오프',
    'SCP_MST_CAPA_LINE': 'CAPA라인기본',
    'SCP_MST_CAPA_LINE_ASSIGN': 'CAPA라인할당기본',
    'SCP_MST_CAPA_LINE_ASSIGN_CUTF': 'CAPA라인할당컷오프',
    'SCP_MST_CAPA_LINE_MDL': 'CAPA라인모델기본',
    'SCP_MST_CAPA_LINE_SOP': 'CAPA조업시작일기본',
    'SCP_MST_CAPA_LINE_SOP_B': '조립팩CAPA조업시작일백업',
    'SCP_MST_CAPA_LOSS_PLAN_LN': '라인별손실계획기본',
    'SCP_MST_CAPA_LOSS_PLAN_LN_CUTF': '손실계획라인별컷오프기본',
    'SCP_MST_CAPA_LOSS_PLAN_MDL': '모델별손실계획기본',
    'SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF': '손실계획모델별컷오프기본',
    'SCP_MST_CAPA_SPEED_PLAN_CUTF': 'CAPA속도계획컷오프',
    'SCP_MST_CAPA_VERSION': 'CAPA계획버전기본',
    'SCP_MST_CAPA_WORK': 'CAPA WORK 관리',
    'SCP_MST_EXCHANGE_RATE': '환율정보',
    'SCP_MST_FINAL_ITEM': '최종품목기본',
    'SCP_MST_FINAL_ITEM_H': '최종 Item ID Master History',
    'SCP_MST_FORMATION': '활성화기본',
    'SCP_MST_FORMATION_EXCEPT': '활성화예외기본',
    'SCP_MST_FORMATION_H': '활성화이력',
    'SCP_MST_ITEM_BSI_IFO': '품목근본정보기본',
    'SCP_MST_ITEM_BSI_IFO_H': '품목근본정보이력',
    'SCP_MST_ITEM_CELL_CF': 'GPLM 자재 BOM 환산',
    'SCP_MST_ITEM_GROUP': 'ITEM GROUP MASTER',
    'SCP_MST_ITEM_GROUP_DETAIL': 'ITEM GROUP Detail',
    'SCP_MST_LOSS_TIME_EXCEPT': '손실시간예외기본',
    'SCP_MST_MDL_ELTR_QTY': '모델전극수량기본',
    'SCP_MST_MDL_ELTR_QTY_H': '모델전극수량이력',
    'SCP_MST_MDL_EQP_SPED': '모델별설비속도기본',
    'SCP_MST_MDL_EQP_SPED_H': '모델별설비속도이력',
    'SCP_MST_MMD_KPI_EXCT': 'MMD에서 수신한 KPI 예외 대상 설비 공정',
    'SCP_MST_NO_USE_3M': '3개월 미사용 자재 정보',
    'SCP_MST_OPERATION_LT': '공정소요시간기본',
    'SCP_MST_OPERATION_LT_H': '공정소요시간이력',
    'SCP_MST_OUTSOURCING_CAPA': '외주생산용량기본',
    'SCP_MST_PIC_INFO': 'PIC INFO',
    'SCP_MST_SHIPMENT_WORKING_DAY_DEFAULT': 'Working Time Default',
    'SCP_MST_SHIPMENT_WORKING_DAY_OSP': 'Working Time',
    'SCP_MST_TACT_TIME': '택트타임기본',
    'SCP_MST_TACT_TIME_BIG': '장기택트타임기본',
    'SCP_MST_TACT_TIME_EXCEPT': '택트타임예외기본',
    'SCP_MST_TACT_TIME_EXCEPT_H': '택트타임예외이력',
    'SCP_MST_TACT_TIME_EXCEPT_OSP': '외주택트타임예외기본',
    'SCP_MST_TACT_TIME_EXCEPT_OSP_H': '외주택트타임예외이력',
    'SCP_MST_TACT_TIME_H': '택트타임이력',
    'SCP_MST_TACT_TIME_OSP': '외주택트타임기본',
    'SCP_MST_TACT_TIME_OSP_H': '외주택트타임이력',
    'SCP_MST_WORKING_TIME': '작업시간기본',
    'SCP_MST_WORKING_TIME_DEFAULT': '작업시간디폴트기본',
    'SCP_OPMZ_DDLY_CAPA': 'SCP최적화 CAPA/일별',
    'SCP_OPMZ_DMD_ADJ': 'SCP최적화수요조정',
    'SCP_OPMZ_DMD_ELEC': 'SCP최적화수요조정 전극',
    'SCP_OPMZ_INV_ADJ': 'SCP최적화재고조정',
    'SCP_OPMZ_INV_SECOND_OCV': 'SCP최적화재고 2nd OCV',
    'SCP_OPMZ_LOOKUP_MASTER': '룩업유형기본',
    'SCP_OPMZ_LOOKUP_MASTER_DETAIL': '룩업값기본',
    'SCP_OPMZ_MST_FORMATION_EXCEPT_LT': '활성화예외 LT',
    'SCP_OPMZ_NO_WORK': 'SCP최적화비조업',
    'SCP_OPMZ_PLAN_CTRL_ACTV_M': 'SCP최적화계획제어활동기본',
    'SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M': 'SCP최적화계획제어활동운행기본',
    'SCP_OPMZ_PLAN_GR_ACTV_M': 'SCP최적화계획그룹활동기본',
    'SCP_OPMZ_PLAN_GR_LINE_M': 'SCP최적화계획그룹라인기본',
    'SCP_OPMZ_PLAN_GR_M': 'SCP최적화계획그룹기본',
    'SCP_OPMZ_PLAN_M': 'SCP최적화계획기본',
    'SCP_OPMZ_PREP_RT': 'SCP최적화준비율',
    'SCP_OPMZ_RAMP_UP': 'SCP최적화 Ramp-up(From/to)',
    'SCP_OPMZ_RAMP_UP_ITVL': 'SCP최적화 Ramp-up(Interval)',
    'SCP_OPMZ_SOP_EOP': 'SCP최적화 SOP/EOP',
    'SCP_OPMZ_UTIL_RT': 'SCP최적화사용률',
    'SCP_OPMZ_WAREHOUSE_CAPACITY': '창고Capa 제약',
    'SCP_OPMZ_YLD_ELEC': 'SCP최적화수율',
    'SCP_OPT_ENG_BOD_SN': 'BOD',
    'SCP_OPT_ENG_BOM_SN': 'BOM',
    'SCP_OPT_ENG_BUCKETS_SN': 'BUCKETS',
    'SCP_OPT_ENG_COBY_PROD_ITEM_SN': 'COBY_PROD_ITEM',
    'SCP_OPT_ENG_DEMAND_SN': 'DEMAND',
    'SCP_OPT_ENG_ENGINE_DATA_CREATE_L_N_SN': 'ENGINE_DATA_CREATE_L_N',
    'SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN': 'ENGINE_RUN_STATUS_DETAIL',
    'SCP_OPT_ENG_ENGINE_RUN_STATUS_SN': 'NOPT_ENGINE_RUN_STATUS',
    'SCP_OPT_ENG_FROZEN_MASTER_SN': 'FROZEN_MASTER',
    'SCP_OPT_ENG_FROZEN_PLAN_SN': 'FROZEN_PLAN',
    'SCP_OPT_ENG_GOALS_SN': 'GOALS',
    'SCP_OPT_ENG_INCOMING_STOCK_SN': 'INCOMING_STOCK',
    'SCP_OPT_ENG_ITEM_BOM_ROUTING_SN': 'ITEM_BOM_ROUTING',
    'SCP_OPT_ENG_ITEM_SITE_SN': 'ITEM_SITE',
    'SCP_OPT_ENG_LOOKUP_SN': '룩업값기본',
    'SCP_OPT_ENG_MODEL_LIST_N_SN': 'MODEL_LIST_N',
    'SCP_OPT_ENG_OBJECTIVES_SN': 'OBJECTIVES',
    'SCP_OPT_ENG_OBJECTIVE_GOAL_MAPPING_SN': 'OBJECTIVE_GOAL_MAPPING',
    'SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_SN': 'DEMAND_ASSIGN_PEGGING',
    'SCP_OPT_ENG_OUT_DEMAND_CONSUME_PEGGING_INT_SN': 'demand_consume_pegging_int',
    'SCP_OPT_ENG_OUT_DEMAND_CONSUME_PEGGING_SN': 'Demand Consume Pegging',
    'SCP_OPT_ENG_OUT_INVENTORY_REPORT_INT_SN': 'ORDER_PRODUCTION',
    'SCP_OPT_ENG_OUT_INVENTORY_REPORT_SN': 'ORDER_PRODUCTION',
    'SCP_OPT_ENG_OUT_ORDER_CONSUMPTION_SN': 'Order Consumption',
    'SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN': 'ORDER_DEMAND_DELIVERY',
    'SCP_OPT_ENG_OUT_ORDER_INVENTORY_CONTROL_SN': 'ORDER_PRODUCTION',
    'SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN': 'ORDER_PRODUCTION',
    'SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN': 'ORDER_SHIPPING',
    'SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN': 'ORDER_SHIPPING',
    'SCP_OPT_ENG_OUT_PEGGING_CONSUME_SN': 'Pegging Consume',
    'SCP_OPT_ENG_OUT_RESULT_RESOURCE_SN': 'RESULT_RESOURCE',
    'SCP_OPT_ENG_PHASES_SN': 'PHASES',
    'SCP_OPT_ENG_PLAN_MASTER_SN': 'PLAN_MASTER',
    'SCP_OPT_ENG_RESOURCE_EVERY_CALENDAR_SN': 'RESOURCE_EVERY_CALENDAR',
    'SCP_OPT_ENG_RESOURCE_HORIZON_CALENDAR_SN': 'RESOURCE_HORIZON_CALENDAR',
    'SCP_OPT_ENG_RESOURCE_SN': 'RESOURCE',
    'SCP_OPT_ENG_ROUTING_RESOURCE_SN': 'ROUTING_RESOURCE',
    'SCP_OPT_ENG_ROUTING_SN': 'ROUTING',
    'SCP_OPT_ENG_SAFETY_STOCK_SN': 'SAFETY_STOCK',
    'SCP_OPT_ENG_SCHEDULED_MOVE_SN': 'SCHEDULED_MOVE',
    'SCP_OPT_ENG_SCP_PLAN_ID_M_SN': 'SCP_PLAN_ID_M',
    'SCP_PLN_INTERFACE_SEND_H': '계획 연계 송신 이력',
    'SCP_RPT_CAPA_LOB': '라인편성효율보고서집계',
    'SCP_RPT_ELEC_PSI': '조립-전극 가용량 정보',
    'SCP_RPT_GLOBAL_PSI_MD_MM': '자동차Global PSI모델월별기본',
    'SCP_RPT_GLOBAL_PSI_MD_WW': '자동차Global PSI모델주별기본',
    'SCP_RPT_PRODUCTION': '생산실적 Report',
    'SCP_RPT_SHIPMENT': '출하실적 Report',
    'SCP_RPT_SHIPMENT_DETAIL': '출하실적 Report',
    'XIF_BPS_PROD_PSI_D_S_SN': 'BPS용 SCP 생산 PSI 인터페이스',
    'XIF_ERP_ZMM_GSCM_END_STOCK_R_SN': '기말 재고 정보',
    'XIF_MMD_BAS_ITEM_DATA_R_SN': 'MQ 인터페이스(수신) - BAS_ITEM_DATA (기준정보)',
    'XIF_MRP_NO_USE_3M_OUT_IF_R_SN': '3개월 미사용 자재 정보 IF Out',
    'XIF_MRP_PIC_INFO_OUT_IF_R_SN': 'PIC 정보 IF Out',
    'XIF_PLM_BOM_CF_GSCM_IF_R_SN': 'GPLM BOM 환산자',
}
TN_NAME = {  # 주석 없는 테이블. 저장 화면, 프로시저 머리 주석 기준
    'SCM_MST_ITEM_CLASS_M': 'MDM Class별 품목 유형, 공정 그룹',
    'SCP_MST_CAPA_ELTR_LINE_MDL': 'CAPA 전극 라인 모델',
    'SCP_MST_LOSS_TIME_BIG': 'Loss Time Big Data',
    'SCP_MST_LOSS_TIME_BIG_TRANSFER_H': 'Loss Time Big Data 이관 이력',
    'SCP_MST_TACT_TIME_BIG_TRANSFER_H': 'Tact Time Big Data 이관 이력',
    'SCP_BI_FP_RESULT_DAILY': 'BI용 FP 생산 실적 일별',
    'SCP_OPMZ_BOD_EXCLUDED_ITEM': '최적화 엔진 BOD 제외 품목',
    'SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY': '최적화 출하 수량 제약',
    'SCP_OPMZ_DEMAND_EXCEPTION': '최적화 수요 예외',
    'SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY': '최적화 선행, 안전 재고 일수',
    'SCP_OPMZ_SAFETY_STOCK': '최적화 선행, 안전 재고 수량',
    'SCP_OPMZ_SALES_SITE_PRIORITY': '최적화 Sales Site 우선순위',
    'SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION': '최적화 입고 예정 정보',
    'SCP_OPMZ_VIRTUAL_BOM': '최적화 가상 BOM',
    'SCP_OPMZ_WAREHOUSE_ITEM_MAPPING': '창고 품목 매핑',
    'SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM': '자동차 Global PSI 모델 월별 상세',
    'SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW': '자동차 Global PSI 모델 주별 상세',
    'XIF_ERP_EXCRATE_R_SN': 'ERP 환율 수신 I/F',
    'XIF_ERP_LONG_TERM_STOCK_R_SN': 'ERP 장기 재고 수신 I/F',
    'XIF_IFS_SMS_DATA_SN': 'SMS 발송 I/F',
    'XIF_SCP_EUMP_PLAN_S': 'EUMP 생산 계획 송신 I/F(주 단위)',
    'XIF_SCS_PACK_SHIP_PLAN_S_SN': 'SCS Packer 출하 TARGET 송신 I/F',
    'XIF_SCS_PROD_TARGET_S_SN': 'SCS Packer 생산 TARGET 송신 I/F',
}
TB = {t['table']: t for t in T}
TN = {}
by_name = []
for t in T:
    k = t['table']
    if not (t['screenWrites'] or t['batchWrites']):
        continue
    if k.startswith('SCP_OPT_ENG_') and k.endswith('_SN'):
        base = f"최적화 엔진 {k[len('SCP_OPT_ENG_'):-3]} 데이터(OPT_MGR)"
        by_name.append(k)
    elif TC.get(k):
        base = TC[k].strip()
    elif k in TN_NAME:
        base = TN_NAME[k]
    else:
        base = ''
    w = []
    if t['screenWrites']:
        w.append(', '.join(t['screenWrites'].split()) + ' 저장')
    if t['batchWrites']:
        ps = t['batchWrites'].split()
        w.append((ps[0] if len(ps) == 1 else f'{ps[0]} 외 {len(ps) - 1}개') + ' 적재')
    TN[k] = (base + '. ' + ', '.join(w)) if base else ''
missing = [k for k, v in TN.items() if not v]
assert not missing, missing
assert len(TN) == 239, len(TN)

src_j = [F('jobs.csv'), F('timeline.csv')]
src_b = [F('batch.csv'), F('sp_tables.csv')]
grp = {}
for s in S:
    grp[s['group']] = grp.get(s['group'], 0) + 1


def rng(prefix):
    """잡 이름 접두어 묶음의 첫 시각 ~ 끝 시각(월요일 기준 주간 순서)"""
    order = '월화수목금토일'
    xs = []
    for t in TL:
        if t['job'].startswith(prefix) and t['days'] and t['days'][0] in order:
            for tm in t['times'].split():
                xs.append((order.index(t['days'][0]), tm, t['days'][0]))
    xs.sort()
    return f'{xs[0][2]} {xs[0][1]} ~ {xs[-1][2]} {xs[-1][1]}'


n_eng = {k: sum(1 for j in jobs if j.startswith(f'JOB_SCMPROD_PLAN_{k}_')) for k in ('PRE', 'MAIN', 'SEMI', 'FINAL', 'TEST')}

# ───────── C1 업무 개요
C1 = {'id': 'C1', 'title': '1. 업무 개요', 'slides': [
    {'kind': 'text', 'title': '1. 업무 개요', 'src': [F('screens.csv'), F('jobs.csv'), F('batch.csv'), F('sp_tables.csv'), FLOW + 'SCP_OVERVIEW.md'], 'lines': [
        '맡는 업무: 공급 기준 정보(Project Route, BOM, BOD, Tact Time, CAPA) 관리, 주간 계획 엔진 실행, 생산과 출하 계획 조정, PSI와 실적 리포트 생성',
        f'화면: 사용 메뉴 {len(S)}개. ' + ', '.join(f'{g} {n}개' for g, n in grp.items()),
        f'배치: TO-BE 잡 {len(J)}개(SCM_MGR DBMS_SCHEDULER), 단계 {len(B)}개, 실행 프로시저 {len(SP)}개',
        '계획 엔진: PR_SCP_ENG_CONTROL(modeling_id, plan_type). plan_type = PR(Pre), MA(Main), SE(Semi), FN(Final), TE(Test)',
        '받는 데이터: ERP 기말 재고(NERP RFC), 장기 재고, 환율, MMD 설비 기준, MRP 미사용 자재와 PIC, GPLM 환산 계수, FP 기준 정보',
        '보내는 데이터: SCS Packer 생산, 출하 TARGET, BPS 생산 PSI, EUMP 생산 계획',
        'DM 연계: FINAL 40, 81 잡과 JOB_SCP_ENG_DONE_BALANCE_WATCH 가 PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE 로 DM_PLN_MKT_FCST, DM_PLN_SALES_PLAN 저장',
        f'사용 여부: 사내 TO-BE 잡 {len(J)}개 ENABLED N, 실행 이력 0건(jobs.csv runs). 운영 사용 여부 미확인',
    ]},
    {'kind': 'flow', 'title': '1. 업무 개요 - 주간 계획 주기', 'src': src_j, 'nodes': [
        {'id': 'w0', 'label': 'Fix 정리, Activity', 'sub': '월 00:10 Activity 생성, 00:31 출하 Fix 삭제'},
        {'id': 'w1', 'label': 'Pre 계획', 'sub': f"PLAN_PRE {n_eng['PRE']}개 {rng('JOB_SCMPROD_PLAN_PRE_')}"},
        {'id': 'w2', 'label': 'Main 계획', 'sub': f"PLAN_MAIN {n_eng['MAIN']}개 {rng('JOB_SCMPROD_PLAN_MAIN_')}"},
        {'id': 'w3', 'label': 'Semi 계획', 'sub': f"PLAN_SEMI {n_eng['SEMI']}개 {rng('JOB_SCMPROD_PLAN_SEMI_')}"},
        {'id': 'w4', 'label': 'Final 계획', 'sub': f"PLAN_FINAL {n_eng['FINAL']}개 {rng('JOB_SCMPROD_PLAN_FINAL_')}"},
        {'id': 'w5', 'label': 'PSI, 송신', 'sub': '수~금 통합 PSI, 토 00:01 BPS, 일 10:00 EUMP'},
        {'id': 'w6', 'label': '이력, 정리', 'sub': '토 22:01 CUT_HIST, 일 08:30 TABLE_DELETE'},
    ], 'edges': [{'from': f'w{i}', 'to': f'w{i + 1}', 'label': ''} for i in range(0, 6)],
        'notes': [f"Test 계획 = PLAN_TEST {n_eng['TEST']}개 {rng('JOB_SCMPROD_PLAN_TEST_')}", '시각 = TO-BE 잡 스케줄(ALL_SCHEDULER_JOBS, ALL_SCHEDULER_SCHEDULES)']},
]}

# ───────── CT TO-BE 변경 사항과 개선점
CT = {'id': 'CT', 'title': 'TO-BE 변경 사항과 개선점', 'slides': [
    {'kind': 'text', 'title': 'TO-BE 변경 사항과 개선점', 'src': [F('tobe_rules.csv'), F('jobs.csv'), FLOW + 'SCP_ENGINE_FLOW.md'], 'lines': [
        '엔진 실행 화면: SCP0134 Plan Management. A02 버전 생성 = PR_SCP_ENG_CONTROL, A01 엔진 재수립 = PR_SCP_ENG_CONTROL_OPTRUN',
        '엔진 제어: PR_SCP_ENG_CONTROL 2026-10-01 엔진 변경(Thi-ra → Opt), 계획 종료일 = SCM_MST_PLAN HORIZON_END_DATE 기준 산출(2026-11-29)',
        'DM 밸런스: JOB_SCP_ENG_DONE_BALANCE_WATCH 5분마다 엔진 종료 신호 확인 뒤 PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE 호출',
        '배치: Oracle DBMS_SCHEDULER 잡 125개. 이력 = USER_SCHEDULER_JOB_RUN_DETAILS, 단계 로그 = SCM_SYS_LOG_BATCH',
        '삭제 잡 중단: PR_SCP_ANL_PLN_TABLE_DELETE_KILL 이 DBMS_SCHEDULER.STOP_JOB, ALTER SYSTEM KILL SESSION 사용',
        '조회 즉시 편집: 편집 버튼 없이 조회 직후 편집 가능 칸 표시(CR-084, CR-093)',
        '개인화 컬럼과 조회 조건 저장: 사용자별 컬럼, Measure 구성 저장(CR-001, CR-058), Condition(F6) 저장(CR-029)',
        '권한: 사용자 보유 그룹 권한 합집합(CR-102), 권한 있는 공통 버튼만 노출(CR-070)',
    ]},
    {'kind': 'table', 'title': 'TO-BE 변경 사항과 개선점 - 운영 영향', 'src': [F('tobe_rules.csv'), F('jobs.csv'), F('batch.csv')],
     'columns': ['구분', 'TO-BE', '운영 영향'], 'rows': [
        ['엔진 실행', 'SCP0134 A01, A02 와 PLAN 잡 45개', '수동 재실행 = SCP0134 또는 RUN_JOB'],
        ['DM 밸런스', 'JOB_SCP_ENG_DONE_BALANCE_WATCH 5분마다', '상태 = SCM_ADM_LOOKUP_MASTER_DETAIL SCP_ENG_BALANCE_WATCH'],
        ['배치 실행', 'DBMS_SCHEDULER 잡 125개', '재실행 = DBMS_SCHEDULER.RUN_JOB'],
        ['배치 로그', 'SCM_SYS_LOG_BATCH, JOB_RUN_DETAILS', '로그 위치 2곳 확인'],
        ['화면 편집', '조회 직후 편집(CR-084)', '편집 모드 문의 없어짐'],
        ['메뉴 권한', '보유 그룹 합집합(CR-102)', '권한 = SYS0008 Group Menu 확인'],
     ]},
]}

# ───────── C2 전체 업무 흐름
C2 = {'id': 'C2', 'title': '2. 전체 업무 흐름', 'slides': [
    {'kind': 'flow', 'title': '2. 전체 업무 흐름', 'src': [F('flow_edges.csv'), F('tables.csv'), F('sp_tables.csv'), F('jobs.csv'), FLOW + 'SCP_OVERVIEW.md'], 'nodes': [
        {'id': 'n1', 'label': '외부 수신', 'sub': 'ERP 기말 재고, MMD, MRP, GPLM / JOB_RFC_ERP_GSCM_END_STOCK_D'},
        {'id': 'n2', 'label': '기준 정보', 'sub': 'SCP0006, SCP0007, SCP0020, SCP0053 / JOB_PR_SCP_MST_* 17개'},
        {'id': 'n3', 'label': '최적화 기준', 'sub': 'SCP0121, SCP0122, SCP0126, SCP0125'},
        {'id': 'n4', 'label': '계획 엔진', 'sub': 'SCP0134 / JOB_SCMPROD_PLAN_* 45개, PR_SCP_ENG_CONTROL'},
        {'id': 'n5', 'label': '계획 조정', 'sub': 'SCP0011, SCP0013, SCP0009, SCP0010, SCP0024, SCP0025'},
        {'id': 'n6', 'label': 'PSI, 리포트', 'sub': 'SCP0031, SCP0111 / PSI_INTEGRATION 9개, RPT 11개'},
        {'id': 'n7', 'label': '송신, DM 연계', 'sub': 'SCS, BPS, EUMP / DM 밸런스'},
    ], 'edges': [
        {'from': 'n1', 'to': 'n2', 'label': 'SCP_MST_MMD_KPI_EXCT'},
        {'from': 'n2', 'to': 'n4', 'label': 'SCM_MST_SITE_ITEM'},
        {'from': 'n3', 'to': 'n4', 'label': 'SCP_OPMZ_PLAN_GR_ACTV_M'},
        {'from': 'n4', 'to': 'n5', 'label': 'SCP_ANL_PRODUCTION_PLAN'},
        {'from': 'n5', 'to': 'n6', 'label': 'SCP_ANL_SHIPMENT_PLAN_FG'},
        {'from': 'n6', 'to': 'n7', 'label': 'SCP_ANL_PSI_INTEGRATION'},
        {'from': 'n4', 'to': 'n7', 'label': 'DM_PLN_MKT_FCST'},
    ], 'notes': ['PR_SCP_OPMZ_PLAN_CTRL_ACTV_M 이 SCP_OPMZ_PLAN_GR_ACTV_M 을 읽어 SCP_OPMZ_PLAN_CTRL_ACTV_M 저장함',
                 'PR_SCP_ANL_PSI_INTEGRATION 이 SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_FG 를 읽어 SCP_ANL_PSI_INTEGRATION 저장함',
                 'PR_SCP_IF_BPS_PROD_PSI_D_S 가 SCP_ANL_PSI_INTEGRATION 을 읽어 XIF_BPS_PROD_PSI_D_S_SN 저장함']},
]}

# ───────── C3 프로세스 구조(프로세스마다 간지 + 흐름 1장 + 운영 포인트 1~2장)
def flow(p, nodes, edges, notes):
    return {'kind': 'flow', 'title': f'3. 프로세스 구조 - {p}', 'src': src_j + src_b, 'nodes': nodes, 'edges': edges, 'notes': notes}


def chain(ids_labels):
    nodes = [{'id': f's{i}', 'label': l, 'sub': s} for i, (l, s) in enumerate(ids_labels)]
    return nodes, [{'from': f's{i}', 'to': f's{i + 1}', 'label': ''} for i in range(len(nodes) - 1)]


def ops(p, rows, sfx='운영 포인트', cols=None):
    return {'kind': 'table', 'title': f'3. 프로세스 구조 - {p} {sfx}', 'src': src_j + [F('columns.csv')], 'columns': cols or ['확인', '정상', '이상일 때 조치'], 'rows': rows}


C3 = []
p = '기준 정보 동기화'
n, e = chain([('FP 기준 복사', '매일 01:00 Working Time, Loss Time / 13:20, 23:00 최종 품목, Tact Time / 20:00 활성화'),
              ('BOM, BOD 생성', '매일 7회 대체 BOM / 30분마다 SCP_MST_BOD_ITEM'),
              ('Project Route 보정', '매일 03:00, 12:00 SCM_MST_SITE_ITEM'),
              ('CAPA 기준', '매일 01:01 CAPA_ALL / 일 23:05 CAPA 컷오프 1, 2차'),
              ('외부 기준 수신', '매월 8일, 20일 MRP PIC, 미사용 자재 / 화 06:01 GPLM 환산 계수')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개 = JOB_PR_SCP_MST_*', '관련 화면 = SCP0001, SCP0006, SCP0007, SCP0019, SCP0020, SCP0022, SCP0053, SCP0104, SCP0114']),
       ops(p, [['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SCP_MST_% LOG_TYPE ERROR', '0건', '원천 FP, MRP I/F 건수 확인 뒤 그 잡 RUN_JOB'],
               ['SCP_MST_WORKING_TIME 최대 YYYYMMDD', '오늘부터 380일치 있음', 'JOB_PR_SCP_MST_WORKING_TIME_BATCH RUN_JOB'],
               ['SCP_MST_CAPA_VERSION 최신 VER_ID', '일 23:05 이후 새 버전', 'JOB_PR_SCP_MST_CAPA_CUT RUN_JOB, SCP0104 라인 배정 확인'],
               ['SCP0039 Master Validation 12항목', '누락 0건', '해당 기준 정보 화면에서 보정']])]
p = '인터페이스 수신'
n, e = chain([('NERP RFC 호출', f'{sch("JOB_RFC_ERP_GSCM_END_STOCK_D")} PR_SCM_SYS_RFC_CALL_NERP'),
              ('기말 재고 수신', 'XIF_ERP_ZMM_GSCM_END_STOCK_R_SN'),
              ('당월 기말 재고', 'SCP_ANL_MONTH_END_STOCK_R_D'),
              ('월 마감 재고', '매월 3~7일 04:40 SCP_ANL_MONTH_END_STOCK_R'),
              ('MMD 기준 수신', '매일 01:10 SCP_MST_MMD_KPI_EXCT')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', 'JOB_RFC_ERP_GSCM_END_STOCK_D 안에서 SCM_ADM_SMS_SEND_BATCH 가 XIF_IFS_SMS_DATA_SN 적재']),
       ops(p, [['SCM_SYS_LOG_BATCH PR_SCM_SYS_RFC_CALL_NERP', 'ERROR 0건', 'NERP RFC 실행 파일, 접속 확인 뒤 RUN_JOB'],
               ['SCP_ANL_MONTH_END_STOCK_R_D LAST_UPDATE_DATE', '당일', 'JOB_RFC_ERP_GSCM_END_STOCK_D RUN_JOB'],
               ['SCP_ANL_MONTH_END_STOCK_R', '매월 3~7일 당월분 생성', 'JOB_PR_SCP_ANL_MONTH_END_STOCK_R RUN_JOB']])]
p = '계획 엔진 실행'
n, e = chain([('Activity 생성', '매일 00:10. 월요일 주간분, 매일 일간분'),
              ('Pre', f"{n_eng['PRE']}개 {rng('JOB_SCMPROD_PLAN_PRE_')}"),
              ('Main', f"{n_eng['MAIN']}개 {rng('JOB_SCMPROD_PLAN_MAIN_')}"),
              ('Semi', f"{n_eng['SEMI']}개 {rng('JOB_SCMPROD_PLAN_SEMI_')}"),
              ('Final', f"{n_eng['FINAL']}개 {rng('JOB_SCMPROD_PLAN_FINAL_')}"),
              ('DM 밸런스', '5분마다 JOB_SCP_ENG_DONE_BALANCE_WATCH')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [
            'PR_SCP_ENG_CONTROL = 계획 버전 SCM_MST_PLAN_DETAIL, SCP_OPMZ_PLAN_M 저장 → 엔진 실행 → SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI 생성',
            'modeling_id = 1(40), 2(81), 3(82), 4(EE), 5~14(81, EE 세부 사업부 UC, HM, ST, HD, HG). SCM_MST_MODELING',
            'FN = PR_SCP_ANL_PRODUCTION_PLAN_CUTOFF, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUTOFF 실행',
            'JOB_PR_SCP_OPT_ENG_AI_AGENT_EXEC 단계 프로시저 TO-BE 객체 없음(미확인)']),
       ops(p, [['SCM_MST_PLAN_DETAIL 최신 계획 NORMAL_COMPLETE_YN', 'Y', 'ABNORMAL_REASON 확인 뒤 SCP0134 A01 엔진 재수립'],
               ['SCM_SYS_LOG_BATCH PR_SCP_ENG_CONTROL LOG_MESSAGE', '단계 번호 13 이후 END', '마지막 단계 번호의 하위 SP 로그 확인'],
               ['SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M OPMZ_ACTV_RUN_STAT_CD', '잡 시각 이후 1건', 'SCP0123 Plan Control 에서 Activity 실행'],
               ['SCM_ADM_LOOKUP_MASTER_DETAIL SCP_ENG_BALANCE_WATCH ATTRIBUTE10', 'DONE', 'ERROR = ATTRIBUTE13 메시지 확인, WAIT = 건수 동기화 대기'],
               ['FINAL 40, 81 잡 ERROR#', '0', 'ORA-20011 결과 없음, ORA-20012 밸런스 오류 확인']])]
p = '계획 결과 보정'
n, e = chain([('출하 Fix 삭제', '월 00:31 자동차 FG향 SCP_ANL_SHIPMENT_PLAN_FIX'),
              ('Allo Target', '월 08:00 SCP_ANL_ALLO_TARGET(40)'),
              ('생산 물동 Amend', '수 01:01 SCP_ANL_PSI_PRODUCTION'),
              ('외주 생산 반영', '수 16:30 SCP_ANL_PRODUCTION_PLAN, _FIX'),
              ('Allo Target 재생성', '금 06:00 당주 MA 출하 Amend 기준')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', '수동 보정 화면 = SCP0011, SCP0013, SCP0024(생산 Fix), SCP0009, SCP0010, SCP0025(출하 Fix)']),
       ops(p, [['SCP_ANL_SHIPMENT_PLAN_FIX 자동차 FG향 건수', '월 00:31 이후 0건', 'JOB_PR_SCP_ANL_SHIPMENT_PLAN_FIX_DEL RUN_JOB'],
               ['SCP_ANL_ALLO_TARGET LAST_UPDATE_DATE', '월 08:00, 금 06:00 이후', 'SSP_ANL_SHIP_CONFIRM, 출하 계획 확인 뒤 RUN_JOB'],
               ['SCM_SYS_LOG_BATCH PR_SCP_ANL_PRODUCTION_PLAN_OSP_U', 'ERROR 0건', 'Final 잡 전에 다시 실행']])]
p = '인터페이스 송신'
n, e = chain([('SCS Packer TARGET', '월 23:30 40, 화 09:01, 수 03:01 전 사업부'),
              ('송신 이력', 'SCP_PLN_INTERFACE_SEND_H'),
              ('BPS 생산 PSI', '토 00:01 XIF_BPS_PROD_PSI_D_S_SN'),
              ('EUMP 생산 계획', '일 10:00 XIF_SCP_EUMP_PLAN_S')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', 'SCS 송신 = SCP_PLN_INTERFACE_YN 확인 뒤 XIF_SCS_PROD_TARGET_S_SN, XIF_SCS_PACK_SHIP_PLAN_S_SN', 'BPS 원천 = SCP_ANL_PSI_INTEGRATION']),
       ops(p, [['SCP_PLN_INTERFACE_SEND_H 사업부, IF_ID 별 최신 CREATION_DATE', '잡 시각 이후', 'SCP_PLN_INTERFACE_YN 확인 뒤 JOB_PR_SCP_IF_SCS RUN_JOB'],
               ['XIF_BPS_PROD_PSI_D_S_SN 건수', '토 00:01 이후 증가', '통합 PSI 생성 확인 뒤 RUN_JOB'],
               ['SCM_SYS_LOG_BATCH PR_XIF_SCP_EUMP_PLAN_S', 'ERROR 0건', 'JOB_PR_XIF_SCP_EUMP_PLAN_S RUN_JOB']])]
p = '분석과 리포트'
n, e = chain([('통합 PSI', f"9개 잡 {rng('JOB_PR_SCP_ANL_PSI_INTEGRATION')} SCP_ANL_PSI_INTEGRATION"),
              ('Global PSI', f"81 계열 6개 {rng('JOB_PR_SCP_RPT_GLOBAL_PSI')}"),
              ('전극 PSI', '수, 금 SCP_RPT_ELEC_PSI'),
              ('생산, 출하 실적', '매일 4회 SCP_RPT_PRODUCTION, SCP_RPT_SHIPMENT / BI 3개 잡'),
              ('계획 이력', '토 22:01 HIST_SCP_ANL_* 3개'),
              ('재고 리포트', '매월 3~7일 장기 재고 / 화, 금 08:01 자재 제약')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', '조회 화면 = SCP0031, SCP0095, SCP0100, SCP0111, SCP0016, SCP0017, SCP0018']),
       ops(p, [['SCP_ANL_PSI_INTEGRATION 사업부별 최신 PLAN_START_YYYYMMDD', '이번 주 일자', 'Final 계획 완료 확인 뒤 사업부 PSI 잡 RUN_JOB'],
               ['SCP_RPT_GLOBAL_PSI_MD_MM 81 계열', '수요일 갱신', 'JOB_PR_SCP_RPT_GLOBAL_PSI_MD_MM_<사업부> RUN_JOB'],
               ['SCP_RPT_PRODUCTION, SCP_RPT_SHIPMENT', '당일 4회 갱신', 'JOB_PR_SCP_RPT RUN_JOB'],
               ['HIST_SCP_ANL_PRODUCTION_PLAN', '토 22:01 이후 이번 주 계획 있음', 'CUT_HIST 잡 3개 RUN_JOB']])]
p = '데이터 정리'
n, e = chain([('보관 기간 삭제', '일 08:30, 09:00 TABLE_DELETE 16개 잡'),
              ('5만 건씩 반복', 'ROWNUM <= 50000 DELETE, 기준 시각까지'),
              ('삭제 중단', '매일 23:30 TABLE_DELETE_KILL'),
              ('엔진 데이터 정리', '평일 08:30 OPT_ENG_DAILY_DELETE')])
rows_del = []
for k in ('1M', '6M', '3Y'):
    ts = [x for x, v in DEL.items() if v[1] == k]
    tabs = []
    for x in ts:
        for tt in DEL[x][0].split(', '):
            if tt not in tabs:
                tabs.append(tt)
    rows_del.append([KEEP[k], ', '.join(ts), f'{len(tabs)}개. ' + ', '.join(tabs)])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', 'TABLE_DELETE_KILL 선행 권한 = SCM_MGR 에 SYS.V_$SESSION, SYS.V_$SQL SELECT', 'OPT_ENG_DAILY_DELETE 선행 = OPT_MGR SCP_OPT_ENG_OUT_PLAN_RESULT DELETE 권한']),
       ops(p, rows_del, '삭제 대상', ['보관 기간', 'P_DELETE_TYPE', '테이블']),
       ops(p, [['SCM_SYS_LOG_BATCH PR_SCP_ANL_PLN_TABLE_DELETE', 'ERROR 0건', '유형 확인 뒤 그 잡 RUN_JOB'],
               ['일 23:30 이후 DELETE 세션', '0건', 'TABLE_DELETE_KILL 로그와 V_$SESSION 권한 확인'],
               ['SCM_SYS_LOG_BATCH PR_SCP_OPT_ENG_DAILY_DELETE', 'ERROR 0건', 'OPT_MGR 테이블 DELETE 권한 확인']])]
p = '메일과 SMS 알림'
n, e = chain([('배치 미실행 감지', '5분마다 PR_SCP_CHECK_BEFOREHAND_SMS_SEND'),
              ('오류 잡 SMS', '2단계 PR_SCP_CHECK_JOB_ERROR_SMS_SEND'),
              ('I/F 수신 확인', '매일 08:50 ERP I/F 6개 테이블')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, [f'잡 {cnt[p]}개', '수신자 = SYS0017 Mail Setup, SCM0007 SMS Setup(SCM_ADM_RECIPIENT_* 테이블)']),
       ops(p, [['JOB_PR_SCP_CHECK_BEFOREHAND_SMS_SEND STATE', 'SCHEDULED', 'ENABLED 확인 뒤 RUN_JOB'],
               ['SCM_SYS_LOG_BATCH PR_SCP_IF_CHECK_SMS_SEND', '매일 08:50 이후 1건', 'ERP I/F 테이블 6개 수신 건수 확인']])]
C3c = {'id': 'C3', 'title': '3. 프로세스 구조', 'slides': C3}

# ───────── C9 일상 운영 점검표
Q_JOB = "SELECT JOB_NAME, ENABLED, STATE, NEXT_RUN_DATE, FAILURE_COUNT FROM USER_SCHEDULER_JOBS WHERE JOB_NAME LIKE 'JOB%SCP%' OR JOB_NAME LIKE 'JOB_SCMPROD%' OR JOB_NAME = 'JOB_RFC_ERP_GSCM_END_STOCK_D'"
Q_RUN = "SELECT JOB_NAME, STATUS, ERROR#, ACTUAL_START_DATE, ADDITIONAL_INFO FROM USER_SCHEDULER_JOB_RUN_DETAILS WHERE ACTUAL_START_DATE >= TRUNC(SYSDATE) AND STATUS <> 'SUCCEEDED'"
Q_LOG = "SELECT PROGRAM_NAME, LOG_TYPE, SQL_ERR_CODE, SQL_ERR_MSG, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE EVENT_DATE >= TRUNC(SYSDATE) AND LOG_TYPE = 'ERROR' AND PROGRAM_NAME LIKE 'PR_SCP%' ORDER BY EVENT_DATE DESC FETCH FIRST 50 ROWS ONLY"
Q_PLAN = "SELECT DIVISION_ID, PLAN_TYPE, PLAN_ID, PLAN_SEQ, PLAN_STATUS, NORMAL_COMPLETE_YN, ANL_END_DATE FROM SCM_MST_PLAN_DETAIL WHERE CREATION_DATE >= TRUNC(SYSDATE) - 1 ORDER BY CREATION_DATE DESC"
Q_BAL = "SELECT SEGMENT1, ATTRIBUTE3, ATTRIBUTE10, ATTRIBUTE13 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'SCP_ENG_BALANCE_WATCH'"
Q_ACT = "SELECT DIVISION_ID, OPMZ_PLAN_GR_ID, OPMZ_ACTV_CD, OPMZ_ACTV_RUN_STAT_CD, LAST_UPDATE_DATE FROM SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M WHERE PLAN_START_YYYYMMDD >= TO_CHAR(TRUNC(SYSDATE, 'IW'), 'YYYYMMDD')"
Q_SEND = "SELECT DIVISION_ID, PLAN_TYPE, IF_ID, MAX(CREATION_DATE) FROM SCP_PLN_INTERFACE_SEND_H GROUP BY DIVISION_ID, PLAN_TYPE, IF_ID"
Q_PSI = "SELECT DIVISION_ID, MAX(PLAN_START_YYYYMMDD) FROM SCP_ANL_PSI_INTEGRATION GROUP BY DIVISION_ID"
COLS9 = ['주기', '확인 시각', '점검 항목', '확인 쿼리', '정상 기준', '이상할 때 볼 곳']
C9 = {'id': 'C9', 'title': '9. 일상 운영 점검표', 'slides': [
    {'kind': 'table', 'title': '9. 일상 운영 점검표 - 매일', 'src': src_j + [F('columns.csv')], 'columns': COLS9, 'rows': [
        ['일', '08:30', '잡 상태', Q_JOB, 'STATE SCHEDULED, FAILURE_COUNT 0', '로그와 모니터링 장 보는 순서'],
        ['일', '08:30', '당일 실패 실행', Q_RUN, '0행', 'ADDITIONAL_INFO, SCM_SYS_LOG_BATCH'],
        ['일', '08:30', '배치 오류 로그', Q_LOG, '0행', 'PROGRAM_NAME 의 잡 단계'],
        ['일', '09:00', 'ERP I/F 수신', "SELECT EVENT_DATE, LOG_TYPE, LOG_MESSAGE FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME = 'PR_SCP_IF_CHECK_SMS_SEND' AND EVENT_DATE >= TRUNC(SYSDATE)", '08:50 이후 기록 있음', '인터페이스 수신 프로세스'],
    ]},
    {'kind': 'table', 'title': '9. 일상 운영 점검표 - 계획 주간', 'src': src_j + [F('columns.csv')], 'columns': COLS9, 'rows': [
        ['주', '화~금 계획 잡 뒤', '계획 버전 완료', Q_PLAN, 'NORMAL_COMPLETE_YN Y', '계획 엔진 실행 프로세스'],
        ['주', '화~금 계획 잡 뒤', 'DM 밸런스', Q_BAL, 'ATTRIBUTE10 DONE', 'ATTRIBUTE13 메시지'],
        ['주', '월 09:00', 'Activity 생성', Q_ACT, '이번 주 행 있음', 'JOB_SCMPROD_OPMZ_ACTV_DAILY_CREATION'],
        ['주', '수 09:00', 'SCS 송신', Q_SEND, '화 09:01, 수 03:01 이후', 'JOB_PR_SCP_IF_SCS'],
        ['주', '금 15:00', '통합 PSI', Q_PSI, '사업부별 이번 주 일자', '분석과 리포트 프로세스'],
    ]},
]}

# ───────── C10 장애 대응
C10 = {'id': 'C10', 'title': '10. 장애 대응', 'slides': [
    {'kind': 'table', 'title': '10. 장애 대응', 'src': src_j + src_b, 'columns': ['증상', '확인', '조치', '재실행'], 'rows': [
        ['배치 실패', 'USER_SCHEDULER_JOB_RUN_DETAILS ERROR#, ADDITIONAL_INFO', '원인 데이터 보정', "DBMS_SCHEDULER.RUN_JOB('<TO-BE 잡>')"],
        ['계획 버전 비정상 종료', 'SCM_MST_PLAN_DETAIL NORMAL_COMPLETE_YN, ABNORMAL_REASON', 'PR_SCP_ENG_CONTROL 마지막 단계 번호 확인', 'SCP0134 A01 엔진 재수립 또는 PLAN 잡 RUN_JOB'],
        ['DM 밸런스 미반영', 'SCP_ENG_BALANCE_WATCH ATTRIBUTE10, ATTRIBUTE13', 'ERROR 원인 보정, WAIT 은 건수 도착 대기', '5분 주기 감시 잡이 다시 판정'],
        ['송신 누락', 'SCP_PLN_INTERFACE_SEND_H, SCP_PLN_INTERFACE_YN', '송신 대상 여부 확인', 'JOB_PR_SCP_IF_SCS, JOB_PR_SCP_IF_SCS_40 RUN_JOB'],
        ['삭제 잡 장시간 실행', 'V_$SESSION DELETE 세션', 'TABLE_DELETE_KILL 실행 결과 확인', 'JOB_PR_SCP_ANL_PLN_TABLE_DELETE_KILL RUN_JOB'],
        ['화면 저장 오류', 'SCM_COM_SQL_LOG EXCEPTION(LOG_SEQ 범위)', '저장 프로시저 오류 메시지 확인', '해당 없음'],
    ]},
    {'kind': 'flow', 'title': '10. 장애 대응 - 계획 엔진 재실행 순서', 'src': src_b + [FLOW + 'SCP_ENGINE_FLOW.md'], 'nodes': [
        {'id': 'r1', 'label': '실패 단계 확인', 'sub': 'SCM_SYS_LOG_BATCH PR_SCP_ENG_CONTROL LOG_MESSAGE 단계 번호'},
        {'id': 'r2', 'label': '원인 보정', 'sub': '기준 정보, 입력 데이터 보정(SCP0039 검증)'},
        {'id': 'r3', 'label': '엔진 재실행', 'sub': 'SCP0134 A01 엔진 재수립 또는 A02 버전 생성'},
        {'id': 'r4', 'label': '후속 잡 실행', 'sub': 'PSI, 송신 잡 RUN_JOB'},
        {'id': 'r5', 'label': '결과 확인', 'sub': 'SCM_MST_PLAN_DETAIL, SCP_ANL_PRODUCTION_PLAN, SCP_ENG_BALANCE_WATCH'},
    ], 'edges': [{'from': f'r{i}', 'to': f'r{i + 1}', 'label': ''} for i in range(1, 5)],
        'notes': ['A01 = PR_SCP_ENG_CONTROL_OPTRUN 이 기존 버전을 Engine Run 단계부터 재실행', 'A03 = SCM_MST_PLAN_DETAIL PLAN_STATUS -1 로 버전 취소']},
]}

# ───────── C11 로그와 모니터링
C11 = {'id': 'C11', 'title': '11. 로그와 모니터링', 'slides': [
    {'kind': 'text', 'title': '11. 로그와 모니터링 - 보는 순서', 'src': src_j + [F('columns.csv')], 'lines': [
        '1. 잡 상태: USER_SCHEDULER_JOBS STATE, ENABLED, NEXT_RUN_DATE, FAILURE_COUNT',
        '2. 실행 결과: USER_SCHEDULER_JOB_RUN_DETAILS STATUS, ERROR#, ADDITIONAL_INFO',
        '3. 배치 단계 로그: SCM_SYS_LOG_BATCH PROGRAM_NAME, LOG_TYPE(START, END, ERROR, TXN), LOG_MESSAGE, SQL_ERR_MSG, SQL_BACKTRACE',
        '4. 엔진 진행: PR_SCP_ENG_CONTROL LOG_MESSAGE 단계 번호(1~13), SCM_MST_PLAN_DETAIL PLAN_STATUS',
        '5. DM 밸런스: SCM_ADM_LOOKUP_MASTER_DETAIL LOOKUP_TYPE SCP_ENG_BALANCE_WATCH, PROGRAM_NAME PR_SCP_ENG_DONE_BALANCE_WATCH',
        '6. 화면 SQL 로그: SCM_COM_SQL_LOG 는 LOG_SEQ 범위로 먼저 좁힌 뒤 SQL_ID, ELAPSED_MS, EXCEPTION 조회',
    ]},
    {'kind': 'table', 'title': '11. 로그와 모니터링 - 조회 예시', 'src': [F('columns.csv')], 'columns': ['대상', '쿼리'], 'rows': [
        ['잡 실행 이력', "SELECT JOB_NAME, STATUS, ERROR#, ACTUAL_START_DATE, RUN_DURATION FROM USER_SCHEDULER_JOB_RUN_DETAILS WHERE JOB_NAME LIKE 'JOB_SCMPROD_PLAN%' ORDER BY ACTUAL_START_DATE DESC FETCH FIRST 20 ROWS ONLY"],
        ['엔진 단계 로그', "SELECT LOG_TYPE, LOG_MESSAGE, DESCRIPTION, SQL_ERR_MSG, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME = 'PR_SCP_ENG_CONTROL' AND EVENT_DATE >= SYSDATE - 1 ORDER BY EVENT_DATE"],
        ['DM 밸런스 로그', "SELECT LOG_TYPE, LOG_MESSAGE, DESCRIPTION, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME = 'PR_SCP_ENG_DONE_BALANCE_WATCH' AND EVENT_DATE >= SYSDATE - 1 ORDER BY EVENT_DATE DESC"],
        ['화면 SQL 로그', "SELECT LOG_SEQ, SQL_ID, ELAPSED_MS, EXCEPTION FROM SCM_COM_SQL_LOG WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) - 5000 FROM SCM_COM_SQL_LOG) AND EXCEPTION IS NOT NULL"],
    ]},
]}

# ───────── C12 기준 정보 관리(등록 테이블을 읽는 잡, 화면 = tables.csv)
def readers(tbls):
    sp, sc = [], []
    for t in tbls:
        r = TB.get(t) or {}
        for x in (r.get('batchReads') or '').split():
            if x not in sp:
                sp.append(x)
        for x in (r.get('screenReads') or '').split():
            if x not in sc:
                sc.append(x)
    out = []
    if sp:
        out.append(', '.join(sp[:2]) + (f' 외 {len(sp) - 2}개' if len(sp) > 2 else ''))
    if sc:
        out.append(f'화면 {len(sc)}개')
    return ' / '.join(out) or '없음'


REG = [('1', 'SCP0001 Plant Site', ['SCM_MST_SITE', 'SCM_MST_LOCATION']),
       ('2', 'SCP0002 Line Master', ['SCM_MST_LINE_OSP']),
       ('3', 'SCP0006 Project Route', ['SCM_MST_SITE_ITEM', 'SCM_MST_SITE_ITEM_PRIORITY']),
       ('4', 'SCP0053, SCP0097 BOM', ['SCM_MST_ALTER_BOM', 'SCP_MST_BOM_ELEC']),
       ('5', 'SCP0007, SCP0030 BOD', ['SCP_MST_BOD', 'SCP_MST_BOD_ITEM']),
       ('6', 'SCP0020 Tact Time, SCP0022 Formation', ['SCP_MST_TACT_TIME', 'SCP_MST_FORMATION']),
       ('7', 'SCP0019, SCP0096 Working Time', ['SCP_MST_WORKING_TIME', 'SCP_MST_SHIPMENT_WORKING_DAY_OSP']),
       ('8', 'SCP0121, SCP0122 Plan Group, Activity', ['SCP_OPMZ_PLAN_GR_M', 'SCP_OPMZ_PLAN_GR_ACTV_M'])]
C12 = {'id': 'C12', 'title': '12. 기준 정보 관리', 'slides': [
    {'kind': 'table', 'title': '12. 기준 정보 관리 - 등록 순서', 'src': [F('screens.csv'), F('flow_edges.csv'), F('tables.csv')], 'columns': ['순서', '화면', '등록 테이블', '읽는 프로시저, 화면'],
     'rows': [[a, b, ', '.join(c), readers(c)] for a, b, c in REG]},
    {'kind': 'text', 'title': '12. 기준 정보 관리 - 확인 사항', 'src': [F('screens.csv'), F('jobs.csv')], 'lines': [
        'FP 복사 테이블: SCP_MST_TACT_TIME, SCP_MST_FORMATION 은 FP 다음 달 데이터로, SCP_MST_WORKING_TIME 은 380일치를 매일 배치가 생성, 갱신함',
        'CAPA 기준: SCP0104, SCP0105, SCP0106 저장분은 일 23:05 JOB_PR_SCP_MST_CAPA_CUT 이 컷오프 테이블로 복사함',
        '검증: SCP0039 Master Validation 12항목으로 계획 엔진 실행 전 누락 확인',
    ]},
]}

# ───────── C13 권한과 메뉴 관리(SYSTEM 사용 메뉴, TO-BE 저장 테이블)
C13 = {'id': 'C13', 'title': '13. 권한과 메뉴 관리', 'slides': [
    {'kind': 'table', 'title': '13. 권한과 메뉴 관리 - 등록 순서', 'src': [F('admin_screens.csv')], 'columns': ['순서', '작업', '화면', '저장 테이블'], 'rows': [
        ['1', '메뉴 추가', 'SYS0003 Menu', 'SCM_ADM_MNU_M'],
        ['2', '메뉴 버튼 등록', 'SYS0009 Menu Button', 'SCM_ADM_MNU_BTN_MPG_M'],
        ['3', '권한 그룹 등록', 'SYS0007 Group', 'SCM_ADM_USER_GR_M'],
        ['4', '그룹 메뉴, 버튼 권한', 'SYS0008 Group Menu', 'SCM_ADM_USER_GR_MNU_MPG_M, SCM_ADM_USER_GR_MNU_BTN_MPG_M'],
        ['5', '그룹 사용자, 단위 권한', 'SYS0014 Group User', 'SCM_ADM_USER_GR_MPG_M, SCM_ADM_USER_GR_UNIT_AUTH_MPG_M'],
        ['6', '사용자 등록', 'SYS0002 User', 'SCM_ADM_USER_M'],
        ['7', '권한 요청, 승인', 'SYS0011, SYS0012', 'SCM_ADM_USER_GR_MPG_M'],
        ['8', '룩업 값', 'SYS0010 Lookup', 'SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL'],
    ]},
    {'kind': 'text', 'title': '13. 권한과 메뉴 관리 - 확인 사항', 'src': [F('admin_screens.csv'), F('tobe_rules.csv')], 'lines': [
        '메뉴 노출: 상위 메뉴까지 USE_YN Y, 사용 중 그룹 1개 이상 연결된 메뉴만 보임(CR-026)',
        '권한 판정: 사용자가 가진 그룹 권한 합집합(CR-102)',
        '버튼 노출: SCM_ADM_USER_GR_MNU_BTN_MPG_M 버튼 권한이 있을 때만(CR-070)',
        'SCP0134 Execute 버튼(PKG_SCP0134.P_SCP0134_SAVE_PLAN_MANAGEMENT_ACTV_RUN) 권한: SYS0008 그룹별 버튼 권한',
        '메일, SMS 수신자: SYS0017 Mail Setup, SCM0007 SMS Setup',
        'DM 밸런스 감시 행: SYS0010 LOOKUP_TYPE SCP_ENG_BALANCE_WATCH 사업부 14행 VALID_YN Y',
    ]},
]}

content = {'key': 'SCP', 'screenNotes': SN, 'jobNotes': JN, 'tableNotes': TN, 'processOf': processOf, 'processOrder': P_ORDER,
           'chapters': [C1, CT, C2, C3c, C9, C10, C11, C12, C13]}
out = os.path.join(D, 'content', 'chapters.json')
json.dump(content, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('written', out, 'screenNotes', len(SN), 'jobNotes', len(JN), 'tableNotes', len(TN), 'name-based', len(by_name), {p: cnt[p] for p in P_ORDER})
