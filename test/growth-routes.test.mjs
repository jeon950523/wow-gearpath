import assert from 'node:assert/strict';
import test from 'node:test';
import {sample} from '../src/sample.mjs';
import {diagnose} from '../src/engine.mjs';
import {buildGrowthRoutes} from '../src/engine/growth-routes.mjs';

const now=new Date('2026-11-29T03:00:00Z');
function input() {
  const snapshot=sample();
  snapshot.patch='12.1.5';
  snapshot.observedAt=now.toISOString();
  snapshot.progress={stableTier:8,observedAt:snapshot.observedAt,source:'manual'};
  for(const gear of snapshot.equipment) gear.ilvl=280;
  return snapshot;
}
const row=(routes,id)=>routes.find(item=>item.id===id);

test('미확인 강화는 공개 구렁과 금고 비교를 차단하지 않는다',()=>{
  const snapshot=input();
  const routes=buildGrowthRoutes(snapshot,diagnose(snapshot,{now,target:315}));
  assert.deepEqual(routes.map(row=>row.id),['vault','delve','upgrade','vendor','exchange','craft']);
  assert.equal(row(routes,'vault').replacement.gain,(305-280)/16);
  assert.equal(row(routes,'delve').replacement.gain,(295-280)/16);
  assert.equal(row(routes,'upgrade').costs,null);
  assert.ok(!['MAIN_HAND','OFF_HAND','TRINKET_1','TRINKET_2'].includes(row(routes,'vault').replacement.slot));
});

test('오래된 관측, 개인 완료 단계 미수집, 시즌 종료 및 장비 슬롯 누락에서 상승량을 숨긴다',()=>{
  for(const change of [
    x=>x.observedAt='2026-11-27T00:00:00Z',
    x=>x.fieldSources={progress:{stableTier:{observedAt:'2026-11-27T00:00:00Z'}}},
    x=>delete x.progress.stableTier,
    x=>x.seasonId='midnight-s1',
    x=>x.equipment.pop(),
  ]){
    const snapshot=input();change(snapshot);
    const routes=buildGrowthRoutes(snapshot,diagnose(snapshot,{now}));
    assert.equal(row(routes,'vault').replacement,null);
  }
});

test('공개 카탈로그에 비용이 있어도 소비 예산과 추천 안으로 전달하지 않는다',()=>{
  const snapshot=input();
  const result=diagnose(snapshot,{now,solo:true});
  const routes=buildGrowthRoutes(snapshot,result);
  assert.equal(result.growth.plan,null);
  assert.deepEqual(result.upgrades,[]);
  assert.ok(row(routes,'exchange').needs.includes('3개'));
  assert.ok(!Object.hasOwn(row(routes,'exchange'),'costs'));
});
