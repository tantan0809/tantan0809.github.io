import { projectSchema } from '../lib/project-schema.ts';
import { profileSchema } from '../lib/profile-schema.ts';
export const marker = '__PAGE_FIXTURE_ONLY__';
export const fixtureProfile = profileSchema.parse({
  displayName: 'Profile layout example', professionalTitle: 'Engineering role · illustrative fixture',
  tagline: 'Where software meets the physical.',
  biography: ['Illustrative profile content for layout verification. This is not a real person or the owner’s biography.'],
  expertise: ['Industrial robotics','Embedded systems & IoT','Computer vision','Control engineering','Software development','Mechanical design'].map(title => ({ title, technologies: ['Illustrative skill grouping'] })),
  experience: [{ role: 'Professional experience example', kind: 'professional', contributions: ['Illustrative contribution text, included to verify wrapping and timeline layout.'] }, { role: 'Laboratory experience example', kind: 'laboratory', description: 'Illustrative record without an employer, institution or invented dates.' }],
  education: [{ title: 'Education layout example', description: 'Illustrative education record; no qualification is claimed.' }],
  achievements: [{ title: 'Research record example', kind: 'research', context: 'Illustrative achievement structure, without an invented rank or result.' }, { title: 'Competition record example', kind: 'competition' }],
  interests: ['Example engineering interest'],
});
export const fixtureProjects = [
  ['robotics','Robotics layout example',['Python','C++'],'completed'],
  ['embedded-iot','Embedded layout example',['C++','ESP32'],'in-development'],
  ['control-automation','Control layout example',['C++'],'unconfirmed'],
  ['computer-vision','Vision layout example',['Python'],'completed-evaluation'],
].map(([category,title,technologyStack,status], i) => projectSchema.parse({
  projectId: 'UI-' + (91+i), routeId: 'fixture-' + i, title,
  summary: 'Illustrative project content for page verification. No engineering work or measured result is claimed.',
  engineeringCategory: category, projectType: 'coursework', developmentStatus: status,
  technologyStack, featured: true, approvedMedia: [], publicationEligibility: 'approved',
}));
