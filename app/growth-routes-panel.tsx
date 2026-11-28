import type {ReactNode} from 'react';
import type {buildGrowthRoutes} from '../src/engine/growth-routes.mjs';

type Routes=ReturnType<typeof buildGrowthRoutes>;
export function GrowthRoutesPanel({routes,current,target,performanceReady,slots,costText}:{
  routes:Routes;current:number|null;target:number;performanceReady:boolean;slots:Record<string,string>;
  costText:(costs?:Record<string,number|null>|null)=>ReactNode;
}) {
  return <section className="panel resources" aria-label="장비 성장 경로 비교">
    <div className="section-title"><h2>장비 성장 경로 비교</h2><span>현재 {current?.toFixed(3)??'미확인'} · 목표 {target}</span></div>
    {performanceReady && <p className="section-body">315 이상 · 전문화별 BiS와 성능은 실제 심크 결과를 확보한 뒤 비교할 수 있습니다.</p>}
    <div className="table-scroll"><table aria-label="성장 경로 우선순위">
      <thead><tr><th>경로</th><th>필요 재화·조건</th><th>성장 후보</th><th>판단 근거</th></tr></thead>
      <tbody>{routes.map(row=><tr key={row.id}>
        <th scope="row">{row.label}<small>{row.state}</small></th>
        <td>{'costs' in row && row.costs ? costText(row.costs) : 'needs' in row ? row.needs??'확인 필요':'확인 필요'}</td>
        <td>{'replacement' in row && row.replacement ?
          <>{slots[row.replacement.slot]} {row.replacement.from} → {row.replacement.to}<small>교체 시 평균 +{row.replacement.gain.toFixed(3)}</small></> :
          'gain' in row && row.gain!==null ? <>{row.slots.map(slot=>slots[slot]).join(', ')}<small>평균 +{row.gain.toFixed(3)}</small></> : '미확인'}</td>
        <td>{row.reason}</td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}
