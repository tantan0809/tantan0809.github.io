import test from 'node:test';
import assert from 'node:assert/strict';
import { approvedProfile, profileSchema, profileReleaseSchema } from '../src/lib/profile-schema.ts';
import { formatProjectTimeline, matchesProject, projectCard, portfolioNavigation, projectCategoryLabel } from '../src/lib/portfolio.ts';
import { projectSchema } from '../src/lib/project-schema.ts';

test('pending profile contains no private draft; approval is explicit and strict', () => {
  assert.equal(approvedProfile({ publicationEligibility: 'pending', profile: null }), undefined);
  for (const value of [{ publicationEligibility:'pending', profile:{displayName:'Illustrative fixture'} }, { profile:null }, { publicationEligibility:'denied',profile:null }]) assert.equal(profileReleaseSchema.safeParse(value).success,false);
  const p=approvedProfile({ publicationEligibility:'approved',profile:{displayName:'Illustrative profile fixture'} });
  assert.deepEqual(p?.links,[]); assert.equal(p?.cv,undefined); assert.equal(p?.email,undefined);
});
test('profile contract rejects unsafe CV, image, contact URLs and unknown fields', () => {
  const base={ displayName:'Illustrative profile fixture' };
  for(const extra of [{cv:'/private/cv.pdf'},{cv:'/media/../cv.pdf'},{image:{path:'/media/x.mp4',alt:'x'}},{links:[{label:'x',url:'javascript:alert(1)'}]},{links:[{label:'x',url:'https://u:p@example.com'}]},{email:'x@example.com?subject=x'},{privateNotes:'secret'}]) assert.equal(profileSchema.safeParse({...base,...extra}).success,false);
});
const project=projectSchema.parse({projectId:'UI-99',routeId:'synthetic-case',title:'Illustrative fixture',summary:'Synthetic unit-test project.',engineeringCategory:'robotics',projectType:'coursework',developmentStatus:'in-development',technologyStack:['C++','Python'],featured:true,publicationEligibility:'approved',approvedMedia:[{path:'/media/synthetic.svg',kind:'image',alt:'Synthetic diagram'}]});
test('filters combine category, technology and status without mutating entries', () => {
  assert.equal(matchesProject(project,{category:'',technology:'',status:''}),true);
  assert.equal(matchesProject(project,{category:'robotics',technology:'C++',status:'in-development'}),true);
  assert.equal(matchesProject(project,{category:'robotics',technology:'ESP32',status:''}),false);
  assert.equal(matchesProject(project,{category:'control-automation',technology:'',status:''}),false);
  assert.deepEqual(project.technologyStack,['C++','Python']);
});
test('project adapter uses routeId and applies media base exactly once', () => {
  const card=projectCard(project,'/portfolio/');
  assert.equal(card.detailHref,'/projects/synthetic-case/');
  assert.equal(card.image?.src,'/portfolio/media/synthetic.svg');
  assert.equal(card.image?.src.includes('/portfolio/portfolio/'),false);
  assert.equal(projectCard({...project,approvedMedia:[]},'/').image,undefined);
  assert.equal(projectCard({...project,coverImage:null},'/').image,undefined);
  const cover=projectCard({...project,coverImage:{path:'/media/cover.png',alt:'Product view',framing:'contain'}},'/portfolio/');
  assert.equal(cover.image?.src,'/portfolio/media/cover.png');
  assert.equal(cover.image?.framing,'contain');
  assert.throws(()=>projectCard({...project,coverImage:{path:'/media/../private.png',alt:'Unsafe'}},'/'));
});
test('navigation exposes real routes with exactly one current page', () => {
  const nav=portfolioNavigation('/projects/');
  assert.equal(nav.filter(n=>n.current).length,1);assert.equal(nav[0]?.href,'/projects/');
  assert.equal(portfolioNavigation('/').some(n=>n.current),false);
});
test('project labels use readable category and abbreviated month timeline formats', () => {
  assert.equal(projectCategoryLabel('control-automation'),'ACS Project');
  assert.equal(projectCategoryLabel('computer-vision'),'Computer Vision');
  assert.equal(formatProjectTimeline({start:'2025-12',end:'2026-11'}),'Dec 2025 - Nov 2026');
});
