import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import schema from '../contracts/activity-v1.schema.json' with {type:'json'};

const ajv=new Ajv2020({strict:false});
addFormats(ajv);
ajv.addSchema(schema,'gearpath-activity-v1');
const validateActivity=ajv.getSchema('gearpath-activity-v1');
const validateHistory=ajv.compile({$ref:'gearpath-activity-v1#/$defs/history'});
const limit=96*1024;
const encoder=new TextEncoder();
const identityKeys=['region','patch','seasonId','level','specializationId'];
const sameContext=(a,b)=>Object.keys(a).every(key=>a[key]===b[key]);
const groupMatches=(group,parent)=>identityKeys.every(key=>group.context[key]===parent[key]) &&
  Date.parse(group.observedAt)<=Date.parse(parent.observedAt);
const unique=values=>new Set(values).size===values.length;
const codesUnique=values=>unique(Object.values(values).filter(value=>value!==null));
const entranceKey=group=>[group.mapID,group.entranceType,group.delvesSeason].join('/');
const entranceValid=group=>unique(group.tiers.map(row=>row.tier));

function vaultValid(group){
  return codesUnique(group.activityTypes) && codesUnique(group.rewardTypes) &&
    unique(group.activities.map(row=>row.type+'/'+row.index)) &&
    group.activities.every(row=>(row.threshold!==0 || row.type===group.activityTypes.concession) &&
      row.rewards.rows.every(reward=>!['observed','preview'].includes(reward.detailState) || reward.type===group.rewardTypes.item));
}

// Keep only these typed extensions. Activity errors never invalidate the equipment snapshot.
export function readActivityExtensions(snapshot,warnings){
  const activity=snapshot.extensions?.activity;
  const activityHistory=snapshot.extensions?.activityHistory;
  if(activity===undefined && activityHistory===undefined) return {};
  const warn=()=>warnings.push('잘못되거나 지원하지 않는 활동 관측 일부를 제외했습니다.');
  if(encoder.encode(JSON.stringify({activity,activityHistory})).length>limit){
    warn();
    return {};
  }
  let excluded=false;
  const extensions={};
  if(activity!==undefined){
    if(!validateActivity(activity) ||
      (activity.vault && (!groupMatches(activity.vault,snapshot) || !vaultValid(activity.vault))) ||
      (activity.delveEntrance && (!groupMatches(activity.delveEntrance,snapshot) || !entranceValid(activity.delveEntrance))) ||
      (activity.vault && activity.delveEntrance && !sameContext(activity.vault.context,activity.delveEntrance.context))) excluded=true;
    else extensions.activity=activity;
  }
  if(activityHistory!==undefined){
    const current=extensions.activity?.vault??extensions.activity?.delveEntrance;
    if(!validateHistory(activityHistory) ||
      (current && !sameContext(current.context,activityHistory.context)) ||
      !unique(activityHistory.delveEntrances.map(entranceKey)) ||
      !activityHistory.delveEntrances.every(group=>groupMatches(group,snapshot) &&
        sameContext(activityHistory.context,group.context) && entranceValid(group)) ||
      (activityHistory.vault && (!groupMatches(activityHistory.vault,snapshot) ||
        !sameContext(activityHistory.context,activityHistory.vault.context) || !vaultValid(activityHistory.vault)))) excluded=true;
    else extensions.activityHistory=activityHistory;
  }
  if(excluded) warn();
  return Object.keys(extensions).length ? {extensions} : {};
}

const success=group=>['observed','empty'].includes(group.state);

export function activityObservations(extensions){
  const {activity,activityHistory}=extensions??{};
  const groups=new Map();
  function add(key,kind,group,history){
    if(!group) return;
    const previous=groups.get(key);
    if(previous && (!success(group) || group.observedAt<=previous.group.observedAt)) return;
    groups.set(key,{key,kind,group,history});
  }
  add('vault','vault',activityHistory?.vault,true);
  for(const group of activityHistory?.delveEntrances??[]) add(entranceKey(group),'delve',group,true);
  add('vault','vault',activity?.vault,false);
  if(activity?.delveEntrance) add(entranceKey(activity.delveEntrance),'delve',activity.delveEntrance,false);
  return [...groups.values()];
}
