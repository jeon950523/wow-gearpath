import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {parseUpgradeBatch,prepareUpgradeBatchSave,validateUpgradeBatchStorage,upgradeBatchSlots} from '../src/upgrade-batch-contract.mjs';
import {parseUpgradeDiagnostic} from '../src/upgrade-diagnostic.mjs';
import {parseAddon} from '../src/addon-import.mjs';

const raw=readFileSync(new URL('../contracts/examples/upgrade-batch-v1-synthetic.json',import.meta.url),'utf8');
const example=()=>JSON.parse(raw);
const options={now:(example().completedAt+5)*1000};
const character={region:'kr',realmDisplayName:'합성서버',name:'합성하나',context:example().context};
const {context,...owner}=character;
const encode=JSON.stringify;

test('합성 배치는 16개 정렬 슬롯, 비용 0, 별도 골드 및 미관측 null을 보존한다',()=>{
  const data=parseUpgradeBatch(raw,options);
  assert.deepEqual(data.slots.map(row=>row.slot),upgradeBatchSlots);
  assert.equal(data.slots[0].observation.currencies[0].cost,0);
  assert.equal(data.slots[0].observation.moneyCopper,12345);
  assert.equal(data.slots[1].observation,null);
  assert.throws(()=>parseUpgradeDiagnostic(raw,options));
  assert.throws(()=>parseAddon(raw,options));
  data.slots[1]={...data.slots[0],slot:2};
  assert.equal(parseUpgradeBatch(encode(data),options).slots[1].observation.itemId,data.slots[0].observation.itemId);
});

for(const [label,mutate] of [
  ['중단', x=>x.slots.pop()],['중복 슬롯',x=>x.slots[1].slot=1],
  ['미래 시각',x=>x.completedAt+=400],['35초 경과',x=>x.startedAt-=35],
  ['시각 역행',x=>x.slots[2].visitedAt=x.startedAt],['배치 밖 가격 시각',x=>x.slots[0].observation.observedAt=x.startedAt-1],
  ['다른 빌드',x=>x.slots[0].observation.build++],['미확인 PvE',x=>x.slots[0].observation.pvp=null],
  ['미확인 비용을 관측으로 제출',x=>x.slots[0].observation.currencies[0].cost=null],
  ['인스턴스 확정',x=>x.slots[0].observation.identityState='matched'],
  ['미관측 행에 가격을 유지',x=>x.slots[0].state='slotUnavailable'],
  ['추가 개인 필드',x=>x.context.guid='synthetic-private'],
]){
  test('강화 배치 거부 · '+label,()=>{const data=example();mutate(data);assert.throws(()=>parseUpgradeBatch(encode(data),options));});
}
test('명시 저장은 캐릭터별 원문 보존, 중복 무변경, 완결 미관측 교체를 검증한다',()=>{
  const empty={storageVersion:1,characters:[]};
  const first=prepareUpgradeBatchSave(empty,owner,character,raw,options);
  assert.deepEqual(empty.characters,[]);
  assert.equal(prepareUpgradeBatchSave(first.database,owner,character,raw,options).status,'unchanged');
  assert.throws(()=>prepareUpgradeBatchSave(first.database,owner,character,encode(example()),options));
  assert.throws(()=>prepareUpgradeBatchSave(first.database,owner,{...character,context:{...character.context,build:7}},raw,options));
  const otherOwner={...owner,name:'합성둘'};
  assert.throws(()=>prepareUpgradeBatchSave(first.database,owner,{...otherOwner,context},raw,options),/수집 시작 캐릭터 불일치/);
  const other=prepareUpgradeBatchSave(first.database,otherOwner,{...otherOwner,context},raw,options);
  const allUnknown=example();
  allUnknown.completedAt++;
  allUnknown.slots=allUnknown.slots.map(row=>({...row,state:'upgradeabilityUnavailable',observation:null}));
  const replaced=prepareUpgradeBatchSave(other.database,owner,character,encode(allUnknown),options);
  assert.ok(JSON.parse(replaced.database.characters[0].batchJson).slots.every(row=>row.observation===null));
  assert.equal(replaced.database.characters[1].batchJson,raw);
  assert.throws(()=>prepareUpgradeBatchSave(replaced.database,owner,character,raw,options));
  assert.throws(()=>validateUpgradeBatchStorage({...other.database,characters:[first.database.characters[0],first.database.characters[0]]},options));
});
