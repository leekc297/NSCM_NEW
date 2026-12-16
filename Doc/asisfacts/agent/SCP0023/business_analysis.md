# SCP0023 Outsourcing Capacity 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0023 |
| 화면명 | Outsourcing Capacity (Designer.cs:427 this.Text) |
| 도메인 | SCP, Master |
| 대상 데이터 | SCP_MST_OUTSOURCING_CAPA 조회, 저장 |
| 저장 이력 | SCP_MST_OUTSOURCING_CAPA_H, SCM_SYS_LOG_BATCH |
| 업무 목적 | 외주 Capacity 마스터 관리. 업무 정의 원문 없음, 현업 확인 필요 |
| 범위 | 조회 1건, 저장 1건, 조회조건 Plant Site 목록 1건 |
| 범위 밖 | GetSpdTitle(.cs:158) 진입점 미연결로 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] 호출함 | Plant Site 목록 표시함 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged > SetChangedControl 이 `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] 다시 호출함 | 선택한 Division 기준 Plant Site 목록으로 바뀜 |
| 3 | Model 버튼 클릭 | BtnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음 (.cs:215) | Model 입력칸 채워짐. 팝업 화면ID 확인 필요 |
| 4 | 조회 | FindButton > FindData_Main 이 `SCP.SCP0023_GET_OUTSOURCING_CAPA` 호출함 | 시트 Outsourcing Capacity 에 결과 표시함 |
| 5 | Grid 값 수정 | SpdMain_EditChange, SpdMain_EditModeOff, SpdMain_Changed 발생함 | 서버 호출 없음. 본문 처리 확인 필요 |
| 6 | 저장 | SaveButton > SaveData 가 `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` 호출 뒤 FindData_Main 으로 `SCP.SCP0023_GET_OUTSOURCING_CAPA` 재조회함 | 저장 결과 재표시함 |

## 3. 업무 흐름도

```
[화면 로드] Form_Load
  > InitControls > SetChangedControl
  > biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]
  > clbPlantSite 목록 채움

[Division 변경] CboDivision_SelectedIndexChanged
  > SetChangedControl
  > biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]
  > clbPlantSite 목록 다시 채움

[조회] FindButton > FindData_Main
  > SCP.SCP0023_GET_OUTSOURCING_CAPA (SP SCP0023_GET_OUTSOURCING_CAPA)
  > spdMain 시트 Outsourcing Capacity 표시

[저장] SaveButton > SaveData
  > SCP.SCP0023_SAVE_OUTSOURCING_CAPA (SP SCP0023_SAVE_OUTSOURCING_CAPA)
  > FindData_Main > SCP.SCP0023_GET_OUTSOURCING_CAPA 재조회
```

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| 1 | Division 필수 표시 있음 | props.csv Division Text "Division*" (Designer.cs:302) | 필수 검증 코드 확인 필요 |
| 2 | Plant Site 목록은 Division 기준으로 받음 | SetChangedControl:326 GetCheckedListValue, code=PlantSiteByDivisionOSP | 확인함 |
| 3 | 조회 파라미터에 clbPlantSite 체크값 사용함 | FindData_Main:343, FindData_Main:344 GetCheckedListValue (CODE) | 343, 344 각 줄의 파라미터명 확인 필요 |
| 4 | txtNickName 조회 파라미터 전달 여부 | FindData_Main 추출 결과에 없음 | 확인 필요 |
| 5 | Daily Capacity 필수 표시 있음 | SCM_MST_SHEET_COLUMNS daily_capa_qty 라벨 "Daily Capacity*" | 필수 검증 위치 확인 필요 |
| 6 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData > FindData_Main | 확인함 |
| 7 | 저장은 MERGE 방식임 | SCP0023_SAVE_OUTSOURCING_CAPA MERGE:SCP_MST_OUTSOURCING_CAPA | MERGE 키 컬럼 확인 필요 |
| 8 | 저장 시 이력 남김 | EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, INSERT:SCP_MST_OUTSOURCING_CAPA_H | 이력 적재 조건 확인 필요 |
| 9 | 저장 시 배치 로그 남김 | EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:SCM_SYS_LOG_BATCH | 로그 항목 확인 필요 |
| 10 | 저장 파라미터는 구분자 문자열 분해 사용함 | REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL | 구분자, 파라미터 구성 확인 필요 |
| 11 | 조회 SP 는 임시 테이블 2개 사용함 | INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT | 피벗 기준 컬럼 확인 필요 |
| 12 | SP 분기 조건 | Fact Pack 에 SP 본문 없음 | 확인 필요 |
| 13 | 날짜, 버킷 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | SetChangedControl:328 | UP_FX_GetCommonDataList 코드 분기 | SCM_MST_SITE | 없음 |
| `SCP.SCP0023_GET_OUTSOURCING_CAPA` | FindData_Main:365 | SCP0023_GET_OUTSOURCING_CAPA | SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA | #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT (임시) |
| `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` | SaveData:296 | SCP0023_SAVE_OUTSOURCING_CAPA | 확인 필요 | SCP_MST_OUTSOURCING_CAPA (MERGE), SCP_MST_OUTSOURCING_CAPA_H, SCM_SYS_LOG_BATCH |

- SAVE 하위 호출 SP 2개: PR_SCP_MST_OUTSOURCING_CAPA_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN
- STRING_SPLIT 참조 2곳: UP_FX_GetCommonDataList, SCP0023_GET_OUTSOURCING_CAPA. Oracle 전환 대상임
- `biz:CommonData.CommonDataList` [code=SpreadTitle] 는 GetSpdTitle(.cs:158) 진입점 미연결로 표에서 뺌
- FoxQuery 미등록 호출 0건, 주석 처리 호출 0건

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid division 변형 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 13컬럼 동일함 |
| 코드 division 분기 | 없음 |
| 권한 | TB_FX_GroupMenuAuth SCP0023 13행. 그룹별 C/R/U/D 값 확인 필요 |
| 조회조건 저장값 | TB_FX_SearchCondition 26행. 이관 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | SCP0023_GET_OUTSOURCING_CAPA, SCP0023_SAVE_OUTSOURCING_CAPA 파라미터, 분기 조건 | SP 본문 미추출 |
| 2 | Fact Pack 4-2 에서 SaveButton:256 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData(.cs:296) | 파서 이름 충돌 여부 확인 필요 |
| 3 | GetSpdTitle(.cs:158) 호출 경로 | flow.csv unreached |
| 4 | EditButton(.cs:245) 동작 | 엔드포인트 없음 |
| 5 | txtNickName 조회 반영 여부 | FindData_Main 추출 결과 |
| 6 | Model 팝업 화면ID | BtnItemId_Click (.cs:215) |
| 7 | SCM_ADM_LOOKUP_MASTER_DETAIL 1행, SCM_ADM_LOOKUP_MASTER_DETAIL_H 15행 내용 | DB 메타 |
| 8 | 업무 목적 정의 | 현업 확인 필요 |
