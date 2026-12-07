## 2026-12-04 19:48 VM 멀티 프로젝트 P6 프로젝트 만들기 마법사 권장안(BATCH JOB B20261202_110738xxxxx · 개선안 20261204194526_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| W1 P6 컴포넌트 기능표, 팩 조합 위치 | 기능표, 필요 기능 초안, 팩 조합은 tools/catalog/ 에 둠. P9 에서 VibeCore/catalog 로 옮김 | 이 파일 344줄 L1 'CORE 폴더는 P9 에서 만듦'. 플랜 3.11.7-3 은 CORE/catalog/components.json 을 가리킴. P6 에서 CORE 폴더를 만들면 P9 이동 때 경로를 한 번 더 바꿈 | tools/catalog/ 파일을 VibeCore/catalog 로 바로 옮기고 참조 경로 수정 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| W2 P6 업무 유형 필요 기능 초안 위치 | 도메인 팩(P12)이 생기기 전까지 tools/catalog/business_needs.json 에 둠 | 도메인 팩은 P12 에서 만듦. P6 마법사가 업무 유형별 필요 기능을 읽을 파일이 지금 없음 | P12 도메인 팩 생성 때 팩 안으로 옮기고 business_needs.json 삭제 | 미확인 |
| W3 P6 마법사 화면 형태 | 웹뷰 패널. 값 입력과 선택은 창 안 POPUP(직접 입력 + 목록 선택) | 메모리 A-18 값 입력은 VS Code 상단 입력 상자 대신 창 안 POPUP. 정형업무 입력 POPUP(이 파일 416줄)과 같은 방식 | 마법사를 VS Code 상단 입력 상자 단계 방식으로 바꿈 | 미확인 |
| W4 P6 새 프로젝트 settings 초안 파일 이름 | .claude/settings.draft.json 으로 씀. settings.json 적용은 사람이 함 | 플랜 2절 원칙 6 실행 hook, settings 는 프로젝트마다 사람이 확정. settings.json 을 바로 쓰면 실행 hook 이 확정 전에 켜짐 | 마법사가 .claude/settings.json 을 바로 쓰게 바꿈 | 미확인 |
| W5 P6 VM 판 번호 3.0.0 시점 | 마법사 반영 항목에서 package.json version 을 3.0.0 으로 올림 | Doc/vm_multi_project/p2/REPORT.md:79 '3.0.0 은 P6 프로젝트 만들기 마법사 반영 때 올림'. 이 파일 241줄 P2 판 번호 결정 | package.json version 2.0.1 로 되돌림 | 미확인 |
| W6 P6 생성 시험 임시 폴더 | %TEMP%/vm_p6_wizard/<종류> 에 만들고 시험 뒤 지움 | 저장소 안에 시험 프로젝트를 만들면 git 상태와 VM 감시 대상에 섞임 | 시험 폴더 경로를 다른 위치로 바꾸고 %TEMP%/vm_p6_wizard 삭제 | 미확인 |
| W7 P6 시험 때 AI 제안 호출 | 빈 항목이 있을 때만 읽기 전용 1회 호출. 빈 항목이 없으면 호출하지 않고 미호출로 기록 | 메모리 11-20 AI 적용 = 판단 필요한 곳만. 매 시험 호출하면 시험 결과가 AI 응답에 따라 달라짐 | 시험마다 AI 제안 1회 호출로 바꿈 | 미확인 |
