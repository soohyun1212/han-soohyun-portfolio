type Stat = {label:string; value:number; unit?:string; accent?:boolean};

/** Shared chart for research evidence and usability results. */
export function StatChart({title,values,note,context='result'}:{
  title:string;values:Stat[];note?:string;context?:'result'|'survey'
}) {
  const survey=context==='survey';
  return <figure className={`outcome-stats${survey?' process-survey':''}`} aria-label={title}>
    <figcaption>{title}</figcaption>
    {values.map(stat=><div className={`outcome-stat${survey?' process-survey-row':''}`} data-accent={stat.accent?'true':'false'} key={stat.label}>
      <span>{stat.label}</span>
      <div className="outcome-track" aria-hidden="true"><div className={stat.accent?'outcome-bar outcome-bar-accent':'outcome-bar'} style={{width:stat.value+'%'}}/></div>
      <strong>{stat.value}{stat.unit??'%'}</strong>
    </div>)}
    {note && <p className="outcome-stat-note">{note}</p>}
  </figure>;
}
