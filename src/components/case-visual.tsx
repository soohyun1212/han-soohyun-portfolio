type Visual = { heading: string; groups: { label: string; items: string[] }[] };
const visuals: Record<string,Visual> = {
 aqui: {heading:'반려동물 상태에 따른 메뉴 변화',groups:[{label:'함께 생활 중',items:['홈 · 케어로그','아카이브 · 마이']},{label:'이별 날짜 저장',items:['기존 돌봄 기록 유지','사별 후 화면으로 전환']},{label:'이별한 이후',items:['홈 · 에필로그','아카이브 · 마이']}]},
 'medi-bridge': {heading:'진료 전·중·후 이용 흐름',groups:[{label:'진료 전',items:['증상 기반 병원 추천','번역 문진표','예상 비용 안내']},{label:'진료 중',items:['진료 과정 가시화','진료 내용 번역']},{label:'진료 후',items:['복약 안내','재방문']}]},
 hanatour: {heading:'여행 상품 탐색 구조의 개선 방향',groups:[{label:'탐색 진입',items:['국내·해외 구분']},{label:'여행 목적',items:['여행 유형별 그룹','레이블 정리']},{label:'상품 탐색',items:['홈·카테고리','목적에 맞는 상품 탐색']}]},
 'jeju-emergency': {heading:'이송 판단에 필요한 정보 구조',groups:[{label:'제주 전체',items:['응급의료 현황','중증응급질환 현황']},{label:'의료기관',items:['기관 상세','인근 의료기관 비교']},{label:'데이터 신뢰',items:['출처·갱신 시각','데이터 만료 경고']}]},
 weverse: {heading:'미디어 탐색 구조 개선',groups:[{label:'기존 탐색',items:['카테고리 혼재','반복 화면 전환']},{label:'개선',items:['카테고리·게시물 통합','상세 필터']},{label:'검증',items:['동일 과업 재평가','탐색 성공률 비교']}]},
 momoa: {heading:'약속 준비부터 만남까지',groups:[{label:'약속 준비',items:['오늘 약속 체크리스트']},{label:'약속 진행',items:['약속 진행률']},{label:'만남',items:['친구 도착 현황']}]},
 'rocket-fresh': {heading:'메인화면 개선안의 핵심 기능',groups:[{label:'상품 탐색',items:['전용 카테고리 간소화','추천 카테고리']},{label:'맞춤 정보',items:['타깃별 추천 테마','실시간 리뷰']},{label:'구매 지원',items:['배송 상담 Quick Menu']}]},
 kaywon: {heading:'사용자별 정보 접근과 학교 콘텐츠',groups:[{label:'정보 탐색',items:['검색','바로가기·퀵메뉴','챗봇']},{label:'학교 소식',items:['공지·행사 정보']},{label:'학교 콘텐츠',items:['재학생 포트폴리오']}]},
};
export function CaseVisual({slug}:{slug:string}) {
 const v=visuals[slug]; if(!v)return null;
 return <figure className="case-visual"><figcaption>{v.heading}<span>기획 내용 요약</span></figcaption><div className="case-flow">{v.groups.map((g,i)=><div className="case-flow-part" key={g.label}><span className="case-flow-index">0{i+1}</span><h3>{g.label}</h3><ul>{g.items.map(item=><li key={item}>{item}</li>)}</ul>{i<v.groups.length-1&&<span className="case-flow-arrow" aria-hidden="true">→</span>}</div>)}</div>{slug==='weverse'&&<div className="case-metrics"><div><span>동일 탐색 과업 성공률</span><div className="case-metric-row"><span>1차</span><div className="case-metric-track"><i style={{width:'55%'}}/></div><strong>55%</strong></div><div className="case-metric-row"><span>2차</span><div className="case-metric-track"><i style={{width:'92%'}}/></div><strong>92%</strong></div></div><div><span>중도 포기자</span><strong className="case-big-metric">2명 → 0명</strong></div></div>}</figure>;
}
