import {activityObservations} from '../src/activity-observations.mjs';

const stateLabels:Record<string,string>={observed:'관측됨',empty:'조회 결과 없음',notRequested:'미요청',unobserved:'미관측',invalid:'수집 오류'};
const categoryLabels:Record<string,string>={world:'야외 / 구렁',raid:'레이드',dungeon:'던전',concession:'대체 보상',item:'아이템',currency:'화폐',quest:'퀘스트'};
const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Seoul'});
function category(types:Record<string,number|null>,code:number) {
  const name=Object.keys(types).find(key=>types[key]===code);
  return name ? categoryLabels[name] : '유형 #'+code;
}
type Reward={type:number;id:number;quantity:number|null;detailState:string;itemLevel:number|null};
type VaultRow={type:number;index:number;progress:number|null;threshold:number;rewards:{state:string;rows:Reward[]}};
type Tier={tier:number;unlocked:boolean|null;suggestedILvl:number|null};

export function ActivityObservationsPanel({extensions,now=Date.now()}:{extensions:unknown;now?:number}) {
  const observations=activityObservations(extensions);
  if (!observations.length) return null;
  return <section className="saved-variables" aria-label="금고 및 구렁 관측">
    <h3>금고 및 구렁 관측</h3>
    <p>애드온에서 관측한 값입니다. 보상 수령이나 구렁 완료를 확정하지 않으며 추천에 반영하지 않습니다.</p>
    {observations.map(({key,kind,group,history})=>{
      const resetAt=kind==='vault' && group.resetSeconds!==null ? Date.parse(group.observedAt)+group.resetSeconds*1000 : null;
      const expired=now>=Date.parse(group.observedAt)+15*60*1000 || (resetAt!==null && now>=resetAt);
      return <section key={key}>
        <h4>{kind==='vault'?'주간 금고':`구렁 입구 #${group.mapID??'미확인'} · 유형 ${group.entranceType??'미확인'} · 시즌 ${group.delvesSeason??'미확인'}`}</h4>
        <p>{stateLabels[group.state]} · {history?'이전 저장 관측':'관측'} {date.format(new Date(group.observedAt))} KST{expired?' · 지난 관측':''}</p>
        {resetAt!==null && <p>관측 기준 초기화 후보 {date.format(resetAt)} KST</p>}
        {kind==='vault' ? <ul>
          {group.activities.map((row:VaultRow)=><li key={row.type+'/'+row.index}>
            {category(group.activityTypes,row.type)} {row.index}번 · 관측 진행 {row.progress??'미확인'} / {row.threshold}
            {row.rewards.rows.length ? <ul>
              {row.rewards.rows.map((reward,index)=><li key={index}>
                보상 후보 {category(group.rewardTypes,reward.type)} #{reward.id} · 수량 {reward.quantity??'미확인'}
                {reward.itemLevel!==null ? ` · 아이템 레벨 ${reward.itemLevel}` : reward.detailState==='preview'?' · 미리보기':''}
              </li>)}
            </ul> : <div>보상 후보 {stateLabels[row.rewards.state]}</div>}
          </li>)}
        </ul> : <ul>
          {group.tiers.map((row:Tier)=><li key={row.tier}>
            {row.tier}단 · {row.unlocked===null?'해금 미확인':row.unlocked?'해금':'미해금'} · 권장 아이템 레벨 {row.suggestedILvl??'미확인'}
          </li>)}
        </ul>}
      </section>;
    })}
  </section>;
}
