'use client';
import { Fragment, useRef, useState } from 'react';
import { withBasePath } from '@/lib/site-path';

export type Evidence = { image: string; document: string; page: number; width: number; height: number; heading?: string; source?: 'web' };
export type EvidenceStage = Evidence | Evidence[] | null;
export type EvidenceManifest = Record<string, EvidenceStage[]>;


// Art direction follows the reviewed evidence headings, rather than alternating
// every slide mechanically. Dense IA and final screen specifications stay full width.
const editorial: Record<string, {side:number[]; pair:number[]; emphasis:string[][]}> = {
  aqui:{side:[1],pair:[],emphasis:[['보호자 64명','일상 기록과 돌봄'],['AI는 보호자가 입력한 사실만 정리','최근 7일 기록'],['사별 전','사별 후','스토리텔링과 프로토타입'],['참여형 아카이브','사진, 이름, 함께한 시간과 전하고 싶은 한마디']]},
  'medi-bridge':{side:[0,1],pair:[],emphasis:[['국제진료센터','실제 진료 환경과 이용 절차'],['병원 방문 전후의 안내'],['8개 핵심 기능'],['IA와 Flow Chart','상세 화면설계서']]},
  hanatour:{side:[0],pair:[],emphasis:[['2030을 핵심 타깃'],['국내숙박 진입 성공률 50%','항공 진입 성공률 85%'],['국내·해외를 먼저 구분','항공권 단독 예약'],['모두 95%','26초에서 5.2초','10.8초에서 7초'],['전원이 정확히 예상','응답자 16명 전원'],['결제/적립 혜택','화면설계서 v.0.3']]},
  'jeju-emergency':{side:[],pair:[],emphasis:[['실제 수용 가능 여부'],['구급대원을 핵심 사용자'],['데이터 출처와 갱신·만료 시각','확인 필요'],['핵심 화면']]},
  weverse:{side:[],pair:[2],emphasis:[['사용성 평가(UT)와 아이트래킹'],['태스크 성공률은 55%','여러 탭을 반복해서 확인'],['카테고리와 게시물 결과를 한 화면','필터 적용 전 콘텐츠 수'],['55%에서 92%','2명에서 0명']]},
  momoa:{side:[],pair:[],emphasis:[['정보가 여러 플랫폼에 흩어져'],['20대 대학생과 사회초년생','일정과 준비물의 통합 관리'],['하나의 약속을 중심'],['약속 진행률, 오늘 약속 체크리스트, 친구 도착 현황']]},
  'rocket-fresh':{side:[],pair:[1],emphasis:[['자녀가 있는 4060 직장인'],['78명의 온라인 설문','상품 비교의 어려움'],['대분류 중심','이용 목적에 맞는 추천 테마'],['PC, 태블릿, 모바일']]},
  kaywon:{side:[0],pair:[3],emphasis:[['재학생','입시생'],['정보 탐색의 어려움'],['재학생 작품 콘텐츠'],['이용 환경에 맞춰']]},
};

function Emphasis({text, phrases}:{text:string;phrases:string[]}) {
  const ranges=phrases.map(s=>({s,start:text.indexOf(s)})).filter(x=>x.start>=0).sort((a,b)=>a.start-b.start);
  let cursor=0;
  const chunks=ranges.flatMap(({s,start})=>{
    if(start<cursor) return [];
    const prefix=text.slice(cursor,start);cursor=start+s.length;
    return [<Fragment key={start}>{prefix}<strong>{s}</strong></Fragment>];
  });
  return <>{chunks}{text.slice(cursor)}</>;
}

const medicalJourney = [
  {label:'진료 전', functions:['증상 기반 병원 추천','번역 문진표 작성','예상 비용 안내']},
  {label:'진료 중', functions:['내 진료 일정 확인','진료 과정 가시화','번역하기']},
  {label:'진료 후', functions:['진료 내용 번역본 확인','QR 복약 안내']},
];

function MedicalJourney({source}:{source?:string}) {
  return <figure className="medical-journey" aria-label="진료 전후의 핵심 기능 8가지">
    <figcaption className="medical-journey-heading"><span>진료 전후의 핵심 기능 8가지</span>{source && <a href={source} target="_blank" rel="noreferrer">원본 ↗</a>}</figcaption>
    <div className="medical-journey-grid">
      {medicalJourney.map((stage,i)=><div className="medical-journey-stage" key={stage.label}>
        <h4><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{stage.label}</h4>
        <ul>{stage.functions.map(name=><li key={name}>{name}</li>)}</ul>
      </div>)}
    </div>
  </figure>;
}

function CareSurvey() {
  return <figure className="process-survey" aria-label="보호자 64명 대상 설문 결과">
    <figcaption>보호자 64명 대상 설문조사</figcaption>
    {[{label:'집에서 할 수 있는 돌봄 방법',value:65.6},{label:'장례 절차 및 업체 정보',value:12.5}].map((item,i)=><div className="process-survey-row" key={item.label}>
      <span>{item.label}</span><div className="process-survey-track"><span style={{width:item.value+'%'}} className={i===0?'process-survey-accent':''}/></div><strong>{item.value}%</strong>
    </div>)}
  </figure>;
}

export function ProcessEvidence({ slug = '', steps, evidence, gallery = [] }: { slug?: string; steps: { title: string; body: string }[]; evidence: EvidenceStage[]; gallery?: Evidence[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const groups = steps.map((_, i) => {
    const stage = evidence[i];
    return (Array.isArray(stage) ? stage : stage ? [stage] : []).filter(item => !failed.includes(item.image));
  });
  const standalone = [...gallery].sort((a,b) => a.page - b.page).filter(item => !failed.includes(item.image));
  const all = [...groups.flatMap((items,i)=>slug==='medi-bridge' && i===2 ? [] : items), ...standalone];
  const sourceUrl = (item: Evidence) => item.source === 'web' ? item.document : withBasePath(item.document) + '#page=' + item.page;
  const sourceLabel = (item: Evidence) => item.source === 'web' ? '웹사이트 캡처' : 'PDF ' + item.page + '쪽';
  const active = selected ? all.findIndex(item => item.image === selected.image) : -1;
  function move(delta: number) {
    const next = all[active + delta];
    if (next) setSelected(next);
  }
  function show(item: Evidence, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(item);
    dialog.current?.showModal();
  }
  return <>
    <div className="evidence-process">
      {steps.map((step, i) => {
        const items = groups[i];
        const medical = slug==='medi-bridge' && i===2;
        const art=editorial[slug];
        const layout=items.length===1 && art?.side.includes(i) ? 'side' : items.length===2 && art?.pair.includes(i) ? 'pair' : 'full';
        const survey=slug==='aqui' && i===0;
        const body=survey ? '사별 이전부터 겪는 불안과 돌봄 부담에 주목해 일상 기록과 돌봄을 서비스의 시작점으로 삼았습니다.' : step.body;
        return <article className="evidence-step" data-layout={layout} key={step.title}>
          <div className="evidence-step-copy">
            
            <h3>{step.title}</h3>
            {survey && <CareSurvey/>}
            <p><Emphasis text={body} phrases={art?.emphasis[i]??[]}/></p>
          </div>
          {medical && <MedicalJourney source={items[0] ? sourceUrl(items[0]) : undefined}/>}
          {!medical && items.length > 0 && <div className="evidence-gallery" data-count={items.length}>
            {items.map((item, j) => <figure className="evidence-figure" key={item.image}>
              <button className="evidence-image-button" type="button" aria-label={step.title + ' 자료 ' + (j + 1) + ' 확대 보기'} onClick={e => show(item, e.currentTarget)}>
                <img src={withBasePath(item.image)} width={item.width} height={item.height} alt={(item.heading || step.title) + ' · ' + sourceLabel(item)} loading="lazy" decoding="async" onError={() => setFailed(old => [...old, item.image])}/>
                <span className="evidence-expand" aria-hidden="true">＋</span>
              </button>
              <figcaption><span>{item.heading || step.title} · {sourceLabel(item)}</span><a href={sourceUrl(item)} target="_blank" rel="noreferrer">{item.source === 'web' ? '웹사이트 보기' : '원본'} ↗</a></figcaption>
            </figure>)}
          </div>}
        </article>;
      })}
    </div>
    {standalone.length > 0 && <section className="source-gallery" aria-label="원본 프로젝트 자료">
      <div className="source-gallery-heading"><span className="evidence-step-number">PROJECT MATERIALS</span><h3>원본 기획 자료</h3><p>기획서 및 화면설계서의 일부 페이지를 원본 순서대로 확인할 수 있습니다.</p></div>
      <div className="source-gallery-grid">
        {standalone.map(item => <figure className="evidence-figure" key={item.image}>
          <button type="button" className="evidence-image-button" aria-label={'PDF ' + item.page + '쪽 확대 보기'} onClick={e => show(item, e.currentTarget)}>
            <img src={withBasePath(item.image)} width={item.width} height={item.height} alt={'프로젝트 원본 PDF ' + item.page + '쪽'} loading="lazy" decoding="async" onError={() => setFailed(old => [...old, item.image])}/>
            <span className="evidence-expand" aria-hidden="true">＋</span>
          </button>
          <figcaption><span>PDF {item.page}쪽</span><a href={sourceUrl(item)} target="_blank" rel="noreferrer">원본 ↗</a></figcaption>
        </figure>)}
      </div>
    </section>}
    <dialog ref={dialog} className="evidence-dialog" aria-label="프로젝트 자료 확대" onKeyDown={e => { if(e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } if(e.key === 'ArrowRight') { e.preventDefault(); move(1); } }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }} onClose={() => { setSelected(null); trigger.current?.focus({preventScroll:true}); }}>
      {selected && <div className="evidence-dialog-content">
        <header><span>프로젝트 자료 · {active + 1} / {all.length} · {sourceLabel(selected)}</span><button type="button" onClick={() => dialog.current?.close()} aria-label="자료 닫기" autoFocus>닫기 ×</button></header>
        <img src={withBasePath(selected.image)} width={selected.width} height={selected.height} alt="확대한 원본 프로젝트 장표"/>
        <footer><div className="evidence-controls"><button type="button" disabled={active <= 0} onClick={() => move(-1)}>← 이전</button><button type="button" disabled={active >= all.length - 1} onClick={() => move(1)}>다음 →</button></div><a href={sourceUrl(selected)} target="_blank" rel="noreferrer">{selected.source === 'web' ? '웹사이트 보기' : 'PDF 원본 보기'} ↗</a></footer>
      </div>}
    </dialog>
  </>;
}
