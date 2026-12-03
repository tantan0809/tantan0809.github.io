import { withBase } from '../lib/paths.ts';
const diagram = withBase('src/dev/assets/component-diagram.svg', import.meta.env.BASE_URL);
const video = withBase('src/dev/assets/motion-fixture.webm', import.meta.env.BASE_URL);
import type { ProjectCardData, NavigationItem } from '../lib/ui.ts';

export const fixtureMarker = '__DESIGN_PREVIEW_ONLY__';
export const navigation: NavigationItem[] = [
  { label: 'Work', href: '/__design/#work', current: true },
  { label: 'Expertise', href: '/__design/#expertise' },
  { label: 'Experience', href: '/__design/#experience' },
  { label: 'Components', href: '/__design/#components' },
];
export const projects: ProjectCardData[] = [
  { title: 'Robotics system concept', summary: 'A generic project-card example showing space for an engineering problem, individual contribution, and validation.', category: 'Robotics · Component fixture', technologies: ['Python', 'Computer vision'], status: 'in-development', detailHref: '/__design/#components', image: { src: diagram, alt: 'Three geometric blocks in a generic component diagram, not an owner project.' } },
  { title: 'Embedded device concept', summary: 'A second component fixture demonstrates the presentation when project photography and a detail link have not been supplied.', category: 'Embedded systems · Component fixture', technologies: ['C++', 'ESP32'], status: 'unconfirmed' },
];
export const skills = [
  { title: 'Industrial robotics', technologies: ['Robot programming', 'Simulation'] },
  { title: 'Embedded systems', technologies: ['C/C++', 'Microcontrollers'] },
  { title: 'Computer vision', technologies: ['Python', 'Image processing'] },
  { title: 'Control engineering', technologies: ['Feedback', 'Motion control'] },
];
export const gallery = [{ src: diagram, alt: 'Generic geometric diagram for gallery testing.', caption: 'Synthetic UI fixture. This diagram does not represent an engineering project.' }];
export const localVideo = video;
