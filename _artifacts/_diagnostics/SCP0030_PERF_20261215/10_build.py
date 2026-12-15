"""PKG_SCP0030 BODY TOBE 생성 + 시험 패키지 PT 생성"""
import pathlib
H=pathlib.Path(__file__).resolve().parent; rd=lambda f:open(H/f,encoding='utf-8',newline='').read()
s=rd('PKG_SCP0030.BODY.ASIS.sql')
OLD="""                                           --  2026.12.08 AJS (START)
                                           AND EXISTS (SELECT 1
                                                         FROM SCP_MST_BOD_ITEM SD
                                                        WHERE SD.ITEM_ID = SA.ITEM_ID)
                                           --  2026.12.08 AJS (END)
"""
NEW="""                                           --  2026.12.08 AJS (START)
                                           /* 2026.12.15 [E20261215-SCP0030ITEMIN] (START) BOD ITEM 품목 목록(9,267건)을 먼저 묶어 품목 마스터와 연결. 연결 작업 메모리 96MB -> 2MB, 품목 조건 조회 0.76 -> 0.64초
                                           AND EXISTS (SELECT 1
                                                         FROM SCP_MST_BOD_ITEM SD
                                                        WHERE SD.ITEM_ID = SA.ITEM_ID)
                                           */
                                           AND SA.ITEM_ID IN (SELECT SD.ITEM_ID
                                                                FROM SCP_MST_BOD_ITEM SD
                                                               WHERE ROWNUM >= 1  /* 품목 목록을 먼저 묶게 함 */
                                                               GROUP BY SD.ITEM_ID)
                                           /* 2026.12.15 [E20261215-SCP0030ITEMIN] (END) */
                                           --  2026.12.08 AJS (END)
"""
pass
assert s.count(OLD)==1, s.count(OLD)
t=s.replace(OLD,NEW); (H/'PKG_SCP0030.BODY.TOBE.sql').write_text(t,encoding='utf-8',newline='')
sp=rd('PKG_SCP0030.SPEC.ASIS.sql')
(H/'PT.SPEC.sql').write_text(sp.replace('PACKAGE PKG_SCP0030','PACKAGE PKG_SCP0030_PT',1).replace('END PKG_SCP0030;','END PKG_SCP0030_PT;'),encoding='utf-8',newline='')
(H/'PT.BODY.sql').write_text(t.replace('PACKAGE BODY PKG_SCP0030','PACKAGE BODY PKG_SCP0030_PT',1).replace('END PKG_SCP0030;','END PKG_SCP0030_PT;'),encoding='utf-8',newline='')
print('ok',s.count('\n'),t.count('\n')); print(sp[:80]); print(t[:80])
