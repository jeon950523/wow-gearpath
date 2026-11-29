import {formatCopper} from './format-copper';
import currencies from '../src/data/expansions/midnight/season-2/currencies.json';

type Cost={id:number;cost:number;discounted:boolean|null};
type Observation={
  observedAt:number;itemId:number;itemLevel:number;currentRank:number;maxRank:number;
  nextRank:number|null;increment:number|null;moneyCopper:number|null;currencies:Cost[]|null;items:Cost[]|null;
};
type Row={slot:number;visitedAt:number;state:string;observation:Observation|null};

const slotNames:Record<number,string>={
  1:'머리',2:'목',3:'어깨',5:'가슴',6:'허리',7:'다리',8:'발',9:'손목',10:'손',
  11:'반지 1',12:'반지 2',13:'장신구 1',14:'장신구 2',15:'등',16:'주무기',17:'보조장비',
};
const stateNames:Record<string,string>={
  costCandidate:'다음 단계 비용 관측',maxRank:'최대 강화 단계',slotUnavailable:'슬롯 확인 불가',
  notUpgradeable:'강화 불가',upgradeabilityUnavailable:'강화 가능 여부 미확인',identityUnavailable:'장비 확인 불가',
  costContextUnavailable:'강화 조건 미확인',sameLinkBefore:'같은 링크로 선택 확인 불가',
  costUnavailable:'비용 미수집',costUnverified:'비용 미확인',
};
const time=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'medium'});
const quantity=new Intl.NumberFormat('ko-KR');
const currencyNames=new Map(currencies.filter(entry=>entry.kind==='currency').map(entry=>[entry.id,entry.label]));
const discount=(value:boolean|null)=>value===null?'할인 미확인':value?'할인 적용':'할인 없음';

export function UpgradeBatchPanel({slots,completedAt}:{slots:Row[];completedAt:number}) {
  return <section aria-label="슬롯별 강화 배치">
    <h3>슬롯별 강화 배치</h3>
    <p>수집 완료 {time.format(completedAt*1000)} KST · {slots.length}개 슬롯 방문 · 비용 후보 {slots.filter(row=>row.state==='costCandidate').length}건</p>
    <p>저장 당시의 다음 한 단계 비용입니다. 장비 인스턴스는 미확정이며, 비용은 성장 계획에 반영되지 않습니다.</p>
    <ul className="upgrade-batch-slots">
      {slots.map(({slot,state,visitedAt,observation})=><li key={slot}>
        <strong>{slotNames[slot]}</strong> · {stateNames[state]}
        <div>{observation?'관측':'방문'} {time.format((observation?.observedAt??visitedAt)*1000)} KST</div>
        {observation && <div>아이템 #{observation.itemId} · 레벨 {observation.itemLevel} · 강화 {observation.currentRank}/{observation.maxRank}
          {observation.nextRank!==null && <> → {observation.nextRank}/{observation.maxRank} (아이템 레벨 +{observation.increment})</>}
        </div>}
        {state==='costCandidate' && observation && <ul>
          <li>골드 비용 {formatCopper(observation.moneyCopper)}</li>
          {([['화폐',observation.currencies],['재료',observation.items]] as const).flatMap(([label,costs])=>
            (costs??[]).map(cost=><li key={label+cost.id}>
              {(label==='화폐' && currencyNames.get(cost.id)) || label} #{cost.id} · {quantity.format(cost.cost)} · {discount(cost.discounted)}
            </li>))}
        </ul>}
      </li>)}
    </ul>
  </section>;
}
