import { StatChart } from './stat-chart';

type Stat = {label:string; value:number; unit?:string};
type Outcome = {
  headline:string; outputs:{label:string; title:string; detail:string}[];
  takeaway:string; stats?:{title:string; values:Stat[]; note:string; noteDetails?:string[]};
};
const outcomes: Record<string,Outcome> = {
  'medi-bridge': {
    headline:'병원 선택부터 복약까지, 의료 이용 전 과정을 연결했습니다.',
    outputs:[
      {label:'8개 핵심 기능',title:'의료 지원 서비스',detail:'병원 추천 · 문진 · 진료 안내 · 번역 · 복약 지원 등'},
      {label:'서비스 구조',title:'IA 및 Flow Chart',detail:'진료 단계별 기능과 이용 순서 정의'},
      {label:'최종 산출물',title:'모바일 화면설계서',detail:'주요 기능별 화면 구성 및 동작 설계'},
    ],
    takeaway:'현장 조사로 의료 이용의 장벽을 발견하고 서비스 범위를 구체화했습니다.',
  },
  aqui:{
    headline:'사별 전 마지막 돌봄부터 이별 이후의 추억까지 이어지는 경험을 설계했습니다.',
    outputs:[
      {label:'디지털 서비스',title:'웹사이트 · 모바일 앱',detail:'서비스 소개 웹사이트와 모바일 앱 화면설계서 완성'},
      {label:'실물 연계 기획',title:'NFC 키링 · 인식표',detail:'보호자와 반려동물을 위한 디바이스 기획'},
      {label:'전시 경험',title:'참여형 아카이브',detail:'실제 보호자의 반려동물 기록을 전시장에 배치'},
    ],
    takeaway:'사별 전후 보호자의 상태에 맞춰 서비스의 기능과 역할을 정했습니다.',
  },
  hanatour:{
    headline:'프로토타입 평가에서 숙박·항공 메뉴 진입 성공 점수가 모두 95%로 상승했습니다.',
    outputs:[
      {label:'레이블 검증 인터뷰',title:'5명 전원 이해',detail:'보험 항공+호텔의 상품 구성을 정확히 예상'},
      {label:'화면 비교 설문',title:'16명 전원 선택',detail:'국내·해외 전환 영역 개선안 v.2 선택'},
      {label:'설계 산출물',title:'화면설계서',detail:'사용자 검증 결과 반영 · IA 및 운영 정의 구체화'},
    ],
    stats:{title:'1·2차 사용성 평가 · 메뉴 진입 성공 점수',values:[{label:'숙박 기존',value:50},{label:'숙박 개선',value:95},{label:'항공 기존',value:85},{label:'항공 개선',value:95}],note:'동일 참가자 5명 · 성공 정도에 따른 가중 점수 · 1차 국내숙박 평균 시간은 진입 실패자 제외',noteDetails:['평균 진입 시간','국내숙박 26초 → 5.2초','항공 10.8초 → 7초']},
    takeaway:'문제의 유형에 맞춰 평가 방법을 설계하고 개선 효과를 검증했습니다.',
  },
  'jeju-emergency':{
    headline:'환자의 수용 가능 여부를 판단할 수 있는 응급의료 상황판을 제안했습니다.',
    outputs:[
      {label:'개선 대상',title:'기존 화면 문제 5가지',detail:'정보 갱신 여부와 의료기관별 수용 조건 개선'},
      {label:'최종 산출물',title:'핵심 화면 5종',detail:'전체 현황 · 기관 상세 · 질환별 진료 · 기관 비교 · 데이터 알림'},
      {label:'검증 계획',title:'현장 검증 시나리오',detail:'구급대원 업무 흐름에 따른 사용성 평가 계획 수립'},
    ],
    takeaway:'정보의 신뢰성을 이송 판단을 위한 핵심 UX 요구사항으로 정의했습니다.',
  },
  weverse:{
    headline:'미디어 탐색 과업의 완료 인원이 3명에서 5명으로 늘었습니다.',
    outputs:[
      {label:'탐색 구조',title:'카테고리 · 게시물 통합',detail:'화면 이동과 탐색 단계 축소'},
      {label:'상세 필터',title:'선택 조건 · 결과 수 표시',detail:'필터 적용 전 콘텐츠 수를 확인하도록 설계'},
      {label:'사용성 평가',title:'중도 포기자 0명',detail:'2차 UT에서 모든 참가자가 과업 완료'},
    ],
    stats:{title:'동일 탐색 과업 · 가중 성공 점수',values:[{label:'1차 UT',value:55},{label:'2차 UT',value:90}],note:'참가자 각 5명 · 원자료 재계산: 1차 55%, 2차 90% (35%p 상승). 원본 보고서 45쪽은 92%로 기재했으나 2차 점수는 (100×3 + 75×2)÷5 = 90%입니다.'},
    takeaway:'사용자의 시선과 탐색 행동을 연결해 설계 방향을 검증했습니다.',
  },
  momoa:{
    headline:'약속 준비에 필요한 정보와 다음 행동을 한눈에 확인하도록 설계했습니다.',
    outputs:[
      {label:'서비스 소개 01',title:'약속 진행률',detail:'현재 준비 상태를 한눈에 확인'},
      {label:'서비스 소개 02',title:'오늘 약속 체크리스트',detail:'준비해야 할 항목과 다음 행동 파악'},
      {label:'서비스 소개 03',title:'친구 도착 현황',detail:'서로의 상태를 확인하며 함께 준비'},
    ],
    takeaway:'사용자의 다음 행동을 기준으로 기능의 우선순위를 설계했습니다.',
  },
  'rocket-fresh':{
    headline:'시간이 부족한 사용자가 장보기 목적에 맞춰 상품을 탐색하도록 설계했습니다.',
    outputs:[
      {label:'탐색 구조',title:'간소화한 카테고리',detail:'대분류 중심의 TO-BE IA'},
      {label:'콘텐츠 구성',title:'추천 테마 · 퀵메뉴 · 리뷰',detail:'사용자별 상품 추천과 배송 상담, 실시간 리뷰'},
      {label:'최종 산출물',title:'기기별 스토리보드',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'사용자 조사 결과를 타깃 선정과 콘텐츠 구성에 반영했습니다.',
  },
  kaywon:{
    headline:'재학생과 입시생의 방문 목적을 고려해 웹사이트를 설계했습니다.',
    outputs:[
      {label:'정보 접근성',title:'검색 · 퀵메뉴 · 챗봇',detail:'공지와 행사 정보 등 필요한 콘텐츠에 접근'},
      {label:'학교 정체성',title:'학생 작품 콘텐츠',detail:'학생 포트폴리오와 학교 소식을 활용한 정보 구성'},
      {label:'최종 산출물',title:'기기별 화면설계서',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'방문 목적에 맞춰 정보 접근성을 개선하고 학교의 특성을 보여주는 콘텐츠를 기획했습니다.',
  },
};

export function CaseOutcome({slug, result}:{slug:string; result:string}) {
  const item=outcomes[slug];
  if (!item) return <p className="case-outcome">{result}</p>;
  return <div className="outcome-editorial">
    <h3 className="outcome-headline">{item.headline}</h3>
    {item.stats && <StatChart title={item.stats.title} note={item.stats.note} noteDetails={item.stats.noteDetails} values={item.stats.values.map((stat,i)=>({...stat,accent:slug==='weverse'?i===item.stats!.values.length-1:slug==='hanatour'&&i%2===1}))}/>}
    <div className="outcome-output-list" data-count={item.outputs.length}>
      {item.outputs.map(output=><article className="outcome-output" key={output.title}>
        <span className="outcome-output-label">{output.label}</span><h4>{output.title}</h4><p>{output.detail}</p>
      </article>)}
    </div>
    {slug==='jeju-emergency' && <p className="outcome-context">데이터 갱신·만료 및 연계 중단 상황을 고려한 화면설계와 업무 시나리오 기반 검증 계획을 제안서에 담았습니다.</p>}
    {slug==='hanatour' && <p className="outcome-context">프로토타입 평가 결과를 화면설계서에 반영했습니다. 12주차 화면 연결 테스트의 실패 4건은 수정 후 재테스트에서 모두 통과했으며, 실제 운영 환경이 필요한 6건은 미검증으로 남겼습니다.</p>}
  </div>;
}

export function CaseReflection({slug,reflection}:{slug:string; reflection:string}) {
  const item=outcomes[slug];
  if(!item) return <p>{reflection}</p>;
  return <div className="reflection-editorial">
    <h3 className="reflection-takeaway">{item.takeaway}</h3>
    <div className="reflection-body"><p>{reflection}</p>
    </div>
  </div>;
}
