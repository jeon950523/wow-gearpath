import assert from 'node:assert/strict';
import test from 'node:test';
import fixture from '../contracts/examples/activity-addon-0.4.2-generated.json' with {type:'json'};
import {parseAddon} from '../src/addon-import.mjs';
import {activityObservations} from '../src/activity-observations.mjs';
import {readSavedVariables} from '../src/saved-variables.mjs';

const options={now:Date.parse(fixture.observedAt)};
const parse=row=>parseAddon(JSON.stringify(row),options);

test('실제 Core 생성 합성 스냅샷 및 운영 Lua 내보내기에서 원래 활동 시각과 0을 유지한다',()=>{
  const activity=fixture.extensions.activity;
  assert.deepEqual(parse(fixture).extensions.activity,activity);
  const row=`{region="kr",realm="testrealm",realmDisplayName="Test Realm",name="TestHero",snapshotJson=${JSON.stringify(JSON.stringify(fixture))}}`;
  const [saved]=readSavedVariables(`WowGearPathDB={storageVersion=1,characters={${row}}}`,options);
  assert.deepEqual(JSON.parse(saved.json).extensions.activity,activity);
  assert.equal(parse(fixture).progress,null);
  assert.equal(activity.vault.activities[0].progress,0);
  assert.equal(activity.vault.activities[0].rewards.rows[0].itemLevel,305);
});

test('이전 관측 시각을 보존하고 입구별로 표시하며 동일 시각 충돌에서 이전 성공을 유지한다',()=>{
  const snapshot=structuredClone(fixture);
  const {vault,delveEntrance}=snapshot.extensions.activity;
  snapshot.extensions.activityHistory={schemaVersion:1,context:vault.context,vault:structuredClone(vault),
    delveEntrances:[{...delveEntrance,mapID:9002,observedAt:vault.observedAt}]};
  vault.activities[0].progress=1;
  const groups=activityObservations(parse(snapshot).extensions);
  assert.deepEqual(groups.map(({key,history})=>[key,history]),[['vault',true],['9002/1/2',true],['9001/1/2',false]]);
  assert.equal(groups[0].group.activities[0].progress,0);
  assert.equal(groups[1].group.observedAt,vault.observedAt);
  const historyOnly={...snapshot,extensions:{activityHistory:snapshot.extensions.activityHistory}};
  assert.equal(activityObservations(parse(historyOnly).extensions).length,2);
});

test('위조·중복·후행 시각 및 잘못된 후보를 활동 범위에서만 거부한다',()=>{
  for(const mutate of [
    a=>a.vault.observedAt='2026-11-29T13:30:21Z',
    a=>a.vault.context.specializationId++,
    a=>a.delveEntrance.context.build++,
    a=>a.delveEntrance.tiers.push(a.delveEntrance.tiers[0]),
    a=>a.vault.activities.push(a.vault.activities[0]),
    a=>a.vault.activities[0].rewards.rows[0].type=2,
    a=>a.vault.activities[0].threshold=0,
  ]){
    const row=structuredClone(fixture);
    mutate(row.extensions.activity);
    const result=parse(row);
    assert.equal(result.extensions,undefined);
    assert.equal(result.name,fixture.name);
    assert.equal(result.progress,null);
    assert.ok(result.collectionWarnings.some(w=>w.includes('활동 관측')));
  }
});
