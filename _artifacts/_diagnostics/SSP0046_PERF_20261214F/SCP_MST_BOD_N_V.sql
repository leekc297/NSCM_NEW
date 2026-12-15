SELECT /*
 * Program ID   : SCP_MST_BOD_V
 * Description  : SCP BOD
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.03.26   Kim SungGi     Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.06.08   KSG            Z01 / Z02 별도 로직 적용 제외
 * 2018.07.18   KSG            To Site가 Plant 인 경우는 DIV 조건 제거
 * 2019.02.13   YHW            [CSR ID:3907873] SSP Distribution route/BOD상 'L/T TYPE'컬럼 추가요청
 * 2020.04.17   juhlee         [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 *                               : lt_total_origin, ship_lt_total_origin 컬럼 추가 (incoterms와 관계없는 순수 물류 L/T)
 * 2020.09.01   KSG            PJ20202001  LG화학 전지. 공급 대응력 향상을 위한 SCM 관리 체계 개선 : 법인간 거래 Incoterms 동기화
 * 2021.05.03   SEO            PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - Before/After LT 추가
 * 2021.06.07   SEO            PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2)
 * 2026.07.06   ZIONEX         [PJ202650304]  NextSCM Migration
 */
/* To Site : SALES */
       B.DIVISION_ID
     , B.BOD_ID
     , S.SITE_TYPE AS BOD_TYPE
     , B.FROM_SITE
     , R.D_COUNTRY
     , R.D_PORT_CODE
     , R.A_COUNTRY
     , R.A_PORT_CODE
     , R.TO_COUNTRY
     , R.TO_CITY
     , S.VMI_YN AS HUB_SLOC
     , B.TO_SITE
     , B.INCOTERMS
     , B.ATTRIBUTE1 AS SSP_INCOTERMS /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , R.TRANSPORT_MODE
     , B.ROUTE_ID
     , B.PRIORITY
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_MON, 'N') FROM DUAL ) AS DAYS_MON  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_TUE, 'N') FROM DUAL ) AS DAYS_TUE  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_WED, 'N') FROM DUAL ) AS DAYS_WED  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_THU, 'N') FROM DUAL ) AS DAYS_THU  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_FRI, 'N') FROM DUAL ) AS DAYS_FRI  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_SAT, 'N') FROM DUAL ) AS DAYS_SAT  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_SUN, 'N') FROM DUAL ) AS DAYS_SUN  --  2026.12.08 AJS
     , NVL(B.SAFETY_STOCK, 0)           AS SAFETY_STOCK
     , NVL(R.LT_DEPARTURE_INLAND, 0)    AS LT_DEPARTURE_INLAND
     , NVL(R.LT_WAIT_SHIPPING, 0)       AS LT_WAIT_SHIPPING
     , NVL(R.LT_VOYAGE, 0)              AS LT_VOYAGE
     , NVL(R.LT_LAY_OFF_CLEARANCE, 0)   AS LT_LAY_OFF_CLEARANCE
     , NVL(R.LT_ARRIVAL_INLAND, 0)      AS LT_ARRIVAL_INLAND
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 : 재적용시 적용 LT는 확인 후 반영할 것 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(B.LT_BEFORE, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(B.LT_BEFORE, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
       END AS LT_TOTAL	/* 2021.05.03 lt_before, lt_after 추가 */
     /* 20180402 추가 항차 LeadTime */
     , NVL(CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(B.LT_BEFORE, 0)
                   /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
                   WHEN L.SEGMENT3  = 'A'            THEN 0
                   WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(B.LT_BEFORE, 0)
                   ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(B.LT_BEFORE, 0)
               END, 0) AS SHIP_LT_TOTAL		/* 2021.05.03 lt_before 추가 */
     , B.VALID_YN AS BOD_VALID_YN
     , R.VALID_YN AS ROUTE_VALID_YN
     , R.LT_TYPE
     , NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)  AS LT_TOTAL_ORIGIN
     , NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) AS SHIP_LT_TOTAL_ORIGIN
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
            WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN SSP_L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0)  + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0)  + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)  + NVL(B.LT_AFTER, 0)
            ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)  + NVL(B.LT_AFTER, 0)
       END AS LT_TOTAL_SSP		/* 2021.05.03 lt_after 추가 */
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , NVL(CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
                   WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
                   WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
                   ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
               END, 0) AS SHIP_LT_TOTAL_SSP
     , B.LT_BEFORE AS BEFORE_LT		/* 2021.05.03 추가 */
     , B.LT_AFTER AS AFTER_LT		/* 2021.05.03 추가 */
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 : 재적용시 적용 LT는 확인 후 반영할 것 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
       END AS ORG_LT_TOTAL	/* 2021.05.03 추가 */
     /* 20180402 추가 항차 LeadTime */
     , NVL(CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
                   /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
                   WHEN L.SEGMENT3  = 'A'            THEN 0
                   WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
                   ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
               END, 0) AS ORG_SHIP_LT_TOTAL	/* 2021.05.03 추가 */
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
            WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN SSP_L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0)
            WHEN SSP_L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0)
            WHEN SSP_L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
       END AS ORG_LT_TOTAL_SSP	/* 2021.05.03 추가 */
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
       END AS ADD_AFTER_LT_TOTAL	    /* 2021.05.03 추가 */
     , L.SEGMENT3						/* 2021.05.03 추가 */
     , SSP_L.SEGMENT3 AS SSP_SEGMENT3	/* 2021.05.03 추가 */
     , B.ATTRIBUTE2 AS FROM_YYYYMMDD	/* 2021.06.07 추가 */
     , B.ATTRIBUTE3 AS TO_YYYYMMDD		/* 2021.06.07 추가 */
  FROM (SELECT B.*
             , CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE4, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE4, '0')) ELSE 0 END AS LT_BEFORE	/* 2021.05.03 lt_before, 0:문자열, 1:순수한 숫자 */
             , CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE5, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE5, '0')) ELSE 0 END AS LT_AFTER		/* 2021.05.03 lt_after, 0:문자열, 1:순수한 숫자 */
          FROM SCP_MST_BOD B ) B
       INNER JOIN SCP_MST_DISTRIBUTION_ROUTE R
       ON  B.ROUTE_ID = R.ROUTE_ID
       /* AND b.valid_yn = 'Y' */
       /* AND r.valid_yn = 'Y' */
       INNER JOIN SCM_MST_SITE FS
       ON  B.DIVISION_ID = FS.DIVISION_ID
       AND B.FROM_SITE   = FS.SCM_SITE_ID
       INNER JOIN SCM_MST_SITE S
       ON  B.DIVISION_ID = S.DIVISION_ID
       AND B.TO_SITE     = S.SCM_SITE_ID
       AND S.SITE_TYPE   = 'SALES'
       LEFT OUTER JOIN (SELECT *
                        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
                        WHERE  LOOKUP_TYPE = 'INCOTERMS'
                        AND    VALID_YN    = 'Y'
                       ) L
       ON  B.INCOTERMS = L.SEGMENT1
       /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
       LEFT OUTER JOIN (SELECT *
                        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
                        WHERE  LOOKUP_TYPE = 'INCOTERMS'
                        AND    VALID_YN    = 'Y'
                       ) SSP_L
       ON  B.ATTRIBUTE1 = SSP_L.SEGMENT1
UNION
/* To Site : PLANT */
SELECT B.DIVISION_ID
     , B.BOD_ID
     , S.SITE_TYPE AS BOD_TYPE
     , B.FROM_SITE
     , R.D_COUNTRY
     , R.D_PORT_CODE
     , R.A_COUNTRY
     , R.A_PORT_CODE
     , R.TO_COUNTRY
     , R.TO_CITY
     , S.VMI_YN AS HUB_SLOC
     , B.TO_SITE
     , B.INCOTERMS
     , B.ATTRIBUTE1 AS SSP_INCOTERMS /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , R.TRANSPORT_MODE
     , B.ROUTE_ID
     , B.PRIORITY
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_MON, 'N') FROM DUAL ) AS DAYS_MON  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_TUE, 'N') FROM DUAL ) AS DAYS_TUE  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_WED, 'N') FROM DUAL ) AS DAYS_WED  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_THU, 'N') FROM DUAL ) AS DAYS_THU  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_FRI, 'N') FROM DUAL ) AS DAYS_FRI  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_SAT, 'N') FROM DUAL ) AS DAYS_SAT  --  2026.12.08 AJS
     , ( SELECT FN_SCM_SYS_NVL(R.DAYS_SUN, 'N') FROM DUAL ) AS DAYS_SUN  --  2026.12.08 AJS
     , NVL(B.SAFETY_STOCK, 0)           AS SAFETY_STOCK
     , NVL(R.LT_DEPARTURE_INLAND, 0)    AS LT_DEPARTURE_INLAND
     , NVL(R.LT_WAIT_SHIPPING, 0)       AS LT_WAIT_SHIPPING
     , NVL(R.LT_VOYAGE, 0)              AS LT_VOYAGE
     , NVL(R.LT_LAY_OFF_CLEARANCE, 0)   AS LT_LAY_OFF_CLEARANCE
     , NVL(R.LT_ARRIVAL_INLAND, 0)      AS LT_ARRIVAL_INLAND
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 : 재적용시 적용 LT는 확인 후 반영할 것 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)+ NVL(B.LT_BEFORE, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)+ NVL(B.LT_BEFORE, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_BEFORE, 0) + NVL(B.LT_AFTER, 0)
       END AS LT_TOTAL		/* 2021.05.03 lt_before, lt_after 추가 */
     /* 20180402 추가 항차 LeadTime */
     , NVL(CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(B.LT_BEFORE, 0)
                   /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
                   WHEN L.SEGMENT3  = 'A'            THEN 0
                   WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(B.LT_BEFORE, 0)
                   ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(B.LT_BEFORE, 0)
               END, 0) AS SHIP_LT_TOTAL		/* 2021.05.03 lt_before 추가 */
     , B.VALID_YN AS BOD_VALID_YN
     , R.VALID_YN AS ROUTE_VALID_YN
     , R.LT_TYPE
     , NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)  AS LT_TOTAL_ORIGIN
     , NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) AS SHIP_LT_TOTAL_ORIGIN
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
            WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN SSP_L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(B.LT_AFTER, 0)
            WHEN SSP_L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
       END AS LT_TOTAL_SSP		/* 2021.05.03 lt_after 추가 */
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , NVL(CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
                   WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
                   WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
                   ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
               END, 0) AS SHIP_LT_TOTAL_SSP
     , B.LT_BEFORE AS BEFORE_LT		/* 2021.05.03 추가 */
     , B.LT_AFTER AS AFTER_LT		/* 2021.05.03 추가 */
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 : 재적용시 적용 LT는 확인 후 반영할 것 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
            /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
            /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
       END AS ORG_LT_TOTAL	/* 2021.05.03 추가 */
     /* 20180402 추가 항차 LeadTime */
     , NVL(CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
                   /* 2018. 06. 08 Z01 / Z02 별도 로직 적용 제외 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z01' THEN 0                                -- 한국 Z01 */
                   /* WHEN fs.site_id  = 'A001' AND l.segment1 = 'Z02' THEN ISNULL(r.lt_departure_inland, 0) -- 한국 Z02 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z01' THEN ISNULL(r.lt_departure_inland, 0) -- 해외 Z01 */
                   /* WHEN fs.site_id <> 'A001' AND l.segment1 = 'Z02' THEN 0                                -- 해외 Z02 */
                   WHEN L.SEGMENT3  = 'A'            THEN 0
                   WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
                   ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
               END, 0) AS ORG_SHIP_LT_TOTAL	/* 2021.05.03 추가 */
     /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
     , CASE WHEN RTRIM(SSP_L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'A'            THEN 0
            WHEN SSP_L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN SSP_L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN SSP_L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0)
            WHEN SSP_L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0)
            WHEN SSP_L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
            ELSE                                       NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0)
       END AS ORG_LT_TOTAL_SSP	/* 2021.05.03 추가 */
     , CASE WHEN RTRIM(L.SEGMENT3) IS NULL THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'A'            THEN 0
            WHEN L.SEGMENT3  = 'B'            THEN NVL(R.LT_DEPARTURE_INLAND, 0)
            WHEN L.SEGMENT3  = 'C'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0)
            WHEN L.SEGMENT3  = 'D'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'E'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(B.LT_AFTER, 0)
            WHEN L.SEGMENT3  = 'F'            THEN NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
            ELSE                                   NVL(R.LT_DEPARTURE_INLAND, 0) + NVL(R.LT_WAIT_SHIPPING, 0) + NVL(R.LT_VOYAGE, 0) + NVL(R.LT_LAY_OFF_CLEARANCE, 0) + NVL(R.LT_ARRIVAL_INLAND, 0) + NVL(B.LT_AFTER, 0)
       END AS ADD_AFTER_LT_TOTAL	/* 2021.05.03 추가 */
     , L.SEGMENT3						/* 2021.05.03 추가 */
     , SSP_L.SEGMENT3 AS SSP_SEGMENT3	/* 2021.05.03 추가 */
     , B.ATTRIBUTE2 AS FROM_YYYYMMDD	/* 2021.06.07 추가 */
     , B.ATTRIBUTE3 AS TO_YYYYMMDD		/* 2021.06.07 추가 */
  FROM (SELECT B.*
             , CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE4, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE4, '0')) ELSE 0 END AS LT_BEFORE	/* 2021.05.03 lt_before, 0:문자열, 1:순수한 숫자 */
             , CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE5, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE5, '0')) ELSE 0 END AS LT_AFTER		/* 2021.05.03 lt_after, 0:문자열, 1:순수한 숫자 */
          FROM SCP_MST_BOD B ) B
       INNER JOIN SCP_MST_DISTRIBUTION_ROUTE R
       ON  B.ROUTE_ID = R.ROUTE_ID
       /* AND b.valid_yn = 'Y' */
       /* AND r.valid_yn = 'Y' */
       INNER JOIN SCM_MST_SITE FS
       ON  B.DIVISION_ID = FS.DIVISION_ID
       AND B.FROM_SITE   = FS.SCM_SITE_ID
       /* 2018.07.18 To Site가 Plant 인 경우는 DIV 조건 제거 */
       INNER JOIN SCM_MST_SITE S
       ON  B.TO_SITE     = S.SCM_SITE_ID
       AND S.SITE_TYPE   = 'PLANT'
       LEFT OUTER JOIN (SELECT *
                        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
                        WHERE  LOOKUP_TYPE = 'INCOTERMS'
                        AND    VALID_YN    = 'Y'
                       ) L
       ON  B.INCOTERMS = L.SEGMENT1
       /* 20200901 PJ20202001R  법인간 거래 Incoterms 동기화 */
       LEFT OUTER JOIN (SELECT *
                        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
                        WHERE  LOOKUP_TYPE = 'INCOTERMS'
                        AND    VALID_YN    = 'Y'
                       ) SSP_L
       ON  B.ATTRIBUTE1 = SSP_L.SEGMENT1