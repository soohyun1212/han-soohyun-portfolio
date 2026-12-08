'use client';
import { useEffect, useRef, useState } from 'react';

type Stat = {label:string; value:number; unit?:string; accent?:boolean};

/** Shared chart for research evidence and usability results. */
export function StatChart({title,values,note,noteDetails,context='result'}:{
  title:string;values:Stat[];note?:string;noteDetails?:string[];context?:'result'|'survey'
}) {
  const survey=context==='survey';
  const figure=useRef<HTMLElement>(null);
  const [elapsed,setElapsed]=useState<number|null>(null);
  const duration=1250, stagger=120;
  const count=values.length;
  useEffect(()=>{
    const el=figure.current;
    if(!el || !count || !('IntersectionObserver' in window)) return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motion.matches) return;
    let frame=0;
    let played=false;
    const total=duration+Math.max(0,count-1)*stagger;
    function play(){
      played=true;
      cancelAnimationFrame(frame);
      setElapsed(0);
      let start:number|undefined;
      function tick(now:number) {
        start??=now;
        const time=Math.min(now-start,total);
        setElapsed(time>=total?null:time);
        if(time<total) frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(motion.matches){cancelAnimationFrame(frame);setElapsed(null);continue;}
        if(!entry.isIntersecting){
          // Reset only after the whole chart leaves the viewport.
          cancelAnimationFrame(frame);
          played=false;
          setElapsed(0);
        } else if(!played && entry.intersectionRatio>=0.45) {
          play();
        }
      }
    },{threshold:[0,0.45]});
    observer.observe(el);
    function onMotion(){
      cancelAnimationFrame(frame);
      played=false;
      setElapsed(null);
      observer.disconnect();
      if(!motion.matches && el) observer.observe(el);
    }
    motion.addEventListener('change',onMotion);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);motion.removeEventListener('change',onMotion);};
  },[count]);
  function progress(i:number){
    if(elapsed===null) return 1;
    const t=Math.max(0,Math.min(1,(elapsed-i*stagger)/duration));
    return 1-Math.pow(1-t,3);
  }
  return <figure ref={figure} className={`outcome-stats${survey?' process-survey':''}`} aria-label={title}>
    <figcaption>{title}</figcaption>
    {values.map((stat,i)=>{const p=progress(i);const decimals=String(stat.value).split('.')[1]?.length??0;return <div className={`outcome-stat${survey?' process-survey-row':''}`} data-accent={stat.accent?'true':'false'} key={stat.label}>
      <span>{stat.label}</span>
      <div className="outcome-track" aria-hidden="true"><div className={stat.accent?'outcome-bar outcome-bar-accent':'outcome-bar'} style={{width:stat.value+'%',transform:p===1?undefined:'scaleX('+p+')',transformOrigin:'left'}}/></div>
      <strong aria-label={String(stat.value)+(stat.unit??'%')}><span aria-hidden="true">{p===1?stat.value:(stat.value*p).toFixed(decimals)}{stat.unit??'%'}</span></strong>
    </div>})}
    {(note || noteDetails?.length) && <div className="outcome-stat-note">
      {note && <p>{note}</p>}
      {!!noteDetails?.length && <div className="outcome-stat-note-details">{noteDetails.map((detail,i)=><span key={detail} className={i===0?"outcome-stat-note-label":"outcome-stat-note-value"}>{detail}{i===0?":":""}</span>)}</div>}
    </div>}
  </figure>;
}
