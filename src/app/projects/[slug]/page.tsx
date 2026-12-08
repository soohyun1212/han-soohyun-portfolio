import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects, featuredProjects, otherProjects } from '@/data/projects';
import { Header, Footer } from '@/components/site-chrome';
import { ProjectCover } from '@/components/project-card';
import { MetadataList } from '@/components/metadata-list';
import { DownloadButton } from '@/components/download-button';
import { ProcessEvidence } from '@/components/process-evidence';
import { CaseVisual } from '@/components/case-visual';
import evidenceData from '@/data/project-evidence.json';
import type { EvidenceManifest } from '@/components/process-evidence';
import './case-study.css';

const sectionNames: Record<string, [string, string, string]> = {
  aqui: ['보호자의 경험을 이해하는 과정', '돌봄과 이별을 잇는 서비스', '완성된 서비스'],
  'medi-bridge': ['의료 이용의 어려움을 찾다', '병원 방문 전부터 진료 이후까지', '서비스 설계 결과'],
  hanatour: ['여행 상품 탐색 과정 분석', '이용 목적에 맞는 탐색 구조', '개선 결과'],
  'jeju-emergency': ['응급의료 정보와 사용자 분석', '이송 판단을 돕는 정보 설계', '제안 화면과 검증 계획'],
  weverse: ['미디어 탐색 문제 검증', '카테고리와 필터 개선', '사용성 평가와 개선 결과'],
  momoa: ['약속을 준비하는 사용자 경험', '약속에 필요한 핵심 기능', '서비스 설계 결과'],
  'rocket-fresh': ['장보기 서비스와 사용자 분석', '장보기 흐름 개선', '서비스 개선안'],
  kaywon: ['학교 웹사이트 이용 경험 분석', '정보 탐색과 학교 콘텐츠 개선', '웹사이트 개편안'],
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
  const [processTitle, designTitle, resultTitle] = sectionNames[slug] ?? ['기획 과정', '설계 방향', '프로젝트 결과'];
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
      <dl className="case-meta">{[['역할',project.role],['팀 구성',project.team],['기간',project.period],['산출물',project.materials.join(' · ')]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd><MetadataList value={value}/></dd></div>)}</dl>
      {project.awards?.length ? <div className="case-awards"><span>수상 및 선정</span><div>{project.awards.map(a => <p key={a.name}><span>{a.name} <strong>{a.distinction}</strong></span>{a.date && <small>{a.date}</small>}</p>)}</div></div> : null}
      <div className="case-article">
        <section className="case-chapter" id="overview">
          <div className="case-chapter-label"><h2>프로젝트 소개</h2></div>
          <div className="case-chapter-content">
            <p className="case-introduction">{project.overview}</p>
            <h3 className="case-role-title">맡은 역할</h3>
            <div className="case-roles">{project.contributions.map(c => <article key={c.title}><h4>{c.title}</h4><p>{c.body}</p></article>)}</div>
          </div>
        </section>
        <section className="case-chapter" id="process">
          <div className="case-chapter-label"><h2>{processTitle}</h2></div>
          <div className="case-chapter-content"><ProcessEvidence steps={project.process} evidence={evidence}/></div>
        </section>
        <section className="case-chapter" id="decisions">
          <div className="case-chapter-label"><h2>{designTitle}</h2></div>
          <div className="case-chapter-content case-design"><CaseVisual slug={slug}/>{project.decisions.map(d => <article key={d.title}>
            <h3>{d.title}</h3><p>{d.initial} {d.evidence}</p><p className="case-design-change">{d.change}</p>
          </article>)}</div>
        </section>
        <section className="case-chapter" id="result">
          <div className="case-chapter-label"><h2>{resultTitle}</h2></div>
          <div className="case-chapter-content"><p className="case-outcome">{project.result}</p><div className="case-learning"><h3>배운 점</h3><p>{project.reflection}</p></div></div>
        </section>
        {documents.length > 0 && <section className="case-chapter case-files" id="deliverables"><div className="case-chapter-label"><h2>프로젝트 자료</h2></div><div className="case-chapter-content case-file-links">{documents.map(m => <DownloadButton key={m} label={m} href={project.downloads?.[m]} className="deliverable-button"/>)}</div></section>}
      </div>
    </div>
    <nav className="project-pagination page-wrap" aria-label="프로젝트 이동">{index>0 ? <Link prefetch={false} href={`/projects/${ordered[index-1].slug}`}><span>← 이전 프로젝트</span><strong>{ordered[index-1].name}</strong></Link> : <span className="pagination-disabled" aria-disabled="true">← 이전 프로젝트</span>}<Link className="project-list-link" href="/#projects">프로젝트 목록<span>↗</span></Link>{index<ordered.length-1 ? <Link prefetch={false} className="next-project" href={`/projects/${ordered[index+1].slug}`}><span>다음 프로젝트 →</span><strong>{ordered[index+1].name}</strong></Link> : <span className="pagination-disabled">다음 프로젝트 →</span>}</nav>
  </main><div className="detail-footer page-wrap"><Footer detail/></div></div>;
}
