import './ai-production.css';
import { hasAiWalkingLegs, walkingLegsImage } from '@/lib/walking-legs';
import { withBasePath } from '@/lib/site-path';
import { Arrow, PortfolioIcon, type IconName } from './icons';
import Link from 'next/link';

const stages: { name: string; lead: string; role: string; description: string; icon: IconName }[] = [
  { name: 'PLAN', lead: 'ChatGPT', role: '기획 보조', description: '직접 정한 기획 방향과 레퍼런스를 바탕으로 구현 요구사항과 수정 프롬프트를 구체화했습니다.', icon: 'document' },
  { name: 'BUILD', lead: 'Codex', role: '구현 보조', description: '페이지와 컴포넌트를 구현하고 인터랙션과 반응형 화면을 수정했습니다.', icon: 'layout' },
  { name: 'REVIEW', lead: 'Creative Direction', role: '기획 및 검수', description: '실제 화면을 확인하며 레이아웃, 인터랙션, 정보 정확성을 검수하고 수정 방향을 결정했습니다.', icon: 'scan' },
  { name: 'PUBLISH', lead: 'GitHub Pages', role: '배포 및 검증', description: '사이트를 배포하고 주요 링크와 산출물의 접근성을 확인했습니다.', icon: 'network' },
];

const examples = [
  { title: 'HTML 발표자료', description: 'PDF와 별도로 구현한 제주 응급의료 발표자료를 웹에서 확인할 수 있도록 연결했습니다.', icon: 'presentation', href: '/projects/jeju-emergency#deliverables', link: '발표자료 확인', commit: 'd78e5e3787186d4ef2a1c714a92d52feb0a331d9' },
  { title: '기획 과정 시각화', description: '긴 설명을 보완하는 아이콘 흐름을 구성해 핵심 설계 내용을 빠르게 파악하도록 했습니다.', icon: 'hierarchy', href: '/projects/aqui#process', link: '시각화 확인', commit: 'f8dd4fe1a60137f37544c96b017095a5af4c1914' },
  { title: '문의 기능', description: '메인과 상세페이지에서 문의를 작성할 수 있도록 공통 입력 양식과 전송 기능을 구현했습니다.', icon: 'mail', href: '#contact', link: '문의 양식 확인', commit: 'f45130c5c72826f1a2274747d1872d8e5c9c2b25' },
] as const;

export function AiProduction() {
  return (
    <section id="built-with-ai" className="section page-wrap ai-production" aria-labelledby="ai-production-title">
      <header className="section-header">
        <div className="section-kicker"><span>06</span><span aria-hidden="true">/</span><span>BUILT WITH AI</span></div>
        <h2 id="ai-production-title"><span className="section-title-en">WALKING LEGS</span>{' '}<span className="section-anatomy-name">걷는다리</span></h2>
        <p>AI를 활용해 기획을 웹으로 구현하고, 직접 판단하고 검수하며 완성도를 높였습니다.</p>
      </header>
      <div className="ai-production-spread">
        <figure className={hasAiWalkingLegs ? "ai-production-plate ai-production-plate--noir" : "ai-production-plate"}>
          <img
            src={withBasePath(walkingLegsImage.src)}
            alt={walkingLegsImage.alt}
            width={walkingLegsImage.width}
            height={walkingLegsImage.height}
            loading="lazy"
            decoding="async"
          />
          <figcaption className="ai-plate-caption"><span>HUMAN DIRECTION / AI ASSISTANCE</span><strong>기획과 최종 판단은 직접, 구현은 AI와 함께.</strong></figcaption>
        </figure>
        <ol className="ai-production-stages" role="list">
          {stages.map(({ name, lead, role, description, icon }, index) => (
            <li className={name === 'REVIEW' ? 'ai-production-stage ai-stage-human' : 'ai-production-stage'} key={name}>
              <div className="ai-stage-marker"><p className="ai-production-step"><span>0{index + 1}</span> / {name}</p><PortfolioIcon name={icon}/></div>
              <div className="ai-production-stage-copy">
                <div className="ai-stage-heading"><h3>{lead}</h3><span className="ai-stage-role">{role}</span></div>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <details className="ai-work-examples">
        <summary><span className="ai-examples-title"><span>WORK IN PRACTICE</span><strong>AI 협업으로 구현한 기능</strong></span><span className="ai-examples-toggle"><span className="ai-examples-open">사례 3개 보기</span><span className="ai-examples-close">접기</span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></span></summary>
        <div className="ai-examples-grid">
          {examples.map(({title, description, icon, href, link, commit}, i) => <article key={title}>
            <div className="ai-example-mark"><span>0{i+1}</span><PortfolioIcon name={icon}/></div>
            <h3>{title}</h3><p>{description}</p>
            <div className="ai-example-links"><Link href={href} prefetch={false}>{link} <Arrow diagonal/></Link><a href={'https://github.com/soohyun1212/han-soohyun-portfolio/commit/'+commit} target="_blank" rel="noopener noreferrer">수정 기록 <Arrow diagonal/></a></div>
          </article>)}
        </div>
      </details>
      <div className="ai-production-evidence">
        <dl className="ai-production-stack">
          <div><dt>구현</dt><dd>Next.js · React · TypeScript · Tailwind CSS</dd></div>
          <div><dt>배포</dt><dd>GitHub Pages · GitHub Actions</dd></div>
        </dl>
        <a className="ai-history-link" href="https://github.com/soohyun1212/han-soohyun-portfolio/commits/main/" target="_blank" rel="noopener noreferrer">제작 및 수정 기록 보기 <Arrow diagonal/></a>
      </div>
    </section>
  );
}
