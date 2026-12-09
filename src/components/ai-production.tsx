import './ai-production.css';
import { hasAiWalkingLegs, walkingLegsImage } from '@/lib/walking-legs';
import { withBasePath } from '@/lib/site-path';

const stages = [
  {
    name: 'PLAN',
    lead: 'CHATGPT',
    description: '요구사항과 레퍼런스를 분석해 정보 구조와 화면별 구현 요구사항을 프롬프트로 작성했습니다.',
  },
  {
    name: 'BUILD',
    lead: 'CODEX',
    description: '기존 코드를 바탕으로 페이지와 컴포넌트를 구현하고 기능과 스타일을 수정했습니다.',
  },
  {
    name: 'REVIEW',
    lead: 'CREATIVE DIRECTION',
    description: '브라우저에서 결과를 검수하고 레이아웃, 글자 크기와 배치, 반응형 화면을 반복해서 수정했습니다.',
  },
  {
    name: 'PUBLISH',
    lead: 'GITHUB PAGES',
    description: 'GitHub Pages로 사이트를 배포하고 각 화면의 표시 상태와 주요 링크의 작동 여부를 확인했습니다.',
  },
];

export function AiProduction() {
  return (
    <section id="built-with-ai" className="section page-wrap ai-production" aria-labelledby="ai-production-title">
      <header className="section-header">
        <div className="section-kicker"><span>06</span><span aria-hidden="true">/</span><span>BUILT WITH AI</span></div>
        <h2 id="ai-production-title"><span className="section-title-en">WALKING LEGS</span>{' '}<span className="section-anatomy-name">걷는다리</span></h2>
        <p>ChatGPT를 활용해 기획 내용을 정리하고, Codex로 구현한 뒤 직접 검수·개선하여 GitHub Pages에 배포했습니다.</p>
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
        </figure>
        <ol className="ai-production-stages" role="list">
          {stages.map(({ name, lead, description }, index) => (
            <li className="ai-production-stage" key={name}>
              <p className="ai-production-step"><span>0{index + 1}</span> / {name}</p>
              <div className="ai-production-stage-copy">
                <h3>{lead}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <dl className="ai-production-stack">
        <div><dt>구현</dt><dd>Next.js · React · TypeScript · Tailwind CSS</dd></div>
        <div><dt>배포</dt><dd>GitHub Pages · GitHub Actions</dd></div>
      </dl>
    </section>
  );
}
