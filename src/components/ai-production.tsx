import './ai-production.css';
import { hasAiWalkingLegs, walkingLegsImage } from '@/lib/walking-legs';
import { withBasePath } from '@/lib/site-path';
import { Arrow, PortfolioIcon, type IconName } from './icons';

const stages: { name: string; lead: string; role: string; description: string; icon: IconName }[] = [
  { name: 'PLAN', lead: 'ChatGPT', role: '기획 보조', description: '레퍼런스와 요구사항을 정리하고 화면별 구현 방향을 구체화했습니다.', icon: 'document' },
  { name: 'BUILD', lead: 'Codex', role: '구현 보조', description: '페이지와 컴포넌트를 구현하고 인터랙션과 반응형 화면을 수정했습니다.', icon: 'layout' },
  { name: 'REVIEW', lead: '한수현', role: '직접 검수', description: '원본 자료와 화면을 비교하고 디자인, 정보 정확성, 사용성을 점검했습니다.', icon: 'scan' },
  { name: 'PUBLISH', lead: 'GitHub Pages', role: '배포 및 검증', description: '사이트를 배포하고 주요 링크와 산출물의 접근성을 확인했습니다.', icon: 'network' },
];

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
