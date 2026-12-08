'use client';
import { useRef, useState } from 'react';
import { withBasePath } from '@/lib/site-path';

export type Evidence = { image: string; document: string; page: number; width: number; height: number; heading?: string; source?: 'web' };
export type EvidenceStage = Evidence | Evidence[] | null;
export type EvidenceManifest = Record<string, EvidenceStage[]>;

export function ProcessEvidence({ steps, evidence, gallery = [] }: { steps: { title: string; body: string }[]; evidence: EvidenceStage[]; gallery?: Evidence[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const groups = steps.map((_, i) => {
    const stage = evidence[i];
    return (Array.isArray(stage) ? stage : stage ? [stage] : []).filter(item => !failed.includes(item.image));
  });
  const standalone = [...gallery].sort((a,b) => a.page - b.page).filter(item => !failed.includes(item.image));
  const all = [...groups.flat(), ...standalone];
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
        return <article className="evidence-step" key={step.title}>
          <div className="evidence-step-copy">
            
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
          {items.length > 0 && <div className="evidence-gallery" data-count={items.length}>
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
