# WoW GearPath 인계

## TASK-006-10 / ADDON-005-9 활동 수신 및 재접속 보존

애드온 `f1e4400d4e730ac074977c81e87a7f90a2e88910`의 Core 생성 합성 스냅샷을 웹에서 수신했다. 재접속 이후 동일 캐릭터·컨텍스트 성공 관측의 이관은 웹 정본 `c1a61487a5b4ee4b4b6e5ee73f5099e6f6cb3fa4`의 [ACTIVITY-001](contracts/ACTIVITY-001.md) 및 스키마의 `history` 정의를 따른다. 애드온 담당은 입구 키별 보존과 일반 장비 저장 우선을 writer에 구현하고 실제 재접속으로 대조한다. [검수](reports/TASK-006-10-REPORT.md)

## TASK-006-9 / ADDON-005-9 최소 활동 관측

애드온 제안 `8ce03be4fdf127e570b6fddb245d0fd05cb73a64`에 대응하는 웹 정본은 `8376ec8d461fd188e19335af00d879c5db02a963`의 [ACTIVITY-001](contracts/ACTIVITY-001.md)과 [스키마](../contracts/activity-v1.schema.json)다. 애드온은 검증된 금고·구렁 부분만 운영 `extensions.activity`에 연결한다. 기존 진행 및 저장 소유권을 유지한다. 합성 예제와 운영 내보내기 교차 검증, 실제 요청·미요청·신원 변경 대조 후 웹 수신과 관측 표시를 진행한다. [검수](reports/TASK-006-9-REPORT.md)

## TASK-006-8 슬롯별 강화 배치 로컬 열람

애드온 브랜치 고정 커밋 `09b08c904539b35dbb688287e368bc5f9852a17e`의 v0.5.0 실제 저장 검수와 웹 합성 검증을 대조했다. 웹의 기존 SavedVariables 입력에서 `WowGearPathIdentityProbe.lua`를 선택하여 캐릭터별 관측을 읽는다. 실제 원본의 브라우저 검증은 후속으로 남아 있다. 인스턴스 미확정 비용은 관측 표시 전용이다. [작업](tasks/TASK-006-8.md) · [검수](reports/TASK-006-8-REPORT.md)

## TASK-006-7 슬롯별 강화 배치

애드온 제안 `c13a88bdec8923fed36afdf8bfbfb6f06ade1875`의 [웹 정본](contracts/UPGRADE-BATCH-STORAGE.md)은 `39907f78ddae884971a630020d11104d1a88f836`이다. 애드온 담당은 독립 프로브에서 명시적 수집과 저장을 구현하고, nil과 명시적 false 분리, 두 캐릭터 저장·reload 및 중단 후 기존 원문 보존을 검증한다. 기존 두 저장 계약을 유지한다. 인게임 강화 계산기 UI는 보류하고, `identityState: unresolved`인 비용은 소비 추천에 연결하지 않는다. [합성 예제](../contracts/examples/upgrade-batch-v1-synthetic.json) · [검수](reports/TASK-006-7-REPORT.md)

## TASK-006-6 장비 성장 경로 MVP

GearPath의 우선순위는 아이템 레벨 성장과 전문화별 장비 성능 최적화 MVP다. 공개 카탈로그는 점진적으로 확장하고, 검증된 추천 경로를 먼저 제공한다. 315는 서비스 경계이며 SIM-001/002는 실제 프로필과 결과 검증 범위에서 준비한다. 본 TASK 및 애드온 담당 영역을 유지한다. [검수](reports/TASK-006-6-REPORT.md)


## TASK-006-5 — 공통 시즌 데이터 웹 우선

공통 판매·교환·해금·보상·제작 레시피와 기본 재료는 웹 시즌 팩부터 구축한다. 시즌·패치·빌드·지역·확인일·출처·권리 범위를 기록한다. 애드온은 캐릭터별 장비·재화·전역퀘·실제 다음 강화 단계와 선택 제작 상태를 관측한다. 상인 실측은 선택이며 미수집을 판매 없음으로 해석하지 않는다. 공개 후보와 실제 판매·적격성·소비는 독립적으로 관리한다. 기존 TASK 순서와 실행·추천 승인 정책을 유지한다. [웹 검수 및 인계](reports/TASK-006-5-REPORT.md)


## 현재 인계 — TASK-006-4 상인·제작 관측 저장

애드온 ADDON-006-2-1 제안 90b574c0162b1d4da8f9afafcc725fb87e2e08a9을 기준으로 신규 저장 컨테이너와 종류별 JSON을 웹 정본 2f9d167248202ff81e98c419ac5cb867c0a59528에 처음 정의하고, 애드온 b59fa9abfea1200240e5f9668f165be694c2c7d6과 대조해 최종 정본 91da6d7706aa4d336ef0a7210a79a66d1a3c00f5로 갱신했다. [저장 정본](contracts/GROWTH-DIAGNOSTICS-STORAGE-001.md) · [상인 스키마](../contracts/merchant-diagnostics-v1.schema.json) · [제작 스키마](../contracts/craft-diagnostics-v1.schema.json) · [검수](reports/TASK-006-4-REPORT.md)

애드온 담당은 최종 SHA의 한도(상인 128 KiB, 제작 768 KiB, 잔액 288, 분류 2,048), 부분·원시 0 및 JSON wire 규칙을 serializer/validator/저장 커널에 함께 반영한 후 실제 두 캐릭터/reload/관측 항목을 검증한다. 운영·강화 저장은 그대로 두며 현재 신규 웹 가져오기·소비 추천은 연결하지 않았다. [CraftSim 참고 스키마](../contracts/craftsim-advisory-v1.schema.json)는 독립이며 현재 저장에 포함하지 않는다. [기성 애드온 활용 정책](research/ADDON-INTEGRATION-POLICY.md)을 동기화했다. 본 TASK-007 순서 유지. 아래는 기존 기록이다.

## 현재 인계 — TASK-006-2 / TASK-006-3

애드온 구현 기준 웹 정본 커밋 b6c1e09552c5ba0dcb1492a3a5dcac57761e58a7. 작업 순서는 기존 본 TASK-007을 유지한다.

- ADDON-UPGRADE-001-7은 [docs/contracts/UPGRADE-DIAGNOSTICS-V1.md](contracts/UPGRADE-DIAGNOSTICS-V1.md)와 [docs/contracts/SAVEDVARIABLES-001.md](contracts/SAVEDVARIABLES-001.md)의 독립 진단 파일·명시적 체크포인트 규칙을 사용한다.
- ADDON-004I-5는 같은 [저장 정본](contracts/SAVEDVARIABLES-001.md)의 운영 v1, legacy lastExport, 캐릭터 신원, 한도와 이전 full 보존 정책을 사용한다.
- [강화 검수](reports/TASK-006-2-REPORT.md) · [저장 파일 검수](reports/TASK-006-3-REPORT.md). 웹은 합성 파일로 확인했다. 애드온은 두 캐릭터의 실제 파일/reload, 인게임 및 패키지 검증을 진행한다. 관측 비용은 성장 계획에 입력하지 않는다. 아래 기존 기록은 역사적 상태다.

## 현재 인계 — TASK-006-1 (P0)

운영 애드온 소스로 생성한 합성 전체·기본 JSON의 웹 교차 검증과 보유 골드 단위 수정 완료. 실제 v0.4.0 사용자 파일은 미제공으로 인게임 웹 교차 승인 대기. Lua 5.1과 게임 UI 대조도 별도다. 기존 15분 TTL과 본 TASK-007 순서를 유지한다. [검수](reports/TASK-006-1-REPORT.md)

## 현재 인계 — TASK-006 통합 성장 대시보드

[웹 검수](reports/TASK-006-REPORT.md). 현재 진단으로 캐릭터·목표·활동·장비·재화를 함께 표시한다. 관측된 금고/구렁 수치만 재사용하고 완료와 초기화 확인은 보류한다. 실제 전역퀘 운영 export와 강화 NPC 가격/할인 실측을 기다린다. 아래 이전 작업 기록은 역사적 상태다.

## CONTRACT-WQ-001 완료 및 ADDON-004I 인계
[전역퀘 계약 확정 및 웹 MVP 연동 작업지시](tasks/CONTRACT-WQ-001.md). 웹 정본과 합성 fixture 교차 검증을 완료했다. 운영 내보내기는 [ADDON-004I 인계](contracts/ADDON-004H-HANDOFF.md)와 [웹 검수 결과](reports/CONTRACT-WQ-001-REPORT.md)를 따르며, 실제 애드온 export를 받은 뒤 교차 확인한다. 기존 공통 제품 로드맵 및 검증 정책 유지.

## 최우선 인계 (2026-11-26)
[제품 로드맵 및 병렬 운영](PRODUCT-ROADMAP.md)을 먼저 읽고 양쪽 최신 main/진행 브랜치/PR 및 상대 HANDOFF를 확인한다. 현재 P0는 핵심 수집·실사용 웹 MVP: ADDON-003 마무리, ADDON-004 전역퀘 안정화와 웹 계약, 실제 강화 비용/할인 관측 및 분석. SIM-001/002 준비는 독립적으로 진행 가능하나 핵심 흐름 우선. PC 앱/저장소는 PHASE 2 승인 전 생성하지 않는다. 아래 이전 작업 기록은 역사적 상태이며 현재 SHA로 재검증한다.

현재 공통 개발 정책: [외부 애드온 활용 및 수집 계층](research/ADDON-INTEGRATION-POLICY.md). 신규 작업 시작 전 확인하고 기존 외부 애드온 조사·라이선스 고지·진행 브랜치 이력을 보존한다. 신규 후보의 라이선스/소스 검증 및 실제 구현은 후속 기능별로 진행한다.

TASK-005에서 성장 목표와 슬롯별 강화 분석, 다중 재화 최적화를 추가했습니다. 일반 강화·할인 실측이 없어 운영 소비안은 보류합니다. 최신 애드온 fixture와 웹 CLI/화면을 대조했습니다. [검수](reports/TASK-005-REPORT.md) · [실측 요청](contracts/UPGRADE-OBSERVATIONS-PROPOSAL.md)

현행 기준은 TASK-004입니다. 시즌 팩과 애드온 v0.3.0 수신을 검증했고, 새 화폐 세 종의 계약을 문서화했습니다. 다음은 애드온 담당자의 003B 게임 대조와 일반 강화·구렁·금고 표의 실측 검증입니다. [검수](reports/TASK-004-REPORT.md) · [계약](contracts/ADDON-003B-HANDOFF.md)

TASK-003A는 애드온 0.2.1 상세 필드와 개별 관측 시각을 지원합니다. 웹 교차 테스트가 계약 정본을 검증합니다. Actions는 수동 실행만 지원하며 Vercel은 main 자동 배포를 유지합니다. [검수](reports/TASK-003A-REPORT.md)

TASK-003은 [공통 계약](../contracts/CHANGELOG.md), 브라우저 가져오기·삭제, 장비 충돌 비교, 필드별 수집 상태, 솔플만 추천을 추가했습니다. [검수 결과](reports/TASK-003-REPORT.md)와 [로드맵](ROADMAP.md)을 참고하세요.

한국 리테일의 장착 장비와 재화 입력을 기반으로 솔플·구렁부터 경로를 제시합니다. Next.js, React, TypeScript, Node.js와 기존 CLI·진단 엔진을 사용합니다. 배포 프로바이더는 Vercel입니다.

검색, 최근 기록, 장비/평균, 교체 후보, 315 목표, 캐릭터 프로필, 재화·열쇠·쐐기·금고 입력, 조건별 경로와 샘플을 제공합니다. Blizzard API는 공개 캐릭터/장비, 서버 목록, 아이템 미디어 경로를 사용합니다. 강화 트랙과 보유 재고는 확인 가능한 경우만 적용합니다. 애드온은 스냅샷 입력 계약을 사용하도록 설계했으며 게임 내 애드온 제작은 남아 있습니다.

공식 공지에서 한밤 2시즌과 12.1.5 맹독석 조건 및 문장 상한 해제를 확인했습니다. 세부 보상표, 강화 비용과 할인, 제작 레벨은 추가 확인이 필요합니다. 수량과 기대 이득은 검증 이후 활성화합니다.

토큰 발급 중 요청을 공유하고 인스턴스 단위 TTL 캐시로 조회를 줄입니다. 캐시를 Vercel 인스턴스 간 공유하지 않습니다. 장비 스냅샷은 마지막 로그인 시각을 보수적으로 사용합니다. 트래픽 증가 시 분산 레이트 리밋이 필요합니다.

테스트, 운영 상태, 알려진 문제와 다음 순서는 [TASK-002 보고서](reports/TASK-002-REPORT.md)에 기록합니다.

## 심크 후속 계획 (사용자 승인)
[SSOT](SSOT.md)의 SimulationCraft 통합 방향과 [로드맵](ROADMAP.md)을 따른다. TASK-004 이후 SIM-001/002는 장비/강화 기반 위에서 별도 수행한다. 심크 구현·실행은 미완료다. 기존 애드온 개발은 별도 저장소에서 진행 중이다.

## TASK-005A 인계

[3418 계약 및 v0.3.2 호환 결과](reports/TASK-005A-REPORT.md)를 확인하세요. 실제 일반 강화 비용과 할인은 ADDON-004의 현장 검증을 기다립니다. SIM-001은 기존 계획 범위에서 진행할 수 있습니다.
