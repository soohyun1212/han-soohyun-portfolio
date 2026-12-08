export function Arrow({ diagonal = false, className = '' }: { diagonal?: boolean; className?: string }) {
  return <svg className={`arrow ${className}`} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5" /></svg>;
}


export type IconName = 'search' | 'target' | 'users' | 'network' | 'layout' | 'scan' | 'layers' | 'document' | 'sparkles' | 'education' | 'award' | 'mail' | 'phone' | 'copy' | 'check' | 'calendar' | 'smartphone' | 'atsign' | 'pin' | 'compass' | 'hierarchy' | 'handshake' | 'penruler' | 'presentation' | 'paw' | 'medical' | 'plane' | 'ambulance' | 'play' | 'calendarcheck' | 'basket' | 'campus' | 'clipboard';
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
  check: 'M4 12l5 5L20 6',
  calendar: 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M7 14h2m4 0h2m3 0h1 M7 18h2m4 0h2',
  smartphone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 5h4 M11 19h2',
  atsign: 'M16 8v5a2 2 0 0 0 4 0v-1a8 8 0 1 0-4 7 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M16 8l-2 6-6 2 2-6 6-2z',
  hierarchy: 'M3 3h18v4H3z M5 10h14v4H5z M8 17h8v4H8z',
  handshake: 'M2 8l4-4 5 2 2-1 5 2 4 5-4 5-3 3-3-1-3-3-2 1-5-5z M6 4l3 5 3 1 2-2 6 6 M10 14l5 5 M13 11l5 5',
  penruler: 'M3 16L15 4l5 5L8 21H3z M12 7l5 5 M3 16l5 5 M14 3l2-2 5 5-2 2 M11 17l4 4 6-6-4-4 M15 17l2 2',
  presentation: 'M2 3h20 M4 3v13h16V3 M12 16v5 M8 22l4-1 4 1 M7 12l4-4 3 3 3-4',
  paw: 'M7 11a2.5 3 0 1 1 0-6 2.5 3 0 0 1 0 6z M12 8a2.5 3 0 1 1 0-6 2.5 3 0 0 1 0 6z M17 11a2.5 3 0 1 1 0-6 2.5 3 0 0 1 0 6z M21 15a2 2.5 0 1 1-4 0 2 2.5 0 0 1 4 0z M12 13c-3 0-7 4-7 6 0 3 4 3 7 1 3 2 7 2 7-1 0-2-4-6-7-6z',
  medical: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M9 7h6v3h3v4h-3v3H9v-3H6v-4h3z',
  plane: 'M22 2L9 15 M22 2l-5 20-5-9-10-5 20-6z',
  ambulance: 'M3 7h12v11H3z M15 10h4l3 4v4h-7 M2 18h20 M9 9v6 M6 12h6 M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  play: 'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M10 7l7 5-7 5z',
  calendarcheck: 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M8 15l3 3 5-5',
  basket: 'M3 9h18l-2 12H5L3 9z M7 9l5-7 5 7 M9 12v5 M15 12v5',
  campus: 'M2 9l10-7 10 7 M4 9h16v12H4z M2 21h20 M9 21v-6h6v6 M7 11h2 M15 11h2',
  clipboard: 'M8 5H4v17h16V5h-4 M9 2h6l1 5H8z M8 12h8 M8 16h8'
};
export function PortfolioIcon({name,className=''}:{name:IconName;className?:string}) {
  return <svg className={`portfolio-icon ${className}`} data-icon={name} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={shapes[name]}/></svg>;
}
