import type { PublicProject } from './project-schema.ts';
import type { NavigationItem, ProjectCardData } from './ui.ts';
import { withBase } from './paths.ts';
export const routes = [
  { label: 'Projects', href: '/projects/' }, { label: 'Experience', href: '/experience/' },
  { label: 'Achievements', href: '/achievements/' }, { label: 'About', href: '/about/' },
];
export function portfolioNavigation(current: string): NavigationItem[] {
  return routes.map(item => ({ ...item, current: item.href === current }));
}
export type ProjectListItem = Pick<PublicProject, 'title' | 'summary' | 'routeId' | 'engineeringCategory' | 'developmentStatus' | 'technologyStack' | 'approvedMedia'> & { categoryLabel?: string; statusLabel?: string; coverImage?: { path: string; alt: string; framing?: 'contain' | 'portrait-video' } | null };
export type CaseStudyView = ProjectListItem & Pick<PublicProject, 'timeline' | 'individualRole' | 'videoUrl' | 'githubUrl'>;
export function projectCard(project: ProjectListItem, base: string): ProjectCardData {
  const image = project.coverImage === null ? undefined : project.coverImage ?? project.approvedMedia.find(m => m.kind === 'image');
  return { title: project.title, summary: project.summary, category: project.categoryLabel ?? projectCategoryLabel(project.engineeringCategory),
    technologies: project.technologyStack, status: project.developmentStatus, statusLabel: project.statusLabel,
    detailHref: '/projects/' + project.routeId + '/',
    ...(image ? { image: { src: withBase(image.path.slice(1), base), alt: image.alt, framing: project.coverImage?.framing } } : {}) };
}
export type ProjectFilter = { category: string; technology: string; status: string };
export function matchesProject(project: Pick<PublicProject,'engineeringCategory'|'technologyStack'|'developmentStatus'>, filter: ProjectFilter): boolean {
  return (!filter.category || project.engineeringCategory === filter.category) &&
    (!filter.technology || project.technologyStack.includes(filter.technology)) &&
    (!filter.status || project.developmentStatus === filter.status);
}

export function projectCategoryLabel(value: string): string { return value === 'control-automation' ? 'ACS Project' : value.split('-').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' '); }
export function formatProjectTimeline(timeline: NonNullable<PublicProject['timeline']>): string {
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 return [timeline.start,timeline.end].filter((v):v is string=>!!v).map(v=>months[Number(v.slice(5))-1]+' '+v.slice(0,4)).join(' - ');
}
