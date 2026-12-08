import type { EvidenceStage, Evidence } from './process-evidence';
import { withBasePath } from '@/lib/site-path';

type Stat = {label:string; value:number; unit?:string};
type Outcome = {
  headline:string; outputs:{label:string; title:string; detail:string}[];
  takeaway:string; next?:string; stats?:{title:string; values:Stat[]; note:string}; preview?:boolean;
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
    preview:true,
  },
  aqui:{
    headline:'돌봄 기록에서 이별 이후의 추억까지 이어지는 경험을 설계했습니다.',
    outputs:[
      {label:'디지털 서비스',title:'웹사이트 · 모바일 앱',detail:'사별 전후 앱 기능을 스토리텔링과 프로토타입으로 전달'},
      {label:'실물 연계 기획',title:'NFC 키링 · 인식표',detail:'보호자와 반려동물을 위한 디바이스 기획'},
      {label:'전시 경험',title:'참여형 아카이브',detail:'실제 보호자의 반려동물 기록을 전시장에 배치'},
    ],
    takeaway:'사용자에게 필요한 도움과 서비스가 책임질 수 있는 범위를 함께 고려해야 했습니다.',
    preview:true,
  },
  hanatour:{
    headline:'탐색 구조를 개선한 뒤에도 메뉴의 의미를 전달하는 과제가 남았습니다.',
    outputs:[
      {label:'정보 구조',title:'홈 · 카테고리 IA',detail:'국내외와 여행 유형별 분류 체계 재설계'},
      {label:'검증',title:'2차 사용성 평가',detail:'태스크 타임과 성공률 비교 및 사후 인터뷰'},
    ],
    stats:{title:'사후 인터뷰 · 메뉴 이해도',values:[{label:'해외 메뉴',value:80},{label:'안심 메뉴',value:40},{label:'두 메뉴의 차이',value:30}],note:'사후 인터뷰에서 확인한 이해도입니다. 태스크 성공률과는 다른 지표입니다.'},
    takeaway:'빠르게 찾을 수 있는 메뉴와 의미가 명확한 메뉴는 별도로 검증해야 했습니다.',
    next:'유사 메뉴의 의미와 제공 상품 범위를 설명하는 레이블을 추가 검증할 필요가 있습니다.',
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
    preview:true,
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
    preview:true,
  },
  'rocket-fresh':{
    headline:'시간이 부족한 사용자가 장보기 목적에 맞춰 상품을 탐색하도록 설계했습니다.',
    outputs:[
      {label:'탐색 구조',title:'간소화한 카테고리',detail:'대분류 중심의 TO-BE IA'},
      {label:'콘텐츠 구성',title:'추천 테마 · 퀵메뉴 · 리뷰',detail:'사용자별 상품 추천과 배송 상담, 실시간 리뷰'},
      {label:'최종 산출물',title:'3개 기기별 스토리보드',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'사용자 정의는 정보 구조와 콘텐츠의 우선순위까지 이어져야 했습니다.',
    preview:true,
  },
  kaywon:{
    headline:'재학생의 정보 탐색과 입시생의 학교 이해를 모두 고려한 화면을 설계했습니다.',
    outputs:[
      {label:'정보 접근성',title:'검색 · 퀵메뉴 · 챗봇',detail:'공지와 행사 정보 등 필요한 콘텐츠에 접근'},
      {label:'학교 정체성',title:'학생 작품 콘텐츠',detail:'학생 포트폴리오와 학교 소식을 활용한 정보 구성'},
      {label:'최종 산출물',title:'기기별 화면설계서',detail:'PC · 태블릿 · 모바일'},
    ],
    takeaway:'시각적인 변화보다 방문 목적과 콘텐츠의 역할을 먼저 정의해야 했습니다.',
    preview:true,
  },
};

function lastEvidence(evidence: EvidenceStage[]): Evidence | undefined {
  const last = evidence[evidence.length - 1];
  return Array.isArray(last) ? last[last.length - 1] : last ?? undefined;
}

export function CaseOutcome({slug, result, evidence}:{slug:string; result:string; evidence:EvidenceStage[]}) {
  const item=outcomes[slug];
  if (!item) return <p className="case-outcome">{result}</p>;
  const preview=item.preview ? lastEvidence(evidence) : undefined;
  return <div className="outcome-editorial">
    <h3 className="outcome-headline">{item.headline}</h3>
    {item.stats && <figure className="outcome-stats">
      <figcaption>{item.stats.title}</figcaption>
      {item.stats.values.map((stat,i)=><div className="outcome-stat" key={stat.label}>
        <span>{stat.label}</span><div className="outcome-track"><div className={i===item.stats!.values.length-1 && slug==='weverse'?'outcome-bar outcome-bar-accent':'outcome-bar'} style={{width:stat.value+'%'}}/></div><strong>{stat.value}{stat.unit??'%'}</strong>
      </div>)}
      <p className="outcome-stat-note">{item.stats.note}</p>
    </figure>}
    <div className="outcome-output-list" data-count={item.outputs.length}>
      {item.outputs.map(output=><article className="outcome-output" key={output.title}>
        <span className="outcome-output-label">{output.label}</span><h4>{output.title}</h4><p>{output.detail}</p>
      </article>)}
    </div>
    <p className="outcome-context">{result}</p>
    {preview && <figure className="outcome-preview">
      <a href={preview.source==='web'?preview.document:withBasePath(preview.document)+'#page='+preview.page} target="_blank" rel="noreferrer">
        <img src={withBasePath(preview.image)} width={preview.width} height={preview.height} loading="lazy" decoding="async" alt={preview.heading??'최종 기획 산출물'}/>
      </a>
      <figcaption><span>{preview.heading??'최종 기획 산출물'}</span><a href={preview.source==='web'?preview.document:withBasePath(preview.document)+'#page='+preview.page} target="_blank" rel="noreferrer">원본 보기 ↗</a></figcaption>
    </figure>}
  </div>;
}

export function CaseReflection({slug,reflection}:{slug:string; reflection:string}) {
  const item=outcomes[slug];
  if(!item) return <p>{reflection}</p>;
  return <div className="reflection-editorial">
    <h3 className="reflection-takeaway">{item.takeaway}</h3>
    <div className="reflection-body"><p>{reflection}</p>
      {item.next && <div className="reflection-next"><h4>추가 검증 과제</h4><p>{item.next}</p></div>}
    </div>
  </div>;
}
