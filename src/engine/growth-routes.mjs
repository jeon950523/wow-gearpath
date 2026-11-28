import {catalogApplies,seasonCatalog} from '../season-catalog.mjs';
import {slotWeight} from './gear-growth.mjs';

// Public reward levels only model a single compatible replacement.
export function buildGrowthRoutes(snapshot,result) {
  const {growth,equipmentFresh,gearAnalysis}=result;
  const now=Date.parse(result.generatedAt);
  const catalogCurrent=catalogApplies({...snapshot,now});
  const comparable=catalogCurrent && equipmentFresh && growth.current!==null;
  const eligibleSlots=gearAnalysis.filter(row=>!row.performance.comparisonRequired && row.decision!=='preserve');
  function replacement(level) {
    if(!comparable || level==null) return null;
    const best=eligibleSlots.reduce((candidate,row)=>row.ilvl<level &&
      (!candidate || row.ilvl<candidate.ilvl)?row:candidate,null);
    return best ? {slot:best.slot,from:best.ilvl,to:level,
      gain:(level-best.ilvl)*slotWeight(best.slot,snapshot.weaponMode)/16} : null;
  }
  const tier=seasonCatalog.delveRewards.tiers.find(row=>row.tier===snapshot.progress?.stableTier);
  const tierOrigin=snapshot.fieldSources?.progress?.stableTier??snapshot.progress;
  const tierAge=now-Date.parse(tierOrigin?.observedAt);
  const usableTier=catalogCurrent && tierAge>=0 && tierAge<=86400000 ? tier : null;
  const plan=growth.plan?.max;
  const hasActions=Boolean(plan?.actions.length);
  const planned={id:'upgrade',label:'강화',state:hasActions ? (growth.scope==='synthetic'?'예제':'검증 비용 기준'):'확인 필요',
    reason:hasActions ? '기존 성장 계획에서 단계별 비용과 보존 재화를 확인하세요.' :
      '현재 장비 인스턴스에 대조된 다음 단계 실제 비용과 할인 근거가 필요합니다.',
    costs:hasActions?plan.costs:null,gain:hasActions?plan.average-growth.current:null,slots:hasActions?[...new Set(plan.actions.map(action=>action.slot))]:[]};
  const delve={id:'delve',label:'풍요로운 구렁',state:usableTier?'조건부 후보':'단계 확인',
    reason:usableTier ? '안정 완료 입력 '+usableTier.tier+'단 기준입니다. 풍요 여부와 열쇠를 확인하세요.' :
      '안정적으로 완료할 단계를 입력하고 풍요 여부와 필요한 열쇠를 확인하세요.',
    replacement:replacement(usableTier?.bountiful),needs:'복원된 금고 열쇠 확인'};
  const vault={id:'vault',label:'위대한 금고',state:usableTier?'조건부 후보':'보상 확인',
    reason:usableTier ? '같은 단계의 공개 금고 보상 기준입니다. 이번 주 해금과 실제 선택 후보는 게임에서 확인하세요.' :
      '이번 주 활동과 실제 금고 후보를 확인하세요.',
    replacement:replacement(usableTier?.vault)};
  const informational=[
    {id:'vendor',label:'구렁 상인 구매',state:'공개 후보',reason:'회전 품목·교환 수량·구매 자격을 게임에서 확인하세요.',needs:'지하의 주화 또는 Untainted Mana-Crystals 후보'},
    {id:'exchange',label:'킨도잔 교환',state:'공개 후보',reason:'미궁 해금, 와두의 진행 조건과 선택 가능 부위를 확인하세요.',needs:'공개 안내 기준 신화 영혼 파편 3개'},
    {id:'craft',label:'주문 제작',state:'공개 후보',reason:'기본 재료를 확인하고 실제 주문 품질·수수료·장착 조건을 대조하세요.',needs:'레시피별 기본 재료와 불꽃 슬롯 확인'},
  ];
  const candidates=[delve,vault].sort((a,b)=>(b.replacement?.gain??0)-(a.replacement?.gain??0));
  return [...(hasActions?[planned,...candidates]:[...candidates,planned]),
    ...informational.map(row=>catalogCurrent?row:{...row,state:'시즌 재확인',needs:null})];
}
