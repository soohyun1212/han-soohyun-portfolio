import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects, featuredProjects, otherProjects } from '@/data/projects';
import { Header, Footer } from '@/components/site-chrome';
import { ContactActions } from '@/components/contact';
import { PersonalDownloads } from '@/components/personal-downloads';
import { personalDocument } from '@/data/documents';
import { withBasePath } from '@/lib/site-path';
import { ProjectCover } from '@/components/project-card';
import { MetadataList } from '@/components/metadata-list';
import { DownloadButton } from '@/components/download-button';
import { CaseOutcome, CaseReflection } from '@/components/case-outcome';
import { ProcessEvidence } from '@/components/process-evidence';
import evidenceData from '@/data/project-evidence.json';
import type { EvidenceManifest } from '@/components/process-evidence';
import './case-study.css';

const sectionNames: Record<string, [string, string]> = {
  aqui: ['보호자의 경험을 이해하는 과정', '마지막 돌봄부터 사별 이후까지 이어지는 서비스'],
  'medi-bridge': ['의료 이용의 어려움을 찾다', '병원 방문 전부터 진료 이후까지'],
  hanatour: ['여행 상품 탐색 과정 분석', '이용 목적에 맞는 탐색 구조'],
  'jeju-emergency': ['응급의료 정보와 사용자 분석', '이송 판단을 돕는 정보 설계'],
  weverse: ['미디어 탐색 문제 검증', '카테고리와 필터 개선'],
  momoa: ['약속을 준비하는 사용자 경험', '약속에 필요한 핵심 기능'],
  'rocket-fresh': ['장보기 서비스와 사용자 분석', '장보기 흐름 개선'],
  kaywon: ['학교 웹사이트 이용 경험 분석', '정보 탐색과 학교 콘텐츠 개선'],
};
export const dynamicParams = false;
export function generateStaticParams() { return projects.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find(p => p.slug === slug);
  return { title: p ? `${p.name} | 한수현 포트폴리오` : '한수현 포트폴리오', description: p?.summary };
}

export default async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) notFound();
  const ordered = [...featuredProjects, ...otherProjects];
  const index = ordered.findIndex(p => p.slug === slug);
  const [processTitle, designTitle] = sectionNames[slug] ?? ['기획 과정', '설계 방향'];
  const evidence = (evidenceData as EvidenceManifest)[slug] ?? [];
  const documents = project.materials.filter(m => !!project.downloads?.[m]);
  return <div id="top" className="detail-page case-study"><Header detail/><main id="main">
    <div className="page-wrap case-shell">
      <Link className="back-link case-back" href="/#projects">← 프로젝트 목록</Link>
      <header className="case-lead">
        <div className="case-lead-copy">
          <p className="case-category">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="case-summary">{project.summary}</p>
          {slug === 'aqui' && <a className="case-external" href="https://yaeichemil.github.io/aqui/" target="_blank" rel="noreferrer">서비스 소개 웹사이트 보기 ↗</a>}
        </div>
        <div className="case-hero-media"><ProjectCover project={project} large/></div>
      </header>
      <dl className="case-meta">{[['담당 역할',project.role],['팀 구성',project.team],['기간',project.period],['산출물',project.materials.join(' · ')]].map(([label,value]) => <div key={label} className={label==='산출물' && documents.length>0 ? 'case-meta-deliverables' : undefined}><dt>{label}</dt><dd>{label==='산출물' && documents.length>0 ? <a className="case-meta-deliverables-link" href="#deliverables" aria-label={value+' · 프로젝트 자료로 이동'}><MetadataList value={value}/><span className="case-meta-deliverables-arrow" aria-hidden="true">↓</span></a> : <MetadataList value={value}/>}</dd></div>)}</dl>
      {project.awards?.length ? <div className="case-awards"><span className="case-awards-label">수상 및 선정</span><div>{project.awards.map(a => <p key={a.name}><span>{a.name} <strong>{a.distinction}</strong></span>{a.date && <small>{a.date}</small>}</p>)}</div></div> : null}
      <div className="case-reading-grid">
      <nav className="case-jump-nav" aria-label="프로젝트 목차">
        <p className="case-toc-heading">목차</p>
        <ol>
          {[
            ['overview','프로젝트 소개'],
            ['process','기획 과정'],
            ['decisions','설계 방향'],
            ['result','프로젝트 결과'],
            ['reflection','프로젝트 회고'],
            ...(documents.length > 0 ? [['deliverables','프로젝트 자료']] : [])
          ].map(([id,label],i)=><li key={id}><a href={'#'+id}><span className="case-toc-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{label}</span></a></li>)}
        </ol>
      </nav>
      <div className="case-article">
        <section className="case-chapter" id="overview">
          <div className="case-chapter-label"><h2>프로젝트 소개</h2></div>
          <div className="case-chapter-content">
            <p className="case-introduction">{project.overview}</p>
            <h3 className="case-role-title">담당 업무</h3>
            <div className="case-roles">{project.contributions.map(c => <article key={c.title}><h4>{c.title}</h4><p>{c.body}</p></article>)}</div>
          </div>
        </section>
        <section className="case-chapter" id="process">
          <div className="case-chapter-label"><h2>{processTitle}</h2></div>
          <div className="case-chapter-content"><ProcessEvidence slug={slug} steps={project.process} evidence={evidence}/></div>
        </section>
        <section className="case-chapter" id="decisions">
          <div className="case-chapter-label"><h2>{designTitle}</h2></div>
          <div className="case-chapter-content case-design">{project.decisions.map((d,i) => <article className="case-decision" key={d.title}>
            <div className="case-decision-title"><span className="case-decision-index" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><h3>{d.title}</h3></div>
            <div className="case-decision-columns">
              <div className="decision-reason"><h4>기획 근거</h4><p>{d.evidence}</p></div>
              <div className="decision-response"><h4>설계 반영</h4><p>{d.change}</p></div>
            </div>
          </article>)}</div>
        </section>
          <section className="case-chapter" id="result">
            <div className="case-chapter-label"><h2>프로젝트 결과</h2></div>
            <div className="case-chapter-content">
              <CaseOutcome slug={slug} result={project.result}/>
            </div>
          </section>
          <section className="case-chapter" id="reflection">
            <div className="case-chapter-label"><h2>프로젝트 회고</h2></div>
            <div className="case-chapter-content"><CaseReflection slug={slug} reflection={project.reflection}/></div>
          </section>
          {documents.length > 0 && <section className="case-chapter case-files" id="deliverables">
            <div className="case-chapter-label"><h2>프로젝트 자료</h2></div>
            <div className="case-chapter-content case-file-links">{documents.map(m => <div className="case-file-item" key={m}><span className="case-file-format" aria-hidden="true">PDF</span><DownloadButton label={m} href={project.downloads?.[m]} className="deliverable-button"/></div>)}</div>
          </section>}
      </div>
      </div>
    </div>
    <nav className="project-pagination page-wrap" aria-label="프로젝트 이동">{index>0 ? <Link prefetch={false} href={`/projects/${ordered[index-1].slug}`}><span>← 이전 프로젝트</span><strong>{ordered[index-1].name}</strong></Link> : <span aria-hidden="true"/>}<Link className="project-list-link" href="/#projects">프로젝트 목록<span>↗</span></Link>{index<ordered.length-1 ? <Link prefetch={false} className="next-project" href={`/projects/${ordered[index+1].slug}`}><span>다음 프로젝트 →</span><strong>{ordered[index+1].name}</strong></Link> : <span aria-hidden="true"/>}</nav>
  </main>
    <div id="contact" className="detail-footer contact-section">
      <div className="page-wrap detail-contact">
        <div className="detail-contact-heading"><div><span className="detail-contact-kicker">CONTACT / PORTFOLIO</span><h2>한수현</h2><p>프로젝트 및 협업 문의</p></div></div>
        <ContactActions/>
        <div className="detail-contact-docs">
          <div><span className="detail-contact-kicker">RESUME & COVER LETTER</span><h3>이력서 및 자기소개서</h3></div>
          <div className="detail-contact-doc-actions"><PersonalDownloads/>{personalDocument.href && <a className="personal-download detail-download-link" href={withBasePath(personalDocument.href)} download>PDF 다운로드 <span aria-hidden="true">↓</span></a>}</div>
        </div>
        <Footer detail/>
      </div>
    </div></div>;
}
