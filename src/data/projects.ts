import projectData from './projects.json';
export type TextBlock = { title: string; body: string };
export type Project = {
  slug: string; number: string; name: string; title: string; category: string;
  summary: string; cardSummary: string; role: string; team: string; period: string; materials: string[];
  award: boolean; awardDetail?: string; awards?: { name: string; distinction: string; date?: string }[]; overview: string; contributions: TextBlock[]; processIntro: string;
  process: TextBlock[]; decisions: { title: string; initial: string; evidence: string; change: string }[];
  result: string; reflection: string; sourcePages: number[]; image?: string;
  downloads?: Record<string, string | undefined>;
};
export const projects: Project[] = projectData;

// Featured projects are listed only in the featured section.
const featuredSlugs = ['aqui', 'medi-bridge', 'hanatour'];
export const featuredProjects = featuredSlugs.flatMap(slug => projects.filter(p => p.slug === slug));
export const otherProjects = projects.filter(p => !featuredSlugs.includes(p.slug));
