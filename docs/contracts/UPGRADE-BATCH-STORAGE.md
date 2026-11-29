# 슬롯별 강화 배치 저장 v1

애드온 제안 기준은 `c13a88bdec8923fed36afdf8bfbfb6f06ade1875`다. 웹 정본은 이 문서, [실행 검증기](../../src/upgrade-batch-contract.mjs), [합성 예제](../../contracts/examples/upgrade-batch-v1-synthetic.json)다. 운영 snapshot-v1, 강화 진단 v1 및 그 SavedVariables는 기존 계약을 따른다.

## 배치 JSON

- 헤더는 `kind: "wgg-upgrade-batch"`, `schemaVersion: 1`, `diagnosticVersion: "0.5.0"`이다. `context`는 [독립 강화 진단 v1](UPGRADE-DIAGNOSTICS-V1.md)의 게임 시점 정보를 그대로 사용한다.
- `startedAt`, `completedAt`, 슬롯의 `visitedAt`, 관측의 `observedAt`은 서버 기준 정수 Unix 초다. 배치 길이는 최대 30초이며 완료 시각의 검증기 기준 미래 허용 범위는 5분이다. 수집기는 별도 단조 시계 제한을 유지한다. 저장·내보내기·재접속 시각으로 갱신하지 않는다.
- 웹 참조 검증은 현재 강화 진단 v1의 KR 시즌·패치 지원 범위를 따른다. 향후 시즌·패치 전환 시 기존 원문 마이그레이션 정책을 먼저 합의한다.
- `slots`는 `{slot, visitedAt, state, observation}` 16행이며 순서는 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17이다. 방문 시각은 순서대로 같거나 증가하고, 방문 및 비용 관측 시각은 배치 기간 안에 있어야 한다. 중단되거나 덜 방문한 배치는 저장하지 않는다.
- `costCandidate`는 진단 v1의 `costsObserved` 행이다. PvE와 현재 아이템 레벨 및 강화 가능성이 확인된 경우에 한해 관측된 다음 한 단계의 비용과 확인된 할인 근거를 기록한다. `maxRank`는 진단 v1의 동명 상태를 사용한다. 양쪽 모두 인스턴스 상태는 `unresolved`다.
- `slotUnavailable`, `notUpgradeable`, `upgradeabilityUnavailable`, `identityUnavailable`, `costContextUnavailable`, `sameLinkBefore`, `costUnavailable`, `costUnverified`는 `observation: null`이다. `slotUnavailable`은 슬롯 확인 불가이며 빈 슬롯으로 해석하지 않는다. `notUpgradeable`은 게임이 명시적으로 강화 불가를 반환했을 때만 쓴다. 제안 대비 `upgradeabilityUnavailable`을 추가해 nil 및 모호한 반환을 구별한다.
- 실제 관측한 0은 그 비용 성분의 숫자 0으로 유지한다. 문장 0과 양수 골드는 동시에 기록할 수 있다. 비용 간 합산이나 기본가, 다단계 비용, 할인 원인의 추정은 하지 않는다. 전체 슬롯을 방문했다는 사실만으로 비용 검증 또는 인스턴스 대응이 성립하지 않는다.

## 저장 및 소유권

- 프로브만 독립 SavedVariables `WowGearPathUpgradeBatchDB = { storageVersion = 1, characters = … }`를 쓴다. 운용 애드온 및 기존 진단 저장 변수와 writer를 공유하지 않는다. `characters`는 밀집 배열이며 행은 `{region, realmDisplayName, name, batchJson}`이다. `batchJson`은 검증한 원문 UTF-8 JSON을 그대로 보존한다.
- v1은 `kr`만 허용한다. 서버 표시명과 캐릭터 이름은 각각 최대 128 UTF-8 바이트이며 양끝 공백, 제어 문자 및 포맷 문자를 허용하지 않는다. 지역·서버 표시명·이름의 NFC 및 소문자 기준 조합으로 분리하고 표시명은 원문을 유지한다. 서버 slug나 아이템 ID로 대체하지 않는다.
- 명시적 저장 시 현재 캐릭터가 수집 시작 캐릭터와 같은지 및 게임 컨텍스트가 유지되는지 writer가 확인한다. 동일 캐릭터의 완료 시각이 더 늦은 완결 배치만 교체한다. 동일 원문은 변경하지 않고, 같은 시각의 다른 원문, 과거 배치, 오류는 기존 저장값을 보존한다. 새 배치가 전부 미관측이어도 저장할 수 있으며 과거 가격을 이월하지 않는다.
- 취소, 늦은 이벤트, 정리 실패 또는 캐릭터·컨텍스트 변경이 발생한 수집은 커밋하지 않는다. 게임에서 디스크에 기록되는 시점은 WoW의 SavedVariables 수명주기를 따른다.
- 최대 16캐릭터, 배치 원문당 64 KiB, 원문 합계 2 MiB다. 한도에서 다른 캐릭터를 자동 삭제하지 않는다. 향후 브라우저 파일 읽기는 10 MiB 상한을 적용하고 Lua는 데이터로만 읽는다.
- 외부 JSON에는 캐릭터 이름, 서버 표시명, 원시 링크, GUID 및 그 해시를 포함하지 않는다. 캐릭터 식별 값은 로컬 컨테이너에만 둔다. 아이템 ID 단독으로 인스턴스를 대응하지 않고 소비 추천은 인스턴스 대응과 실제 비용 검증이 승인될 때까지 비활성이다.

## 웹 로컬 열람

TASK-006-8의 기존 SavedVariables 입력에서 `WowGearPathIdentityProbe.lua`를 선택한다. 검증한 서버·캐릭터를 선택하면 16개 방문 상태, 원래 시각, 해당되는 다음 단계 비용과 화폐·재료별 할인 상태를 표시한다. 업로드나 브라우저 영속 저장 없이 탭에서 처리하고 기존 스냅샷·진단 가져오기와 독립적으로 표시한다.
