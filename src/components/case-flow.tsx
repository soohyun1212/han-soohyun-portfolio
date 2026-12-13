import { Arrow, PortfolioIcon, type IconName } from './icons';

type FlowItem = [IconName, string];
const flows: Record<string, FlowItem[]> = {
  'aqui-ai': [['clipboard','관찰 기록'],['sparkles','AI 기록 정리'],['stethoscope','진료 참고']],
  'medi-bridge-0': [['search','병원 선택'],['stethoscope','문진·진료'],['pill','복약 안내']],
  'hanatour-0': [['compass','국내·해외'],['layers','상품 유형'],['plane','상품 탐색']],
  'jeju-emergency-1': [['document','환자 상태'],['medical','수용 조건 비교'],['ambulance','이송 병원 판단']],
  'weverse-1': [['filter','조건 선택'],['layers','결과 수 확인'],['check','필터 적용']],
  'momoa-0': [['calendarcheck','약속 진행률'],['clipboard','체크리스트'],['pin','친구 도착 현황']],
  'rocket-fresh-1': [['layers','카테고리'],['basket','추천 상품'],['search','상품 비교']],
  'kaywon-0': [['search','정보 검색'],['layout','빠른 메뉴'],['document','공지·행사 확인']],
};

export function CaseFlow({ id }: { id: string }) {
  const items = flows[id];
  if (!items) return null;
  return <ol className="case-flow" aria-label="핵심 이용 흐름">
    {items.map(([icon,label],i) => <li key={label}>
      <span className="case-flow-item"><PortfolioIcon name={icon}/><span>{label}</span></span>
      {i < items.length - 1 && <Arrow className="case-flow-arrow"/>}
    </li>)}
  </ol>;
}
