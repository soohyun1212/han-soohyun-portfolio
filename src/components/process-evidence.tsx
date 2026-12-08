'use client';
import { useRef, useState } from 'react';
import { withBasePath } from '@/lib/site-path';

export type Evidence = { image: string; document: string; page: number; width: number; height: number; heading?: string };
export type EvidenceManifest = Record<string, (Evidence | null)[]>;

export function ProcessEvidence({ steps, evidence }: { steps: { title: string; body: string }[]; evidence: (Evidence | null)[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  function show(item: Evidence, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(item);
    dialog.current?.showModal();
  }
  return <>
    <div className="evidence-process">
      {steps.map((step, i) => {
        const item = evidence[i];
        return <article className="evidence-step" key={step.title}>
          <div className="evidence-step-copy">
            <span className="evidence-step-number">0{i + 1} / PROCESS</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
          {item && !failed.includes(item.image) && <figure className="evidence-figure">
            <button className="evidence-image-button" type="button" aria-label={step.title + ' 자료 확대 보기'} onClick={e => show(item, e.currentTarget)}>
              <img src={withBasePath(item.image)} width={item.width} height={item.height} alt={step.title + ' 관련 원본 프로젝트 장표'} loading="lazy" decoding="async" onError={() => setFailed(old => [...old, item.image])}/>
              <span className="evidence-expand" aria-hidden="true">＋</span>
            </button>
            <figcaption><span>원본 프로젝트 자료 · PDF {item.page}쪽</span><a href={withBasePath(item.document) + '#page=' + item.page} target="_blank" rel="noreferrer">원본 보기 ↗</a></figcaption>
          </figure>}
        </article>;
      })}
    </div>
    <dialog ref={dialog} className="evidence-dialog" aria-label="프로젝트 자료 확대" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }} onClose={() => { setSelected(null); trigger.current?.focus({preventScroll:true}); }}>
      {selected && <div className="evidence-dialog-content">
        <header><span>프로젝트 자료 · PDF {selected.page}쪽</span><button type="button" onClick={() => dialog.current?.close()} aria-label="자료 닫기" autoFocus>닫기 ×</button></header>
        <img src={withBasePath(selected.image)} width={selected.width} height={selected.height} alt="확대한 원본 프로젝트 장표"/>
        <footer><a href={withBasePath(selected.document) + '#page=' + selected.page} target="_blank" rel="noreferrer">PDF 원본에서 보기 ↗</a></footer>
      </div>}
    </dialog>
  </>;
}
