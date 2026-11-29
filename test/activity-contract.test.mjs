import assert from 'node:assert/strict';
import test from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import activitySchema from '../contracts/activity-v1.schema.json' with {type:'json'};
import snapshotSchema from '../contracts/snapshot-v1.schema.json' with {type:'json'};
import example from '../contracts/examples/activity-v1-synthetic.json' with {type:'json'};
import snapshot from '../contracts/examples/addon-0.4.0-generated-base.json' with {type:'json'};
import {parseAddon} from '../src/addon-import.mjs';

const ajv=new Ajv2020({strict:false});
addFormats(ajv);
const validateActivity=ajv.compile(activitySchema);
const validateSnapshot=ajv.compile(snapshotSchema);
const reward=input=>input.vault.activities[0].rewards.rows[0];

test('활동 하위 계약과 기존 스냅샷·정규화 결과가 호환된다',()=>{
  const parent={...snapshot,extensions:{activity:example}};
  const options={now:Date.parse(snapshot.observedAt)};
  assert.ok(validateSnapshot(snapshot));
  assert.ok(validateSnapshot(parent),JSON.stringify(validateSnapshot.errors));
  const {extensions,...parsed}=parseAddon(JSON.stringify(parent),options);
  assert.deepEqual(extensions,{activity:example});
  assert.deepEqual(parsed,parseAddon(JSON.stringify(snapshot),options));
  assert.ok(validateActivity(example),JSON.stringify(validateActivity.errors));
  assert.ok(validateActivity({schemaVersion:1,delveEntrance:example.delveEntrance}));
  assert.ok(validateActivity({schemaVersion:1,vault:{...example.vault,state:'empty',activities:[]}}));
  assert.equal(example.vault.activities[0].progress,0);
  assert.equal(example.vault.activities[0].level,0);
  assert.equal(reward(example).itemLevel,305);
  assert.equal(example.delveEntrance.tiers[0].unlocked,false);
  assert.equal(example.delveEntrance.tiers[0].suggestedILvl,null);
});

test('활동 하위 계약은 과대 배열, 손상 상태, 프리뷰와 실제 레벨 혼합 및 금지 필드를 거부한다',()=>{
  for(const edit of [
    input=>input.vault.activities.push(...Array(32).fill(input.vault.activities[0])),
    input=>input.vault.activities[0].rewards.rows.push(...Array(16).fill(reward(input))),
    input=>input.delveEntrance.tiers.push(...Array(31).fill(input.delveEntrance.tiers[0])),
    input=>input.vault.state='notRequested',
    input=>input.delveEntrance.mapID=null,
    input=>reward(input).detailState='preview',
    input=>reward(input).previewLevel=true,
    input=>reward(input).itemDBID=42,
    input=>input.vault.context.guid='private',
    input=>input.vault.observedAt='2026-02-29T00:00:00Z',
  ]){
    const input=structuredClone(example);
    edit(input);
    assert.equal(validateActivity(input),false);
  }
});
