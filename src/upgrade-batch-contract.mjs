import {maxUpgradeDiagnosticBytes,parseUpgradeDiagnostic} from './upgrade-diagnostic.mjs';

export const upgradeBatchSlots=Object.freeze([1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17]);
const unobserved=new Set(['slotUnavailable','notUpgradeable','upgradeabilityUnavailable','identityUnavailable',
  'costContextUnavailable','sameLinkBefore','costUnavailable','costUnverified']);
const encoder=new TextEncoder();
const size=value=>encoder.encode(value).length;
const epoch=value=>Number.isSafeInteger(value) && value>=1 && value<=253402300799;
const exact=(value,keys)=>value!==null && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===keys.length && keys.every(key=>Object.hasOwn(value,key));
function requireBatch(ok,message) {
  if(!ok) throw new Error('강화 배치 계약 오류 · '+message);
}

export function parseUpgradeBatch(raw,{now=Date.now()}={}) {
  requireBatch(typeof raw==='string' && raw.length<=maxUpgradeDiagnosticBytes && size(raw)<=maxUpgradeDiagnosticBytes,'64 KiB 용량');
  let batch;
  try {batch=JSON.parse(raw);} catch {requireBatch(false,'JSON');}
  requireBatch(exact(batch,['kind','schemaVersion','diagnosticVersion','context','startedAt','completedAt','slots']) &&
    batch.kind==='wgg-upgrade-batch' && batch.schemaVersion===1 && batch.diagnosticVersion==='0.5.0','헤더 또는 버전');
  requireBatch(epoch(batch.startedAt) && epoch(batch.completedAt) && batch.startedAt<=batch.completedAt &&
    batch.completedAt-batch.startedAt<=30 && batch.completedAt*1000<=+now+300000,'배치 시각');
  requireBatch(batch.context!==null && Array.isArray(batch.slots) && batch.slots.length===upgradeBatchSlots.length,'컨텍스트 또는 방문 목록');
  const inBatch=at=>epoch(at) && at>=batch.startedAt && at<=batch.completedAt;
  const observations=[];
  let lastVisited=batch.startedAt;
  batch.slots.forEach((row,index)=>{
    requireBatch(exact(row,['slot','visitedAt','state','observation']) && row.slot===upgradeBatchSlots[index],'슬롯 순서');
    requireBatch(inBatch(row.visitedAt) && row.visitedAt>=lastVisited,'방문 시각');
    lastVisited=row.visitedAt;
    if(unobserved.has(row.state)){
      requireBatch(row.observation===null,'미관측 행의 비용');
      return;
    }
    const observation=row.observation;
    requireBatch((row.state==='costCandidate' || row.state==='maxRank') && observation &&
      observation.state===(row.state==='costCandidate'?'costsObserved':'maxRank') &&
      observation.pvp===false && Number.isSafeInteger(observation.itemLevel) &&
      inBatch(observation.observedAt) && (row.state!=='costCandidate' || observation.upgradeable===true),'관측 행 상태');
    observations.push({captures:1,observation});
  });
  // Reuse the exact v1 context, typed costs, ranks and provenance checks, without extending its public wire.
  parseUpgradeDiagnostic(JSON.stringify({kind:'wgg-upgrade-diagnostics',schemaVersion:1,diagnosticVersion:'0.2.0',
    context:batch.context,observationCount:observations.length,captureCount:observations.length,observations}),{now});
  return batch;
}

const identityFields=['region','realmDisplayName','name'];
const normalize=text=>text.normalize('NFC').toLowerCase();
const validName=text=>typeof text==='string' && text.length>0 && text.trim()===text &&
  size(text)<=128 && !/[\p{Cc}\p{Cf}]/u.test(text);
function validIdentity(entry){
  return entry.region==='kr' && validName(entry.realmDisplayName) && validName(entry.name);
}
const characterKey=entry=>JSON.stringify([entry.region,normalize(entry.realmDisplayName),normalize(entry.name)]);

export function validateUpgradeBatchStorage(database,options){
  requireBatch(exact(database,['storageVersion','characters']) && database.storageVersion===1 &&
    Array.isArray(database.characters) && database.characters.length<=16,'저장 컨테이너');
  const characters=new Map();
  let total=0;
  for(const entry of database.characters){
    requireBatch(exact(entry,[...identityFields,'batchJson']) && validIdentity(entry),'저장 캐릭터');
    const key=characterKey(entry);
    requireBatch(!characters.has(key),'캐릭터 중복');
    const batch=parseUpgradeBatch(entry.batchJson,options);
    total+=size(entry.batchJson);
    requireBatch(total<=2*1024*1024,'저장 총량');
    characters.set(key,{entry,batch});
  }
  return characters;
}

// The writer captures the owner at scan start and supplies the current character at the save checkpoint.
export function prepareUpgradeBatchSave(database,owner,character,raw,options){
  requireBatch(exact(character,[...identityFields,'context']) && validIdentity(character),'저장 체크포인트 캐릭터');
  requireBatch(exact(owner,identityFields) && validIdentity(owner) &&
    characterKey(owner)===characterKey(character),'수집 시작 캐릭터 불일치');
  const entries=validateUpgradeBatchStorage(database,options);
  const batch=parseUpgradeBatch(raw,options);
  requireBatch(exact(character.context,Object.keys(batch.context)) &&
    Object.keys(batch.context).every(key=>character.context[key]===batch.context[key]),'저장 체크포인트 컨텍스트');
  const key=characterKey(character);
  const previous=entries.get(key);
  if(previous?.entry.batchJson===raw) return {status:'unchanged',database};
  requireBatch(!previous || batch.completedAt>previous.batch.completedAt,'시각 역전 또는 동시각 충돌');
  requireBatch(Boolean(previous) || entries.size<16,'저장 캐릭터 수');
  const {context,...identity}=character;
  const entry={...identity,batchJson:raw};
  const next={storageVersion:1,characters:previous ?
    database.characters.map(row=>row===previous.entry?entry:row) : [...database.characters,entry]};
  validateUpgradeBatchStorage(next,options);
  return {status:'saved',database:next};
}
