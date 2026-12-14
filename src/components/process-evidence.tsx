'use client';
import { Fragment, useRef, useState } from 'react';
import { withBasePath } from '@/lib/site-path';
import { publishedPdfPath } from '@/lib/pdf-path';
import { CaseFlow } from './case-flow';
import { StatChart } from './stat-chart';

export type Evidence = { image: string; document: string; page: number; width: number; height: number; heading?: string; source?: 'web' | 'photo' | 'html' };
export type EvidenceStage = Evidence | Evidence[] | null;
export type EvidenceManifest = Record<string, EvidenceStage[]>;


// Art direction follows the reviewed evidence headings, rather than alternating
// every slide mechanically. Dense IA and final screen specifications stay full width.
const editorial: Record<string, {side:number[]; pair:number[]; emphasis:string[][]}> = {
  aqui:{side:[1],pair:[3],emphasis:[['마지막 돌봄과 기록'],['관찰 기록의 정리','최근 7일간의 기록'],['케어로그','에필로그','아카이브'],['반려동물 사진, 이름, 함께한 시간과 한마디','하나의 아카이브']]},
  'medi-bridge':{side:[0,1],pair:[],emphasis:[['국제진료센터','실제 진료 환경과 이용 절차'],['의사소통의 어려움','의료비 부담','진료 전후 안내'],['8개 핵심 기능'],['Flow Chart','상세 화면설계서']]},
  hanatour:{side:[0],pair:[4,5],emphasis:[['연령별 예약 채널 이용 차이'],['국내숙박 메뉴 진입 성공률은 50%','항공은 85%'],['항공권 단독 예약 메뉴','자유·패키지·세미패키지'],['모두 95%','이해도 40%'],['5명 전원','16명 전원'],['테스트케이스 17건','11건','실패한 4건']]},
  'jeju-emergency':{side:[],pair:[],emphasis:[['병상 가용률','정보 갱신 여부'],['구급대원을 핵심 사용자'],['출처와 갱신·만료 시각','확인 필요'],['핵심 화면']]},
  weverse:{side:[],pair:[2],emphasis:[['사용성 평가(UT)와 아이트래킹'],['1차 UT 성공률은 55%','여러 탭을 반복해서 확인'],['카테고리와 게시물 결과를 한 화면','필터 적용 전 콘텐츠 수'],['55%에서 92%','2명에서 0명']]},
  momoa:{side:[],pair:[2],emphasis:[['장소 결정 시간','준비 정보 관리','지각 부담'],['20대 대학생·사회초년생','일정·준비물 통합 관리'],['일정 관리·체크리스트·장소 추천 지도·그룹 채팅·도착 현황'],['약속 진행률, 오늘 약속 체크리스트, 친구 도착 현황','약속의 모든 것을, 한 번에.']]},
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

function CareSurvey() {
  return <StatChart context="survey" title="보호자 64명 대상 설문조사" values={[
    {label:'집에서 할 수 있는 돌봄 방법',value:65.6,accent:true},
    {label:'장례 절차 및 업체 정보',value:12.5},
  ]}/>;
}

export function ProcessEvidence({ slug = '', steps, evidence, gallery = [] }: { slug?: string; steps: { title: string; body: string }[]; evidence: EvidenceStage[]; gallery?: Evidence[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const groups = steps.map((_, i) => {
    const stage = evidence[i];
    const items: Evidence[] = Array.isArray(stage) ? [...stage] : stage ? [stage] : [];
    if (slug === 'aqui' && i === 3) items.push({image:'/images/aqui-archive-exhibition-hq.webp', document:'/images/aqui-archive-exhibition-hq.webp', page:0, width:1152, height:648, heading:'실제 전시장 내 참여형 아카이브', source:'photo'});
    return items.filter(item => !failed.includes(item.image));
  });
  const standalone = [...gallery].sort((a,b) => a.page - b.page).filter(item => !failed.includes(item.image));
  const all = [...groups.flat(), ...standalone];
  const sourceUrl = (item: Evidence) => item.source === 'html' ? withBasePath(item.document) + '#' + item.page + 'a' : item.source === 'web' ? item.document : item.source === 'photo' ? withBasePath(item.image) : withBasePath(publishedPdfPath(item.document)) + '#page=' + item.page;
  const sourceLabel = (item: Evidence) => item.source === 'html' ? 'HTML 발표 자료 ' + item.page + '장' : item.source === 'web' ? '웹사이트 캡처' : item.source === 'photo' ? '현장 사진' : 'PDF ' + item.page + '쪽';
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
        const art=editorial[slug];
        const layout=items.length===1 && art?.side.includes(i) ? 'side' : items.length===2 && art?.pair.includes(i) ? 'pair' : 'full';
        const survey=slug==='aqui' && i===0;
        const body=survey ? '설문 결과를 바탕으로 마지막 돌봄과 기록을 핵심 기능으로 선정했습니다.' : step.body;
        return <article className="evidence-step" id={slug==='aqui' && i===3 ? 'archive' : undefined} data-layout={layout} key={step.title}>
          <div className="evidence-step-copy">
            
            <h3>{step.title}</h3>
            {survey && <CareSurvey/>}
            <p><Emphasis text={body} phrases={art?.emphasis[i]??[]}/></p>
            {slug==='aqui' && i===1 && <CaseFlow id="aqui-ai"/>}
          </div>
          {items.length > 0 && <div className="evidence-gallery" data-count={items.length}>
            {items.map((item, j) => <figure className="evidence-figure" key={item.image}>
              <button className="evidence-image-button" type="button" aria-label={step.title + ' 자료 ' + (j + 1) + ' 확대 보기'} onClick={e => show(item, e.currentTarget)}>
                <img src={withBasePath(item.image)} width={item.width} height={item.height} alt={(item.heading || step.title) + ' · ' + sourceLabel(item)} loading="lazy" decoding="async" onError={() => setFailed(old => [...old, item.image])}/>
                <span className="evidence-expand" aria-hidden="true">＋</span>
              </button>
              <figcaption><span>{item.heading || step.title} · {sourceLabel(item)}</span><a href={sourceUrl(item)} target="_blank" rel="noreferrer">{item.source === 'web' ? '웹사이트 보기' : item.source === 'photo' ? '사진 보기' : '원본'} ↗</a></figcaption>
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
        <img src={withBasePath(selected.image)} width={selected.width} height={selected.height} alt={selected.heading || "확대한 프로젝트 자료"}/>
        <footer><div className="evidence-controls"><button type="button" disabled={active <= 0} onClick={() => move(-1)}>← 이전</button><button type="button" disabled={active >= all.length - 1} onClick={() => move(1)}>다음 →</button></div><a href={sourceUrl(selected)} target="_blank" rel="noreferrer">{selected.source === 'html' ? 'HTML 발표 자료 보기' : selected.source === 'web' ? '웹사이트 보기' : selected.source === 'photo' ? '사진 보기' : 'PDF 원본 보기'} ↗</a></footer>
      </div>}
    </dialog>
  </>;
}
