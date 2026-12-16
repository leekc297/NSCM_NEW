# -*- coding: utf-8 -*-
"""SSP 운영자 매뉴얼 내용(TO-BE 기준, 2026-12-16). VMW AI 단계를 세션에서 수행한 결과를 content/chapters.json 으로 씀

근거
  - Doc/OpsManual/SSP/facts/*.csv, content/chapters_auto.json
  - 사내 TO-BE DB 읽기(2026-12-16): ALL_SCHEDULER_JOBS job_action, repeat_interval, ALL_SOURCE 프로시저 머리 주석,
    ALL_TAB_COMMENTS 테이블 주석, SSP_INT_SYSTEMEXE 5행
  - 화면 업무 뜻: Doc/asisfacts/agent/<화면ID>/business_analysis.md 1장(목적, 저장 테이블)
"""
import csv, json, os, re

D = r'c:\Projects\NSCM\Doc\OpsManual\SSP'
F = lambda n: f'Doc/OpsManual/SSP/facts/{n}'
rd = lambda n: list(csv.DictReader(open(os.path.join(D, 'facts', n), encoding='utf-8-sig')))
J = rd('jobs.csv'); S = rd('screens.csv'); T = rd('tables.csv'); SPT = rd('sp_tables.csv')
jobs = [j['job'] for j in J]

# ───────── 프로세스 묶음(TO-BE 잡 45개)
# chapters_auto.json 자동 묶음은 이름 규칙 기준이라 PLN_SHIP_PLAN_40 3개가 '메일과 SMS 알림', PLN_SHIP_PLAN_EE, _P 가 '분석과 KPI' 로 들어감.
# 잡 본문(job_action) 과 프로시저 쓰기 테이블 기준으로 다시 묶음. 컷오프 = PR_SSP_PLN_SHIP_PLAN_CUTOFF 와 지연 SMS 잡.
P_ORDER = ['SCS, FP 수신', 'MES, WMS 재고 수신', '컷오프', '출하계획 생성', '출하 확정과 ERP 연계', '인터페이스 송신', '분석과 KPI', '메일과 SMS 알림', '데이터 보관 정리']
RULE = [
    ('SCS, FP 수신', r'SCS_PROD_PLAN|SCS_PROD_RESULT|SCS_SHIP_RESULT|SCS_STOCK|FP_AMEND_SHIPAVAL|DNM_FP_PLAN_FROZEN'),
    ('MES, WMS 재고 수신', r'XIF_IWMS|XIF_MES|XIF_OWMS|NULL_LOTID'),
    ('컷오프', r'PLN_SHIP_PLAN_81_82|DAILY_PLAN_CUTOFF_CHECK'),
    ('출하계획 생성', r'PLN_SHIP_PLAN_40|PLN_SHIP_PLAN_EE|PLN_SHIP_PLAN_P$|ANL_SHIP_PLAN_ALL'),
    ('출하 확정과 ERP 연계', r'ESS_SHIP_CONFIRM|SHIP_ERP_|MST_WS_CALL|DM_SSP_SYNC'),
    ('인터페이스 송신', r'XIF_DW_|FP_SHIP_TARGET|SYSTEMEXEC_RUNJOB'),
    ('분석과 KPI', r'_KPI_|BI_SSP_RESULT'),
    ('메일과 SMS 알림', r'IF_CHECK_SMS|MAIL_SEND'),
    ('데이터 보관 정리', r'TABLE_COMPRESS'),
]
processOf = {}
for j in jobs:
    processOf[j] = next(p for p, rx in RULE if re.search(rx, j))
cnt = {p: sum(1 for v in processOf.values() if v == p) for p in P_ORDER}
assert sum(cnt.values()) == 45 and all(cnt.values()), cnt

# ───────── 잡 설명(설명 없는 TO-BE 잡 45개)
JN = {
    'JOB_PR_DM_SSP_SYNC': '출하 확정 SSP_ANL_SHIP_CONFIRM 과 출고 실적 기준으로 MKT FCST 동기화. DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_CONFIRM 저장. 월 07:50',
    'JOB_PR_SCM_DNM_SCS_PROD_PLAN': 'Packer 생산계획 수신. XIF_SCS_PROD_PLAN_R_SN 읽어 SCM_DNM_SCS_PROD_PLAN 저장. 매일 10:31, 11:31, 13:31, 16:11, 23:01',
    'JOB_PR_SCM_DNM_SCS_PROD_RESULT': 'Packer 생산 실적 수신. XIF_SCS_ASSY_RSLT_SUM_R_SN 읽어 SCM_DNM_SCS_PROD_RESULT 저장. 매일 10:31, 11:31, 13:31, 15:31, 23:01',
    'JOB_PR_SCM_DNM_SCS_SHIP_RESULT': 'Packer 출하 실적 수신. XIF_SCS_SHIP_RSLT_SUM_R_SN 읽어 SCM_DNM_SCS_SHIP_RESULT 저장. 매일 10:32, 11:32, 13:32, 15:32, 22:02',
    'JOB_PR_SCM_DNM_SCS_STOCK': 'Packer 재고 수신. XIF_SCS_STOCK_RSLT_SUM_R_SN 읽어 SCM_DNM_SCS_STOCK 저장. 매일 10:32, 11:32, 13:32, 15:32, 23:02',
    'JOB_PR_SSP_ANL_ESS_SHIP_CONFIRM': 'ESS 출하 확정 신규 건 생성. SSP_ANL_SHIP_CONFIRM, 이력 SSP_ANL_SHIP_CONFIRM_H, ERP 송신 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장. 1시간마다',
    'JOB_PR_SSP_ANL_SHIP_ERP_DOC_BATCH': 'ERP 문서 생성 결과 수신 뒤 SSP_ANL_SHIP_CONFIRM 상태 갱신. 원천 XIF_ERP_SHIP_DOC_R_SN. 1분마다',
    'JOB_PR_SSP_ANL_SHIP_ERP_PO_BATCH': 'ERP PO 정보 수신. XIF_ERP_PO_INFO_R_SN 읽어 SSP_ANL_ESS_PO 저장. 1분마다',
    'JOB_PR_SSP_ANL_SHIP_ERP_PO_IN_BATCH': 'ERP PO 입고 정보 수신. XIF_ERP_PO_INFO_IN_R_SN 읽어 SSP_ANL_ESS_PO_IN 저장. 1분마다',
    'JOB_PR_SSP_ANL_SHIP_PLAN_ALL': '소형, 전극, 법인 출하계획과 확정을 합쳐 SSP_ANL_SHIP_PLAN_ALL 생성. 30분마다',
    'JOB_PR_SSP_BI_SSP_RESULT_H': '출하 계획과 실적 비교 분석 SCP_BI_SSP_RESULT_H, SCP_BI_SSP_RESULT_H_COM 생성. 매일 07:30',
    'JOB_PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND': '법인별 컷오프가 기준 시간을 넘으면 SMS 발송. SSP_MST_SHIP_PLAN_SCHEDULE, SSP_MST_SHIP_PLAN_SCHEDULE_EE 확인. 10분마다',
    'JOB_PR_SSP_DNM_FP_PLAN_FROZEN': '프로시저 4개 순서 실행. FP Frozen 계획 SSP_DNM_FP_PLAN_FROZEN, 재고 SSP_DNM_STOCK_C, Formation 후공정 셀, MES 조립 실적 적재. 1시간마다',
    'JOB_PR_SSP_DNM_TABLE_COMPRESS': '계획 시작일 91일 이전 출하계획, 전극 재고 컷오프를 _COM 테이블로 옮긴 뒤 삭제. SSP_ANL_OWMS_STOCK_C2 3개월 이전 삭제. 매일 13:00',
    'JOB_PR_SSP_IF_CHECK_SMS_SEND': 'MES, oWMS 수신 테이블 5개 수신 여부 확인 뒤 SMS 발송. 1시간마다',
    'JOB_PR_SSP_INT_SYSTEMEXEC_RUNJOB': 'SSP_INT_SYSTEMEXE 에 등록된 PLM, SCS 송수신 프로시저를 주기별로 실행하고 다음 실행 시각 기록. 1분마다',
    'JOB_PR_SSP_KPI_ASR_AUTO_SO_RATE': 'KPI Auto S/O 생성율 SSP_KPI_ASR_AUTO_SO_RATE, DW 용 SSP_KPI_ASR_AUTO_SO_RATE_DW 생성. 일, 월 07:00',
    'JOB_PR_SSP_KPI_BR_BOD_REGISTRATION': 'MKT FCST 기준 물류 BOD 미등록 건수 SSP_KPI_BR_BOD_REGISTRATION 생성. 매일 07:10',
    'JOB_PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY': 'KPI 출하지시 준수율 SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY 생성. 월 11:00',
    'JOB_PR_SSP_KPI_SHIPMENT_PSI_DW': 'DW 출하계획 PSI 보고서용 SSP_KPI_SHIPMENT_PSI 생성. 월 06:00',
    'JOB_PR_SSP_KPI_SPA_OTD1': 'KPI 출하 준수율(OTD) SSP_KPI_SPA_OTD1, 컷오프본 SSP_KPI_SPA_OTD1_C 생성. 월 01:00~21:45 15분마다',
    'JOB_PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY': 'KPI 출하계획 준수율 SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY, 컷오프본 생성. 월 11:20',
    'JOB_PR_SSP_KPI_USR_URGENT_SHIP_REQ': '출하 3일 이내 신규 긴급 출하 요청 건수 SSP_KPI_USR_URGENT_SHIP_REQ 생성. 매일 07:00',
    'JOB_PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH': 'Packer 재고 미수신 모델을 모델 담당자에게 메일 발송. SCM_DNM_SCS_STOCK, SSP_MST_MODEL_USER 확인. 월~토 16:00, 일 10:00',
    'JOB_PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO': '법인 간 거래 PO 발행 요청 메일 발송. SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER, SSP_MST_MODEL_USER_EE 확인. 10분마다',
    'JOB_PR_SSP_MST_WS_CALL_BATCH': '출하 변경 요청 Draft 상태 건 삭제와 ERP 전송. SSP_ANL_SHIP_CONFIRM_CHG_REQ, SSP_MST_WS_CALL, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장. 매일 01:00',
    'JOB_PR_SSP_PLN_FP_SHIP_TARGET_ALL': 'FP 출하 Target 송신. XIF_SSP_SALES_EXFACTORY_R_SN 저장, 송신 이력 SCP_PLN_INTERFACE_SEND_H. 1시간마다',
    'JOB_PR_SSP_PLN_FP_SHIP_TARGET_WA': '폴란드 법인 출하 대상 전체 송신. XIF_FP_SSP_SALES_EXFACTORY_S_SN 저장, 송신 이력 SCP_PLN_INTERFACE_SEND_H. 3시간마다',
    'JOB_PR_SSP_PLN_SHIP_PLAN_40': '40 사업부 HQ00 법인 출하계획. BOH 잔량 보정, 출하 확정 배치, 재고 PSI SSP_ANL_SHIP_PLAN_40 생성, 마이너스 잔량 메일 순서. 매일 08:00',
    'JOB_PR_SSP_PLN_SHIP_PLAN_40_AZ': '40 사업부 AZ00 법인 출하 확정 배치, SSP_ANL_SHIP_PLAN_40 생성, 마이너스 잔량 메일. 매일 10:30',
    'JOB_PR_SSP_PLN_SHIP_PLAN_40_C': '40 사업부 NJ00 법인 출하 확정 배치, SSP_ANL_SHIP_PLAN_40 생성, 재고 Raw SSP_ANL_INVENTORY_RAW, 마이너스 잔량 메일. 매일 11:00',
    'JOB_PR_SSP_PLN_SHIP_PLAN_81_82': '법인별 출하계획 시작일에 재고 컷오프와 계획 컷오프, 출하 확정 생성. SSP_ANL_OWMS_STOCK_C2, SSP_MST_SHIP_PLAN_SCHEDULE 저장. 05:07~23:57 10분마다',
    'JOB_PR_SSP_PLN_SHIP_PLAN_EE': '전극 PSI SSP_ANL_SHIP_PLAN_EE, 전극 재고 컷오프 SSP_ANL_STOCK_EE_C, 출하 확정 생성. 10분마다',
    'JOB_PR_SSP_PLN_SHIP_PLAN_P': 'Packer 출하계획 SSP_ANL_SHIP_PLAN_P 생성 뒤 확정 SSP_ANL_SHIP_CONFIRM, ERP, SCS 송신 테이블 저장. 매일 07:15',
    'JOB_PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S': '출하계획 변경 사유를 DW 송신 테이블 XIF_DW_SHIP_CHANGE_HISTORY_S_SN 로 보냄. 매일 07:00',
    'JOB_PR_SSP_XIF_FP_AMEND_SHIPAVAL': '폴란드 법인 FP Ship Available 수신. XIF_FP_AMEND_SHIPAVAL_R_SN 읽어 SSP_DNM_FP_AMEND_SHIPAVAL 저장. 2분마다',
    'JOB_PR_SSP_XIF_IWMS_STOCK_EE_R': '전극 iWMS 재고 수신. XIF_IWMS_STOCK_EE_R_SN 읽어 SSP_DNM_IWMS_STOCK_EE 저장. 10분마다',
    'JOB_PR_SSP_XIF_MES_STOCK_40_R': '40 사업부 MES LOT 재고 수신. XIF_MES_WIP_LOT_R_SN 읽어 SSP_DNM_GMES_STOCK_40 저장. 06:05~10:55 10분마다',
    'JOB_PR_SSP_XIF_MES_STOCK_81_82_R': '81, 82 사업부 MES 포장 출고 대기 LOT 수신. XIF_MES_WIP_LOT_R_SN, XIF_MES_WIP_BOXLOT_R_SN 읽어 SSP_DNM_GMES_STOCK_81_82 저장. 10분마다',
    'JOB_PR_SSP_XIF_MES_STOCK_EE_R': '전극 MES LOT 재고 수신. XIF_MES_WIP_LOT_R_SN 읽어 SSP_DNM_GMES_STOCK_EE 저장. 30분마다',
    'JOB_PR_SSP_XIF_OWMS_SHIP_RESULT_R': 'oWMS 출고 실적 수신. XIF_OWMS_SHIP_RESULT_R_SN 읽어 SSP_DNM_SHIP_RESULT_OWMS 저장. 10분마다',
    'JOB_PR_SSP_XIF_OWMS_SHIP_RETURN_R': 'oWMS 반품 수신. XIF_OWMS_SHIP_RETURN_R_SN 읽어 SSP_DNM_SHIP_RETURN_OWMS 저장. 10분마다',
    'JOB_PR_SSP_XIF_OWMS_STOCK_EE_R': '전극 oWMS 재고 수신. XIF_OWMS_STOCK_EE_R_SN 읽어 SSP_DNM_OWMS_STOCK_EE 저장. 10분마다',
    'JOB_PR_SSP_XIF_OWMS_STOCK_R': 'oWMS 재고 수신 프로시저 2개 순서 실행. SSP_DNM_OWMS_STOCK, 남은 그룹 SSP_ANL_OWMS_STOCK_C2 저장. 5분마다',
    'JOB_SSP_WIP_LOT_40_NULL_LOTID_RT_UPDATE': '당일 40 사업부 HQ00 소형 셀, 팩 MES 수신 행 중 LOTID_RT 빈 행에 임시 번호 기록. XIF_MES_WIP_LOT_R_SN 갱신. 매일 07:05',
}
miss = [j for j in jobs if j not in JN]
assert not miss, miss

# ───────── 화면 역할(TO-BE 저장 테이블 기준, 사용 메뉴 24개)
SN = {
    'SCP0005': '물류 경로 등록과 엑셀 업로드. SCP_MST_DISTRIBUTION_ROUTE 저장',
    'SSP0014': '모델별 출하 담당자, 파트장, 팀장, 메일 수신자 등록. SSP_MST_MODEL_USER 저장',
    'SCP0028': '출하 Lot Size, Increment, Container Split 등록. SCP_MST_SHIPMENT_LOT_SIZE 저장',
    'SSP0020': '출하 업무 위임자와 위임 기간 등록, 해제. SSP_MST_DELEGATE 저장',
    'SSP0024': '전극 출하 마스터(Pancake 환산, 포장, 후공정 LT) 등록. SSP_MST_SHIP_MASTER_EE 저장, 이력 SSP_MST_SHIP_MASTER_EE_H',
    'SSP0025': '전극 Plant Site, 품목별 출하 요청 담당자 등록. SSP_MST_MODEL_USER_EE 저장',
    'SCP0033': '주간 계획 수정 가능 모델 등록. SCP_MST_SHIPMENT_SEMI_DEPT_DAY 저장',
    'SSP0005': '출하 작업일 등록. SSP_MST_SHIP_CALENDAR 저장',
    'DMF0045': 'Pack, Cell 출하 요청 수량 입력(Auto, ESS). DM_PLN_SHIPMENT_REQ 저장, 이력 DM_PLN_SHIPMENT_REQ_H',
    'SSP0015': '소형 출하 PSI 조회, 출하 확정 저장. SSP_ANL_SHIP_CONFIRM, 변경 요청 SSP_ANL_SHIP_CONFIRM_CHG_REQ, ERP, SCS 송신 테이블 저장',
    'SSP0046': 'Auto, ESS 출하 요청 수량 입력(Daily, Weekly, Monthly). DM_PLN_SHIPMENT_REQ 저장, 이력 DM_PLN_SHIPMENT_REQ_H',
    'SSP0023': '전극 출하계획 조회, 출하 확정과 시뮬레이션 저장. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_PLAN_SIMU_EE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장',
    'SSP0012': '출하 확정 상세 조회. 저장 버튼 없음',
    'SSP0060': 'WA, UC 출하계획 조회, 출하 확정과 변경 요청 저장. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_CHG_REQ, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장',
    'SSP0019': '출하 변경 이력(수량, 출하일, 운송 수단, 변경 사유) 조회. 저장 버튼 없음',
    'SSP0021': 'Auto, ESS 출하계획 조회, 출하 확정 저장. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_CHG_REQ, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장',
    'SSP0026': '소형 Pack, Cell 출하 요청 입력과 엑셀 업로드. SSP_ANL_SHIP_REQ_P, DM_PLN_SHIPMENT_REQ, XIF_SCS_PACK_SHIP_PLAN_S_SN 저장',
    'SSP0022': '전극 출하 요청 입력과 엑셀 업로드. SSP_ANL_SHIP_REQ_EE 저장, 이력 SSP_ANL_SHIP_REQ_EE_H',
    'SSP0200': '출하 확정 건 변경 요청 등록, 완료, 취소. SSP_ANL_SHIP_CONFIRM_CHG_REQ, SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 저장',
    'SSP0003': '출하 변경 요청 승인, 반려, 자가 반려. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_CHG_REQ 저장',
    'SSP0017': '소형 재고 Raw SSP_ANL_INVENTORY_RAW 조회. 저장 버튼 없음',
    'SSP0201': 'Packer 출하 변경 요청 등록. SSP_ANL_SHIP_CONFIRM_CHG_REQ, SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE 저장',
    'SSP0202': 'Packer 출하 변경 요청 승인, 반려, 자가 반려. SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE 저장',
    'SSP0045': 'SEMI 출하 요청 수량 입력. DM_PLN_SHIPMENT_REQ 저장, 이력 DM_PLN_SHIPMENT_REQ_H',
}
assert set(SN) == {s['id'] for s in S}, set(s['id'] for s in S) ^ set(SN)

# ───────── 테이블 역할(쓰는 곳이 있는 테이블 104개, TO-BE ALL_TAB_COMMENTS 와 쓰는 프로시저 기준)
TN = {
    'DM_PLN_MKT_FCST': 'MKT FCST 기본. PR_DM_SSP_SYNC, PR_SSP_ANL_ESS_SHIP_CONFIRM 이 갱신함',
    'DM_PLN_MKT_FCST_CONFIRM': 'MKT FCST 와 출하 확정, 출하, 매출 실적 매핑',
    'DM_PLN_SHIPMENT_REQ': '출하 요청 기본',
    'DM_PLN_SHIPMENT_REQ_H': '출하 요청 변경 이력',
    'SCP_PLN_INTERFACE_SEND_H': 'FP 출하 Target 송신 이력',
    'SCM_MST_PLAN_DETAIL': '계획 상세. PR_SSP_ANL_SHIP_PLAN_40 이 갱신함',
    'SCP_MST_DISTRIBUTION_ROUTE': '물류 경로 기본',
    'SCP_MST_SHIPMENT_LOT_SIZE': '출하 Lot Size 기본',
    'SCP_MST_SHIPMENT_SEMI_DEPT_DAY': '주간 계획 수정 가능 모델 기본',
    'SSP_MST_DELEGATE': '출하 업무 권한 위임 기본',
    'SSP_MST_MODEL_USER': '출하 모델 담당자 기본',
    'SSP_MST_MODEL_USER_EE': '전극 출하 모델 담당자 기본',
    'SSP_MST_SEND_MAIL_REQ': '변경 요청 메일 발송 대기',
    'SSP_MST_SHIP_CALENDAR': '출하계획 달력(작업일)',
    'SSP_MST_SHIP_MASTER_EE': '전극 출하 마스터',
    'SSP_MST_SHIP_MASTER_EE_H': '전극 출하 마스터 변경 이력',
    'SSP_MST_SHIP_PLAN_SCHEDULE': '법인별 출하계획 시작일과 컷오프 진행 플래그',
    'SSP_MST_SHIP_PLAN_SCHEDULE_EE': '전극 법인별 출하계획 시작일과 컷오프 진행 플래그',
    'SSP_MST_WS_CALL': 'ERP 웹서비스 호출 기록(WS_CALL_FLAG, WS_ERROR_DESC)',
    'SCP_BI_SSP_RESULT_H': '출하 계획과 실적 비교 분석 BI',
    'SCP_BI_SSP_RESULT_H_COM': '출하 계획과 실적 비교 분석 BI 압축본',
    'SSP_INT_SYSTEMEXE': '주기 실행 러너 대상 프로시저와 주기, 다음 실행 시각',
    'SSP_ANL_BOH_CUTOFF_EE': '전극 기초 재고 컷오프',
    'SSP_ANL_ESS_PO': 'ERP PO 수신 정보',
    'SSP_ANL_ESS_PO_IN': 'ERP PO 입고 수신 정보',
    'SSP_ANL_FORMATION_C': 'Formation 수율 집계',
    'SSP_ANL_HOLD_STOCK': '보류 수량 집계',
    'SSP_ANL_INVENTORY_RAW': '소형 재고 Raw 집계',
    'SSP_ANL_MES_FCS_STOCK_40_C': '40 사업부 MES Formation LOT 가용 재고',
    'SSP_ANL_OWMS_STOCK_C': 'oWMS 재고 집계',
    'SSP_ANL_OWMS_STOCK_C2': 'oWMS 재고 컷오프 집계',
    'SSP_ANL_SHIP_CONFIRM': '출하계획 확정 기본',
    'SSP_ANL_SHIP_CONFIRM_CHG_REQ': '출하 확정 변경 요청 기본',
    'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE': '출하 확정 변경 요청 상세',
    'SSP_ANL_SHIP_CONFIRM_H': '출하계획 확정 이력',
    'SSP_ANL_SHIP_PLAN_40': '소형 출하계획 PSI',
    'SSP_ANL_SHIP_PLAN_40_COM': '소형 출하계획 91일 이전 보관본',
    'SSP_ANL_SHIP_PLAN_40_WH_IN_CMT': '소형 출하계획 입고 비고',
    'SSP_ANL_SHIP_PLAN_40_WH_IN_CMT_H': '소형 출하계획 입고 비고 이력',
    'SSP_ANL_SHIP_PLAN_40_WH_IN_H': '소형 출하계획 입고 이력',
    'SSP_ANL_SHIP_PLAN_ALL': '출하계획 통합본(소형, 전극, 법인)',
    'SSP_ANL_SHIP_PLAN_C': '법인 출하계획 기본',
    'SSP_ANL_SHIP_PLAN_C_COM': '법인 출하계획 91일 이전 보관본',
    'SSP_ANL_SHIP_PLAN_EE': '전극 출하계획 PSI',
    'SSP_ANL_SHIP_PLAN_EE_COM': '전극 출하계획 91일 이전 보관본',
    'SSP_ANL_SHIP_PLAN_P': 'Packer 출하계획 기본',
    'SSP_ANL_SHIP_PLAN_PACK_REQ': '소형 Pack 출하 요청',
    'SSP_ANL_SHIP_PLAN_P_COM': 'Packer 출하계획 91일 이전 보관본',
    'SSP_ANL_SHIP_PLAN_SIMU_EE': '전극 출하계획 시뮬레이션',
    'SSP_ANL_SHIP_REQ_EE': '전극 출하 요청 기본',
    'SSP_ANL_SHIP_REQ_EE_H': '전극 출하 요청 이력',
    'SSP_ANL_SHIP_REQ_P': 'Packer 출하 요청 기본',
    'SSP_ANL_SHIP_REQ_P_H': 'Packer 출하 요청 이력',
    'SSP_ANL_STOCK_EE_C': '전극 재고 컷오프',
    'SSP_ANL_STOCK_EE_C_COM': '전극 재고 컷오프 91일 이전 보관본',
    'SSP_ANL_TCO_STOCK_C': 'MES 재고 일별 컷오프',
    'SSP_KPI_ASR_AUTO_SO_RATE': 'KPI Auto S/O 생성율',
    'SSP_KPI_ASR_AUTO_SO_RATE_DW': 'KPI Auto S/O 생성율 DW 송신용',
    'SSP_KPI_BR_BOD_REGISTRATION': 'KPI 물류 BOD 미등록 건수',
    'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY': 'KPI 출하지시 준수율',
    'SSP_KPI_SHIPMENT_PSI': 'KPI 출하계획 PSI 보고서',
    'SSP_KPI_SPA_OTD1': 'KPI 출하 준수율(OTD)',
    'SSP_KPI_SPA_OTD1_C': 'KPI 출하 준수율(OTD) 컷오프본',
    'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY': 'KPI 출하계획 준수율',
    'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C': 'KPI 출하계획 준수율 컷오프본',
    'SSP_KPI_USR_URGENT_SHIP_REQ': 'KPI 긴급 출하 요청 건수',
    'SCM_DNM_SCS_PROD_PLAN': 'Packer 생산계획',
    'SCM_DNM_SCS_PROD_RESULT': 'Packer 생산 실적',
    'SCM_DNM_SCS_SHIP_RESULT': 'Packer 출하 실적',
    'SCM_DNM_SCS_STOCK': 'Packer 재고',
    'SSP_DNM_FORMATION_POST_CELL': 'Formation 후공정 셀',
    'SSP_DNM_FP_AMEND_SHIPAVAL': 'FP Ship Available(폴란드 법인)',
    'SSP_DNM_FP_PLAN_FROZEN': 'FP Frozen 계획',
    'SSP_DNM_GMES_STOCK_40': '40 사업부 MES Formation LOT 검사 결과 재고',
    'SSP_DNM_GMES_STOCK_81_82': '81, 82 사업부 MES 포장 출고 대기 LOT',
    'SSP_DNM_GMES_STOCK_EE': '전극 GMES 일별 재고',
    'SSP_DNM_IWMS_STOCK_EE': '전극 iWMS 일별 재고',
    'SSP_DNM_MES_WIP_HISTORY': 'MES 조립 실적',
    'SSP_DNM_OWMS_STOCK': 'oWMS 재고',
    'SSP_DNM_OWMS_STOCK_EE': '전극 oWMS 일별 재고',
    'SSP_DNM_SHIP_RESULT_OWMS': 'oWMS 출고 실적',
    'SSP_DNM_SHIP_RETURN_OWMS': 'oWMS 반품',
    'SSP_DNM_STOCK_C': 'SSP 재고(SCM_DNM_STOCK_V 1시간 적재본)',
    'XIF_DW_SHIP_CHANGE_HISTORY_S_SN': 'DW 출하계획 변경 사유 송신 I/F',
    'XIF_ERP_PACK_SHIP_PLAN_S_SN': 'ERP Pack 출하계획 송신 I/F',
    'XIF_ERP_PO_INFO_IN_R_SN': 'ERP PO 입고 수신 I/F',
    'XIF_ERP_PO_INFO_R_SN': 'ERP PO 수신 I/F',
    'XIF_ERP_SHIP_DOC_R_SN': 'ERP 출하 문서 수신 I/F',
    'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN': 'ERP 출하 확정 송신 I/F',
    'XIF_FP_AMEND_SHIPAVAL_R_SN': 'FP Ship Available 수신 I/F',
    'XIF_FP_SSP_SALES_EXFACTORY_S_SN': '폴란드 법인 FP 출하 대상 송신 I/F',
    'XIF_IWMS_STOCK_EE_R_SN': '전극 iWMS 재고 수신 I/F',
    'XIF_MES_WIP_BOXLOT_R_SN': 'MES BOX LOT 재고 수신 I/F',
    'XIF_MES_WIP_LOT_R_SN': 'MES LOT 재고 수신 I/F',
    'XIF_OWMS_SHIP_RESULT_R_SN': 'oWMS 출고 실적 수신 I/F',
    'XIF_OWMS_SHIP_RETURN_R_SN': 'oWMS 반품 수신 I/F',
    'XIF_OWMS_STOCK_EE_R_SN': '전극 oWMS 재고 수신 I/F',
    'XIF_OWMS_STOCK_R_SN': 'oWMS 재고 수신 I/F',
    'XIF_SCS_ASSY_RSLT_SUM_R_SN': 'SCS Packer 생산 실적 수신 I/F',
    'XIF_SCS_PACK_SHIP_PLAN_S_SN': 'SCS Pack 출하계획 송신 I/F',
    'XIF_SCS_PROD_PLAN_R_SN': 'SCS Packer 생산계획 수신 I/F',
    'XIF_SCS_SHIP_RSLT_SUM_R_SN': 'SCS Packer 출하 실적 수신 I/F',
    'XIF_SCS_STOCK_RSLT_SUM_R_SN': 'SCS Packer 재고 수신 I/F',
    'XIF_SSP_SALES_EXFACTORY_R_SN': 'FP 출하 Target 송신 I/F',
}
need = {t['table'] for t in T if t['screenWrites'] or t['batchWrites']}
assert need == set(TN), (need - set(TN), set(TN) - need)

src_j = [F('jobs.csv'), F('batch.csv')]
src_b = [F('sp_tables.csv'), F('tables.csv')]
n_sp = len({r['sp'] for r in SPT})

# ───────── C1 업무 개요
C1 = {'id': 'C1', 'title': '1. 업무 개요', 'slides': [
    {'kind': 'text', 'title': '1. 업무 개요', 'src': [F('screens.csv'), F('jobs.csv'), F('sp_tables.csv')], 'lines': [
        '맡는 업무: 출하 요청 입력, 법인별 재고 컷오프, 출하계획 생성, 출하 확정, 변경 요청 승인, ERP 송신',
        '화면: 사용 메뉴 24개. Shipping Master 8개, Shipping Schedule 16개',
        f'배치: TO-BE 잡 45개(SCM_MGR DBMS_SCHEDULER), 실행 프로시저 {n_sp}개',
        '받는 데이터: MES LOT 재고, oWMS 재고와 출고, 반품, iWMS 전극 재고, SCS Packer 생산, 출하, 재고, FP 계획과 Ship Available, ERP 문서와 PO',
        '보내는 데이터: ERP 출하 확정 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN, SCS Pack 출하계획, FP 출하 Target, DW 변경 사유',
        'DM 연계: 출하 요청 DM_PLN_SHIPMENT_REQ 를 DMF0045 와 SSP0026, SSP0045, SSP0046 이 같이 저장함. JOB_PR_DM_SSP_SYNC 가 출하 확정 기준으로 MKT FCST 동기화',
        '사용 여부: 2026-12-16 사내 TO-BE ALL_SCHEDULER_JOBS 조회 결과 잡 45개 ENABLED FALSE. 운영 사용 여부 미확인',
    ]},
    {'kind': 'flow', 'title': '1. 업무 개요 - 하루 출하 주기', 'src': src_j, 'nodes': [
        {'id': 'd1', 'label': '재고 수신', 'sub': 'oWMS 5분, MES, WMS 10분마다'},
        {'id': 'd2', 'label': '재고 컷오프', 'sub': '05:07~23:57 10분마다 법인별 계획 시작일'},
        {'id': 'd3', 'label': 'Packer 계획', 'sub': '07:15 JOB_PR_SSP_PLN_SHIP_PLAN_P'},
        {'id': 'd4', 'label': '소형 계획', 'sub': '08:00 HQ00, 10:30 AZ00, 11:00 NJ00'},
        {'id': 'd5', 'label': '출하 확정', 'sub': 'SSP0015, SSP0021, SSP0023, SSP0060'},
        {'id': 'd6', 'label': 'ERP 반영', 'sub': '송신 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN, ERP 문서 1분마다 반영'},
    ], 'edges': [{'from': f'd{i}', 'to': f'd{i + 1}', 'label': ''} for i in range(1, 6)],
        'notes': ['전극 계획 = 10분마다 JOB_PR_SSP_PLN_SHIP_PLAN_EE, 통합본 = 30분마다 JOB_PR_SSP_ANL_SHIP_PLAN_ALL', '시각 = TO-BE 잡 스케줄(ALL_SCHEDULER_JOBS, ALL_SCHEDULER_SCHEDULES)']},
]}

# ───────── CT TO-BE 변경 사항과 개선점
CT = {'id': 'CT', 'title': 'T. TO-BE 변경 사항과 개선점', 'slides': [
    {'kind': 'text', 'title': 'T. TO-BE 변경 사항과 개선점', 'src': [F('tobe_rules.csv'), F('jobs.csv')], 'lines': [
        '조회 즉시 편집: 편집 버튼 없이 조회 직후 편집 가능 칸 노랑 표시(CR-084, CR-093, CR-103)',
        '개인화 컬럼: 사용자별 컬럼, Measure 구성과 순서 저장. 없으면 사업부 기본 구성(CR-001, CR-058)',
        '조회 조건 저장: Condition(F6) 저장, Reset Condition 은 서버 저장본만 삭제(CR-029, CR-094)',
        '저장 검증: 필수 칸 빈 행 저장 차단, 어떤 칸이 필수인지 안내(CR-090, CR-091)',
        '엑셀 업로드: 파일 1개, 양식 머리글 대조 뒤 불일치면 차단, 행별 원인 메시지(CR-017, CR-035, CR-036)',
        '공통 버튼: 권한 있는 버튼만 노출, 권한 = 사용자 보유 그룹 합집합(CR-070, CR-102)',
        '배치: Oracle DBMS_SCHEDULER 잡 45개. 이력 = USER_SCHEDULER_JOB_RUN_DETAILS, 단계 로그 = SCM_SYS_LOG_BATCH',
        '주기 실행 러너: SSP_INT_SYSTEMEXE 5행(USEYN Y 4행)을 JOB_PR_SSP_INT_SYSTEMEXEC_RUNJOB 가 1분마다 확인해 실행',
    ]},
    {'kind': 'table', 'title': 'T. TO-BE 변경 사항과 개선점 - 운영 영향', 'src': [F('tobe_rules.csv'), F('jobs.csv')],
     'columns': ['구분', 'AS-IS', 'TO-BE', '운영 영향'], 'rows': [
        ['화면 편집', 'Edit(F2) 버튼으로 편집 모드', '조회 직후 편집(CR-084)', '편집 모드 문의 없어짐'],
        ['컬럼 구성', '화면 고정 컬럼', '사용자별 개인화, 사업부 기본(CR-001)', '컬럼 안 보임 문의 = 컬럼 설정 먼저 확인'],
        ['조회 조건', '화면 닫으면 초기화', '조회 조건 저장(CR-029)', '조건 이상 문의 = Reset Condition 안내'],
        ['메뉴 노출', '권한 그룹 1개 기준', '보유 그룹 합집합(CR-102), 연결 메뉴만(CR-026)', '권한 = SYS0008 Group Menu 확인'],
        ['배치 실행', 'AS-IS 배치 스케줄러', 'DBMS_SCHEDULER 잡 45개', '재실행 = DBMS_SCHEDULER.RUN_JOB'],
        ['배치 로그', 'AS-IS 잡 이력', 'SCM_SYS_LOG_BATCH, JOB_RUN_DETAILS', '로그 위치 2곳 확인'],
     ]},
]}

# ───────── C2 전체 업무 흐름
C2 = {'id': 'C2', 'title': '2. 전체 업무 흐름', 'slides': [
    {'kind': 'flow', 'title': '2. 전체 업무 흐름', 'src': [F('flow_edges.csv'), F('tables.csv'), F('sp_tables.csv'), F('jobs.csv')], 'nodes': [
        {'id': 'n1', 'label': '기준 정보 등록', 'sub': 'SCP0005, SCP0028, SCP0033, SSP0005, SSP0014, SSP0020, SSP0024, SSP0025'},
        {'id': 'n2', 'label': '외부 재고 수신', 'sub': 'MES, oWMS, iWMS, SCS, FP 수신 잡 15개'},
        {'id': 'n3', 'label': '출하 요청', 'sub': 'DMF0045, SSP0046, SSP0045, SSP0026, SSP0022'},
        {'id': 'n4', 'label': '재고 컷오프', 'sub': 'JOB_PR_SSP_PLN_SHIP_PLAN_81_82'},
        {'id': 'n5', 'label': '출하계획 생성', 'sub': 'JOB_PR_SSP_PLN_SHIP_PLAN_40, _EE, _P'},
        {'id': 'n6', 'label': '출하 확정', 'sub': 'SSP0015, SSP0021, SSP0023, SSP0060'},
        {'id': 'n7', 'label': '변경 요청, 승인', 'sub': 'SSP0200, SSP0003, SSP0201, SSP0202'},
        {'id': 'n8', 'label': 'ERP, 외부 송신', 'sub': 'ERP 확정, DW 변경 사유, FP Target, SCS Pack'},
        {'id': 'n9', 'label': '분석', 'sub': 'SSP0012, SSP0017, SSP0019 / KPI 잡 7개'},
    ], 'edges': [
        {'from': 'n1', 'to': 'n6', 'label': 'SSP_MST_DELEGATE'},
        {'from': 'n2', 'to': 'n4', 'label': 'SSP_DNM_OWMS_STOCK'},
        {'from': 'n2', 'to': 'n5', 'label': 'SSP_DNM_GMES_STOCK_40'},
        {'from': 'n3', 'to': 'n5', 'label': 'DM_PLN_SHIPMENT_REQ'},
        {'from': 'n4', 'to': 'n6', 'label': 'SSP_ANL_OWMS_STOCK_C2'},
        {'from': 'n5', 'to': 'n6', 'label': 'SSP_ANL_SHIP_PLAN_40'},
        {'from': 'n6', 'to': 'n7', 'label': 'SSP_ANL_SHIP_CONFIRM_CHG_REQ'},
        {'from': 'n6', 'to': 'n8', 'label': 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN'},
        {'from': 'n6', 'to': 'n9', 'label': 'SSP_ANL_SHIP_CONFIRM'},
    ], 'notes': ['PR_SSP_ANL_SHIP_PLAN_40 이 DM_PLN_SHIPMENT_REQ, SSP_DNM_GMES_STOCK_40 을 읽어 SSP_ANL_SHIP_PLAN_40 저장함',
                 'PR_SSP_PLN_SHIP_PLAN_CUTOFF 가 SSP_DNM_OWMS_STOCK 을 읽어 SSP_ANL_OWMS_STOCK_C2 저장함. SSP0021, SSP0060 이 읽음',
                 'KPI 프로시저 4개(ASR, DIA, OTD1, SHIPPING_PLAN_ACCURACY)와 PR_SSP_BI_SSP_RESULT_H 가 SSP_ANL_SHIP_CONFIRM 을 읽음']},
]}

# ───────── C3 업무 프로세스별 운영(프로세스마다 간지 + 흐름 1장 + 운영 포인트 1장)
def flow(p, nodes, edges, notes):
    return {'kind': 'flow', 'title': f'3. 프로세스 구조 - {p}', 'src': src_j + src_b, 'nodes': nodes, 'edges': edges, 'notes': notes}


def chain(ids_labels):
    nodes = [{'id': f's{i}', 'label': l, 'sub': s} for i, (l, s) in enumerate(ids_labels)]
    return nodes, [{'from': f's{i}', 'to': f's{i + 1}', 'label': ''} for i in range(len(nodes) - 1)]


def ops(p, rows):
    return {'kind': 'table', 'title': f'3. 프로세스 구조 - {p} 운영 포인트', 'src': src_j + [F('columns.csv')], 'columns': ['확인', '정상', '이상일 때 조치'], 'rows': rows}


C3 = []
p = 'SCS, FP 수신'
n, e = chain([('SCS 생산계획', '매일 10:31, 11:31, 13:31, 16:11, 23:01 SCM_DNM_SCS_PROD_PLAN'),
              ('SCS 실적, 재고', '매일 10:31~15:31 4회, 22:02~23:02 1회. 생산 실적, 출하 실적, 재고'),
              ('FP Frozen 적재', '1시간마다 4단계. SSP_DNM_FP_PLAN_FROZEN, SSP_DNM_STOCK_C, Formation 후공정, MES 조립 실적'),
              ('FP Ship Available', '2분마다 XIF_FP_AMEND_SHIPAVAL_R_SN 에서 SSP_DNM_FP_AMEND_SHIPAVAL')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['SCS 수신 4개 잡이 NERP_CONV_MASTER 로 코드 변환 뒤 저장', '조회 화면 = SSP0015, SSP0026(SCS 재고, 출하 실적), SSP0021, SSP0060(FP Frozen, Ship Available)']),
       ops(p, [['SCM_DNM_SCS_STOCK 최신 CREATION_DATE', '당일 10:32 이후', 'XIF_SCS_STOCK_RSLT_SUM_R_SN 수신 건수 확인 뒤 JOB_PR_SCM_DNM_SCS_STOCK RUN_JOB'],
               ['SSP_DNM_FP_PLAN_FROZEN 최신 LAST_UPDATE_DATE', '1시간 안', 'JOB_PR_SSP_DNM_FP_PLAN_FROZEN 실패 프로시저 확인 뒤 RUN_JOB'],
               ['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SSP_XIF_SCS_% ERROR', '0건', 'SQL_ERR_MSG 확인 뒤 그 잡 RUN_JOB'],
               ['Packer 재고 미수신 메일', '발송 없음', 'Packer 담당과 SCS 재고 전송 확인']])]
p = 'MES, WMS 재고 수신'
n, e = chain([('MES 40 사업부', '06:05~10:55 10분마다 SSP_DNM_GMES_STOCK_40'),
              ('LOTID_RT 보정', '매일 07:05 당일 HQ00 수신 행 LOTID_RT 빈 값에 임시 번호'),
              ('MES 81, 82, 전극', '10분마다 SSP_DNM_GMES_STOCK_81_82, 30분마다 SSP_DNM_GMES_STOCK_EE'),
              ('oWMS 재고', '5분마다 SSP_DNM_OWMS_STOCK, 남은 그룹 SSP_ANL_OWMS_STOCK_C2'),
              ('oWMS 출고, 반품', '10분마다 SSP_DNM_SHIP_RESULT_OWMS, SSP_DNM_SHIP_RETURN_OWMS'),
              ('전극 WMS 재고', '10분마다 SSP_DNM_IWMS_STOCK_EE, SSP_DNM_OWMS_STOCK_EE')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['수신 점검 SMS = JOB_PR_SSP_IF_CHECK_SMS_SEND 1시간마다', 'PR_SSP_ANL_SHIP_PLAN_40, PR_SSP_ANL_SHIP_PLAN_EE, PR_SSP_PLN_SHIP_PLAN_CUTOFF 가 재고 결과를 읽음']),
       ops(p, [['SSP_DNM_OWMS_STOCK 최신 CUTOFF_DATE', '당일', 'XIF_OWMS_STOCK_R_SN 수신 확인 뒤 JOB_PR_SSP_XIF_OWMS_STOCK_R RUN_JOB'],
               ['SSP_DNM_GMES_STOCK_81_82 최신 YYYYMMDD', '당일', 'JOB_PR_SSP_XIF_MES_STOCK_81_82_R RUN_JOB'],
               ['SSP_DNM_IWMS_STOCK_EE 최신 YYYYMMDD', '당일', 'JOB_PR_SSP_XIF_IWMS_STOCK_EE_R RUN_JOB'],
               ['I/F 점검 SMS 수신', '없음', 'SMS 문구의 수신 테이블 건수 확인 뒤 수신 잡 RUN_JOB']])]
p = '컷오프'
n, e = chain([('대상 법인', 'SSP_MST_SHIP_PLAN_SCHEDULE 오늘 계획 시작일, CURRENT_PLAN_DATE_YN N'),
              ('재고 확인', 'ERP 재고 SCM_DNM_STOCK_V, LOOKUP IF_STOCK_CHECK 통과 법인만'),
              ('oWMS 재고 컷오프', 'SSP_ANL_OWMS_STOCK_C2, OWMS_STOCK_CUTOFF_YN Y'),
              ('계획 컷오프', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF, PLAN_CUTOFF_CREATE_YN Y'),
              ('확정 생성', 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N, CONFIRM_CREATE_YN Y'),
              ('지연 SMS', '10분마다 PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['잡 = JOB_PR_SSP_PLN_SHIP_PLAN_81_82, 05:07~23:57 10분마다 PR_SSP_PLN_SHIP_PLAN_CUTOFF',
                                                       '하위 프로시저가 오류를 돌려주면 법인 전체 ROLLBACK, ERROR 로그, SMS 57번 발송',
                                                       '지연 판정 기준 시간 = SCM_ADM_LOOKUP_MASTER_DETAIL 값']),
       ops(p, [['SSP_MST_SHIP_PLAN_SCHEDULE 오늘 PLAN_START_YYYYMMDD 행 PLAN_CUTOFF_CREATE_YN, CONFIRM_CREATE_YN', 'Y', 'SCM_SYS_LOG_BATCH PR_SSP_PLN_SHIP_PLAN_CUTOFF ERROR 확인, 원인 보정 뒤 RUN_JOB'],
               ['ERP_STOCK_CUTOFF_YN, OWMS_STOCK_CUTOFF_YN', 'Y', 'ERP 재고 SCM_DNM_STOCK_V, oWMS 재고 수신 확인'],
               ['SSP_MST_SHIP_PLAN_SCHEDULE_EE 오늘 행 CONFIRM_CREATE_YN', 'Y', 'JOB_PR_SSP_PLN_SHIP_PLAN_EE 상태 확인'],
               ['컷오프 지연 SMS', '없음', '재고 I/F 수신 확인 뒤 JOB_PR_SSP_PLN_SHIP_PLAN_81_82 RUN_JOB']])]
p = '출하계획 생성'
n, e = chain([('HQ00 소형 계획', '매일 08:00 4단계. BOH 잔량 보정, 확정 배치, PSI 생성, 마이너스 잔량 메일'),
              ('AZ00, NJ00 계획', '10:30 AZ00 3단계, 11:00 NJ00 4단계(재고 Raw 포함)'),
              ('전극 계획', '10분마다 SSP_ANL_SHIP_PLAN_EE, SSP_ANL_STOCK_EE_C'),
              ('Packer 계획', '07:15 SSP_ANL_SHIP_PLAN_P 뒤 확정 PR_SSP_ANL_SHIP_CONFIRM_P'),
              ('통합본', '30분마다 SSP_ANL_SHIP_PLAN_ALL')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['40 사업부 잡 3개 = 같은 프로시저에 법인 코드 HQ00, AZ00, NJ00 전달', '조회 화면 = SSP0015(소형), SSP0023(전극), SSP0021, SSP0060']),
       ops(p, [['SSP_ANL_SHIP_PLAN_40 법인별 최신 PLAN_START_YYYYMMDD, LAST_UPDATE_DATE', '잡 시각 이후 당일', '실패 프로시저 확인 뒤 그 잡 RUN_JOB'],
               ['SSP_ANL_SHIP_PLAN_EE 최신 LAST_UPDATE_DATE', '10분 안', 'SSP_DNM_GMES_STOCK_EE, SSP_DNM_IWMS_STOCK_EE 수신 확인'],
               ['SSP_ANL_SHIP_PLAN_P 최신 LAST_UPDATE_DATE', '당일 07:15 이후', 'SCM_DNM_SCS_STOCK, SCM_DNM_SCS_PROD_PLAN 수신 확인 뒤 RUN_JOB'],
               ['SSP_ANL_SHIP_PLAN_ALL 최신 PLAN_START_YYYYMMDD', '이번 계획 시작일', 'JOB_PR_SSP_ANL_SHIP_PLAN_ALL RUN_JOB']])]
p = '출하 확정과 ERP 연계'
n, e = chain([('ESS 출하 확정', '1시간마다 SSP_ANL_SHIP_CONFIRM 신규, 이력, ERP 송신'),
              ('ERP 문서 반영', '1분마다 XIF_ERP_SHIP_DOC_R_SN 읽어 확정 상태 갱신'),
              ('PO, PO 입고', '1분마다 SSP_ANL_ESS_PO, SSP_ANL_ESS_PO_IN'),
              ('Draft 정리', '매일 01:00 변경 요청 Draft 삭제, ERP 전송'),
              ('MKT FCST 동기화', '월 07:50 DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_CONFIRM')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['화면 저장(SSP0015, SSP0021, SSP0023, SSP0060, SSP0200, SSP0003)도 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN 기록함', 'ERP 웹서비스 호출 결과 = SSP_MST_WS_CALL WS_CALL_FLAG, WS_ERROR_DESC']),
       ops(p, [['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SSP_ANL_SHIP_ERP_% ERROR', '0건', 'SQL_ERR_MSG 확인 뒤 그 잡 RUN_JOB'],
               ['SSP_MST_WS_CALL WS_ERROR_DESC', '빈 값', 'CHANGE_REQ_NO 로 변경 요청 확인 뒤 JOB_PR_SSP_MST_WS_CALL_BATCH RUN_JOB'],
               ['SSP_ANL_SHIP_CONFIRM ERP_STATUS 값별 건수', '전일과 같은 분포', 'XIF_ERP_SHIP_DOC_R_SN 수신 확인'],
               ['DM_PLN_MKT_FCST_CONFIRM 최신 LAST_UPDATE_DATE', '월 07:50 이후', 'JOB_PR_DM_SSP_SYNC RUN_JOB']])]
p = '인터페이스 송신'
n, e = chain([('DW 변경 사유', '매일 07:00 XIF_DW_SHIP_CHANGE_HISTORY_S_SN'),
              ('FP 출하 Target', '1시간마다 XIF_SSP_SALES_EXFACTORY_R_SN, 이력 SCP_PLN_INTERFACE_SEND_H'),
              ('폴란드 법인 Target', '3시간마다 XIF_FP_SSP_SALES_EXFACTORY_S_SN'),
              ('주기 실행 러너', '1분마다 SSP_INT_SYSTEMEXE USEYN Y 4건')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['러너 대상 = PLM 샘플 요청 수신 5분, PLM 출하 확정 송신 10분, SCS Cell 출하계획 송신 1일, SCS RTF 수신 1시간',
                                                       'SCS Pack 출하계획 송신 행은 USEYN N(2026-12-16 사내 TO-BE 조회)',
                                                       '러너 실행 결과 = SSP_INT_SYSTEMEXE EXECSTAT, LTSEXECDTTM, NEXTEXECDTTM']),
       ops(p, [['SSP_INT_SYSTEMEXE USEYN Y 행 NEXTEXECDTTM', '현재 시각 이후', 'EXECSTAT 확인 뒤 JOB_PR_SSP_INT_SYSTEMEXEC_RUNJOB STATE 확인'],
               ['SCP_PLN_INTERFACE_SEND_H 최신 CREATION_DATE', '1시간 안', 'JOB_PR_SSP_PLN_FP_SHIP_TARGET_ALL RUN_JOB'],
               ['XIF_DW_SHIP_CHANGE_HISTORY_S_SN 건수', '07:00 이후 증가', 'JOB_PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S RUN_JOB']])]
p = '분석과 KPI'
n, e = chain([('매일 KPI', '07:00 긴급 출하 요청, 07:10 BOD 미등록'),
              ('BI 비교', '07:30 SCP_BI_SSP_RESULT_H'),
              ('주간 KPI', '월 06:00 출하 PSI, 11:00 출하지시 준수율, 11:20 출하계획 준수율'),
              ('OTD', '월 01:00~21:45 15분마다 SSP_KPI_SPA_OTD1'),
              ('Auto S/O 생성율', '일, 월 07:00 SSP_KPI_ASR_AUTO_SO_RATE')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['원천 = SSP_ANL_SHIP_CONFIRM, SCM_DNM_EXFACTORY_RESULT, DM_PLN_MKT_FCST']),
       ops(p, [['SSP_KPI_SPA_OTD1 최신 CREATION_DATE', '월요일 당일', 'SSP_ANL_SHIP_CONFIRM, SCM_DNM_EXFACTORY_RESULT 확인 뒤 RUN_JOB'],
               ['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SSP_KPI_% ERROR', '0건', 'SQL_ERR_MSG 확인 뒤 그 잡 RUN_JOB'],
               ['SCP_BI_SSP_RESULT_H 건수', '07:30 이후 당일분', 'JOB_PR_SSP_BI_SSP_RESULT_H RUN_JOB']])]
p = '메일과 SMS 알림'
n, e = chain([('I/F 수신 점검', '1시간마다 MES, oWMS 수신 테이블 5개 확인'),
              ('Packer 재고 미수신', '월~토 16:00, 일 10:00 모델 담당자 메일'),
              ('법인 간 PO 요청', '10분마다 PO 발행 요청 메일')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['SMS = SCM_ADM_SMS_SEND_BATCH 가 XIF_IFS_SMS_DATA_SN 저장', '메일 발송 이력 = SCM_ADM_SMS_MAIL_SEND_LOG',
                                                       '수신자 = SYS0017 Mail Setup, SCM0007 SMS Setup, 모델 담당자 SSP0014, SSP0025']),
       ops(p, [['SCM_ADM_SMS_MAIL_SEND_LOG SEND_MAIL_ERROR_LOG_DESC', '빈 값', '수신자, 메일 서버 설정 확인'],
               ['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SSP_MAIL_% ERROR', '0건', 'SQL_ERR_MSG 확인 뒤 그 잡 RUN_JOB']])]
p = '데이터 보관 정리'
n, e = chain([('보관 대상', '계획 시작일 91일 이전, 1회 10일분'),
              ('보관 테이블 이동', 'SSP_ANL_SHIP_PLAN_40, _EE, _C, _P, SSP_ANL_STOCK_EE_C 를 _COM 으로 옮긴 뒤 삭제'),
              ('oWMS 컷오프 삭제', 'SSP_ANL_OWMS_STOCK_C2 CREATION_DATE 3개월 이전')])
C3 += [{'kind': 'divider', 'title': p}, flow(p, n, e, ['잡 = JOB_PR_SSP_DNM_TABLE_COMPRESS 매일 13:00, 계획 시작일마다 COMMIT']),
       ops(p, [['SCM_SYS_LOG_BATCH PROGRAM_NAME PR_SSP_DNM_TABLE_COMPRESS', 'END 1건', 'ERROR 면 SQL_ERR_MSG 확인 뒤 RUN_JOB']])]
C3c = {'id': 'C3', 'title': '3. 프로세스 구조', 'slides': C3}

# ───────── C9 일상 운영 점검표
Q_JOB = "SELECT JOB_NAME, ENABLED, STATE, NEXT_RUN_DATE, FAILURE_COUNT FROM USER_SCHEDULER_JOBS WHERE JOB_NAME LIKE 'JOB%SSP%' OR JOB_NAME LIKE 'JOB_PR_SCM_DNM_SCS%'"
Q_RUN = "SELECT JOB_NAME, STATUS, ERROR#, ACTUAL_START_DATE, ADDITIONAL_INFO FROM USER_SCHEDULER_JOB_RUN_DETAILS WHERE ACTUAL_START_DATE >= TRUNC(SYSDATE) AND STATUS <> 'SUCCEEDED' AND (JOB_NAME LIKE 'JOB%SSP%' OR JOB_NAME LIKE 'JOB_PR_SCM_DNM_SCS%')"
Q_LOG = "SELECT PROGRAM_NAME, LOG_TYPE, SQL_ERR_CODE, SQL_ERR_MSG, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE EVENT_DATE >= TRUNC(SYSDATE) AND LOG_TYPE = 'ERROR' AND PROGRAM_NAME LIKE 'PR_SSP%' ORDER BY EVENT_DATE DESC FETCH FIRST 50 ROWS ONLY"
Q_SCH = "SELECT COMPANY_ID, PLAN_START_YYYYMMDD, ERP_STOCK_CUTOFF_YN, OWMS_STOCK_CUTOFF_YN, PLAN_CUTOFF_CREATE_YN, CONFIRM_CREATE_YN FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD = TO_CHAR(SYSDATE,'YYYYMMDD')"
Q_STK = "SELECT DIVISION_ID, MAX(CUTOFF_DATE), COUNT(*) FROM SSP_DNM_OWMS_STOCK GROUP BY DIVISION_ID"
Q_EXE = "SELECT JOBID, EXECSTAT, LTSEXECDTTM, NEXTEXECDTTM FROM SSP_INT_SYSTEMEXE WHERE USEYN = 'Y'"
Q_P40 = "SELECT DIVISION_ID, MAX(PLAN_START_YYYYMMDD), MAX(LAST_UPDATE_DATE) FROM SSP_ANL_SHIP_PLAN_40 GROUP BY DIVISION_ID"
Q_MAIL = "SELECT USE_TYPE_CODE, SEND_DATE, SEND_MAIL_ERROR_LOG_DESC FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE SEND_DATE >= TRUNC(SYSDATE) AND SEND_MAIL_ERROR_LOG_DESC IS NOT NULL"
Q_KPI = "SELECT PROGRAM_NAME, LOG_TYPE, SQL_ERR_MSG, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE EVENT_DATE >= TRUNC(SYSDATE) AND PROGRAM_NAME LIKE 'PR_SSP_KPI%' ORDER BY EVENT_DATE DESC"
Q_SYNC = "SELECT MAX(LAST_UPDATE_DATE), COUNT(*) FROM DM_PLN_MKT_FCST_CONFIRM"
COLS9 = ['주기', '확인 시각', '점검 항목', '확인 쿼리', '정상 기준', '이상할 때 볼 곳']
C9 = {'id': 'C9', 'title': '9. 일상 운영 점검표', 'slides': [
    {'kind': 'table', 'title': '9. 일상 운영 점검표 - 매일', 'src': src_j + [F('columns.csv')], 'columns': COLS9, 'rows': [
        ['일', '08:30', '잡 상태', Q_JOB, 'STATE SCHEDULED, FAILURE_COUNT 0', '로그와 모니터링 장 보는 순서'],
        ['일', '08:30', '당일 실패 실행', Q_RUN, '0행', 'ADDITIONAL_INFO, SCM_SYS_LOG_BATCH'],
        ['일', '08:30', '배치 오류 로그', Q_LOG, '0행', 'PROGRAM_NAME 의 잡'],
        ['일', '08:30', 'oWMS 재고 수신', Q_STK, '사업부별 당일 CUTOFF_DATE', 'MES, WMS 재고 수신 프로세스'],
        ['일', '09:00', '법인 컷오프', Q_SCH, '오늘 시작 법인 플래그 Y', '컷오프 프로세스'],
        ['일', '11:30', '소형 출하계획', Q_P40, '당일 LAST_UPDATE_DATE', '출하계획 생성 프로세스'],
        ['일', '09:00', '주기 실행 러너', Q_EXE, 'NEXTEXECDTTM 현재 이후', 'JOB_PR_SSP_INT_SYSTEMEXEC_RUNJOB'],
        ['일', '09:00', '메일, SMS 발송 오류', Q_MAIL, '0행', 'SYS0017, SCM0007 수신자'],
    ]},
    {'kind': 'table', 'title': '9. 일상 운영 점검표 - 주간', 'src': src_j + [F('columns.csv')], 'columns': COLS9, 'rows': [
        ['주', '월 12:00', 'KPI 잡 결과', Q_KPI, 'ERROR 0행, END 잡마다 1행 이상', '분석과 KPI 프로세스'],
        ['주', '월 09:00', 'MKT FCST 동기화', Q_SYNC, '월 07:50 이후 갱신', 'JOB_PR_DM_SSP_SYNC'],
    ]},
]}

# ───────── C10 장애 대응
C10 = {'id': 'C10', 'title': '10. 장애 대응', 'slides': [
    {'kind': 'table', 'title': '10. 장애 대응', 'src': src_j + src_b, 'columns': ['증상', '확인', '조치', '재실행'], 'rows': [
        ['배치 실패', 'USER_SCHEDULER_JOB_RUN_DETAILS ERROR#, ADDITIONAL_INFO', '원인 데이터 보정', "DBMS_SCHEDULER.RUN_JOB('<TO-BE 잡>')"],
        ['컷오프 미완료', 'SSP_MST_SHIP_PLAN_SCHEDULE 플래그, SCM_SYS_LOG_BATCH PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'ERP, oWMS 재고 수신 확인', 'JOB_PR_SSP_PLN_SHIP_PLAN_81_82 RUN_JOB'],
        ['재고 미수신', 'IF 점검 SMS, XIF_MES_WIP_LOT_R_SN, XIF_OWMS_STOCK_R_SN 건수', '송신 시스템 담당 확인', '수신 잡 RUN_JOB'],
        ['ERP 반영 누락', 'SSP_MST_WS_CALL WS_ERROR_DESC, XIF_ERP_SHIP_DOC_R_SN', 'ERP 담당과 오류 원인 확인', 'JOB_PR_SSP_MST_WS_CALL_BATCH, JOB_PR_SSP_ANL_SHIP_ERP_DOC_BATCH'],
        ['러너 대상 미실행', 'SSP_INT_SYSTEMEXE EXECSTAT, NEXTEXECDTTM', 'USEYN, 주기 값 확인', 'JOB_PR_SSP_INT_SYSTEMEXEC_RUNJOB RUN_JOB'],
        ['화면 저장 오류', 'SCM_COM_SQL_LOG EXCEPTION(LOG_SEQ 범위)', '저장 프로시저 오류 메시지 확인', '해당 없음'],
    ]},
    {'kind': 'flow', 'title': '10. 장애 대응 - 다단계 잡 재실행 순서', 'src': src_j + src_b, 'nodes': [
        {'id': 'r1', 'label': '실패 프로시저 확인', 'sub': 'SCM_SYS_LOG_BATCH PROGRAM_NAME, EVENT_DATE'},
        {'id': 'r2', 'label': '원인 보정', 'sub': '수신 데이터, 기준 정보 보정'},
        {'id': 'r3', 'label': '실패 프로시저 실행', 'sub': 'job_action 순서의 그 프로시저 직접 실행'},
        {'id': 'r4', 'label': '다음 프로시저 실행', 'sub': '남은 프로시저 순서대로. 전체 재실행 = RUN_JOB'},
        {'id': 'r5', 'label': '결과 확인', 'sub': 'SSP_ANL_SHIP_PLAN_40 LAST_UPDATE_DATE, 송신 테이블 건수'},
    ], 'edges': [{'from': f'r{i}', 'to': f'r{i + 1}', 'label': ''} for i in range(1, 5)],
        'notes': ['다단계 잡 = JOB_PR_SSP_DNM_FP_PLAN_FROZEN 4개, JOB_PR_SSP_PLN_SHIP_PLAN_40 4개, JOB_PR_SSP_PLN_SHIP_PLAN_40_C 4개, JOB_PR_SSP_PLN_SHIP_PLAN_40_AZ 3개, JOB_PR_SSP_PLN_SHIP_PLAN_P 2개, JOB_PR_SSP_XIF_OWMS_STOCK_R 2개',
                  '40 사업부 잡은 프로시저에 P_DIVISION_ID 40, P_COMPANY_ID 법인 코드를 넘김. 직접 실행할 때 같은 값 사용']},
]}

# ───────── C11 로그와 모니터링
C11 = {'id': 'C11', 'title': '11. 로그와 모니터링', 'slides': [
    {'kind': 'text', 'title': '11. 로그와 모니터링 - 보는 순서', 'src': src_j + [F('columns.csv')], 'lines': [
        '1. 잡 상태: USER_SCHEDULER_JOBS STATE, ENABLED, NEXT_RUN_DATE, FAILURE_COUNT',
        '2. 실행 결과: USER_SCHEDULER_JOB_RUN_DETAILS STATUS, ERROR#, ADDITIONAL_INFO',
        '3. 배치 프로시저 로그: SCM_SYS_LOG_BATCH PROGRAM_NAME, LOG_TYPE(START, END, ERROR), SQL_ERR_MSG, SQL_BACKTRACE',
        '4. 러너 대상: SSP_INT_SYSTEMEXE EXECSTAT, LTSEXECDTTM, NEXTEXECDTTM',
        '5. ERP 웹서비스: SSP_MST_WS_CALL WS_CALL_FLAG, WS_ERROR_DESC',
        '6. 화면 SQL 로그: SCM_COM_SQL_LOG 는 LOG_SEQ 범위로 먼저 좁힌 뒤 SQL_ID, ELAPSED_MS, EXCEPTION 조회',
        '7. 메일: SCM_ADM_SMS_MAIL_SEND_LOG SEND_DATE, SEND_MAIL_ERROR_LOG_DESC',
    ]},
    {'kind': 'table', 'title': '11. 로그와 모니터링 - 조회 예시', 'src': [F('columns.csv')], 'columns': ['대상', '쿼리'], 'rows': [
        ['잡 실행 이력', "SELECT JOB_NAME, STATUS, ERROR#, ACTUAL_START_DATE, RUN_DURATION FROM USER_SCHEDULER_JOB_RUN_DETAILS WHERE JOB_NAME = 'JOB_PR_SSP_PLN_SHIP_PLAN_81_82' ORDER BY ACTUAL_START_DATE DESC FETCH FIRST 10 ROWS ONLY"],
        ['배치 프로시저 로그', "SELECT PROGRAM_NAME, LOG_TYPE, LOG_MESSAGE, SQL_ERR_MSG, EVENT_DATE FROM SCM_SYS_LOG_BATCH WHERE EVENT_DATE >= SYSDATE - 1 AND PROGRAM_NAME LIKE 'PR_SSP%' ORDER BY EVENT_DATE DESC"],
        ['ERP 웹서비스 오류', "SELECT BATCH_ID, CHANGE_REQ_NO, WS_CALL_FLAG, WS_CALL_DATE, WS_ERROR_DESC FROM SSP_MST_WS_CALL WHERE WS_ERROR_DESC IS NOT NULL AND CREATION_DATE >= SYSDATE - 1"],
        ['화면 SQL 로그', "SELECT LOG_SEQ, SQL_ID, ELAPSED_MS, EXCEPTION FROM SCM_COM_SQL_LOG WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) - 5000 FROM SCM_COM_SQL_LOG) AND EXCEPTION IS NOT NULL"],
    ]},
]}

# ───────── C12 기준 정보 관리
C12 = {'id': 'C12', 'title': '12. 기준 정보 관리', 'slides': [
    {'kind': 'table', 'title': '12. 기준 정보 관리 - 등록 순서', 'src': [F('screens.csv'), F('flow_edges.csv'), F('tables.csv')], 'columns': ['순서', '화면', '등록 테이블', '빠지면 생기는 증상'], 'rows': [
        ['1', 'SSP0005 SSP Working Day', 'SSP_MST_SHIP_CALENDAR', 'SSP0022, SSP0023, SSP0026 출하일 달력 누락'],
        ['2', 'SCP0005 Distribution Route', 'SCP_MST_DISTRIBUTION_ROUTE', 'PR_SSP_KPI_BR_BOD_REGISTRATION 물류 경로 누락'],
        ['3', 'SCP0028 SSP Lot Size', 'SCP_MST_SHIPMENT_LOT_SIZE', 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_40 Lot 분할 기준 없음, SSP0021, SSP0060 Lot Size 빈 값'],
        ['4', 'SSP0014 SSP Model PIC', 'SSP_MST_MODEL_USER', 'SSP0003, SSP0023, SSP0200, SSP0201 담당자 없음, 재고 미수신 메일 수신자 없음'],
        ['5', 'SSP0025 SSP Requestor PIC', 'SSP_MST_MODEL_USER_EE', 'SSP0022 요청 담당자 없음, 법인 간 PO 메일 수신자 없음'],
        ['6', 'SSP0024 SSP Master Electrode', 'SSP_MST_SHIP_MASTER_EE', 'PR_SSP_PLN_FP_SHIP_TARGET_ALL 전극 기준 없음'],
        ['7', 'SSP0020 Delegate', 'SSP_MST_DELEGATE', 'SSP0003, SSP0202 위임 승인자 없음'],
        ['8', 'SCP0033 SSP Semi Dept Day', 'SCP_MST_SHIPMENT_SEMI_DEPT_DAY', 'SCP0033 외 읽는 화면, 잡 없음'],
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
        ['8', 'LOOKUP 값(컷오프 기준 시간 등)', 'SYS0010 Lookup', 'SCM_ADM_LOOKUP_MASTER_DETAIL'],
    ]},
    {'kind': 'text', 'title': '13. 권한과 메뉴 관리 - 확인 사항', 'src': [F('admin_screens.csv'), F('tobe_rules.csv')], 'lines': [
        '메뉴 노출: 상위 메뉴까지 USE_YN Y, 사용 중 그룹 1개 이상 연결된 메뉴만 보임(CR-026)',
        '권한 판정: 사용자가 가진 그룹 권한 합집합(CR-102)',
        '버튼 노출: SCM_ADM_USER_GR_MNU_BTN_MPG_M 버튼 권한이 있을 때만(CR-070)',
        '출하 담당자 권한: 모델 담당자 SSP0014, 전극 요청 담당자 SSP0025, 위임 SSP0020 에서 관리',
        '메일, SMS 수신자: SYS0017 Mail Setup, SCM0007 SMS Setup',
    ]},
]}

content = {'key': 'SSP', 'screenNotes': SN, 'jobNotes': JN, 'tableNotes': TN, 'processOf': processOf, 'processOrder': P_ORDER,
           'chapters': [C1, C2, C3c, CT, C9, C10, C11, C12, C13]}
out = os.path.join(D, 'content', 'chapters.json')
json.dump(content, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('written', out, {p: cnt[p] for p in P_ORDER}, 'screenNotes', len(SN), 'jobNotes', len(JN), 'tableNotes', len(TN))
