import { Arrow } from './icons';

const summaries = {
  aqui: {
    decision: '마지막 돌봄을 중심으로 서비스의 방향을 정했습니다.',
    contribution: '6인 팀의 기획 방향과 일정을 조율하고, 사용자 조사 결과를 기능 우선순위와 사별 전후 서비스 구조에 반영했습니다.',
    items: [
      {label:'보호자 설문',value:'64명',detail:'마지막 돌봄에 필요한 지원 파악'},
      {label:'서비스 범위',value:'사별 전후',detail:'돌봄 기록 · 추억 보존 · 이별 절차'},
      {label:'경험 설계',value:'앱 · 웹 · 전시',detail:'디지털 서비스와 참여형 아카이브 기획'},
    ],
    note:'보호자 설문과 수의사 인터뷰를 바탕으로 기획한 결과입니다.',
    link:'기획 과정 보기',target:'#process',
  },
  hanatour: {
    decision: '여행 목적에 맞춰 상품 탐색 구조를 재설계했습니다.',
    contribution: '홈·전체 메뉴의 정보구조와 레이블을 설계하고, 트리 테스트와 화면 비교 설문을 통해 개선안을 구체화했습니다.',
    items: [
      {label:'국내숙박 메뉴 진입 성공률',value:'50% → 95%',detail:'1·2차 사용성 평가',before:50,after:95},
      {label:'항공 메뉴 진입 성공률',value:'85% → 95%',detail:'1·2차 사용성 평가',before:85,after:95},
      {label:'국내·해외 전환 영역',value:'16명 전원 선택',detail:'화면 비교 설문에서 개선안 v.2 선택'},
    ],
    note:'메뉴 진입 성공률: 동일 참가자 5명의 프로토타입 사용성 평가, 보고서의 가중 성공 점수 기준.',
    link:'사용성 평가 결과 보기',target:'#result',
  },
} as const;

export function CaseHighlight({slug}:{slug:string}) {
  if (slug !== 'aqui' && slug !== 'hanatour') return null;
  const item = summaries[slug];
  return <section className="case-highlight" aria-labelledby="case-highlight-title">
    <div className="case-highlight-heading">
      <div><span className="case-highlight-kicker">PROJECT HIGHLIGHT</span><h2 id="case-highlight-title">{item.decision}</h2></div>
      <a className="case-highlight-link" href={item.target}>{item.link}<Arrow diagonal/></a>
    </div>
    <dl className="case-highlight-metrics">
      {item.items.map(metric => <div className="case-highlight-metric" key={metric.label}>
        <dt>{metric.label}</dt>
        <dd><strong className="case-highlight-value">{metric.value}</strong>
          {'before' in metric && 'after' in metric && <div className="case-highlight-bars" aria-hidden="true">
            <span><i style={{width:metric.before+'%'}}/></span><span><i style={{width:metric.after+'%'}}/></span>
          </div>}
          <span className="case-highlight-detail">{metric.detail}</span>
        </dd>
      </div>)}
    </dl>
    <p className="case-highlight-note">{item.note}</p>
    <div className="case-highlight-contribution"><h3>주요 기여</h3><p>{item.contribution}</p><a className="case-highlight-link" href="#overview">담당 업무 보기<Arrow diagonal/></a></div>
  </section>;
}
