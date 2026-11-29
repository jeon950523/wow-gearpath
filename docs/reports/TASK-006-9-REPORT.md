# TASK-006-9 최소 활동 계약 검수

웹 main 기준 `90131a76d93b34c096de80d34f2d43f67cbae483`. 애드온 제안/HANDOFF `8ce03be4fdf127e570b6fddb245d0fd05cb73a64`, 활동 실측 자료 `e73bd3c4d9f80bebc1084720ab98a205876ebe3c` 기준.

- 애드온 보고에서 금고 11행, 실제 인스턴스 조회 기반 세계 보상 레벨 305 세 건, 단일 입구 11단 해금 및 9단 권장 296을 확인했다. 주간 회차·실제 수령·클리어는 미확정이다. [금고 상세 및 구렁 입구 실측](https://github.com/jeon950523/wow-gearpath-addon/blob/e73bd3c4d9f80bebc1084720ab98a205876ebe3c/docs/reports/ADDON-005-3-1-live-detail-entrance.md)
- 애드온 HANDOFF에 통합 Lua 5.1/5.4 QA 및 설치 파일 24/24 원격 일치가 기록돼 있다. 새 활동 확장의 실제 브라우저·게임 교차 테스트는 후속 작업이다. [애드온 HANDOFF](https://github.com/jeon950523/wow-gearpath-addon/blob/8ce03be4fdf127e570b6fddb245d0fd05cb73a64/HANDOFF.md)
- 웹은 합성 예제로 기존 스냅샷 유효성 및 정규화 결과 보존, 배열 한도, 빈 상태, 미관측/0/false, 프리뷰 분리 및 개인정보 키 거부를 검증했다. 전체 테스트 184개, Production 빌드, 기존 헤드리스 E2E 15개가 통과했다.

선택 확장과 별도 하위 스키마를 사용해 기존 저장·검증·추천 경로를 유지했다. 후속 ADDON-005-9 및 웹 수신 단계에서 실제 스냅샷과 관측 시각·캐릭터·중복 처리의 런타임 교차 검증을 수행한다.
