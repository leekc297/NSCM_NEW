p='_artifacts/_ssp0046_err_20261130/gen.py'
t=open(p,encoding='utf-8').read()
for a,c in (('__B6__','SCMP_APP EXECUTE 2건(PKG_SSP0046, DMF0002_GET_TITLESET_POPUP), SCMP_APP 시노님 2행. 권한 행은 SCM_MGR 로 실행해야 보임'),
            ('__B10__','0행'),('__B11__','DM_PLN_SHIPMENT_REQ 1833건, OVER_CNT 0 / SSP_ANL_SHIP_CONFIRM 138건, OVER_CNT 0'),('__B12__','0행')):
    assert t.count(a)==1; t=t.replace(a,c)
open(p,'w',encoding='utf-8',newline='\n').write(t)
p='Doc/verify/SSP0046/CLOUD_SEARCH_ERROR_REPRO_20261130.sql'
t=open(p,encoding='utf-8').read()
k='SET DEFINE OFF'
t=t.replace(k,'''-- [사내] ZIOUI1 2026-11-30 10:42 실측, 사용자 minyonglee1, 기간 20261130~20270124, 오류 0건
--   머리글 Pack Biz 81 85행, Cell Biz 81 85행
--   조회 Pack Biz 81 475행 3.2초, Cell Biz 81 90행 1.1초, Pack Biz 82 820행 3.9초, Cell Biz 82 20행 0.7초
'''+k,1)
open(p,'w',encoding='utf-8',newline='\n').write(t)
