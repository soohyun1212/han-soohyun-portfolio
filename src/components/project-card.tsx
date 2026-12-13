import Link from 'next/link';
import { Arrow, PortfolioIcon, type IconName } from './icons';
import { ImagePlaceholder } from './image-placeholder';
import type { Project } from '@/data/projects';
import styles from './aqui-feature.module.css';

export function ProjectCover({ project, large = false }: { project: Project; large?: boolean }) {
  return <div className={`project-cover ${large ? 'cover-large' : ''}`}>
    {project.image
      ? <img className="project-cover-image" src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${project.image}`} alt={`${project.title} 프로젝트 표지`} width={1600} height={900} loading={large ? 'eager' : 'lazy'} decoding="async" fetchPriority={large ? 'high' : 'low'} />
      : <ImagePlaceholder label={`${project.title} 이미지 영역`}/>}
  </div>;
}

const projectIcons: Record<string, IconName> = {
  aqui: 'paw',
  'medi-bridge': 'medical',
  hanatour: 'plane',
  'jeju-emergency': 'ambulance',
  weverse: 'play',
  momoa: 'calendarcheck',
  'rocket-fresh': 'basket',
  kaywon: 'campus',
};

function CardHonors({ project }: { project: Project }) {
  if (!project.awards?.length) return null;
  return <ul className="card-honors" aria-label="수상 및 선정 내역">
    {project.awards.map(award => <li key={award.name}><span>{award.name}</span><strong>{award.distinction}</strong></li>)}
  </ul>;
}

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  if (featured && project.slug === 'aqui') {
    return <Link prefetch={false} href="/projects/aqui" className={`featured-card aqui-feature ${styles.feature}`} data-layout="aqui-side-by-side-v2">
      <ProjectCover project={project}/>
      <div className={`aqui-feature-copy ${styles.copy}`}>
        <h3>{project.title}</h3>
        <div className={styles.category}><PortfolioIcon name={projectIcons[project.slug] ?? "layers"}/><span>{project.category}</span></div>
        <p>{project.cardSummary}</p>
        <CardHonors project={project}/>
        <span className={styles.cta}>프로젝트 보기 <Arrow diagonal/></span>
      </div>
    </Link>;
  }
  return <Link prefetch={false} href={`/projects/${project.slug}`} className={`project-card ${featured ? 'featured-card' : ''}`}>
    <ProjectCover project={project}/>
    <h3>{project.title}</h3>
    <div className="card-category"><div className="card-category-copy"><div className="card-category-label"><PortfolioIcon name={projectIcons[project.slug] ?? 'layers'}/><span>{project.category}</span></div><CardHonors project={project}/></div><Arrow diagonal/></div>
    <p>{project.cardSummary}</p>
  </Link>;
}
