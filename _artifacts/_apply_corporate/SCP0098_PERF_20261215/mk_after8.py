# 5차: 결과 피벗 769,032행 → 품목x월 값(KM, 25,246행 이하) x 라인x일 곱할 값(LD, 32,076행) 곱으로 칸 계산
import io
s = io.open('PKG_SCP0098.BODY.AFTER7.sql', encoding='utf-8', newline='').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)
TAG = '[E20261215-SCP0098KMLD]'
# 1. 변수
rep("""        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */
""", """        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */
        V_CALC_D                CLOB;   /* %s 라인 x 일 곱할 값 기준 표 D */
        V_KM_IN                 CLOB;   /* %s 월 피벗 목록 */
        V_PV_FIELD              CLOB;   /* %s 일 칸 = 월 값 x 일 곱할 값 */
        V_PV_MONTH              VARCHAR2(6 CHAR);
""" % (TAG, TAG, TAG))
# 2. 계산식 → M, D 두 조각
c0 = s.index("        V_CALC_SQL := q'~        SELECT A.KID")
c1 = s.index("             --  2026.11.27 AJS (END)~';\n", c0) + len("             --  2026.11.27 AJS (END)~';\n")
calc = s[c0:c1]
ms = calc.index("( SELECT /*+ NO_MERGE */ M.DIVISION_ID"); me = calc.index(") M   /* GT_SCP0098_DAILYCAPA_DAY.MEASURE", ms) + 1
ds = calc.index("( SELECT /*+ NO_MERGE */ L.DIVISION_ID"); de = calc.index("                        ) D\n", ds) + len("                        )")
hdr0 = calc.index("/* [E20261215-SCP0098CAPAYMD]"); hdr1 = calc.index("SELECT M.DIVISION_ID", hdr0)
hdr = calc[hdr0:hdr1].rstrip() + "\n"
new = ("        /* %s 일 칸 값 = CAST(NVL(월 CAPA, 0) x 라인 일 곱할 값 AS NUMBER(13,3)).\n"
       "         * GT_SCP0098_MEAS_CAPA 는 품목 x 월 1행(ITEM_LIST_TERM 품목 x 월 DISTINCT, SCP_MST_CAPA PK 결합),\n"
       "         * GT_SCP0098_DAILYCAPA_DAY.YYYYMMDD = SUBSTR(일, 1, 6) 이라 품목 x 일 769,032행을 펼쳐 피벗하지 않고 월 값과 일 곱할 값을 곱함 */\n" % TAG
       + "        V_CALC_SQL := q'~" + hdr + "                 " + calc[ms:me] + "~';\n\n"
       + "        V_CALC_D := q'~" + calc[ds:de] + "~';\n")
s = s[:c0] + new + s[c1:]
# 3. 피벗 목록 루프
rep("""        V_PIVOT_IN             := NULL;
        V_OEE_PIVOT            := NULL;
""", """        V_PIVOT_IN             := NULL;
        V_OEE_PIVOT            := NULL;
        V_KM_IN                := NULL;   /* %s */
        V_PV_FIELD             := NULL;
        V_PV_MONTH             := NULL;
""" % TAG)
rep("""            V_PIVOT_IN := V_PIVOT_IN
                       || CASE WHEN V_PIVOT_IN IS NULL THEN '                             ' ELSE '                           , ' END
                       || '''' || C2.YYYYMMDD || ''' AS ' || C2.YYYYMMDD || CHR(10);
""", """            V_PIVOT_IN := V_PIVOT_IN
                       || CASE WHEN V_PIVOT_IN IS NULL THEN '                             ' ELSE '                           , ' END
                       || '''' || C2.YYYYMMDD || ''' AS ' || C2.YYYYMMDD || CHR(10);

            /* %s 일은 오름차순이라 월이 바뀔 때만 월 목록에 넣음 */
            IF V_PV_MONTH IS NULL OR V_PV_MONTH != SUBSTR(C2.YYYYMMDD, 3, 6) THEN
                V_PV_MONTH := SUBSTR(C2.YYYYMMDD, 3, 6);
                V_KM_IN    := V_KM_IN
                           || CASE WHEN V_KM_IN IS NULL THEN '                             ' ELSE '                           , ' END
                           || '''' || V_PV_MONTH || ''' AS M_' || V_PV_MONTH || CHR(10);
            END IF;

            V_PV_FIELD := V_PV_FIELD
                       || '                                                  , CAST( KM.M_' || SUBSTR(C2.YYYYMMDD, 3, 6) || ' * LD.' || C2.YYYYMMDD || ' AS NUMBER(13,3) ) AS ' || C2.YYYYMMDD || CHR(10);
""" % TAG)
# 4. 결과 문장 PV
a = s.index("                || '                                      FROM ( SELECT *'              || CHR(10)\n")
b = s.index("                || '                                             ) ) ) PV' || CHR(10)\n", a) + len("                || '                                             ) ) ) PV' || CHR(10)\n")
K = ['DIVISION_ID', 'PLANT_ID', 'FACTORY_ID', 'OPERATION_ID', 'LINE_ID']
L = lambda t: "                || '" + t + "' || CHR(10)\n"
pv = ("                /* %s 769,032행 피벗 대신 KM(품목 x 월) x LD(라인 x 일) */\n" % TAG
      + L("                                      FROM ( SELECT KM.KID")
      + "                || V_PV_FIELD\n"
      + L("                                               FROM ( SELECT *")
      + L("                                                        FROM ( SELECT M.KID, " + ", ".join("M." + k for k in K) + ", M.YYYYMM, NVL(M.VALUE, 0) AS VALUE")
      + "                || '                                                                 FROM ' || V_CALC_SQL || ' M' || CHR(10)\n"
      + L("                                                                WHERE M.YYYYMM IN ( SELECT YYYYMMDD FROM GT_SCP0098_DAILYCAPA_DAY WHERE MEASURE = ''DAILY_CAPA'' ) )")
      + L("                                                       PIVOT ( MAX(VALUE) FOR YYYYMM IN (")
      + "                || V_KM_IN\n"
      + L("                                                             ) ) ) KM")
      + L("                                                  , ( SELECT *")
      + L("                                                        FROM ( SELECT " + ", ".join("D." + k for k in K) + ", D.BASIS_YYYYMMDD, D.FACTOR")
      + "                || '                                                                 FROM ' || V_CALC_D || ' D' || CHR(10)\n"
      + L("                                                                WHERE D.MEASURE = ''DAILY_CAPA'' )")
      + L("                                                       PIVOT ( MAX(FACTOR) FOR BASIS_YYYYMMDD IN (")
      + "                || V_PIVOT_IN\n"
      + L("                                                             ) ) ) LD")
      + L("                                              WHERE " + "\n                                                AND ".join("LD.%s = KM.%s" % (k, k) for k in K).replace("\n", "' || CHR(10)\n                || '") + " ) PV")
      )
s = s[:a] + pv + s[b:]
io.open('PKG_SCP0098.BODY.AFTER8.sql', 'w', encoding='utf-8', newline='').write(s)
print(len(s), s.count(TAG))
