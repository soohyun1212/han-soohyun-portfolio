export function Arrow({ diagonal = false, className = '' }: { diagonal?: boolean; className?: string }) {
  return <svg className={`arrow ${className}`} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5" /></svg>;
}


type IconName = 'search' | 'target' | 'users' | 'network' | 'layout' | 'scan' | 'layers' | 'document' | 'sparkles' | 'education' | 'award' | 'mail' | 'phone' | 'copy' | 'check';
const shapes: Record<IconName, string> = {
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z M7 10h6m-3-3v6',
  target: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l8-8 M17 4h3v3 M12 12h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  network: 'M9 2h6v6H9z M2 16h6v6H2z M16 16h6v6h-6z M12 8v4 M5 16v-4h14v4',
  layout: 'M3 3h18v18H3z M3 8h18 M9 8v13 M12 12h5m-5 4h6',
  scan: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5 M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  layers: 'M12 2 2 7l10 5 10-5-10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  document: 'M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8m-8 4h8',
  sparkles: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3z M19 2v5m-2.5-2.5h5 M4 17v5m-2.5-2.5h5',
  education: 'M2 9l10-5 10 5-10 5-10-5z M6 11v6c3 3 9 3 12 0v-6 M22 9v8',
  award: 'M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M8 13l-2 9 6-3 6 3-2-9',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  phone: 'M7 3H3v4a14 14 0 0 0 14 14h4v-4l-5-2-2 3a11 11 0 0 1-8-8l3-2-2-5z',
  copy: 'M8 8h13v13H8z M16 5V3H3v13h2',
  check: 'M4 12l5 5L20 6'
};
export function PortfolioIcon({name,className=''}:{name:IconName;className?:string}) {
  return <svg className={`portfolio-icon ${className}`} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={shapes[name]}/></svg>;
}
