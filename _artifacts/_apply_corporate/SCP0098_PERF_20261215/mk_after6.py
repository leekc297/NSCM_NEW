import io
s = io.open('PKG_SCP0098.BODY.AFTER5.sql', encoding='utf-8').read()
KK = ("( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* "
      "FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK")
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
# 1. 월 행 M 에 키 번호
rep("                               , M.YYYYMM\n                            FROM GT_SCP0098_MEAS_CAPA M\n                           WHERE EXISTS",
    "                               , M.YYYYMM\n                               , KK.KID   /* [E20261215-SCP0098PVKEY] 피벗 묶음 키 7개를 번호 1개로 */\n"
    "                            FROM GT_SCP0098_MEAS_CAPA M\n                               , " + KK + "\n"
    "                           WHERE KK.DIVISION_ID  = M.DIVISION_ID\n                             AND KK.PLANT_ID     = M.PLANT_ID\n"
    "                             AND KK.FACTORY_ID   = M.FACTORY_ID\n                             AND KK.OPERATION_ID = M.OPERATION_ID\n"
    "                             AND KK.LINE_ID      = M.LINE_ID\n                             AND KK.ITEM_ID      = M.ITEM_ID\n"
    "                             AND EXISTS")
rep("                      , M.VALUE\n                      , D.MEASURE", "                      , M.VALUE\n                      , M.KID\n                      , D.MEASURE")
rep("        V_CALC_SQL := q'~        SELECT A.DIVISION_ID\n", "        V_CALC_SQL := q'~        SELECT A.KID\n             , A.DIVISION_ID\n")
# 2. 피벗을 KID 로, 피벗 뒤 키 되붙임
old_in = ("                || '                             FROM ( SELECT *'              || CHR(10)\n"
          "                || '                                      FROM ( SELECT A.DIVISION_ID' || CHR(10)\n"
          "                || '                                                  , A.PLANT_ID' || CHR(10)\n"
          "                || '                                                  , A.FACTORY_ID' || CHR(10)\n"
          "                || '                                                  , A.OPERATION_ID' || CHR(10)\n"
          "                || '                                                  , A.LINE_ID' || CHR(10)\n"
          "                || '                                                  , A.MEASURE   AS MEASURE_UI' || CHR(10)\n"
          "                || '                                                  , A.ITEM_ID' || CHR(10)\n"
          "                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)\n")
new_in = ("                /* [E20261215-SCP0098PVKEY] 769,032행 피벗을 키 7개 대신 번호 KID 1개로 묶고, 1,942행 피벗 결과에 키를 되붙임.\n"
          "                 * MEASURE_UI 는 GT_SCP0098_DAILYCAPA_DAY.MEASURE 값('DAILY_CAPA', INSERT 2곳 상수) */\n"
          "                || '                             FROM ( SELECT KK.DIVISION_ID' || CHR(10)\n"
          "                || '                                         , KK.PLANT_ID' || CHR(10)\n"
          "                || '                                         , KK.FACTORY_ID' || CHR(10)\n"
          "                || '                                         , KK.OPERATION_ID' || CHR(10)\n"
          "                || '                                         , KK.LINE_ID' || CHR(10)\n"
          "                || '                                         , ''DAILY_CAPA'' AS MEASURE_UI' || CHR(10)\n"
          "                || '                                         , KK.ITEM_ID' || CHR(10)\n"
          "                || '                                         , PV.*' || CHR(10)\n"
          "                || '                                      FROM ( SELECT *'              || CHR(10)\n"
          "                || '                                      FROM ( SELECT A.KID' || CHR(10)\n"
          "                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)\n")
rep(old_in, new_in)
old_out = "                || '                                             ) ) ) XP'     || CHR(10)\n"
new_out = ("                || '                                             ) ) ) PV' || CHR(10)\n"
           "                || '                                         , " + KK.replace("'", "''") + "' || CHR(10)\n"
           "                || '                                     WHERE KK.KID = PV.KID ) XP' || CHR(10)\n")
rep(old_out, new_out)
io.open('PKG_SCP0098.BODY.AFTER6.sql', 'w', encoding='utf-8', newline='').write(s)
print(len(s), s.count('[E20261215-SCP0098PVKEY]'))
