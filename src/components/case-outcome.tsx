type Stat = {label:string; value:number; unit?:string};
type Outcome = {
  headline:string; outputs:{label:string; title:string; detail:string}[];
  takeaway:string; next?:string; stats?:{title:string; values:Stat[]; note:string};
};
const outcomes: Record<string,Outcome> = {
  'medi-bridge': {
    headline:'병원 선택부터 복약까지, 의료 이용 전 과정을 연결했습니다.',
    outputs:[
      {label:'8개 핵심 기능',title:'의료 지원 서비스',detail:'병원 추천 · 문진 · 진료 안내 · 번역 · 복약 지원 등'},
      {label:'서비스 구조',title:'IA 및 Flow Chart',detail:'진료 단계별 기능과 이용 순서 정의'},
      {label:'최종 산출물',title:'모바일 화면설계서',detail:'주요 기능별 화면 구성 및 동작 설계'},
    ],
    takeaway:'언어 장벽만 해결해서는 의료 이용의 어려움을 해소할 수 없었습니다.',
  },
  aqui:{
    headline:'돌봄 기록에서 이별 이후의 추억까지 이어지는 경험을 설계했습니다.',
    outputs:[
      {label:'디지털 서비스',title:'웹사이트 · 모바일 앱',detail:'서비스 소개 웹사이트와 모바일 앱 화면설계서 완성'},
      {label:'실물 연계 기획',title:'NFC 키링 · 인식표',detail:'보호자와 반려동물을 위한 디바이스 기획'},
      {label:'전시 경험',title:'참여형 아카이브',detail:'실제 보호자의 반려동물 기록을 전시장에 배치'},
    ],
    takeaway:'사용자에게 필요한 도움과 서비스가 책임질 수 있는 범위를 함께 고려해야 했습니다.',
  },
  hanatour:{
    headline:'숙박·항공 진입 성공률을 모두 95%로 높였습니다.',
    outputs:[
      {label:'추가 인터뷰',title:'5명 전원 이해',detail:'보험 항공+호텔의 상품 구성을 정확히 예상'},
      {label:'화면 비교 설문',title:'16명 전원 선택',detail:'국내·해외 전환 영역 개선안 v.2 선택'},
      {label:'설계 산출물',title:'화면설계서 v.0.3',detail:'추가 검증 반영 · IA 및 운영 정의 구체화'},
    ],
    stats:{title:'1·2차 사용성 평가 · 메뉴 진입 성공률',values:[{label:'숙박 기존',value:50},{label:'숙박 개선',value:95},{label:'항공 기존',value:85},{label:'항공 개선',value:95}],note:'동일 참가자 5명 · 보고서의 가중 성공 점수 기준. 평균 진입 시간: 국내숙박 26초 → 5.2초, 항공 10.8초 → 7초.'},
    takeaway:'검증하려는 문제에 따라 평가 방법을 구분해야 했습니다.',
    next:'기간한정과 결제/적립 혜택의 변경 레이블, 세그먼트의 최종 시각적 강조안은 추가 확인이 필요합니다.',
  },
  'jeju-emergency':{
    headline:'병상 수를 넘어 실제 수용 가능 여부를 판단하는 상황판을 제안했습니다.',
    outputs:[
      {label:'개선 대상',title:'기존 화면 문제 5가지',detail:'정보 갱신 여부와 의료기관별 수용 조건 개선'},
      {label:'최종 산출물',title:'핵심 화면 5종',detail:'전체 현황 · 기관 상세 · 질환별 진료 · 기관 비교 · 데이터 알림'},
      {label:'검증 계획',title:'현장 검증 시나리오',detail:'실제 구축이나 현장 검증을 완료한 단계는 아님'},
    ],
    takeaway:'응급의료 정보는 보기 쉬운 것뿐 아니라 판단 근거로 신뢰할 수 있어야 했습니다.',
    next:'갱신 지연과 데이터 만료 표시가 실제 이송 판단에 미치는 영향을 현장에서 확인할 필요가 있습니다.',
  },
  weverse:{
    headline:'동일한 미디어 탐색 과업에서 성공률을 55%에서 92%로 높였습니다.',
    outputs:[
      {label:'탐색 구조',title:'카테고리 · 게시물 통합',detail:'화면 이동과 탐색 단계 축소'},
      {label:'상세 필터',title:'선택 조건 · 결과 수 표시',detail:'필터 적용 전 콘텐츠 수를 확인하도록 설계'},
    ],
    stats:{title:'동일 탐색 과업 · 사용성 평가 성공률',values:[{label:'1차 UT',value:55},{label:'2차 UT',value:92}],note:'성공률 37%p 상승 · 중도 포기자 2명에서 0명으로 감소'},
    takeaway:'시선 이동과 수행 데이터를 함께 분석하고 동일 과업으로 개선안을 검증해야 했습니다.',
  },
  momoa:{
    headline:'기능을 한곳에 모으는 것에서 다음 행동을 알려주는 약속 관리로 전환했습니다.',
    outputs:[
      {label:'핵심 경험 01',title:'약속 진행률',detail:'현재 준비 상태를 한눈에 확인'},
      {label:'핵심 경험 02',title:'오늘 약속 체크리스트',detail:'준비해야 할 항목과 다음 행동 파악'},
      {label:'핵심 경험 03',title:'친구 도착 현황',detail:'서로의 상태를 확인하며 함께 준비'},
    ],
    takeaway:'기능의 개수보다 사용자가 필요한 시점에 필요한 정보를 제공하는 것이 중요했습니다.',
  },
  'rocket-fresh':{
    headline:'시간이 부족한 사용자가 장보기 목적에 맞춰 상품을 탐색하도록 설계했습니다.',
    outputs:[
      {label:'탐색 구조',title:'간소화한 카테고리',detail:'대분류 중심의 TO-BE IA'},
      {label:'콘텐츠 구성',title:'추천 테마 · 퀵메뉴 · 리뷰',detail:'사용자별 상품 추천과 배송 상담, 실시간 리뷰'},
      {label:'최종 산출물',title:'3개 기기별 스토리보드',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'사용자 정의는 정보 구조와 콘텐츠의 우선순위까지 이어져야 했습니다.',
  },
  kaywon:{
    headline:'재학생의 정보 탐색과 입시생의 학교 이해를 모두 고려한 화면을 설계했습니다.',
    outputs:[
      {label:'정보 접근성',title:'검색 · 퀵메뉴 · 챗봇',detail:'공지와 행사 정보 등 필요한 콘텐츠에 접근'},
      {label:'학교 정체성',title:'학생 작품 콘텐츠',detail:'학생 포트폴리오와 학교 소식을 활용한 정보 구성'},
      {label:'최종 산출물',title:'기기별 화면설계서',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'시각적인 변화보다 방문 목적과 콘텐츠의 역할을 먼저 정의해야 했습니다.',
  },
};

export function CaseOutcome({slug, result}:{slug:string; result:string}) {
  const item=outcomes[slug];
  if (!item) return <p className="case-outcome">{result}</p>;
  return <div className="outcome-editorial">
    <h3 className="outcome-headline">{item.headline}</h3>
    {item.stats && <figure className="outcome-stats">
      <figcaption>{item.stats.title}</figcaption>
      {item.stats.values.map((stat,i)=><div className="outcome-stat" key={stat.label}>
        <span>{stat.label}</span><div className="outcome-track"><div className={((i===item.stats!.values.length-1 && slug==='weverse') || (slug==='hanatour' && i%2===1))?'outcome-bar outcome-bar-accent':'outcome-bar'} style={{width:stat.value+'%'}}/></div><strong>{stat.value}{stat.unit??'%'}</strong>
      </div>)}
      <p className="outcome-stat-note">{item.stats.note}</p>
    </figure>}
    <div className="outcome-output-list" data-count={item.outputs.length}>
      {item.outputs.map(output=><article className="outcome-output" key={output.title}>
        <span className="outcome-output-label">{output.label}</span><h4>{output.title}</h4><p>{output.detail}</p>
      </article>)}
    </div>
    {slug==='jeju-emergency' && <p className="outcome-context">데이터가 만료되거나 연계가 중단되는 상황까지 고려한 제안서입니다. 실제 구축 및 현장 검증은 완료하지 않았습니다.</p>}
    {slug==='hanatour' && <p className="outcome-context">11주차 상태 보고 기준, 추가 검증과 v.0.3 반영은 완료되었으며 최종 화면설계서 작성 및 문서 논리 점검은 진행 중입니다. 실제 앱 출시 성과는 아닙니다.</p>}
  </div>;
}

const conciseReflections: Record<string,string> = {
  "aqui": "설문을 통해 장례 준비보다 일상의 돌봄을 우선했고, 수의사 인터뷰를 바탕으로 AI의 역할을 관찰 기록 정리로 제한했습니다. 보호자의 상황에 따라 기능의 우선순위와 개입 범위를 정하는 기준을 세웠습니다.",
  "medi-bridge": "현장 조사에서 의료기관 선택과 비용, 진료 절차에 대한 불확실성까지 확인했습니다. 개별 기능의 편의성보다 사용자가 다음 단계로 넘어가지 못하는 원인을 파악해 서비스 범위를 확장했습니다.",
  "hanatour": "2차 UT로 진입 속도가 개선되더라도 메뉴의 의미나 분류 체계까지 충분히 검증되지는 않았습니다. 레이블 이해는 인터뷰, 정보구조는 트리 테스트, 시각적 인지는 화면 비교 설문으로 나누고 기존 참가자와 수업 수강생을 추가 검증에서 제외했습니다. 운영·마케팅 제약과 테스트 환경의 차이도 고려해 보완 범위를 결정했습니다.",
  "jeju-emergency": "갱신 지연과 데이터 만료 상황까지 화면설계에 포함하면서 정보의 신뢰성을 UX 요구사항으로 다루었습니다.",
  "weverse": "1차 UT의 태스크 수행 데이터와 아이트래킹을 함께 분석해 메뉴 명칭뿐 아니라 탐색 구조와 필터 피드백의 문제를 확인했습니다. 동일 과업으로 개선 전후를 비교해 설계의 타당성을 검토했습니다.",
  "momoa": "약속 준비 시점별로 필요한 정보를 기준으로 기능의 우선순위를 정했습니다. 지각 관리 방식도 긍정적인 참여 경험이라는 서비스 콘셉트에 맞는지 검토했습니다.",
  "rocket-fresh": "실제 이용 행태와 설문 결과를 바탕으로 초기 타깃을 수정했습니다. 카테고리와 추천 영역을 장보기 목적과 이용 상황에 맞게 재구성했습니다.",
  "kaywon": "재학생은 필요한 정보에 접근하고 입시생은 학교의 특성을 이해할 수 있도록, 정보 탐색 기능과 학교 정체성을 전달하는 콘텐츠의 역할을 구분했습니다."
};

export function CaseReflection({slug,reflection}:{slug:string; reflection:string}) {
  const item=outcomes[slug];
  if(!item) return <p>{reflection}</p>;
  return <div className="reflection-editorial">
    <h3 className="reflection-takeaway">{item.takeaway}</h3>
    <div className="reflection-body"><p>{conciseReflections[slug]??reflection}</p>
      {item.next && <div className="reflection-next"><h4>추가 검증 과제</h4><p>{item.next}</p></div>}
    </div>
  </div>;
}
