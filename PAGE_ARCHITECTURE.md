# Portfolio pages

Phase 05 implements page structure. The approved visual direction is preserved;
personal identity and real engineering content remain unpublished.

## Routes

| Route | Source | Content |
| --- | --- | --- |
| / | pages/index.astro | Personal introduction, featured work and optional profile sections |
| /projects/ | pages/projects/index.astro | Approved collection and accessible category/technology/status filters |
| /projects/[routeId]/ | pages/projects/[routeId].astro | Build-time collection render; zero pages when empty |
| /experience/ | pages/experience.astro | Professional, laboratory/research experience and education |
| /achievements/ | pages/achievements.astro | Research, competition, honor and award entries |
| /about/ | pages/about.astro | Biography, interests, expertise and optional approved contact/CV |
| /404.html | pages/404.astro | Working home/projects recovery links |

PortfolioLayout supplies route navigation, meaningful titles/descriptions, theme
controls and footer. BaseLayout retains noindex/nofollow until publication is
separately authorized. No production origin or canonical URL is guessed.

## Public profile boundary

profile-schema.ts defines a strict PublicProfile: display name, optional brand
and professional title/tagline, biography, interests, education, expertise,
experience, achievements, image/CV and contact links. Unknown fields are rejected.
profile-release.json is explicitly pending with a null profile.
production-profile.ts and verify:content both enforce this empty Phase 05 state.

An approved flag represents a reviewed export, not proof of consent. Phase 06
must review facts, rights and the actual media files before changing this lock.
Private drafts and approval correspondence never belong in this repository.
Optional image/CV paths use the existing public-media contract. Phase 06 must
also verify file existence and sanitization before permitting their release.

## Project adapters and filters

portfolio.ts adapts the existing schema using routeId, never a second slug.
Internal detail links remain unprefixed until uiHref applies the configured base;
media paths receive withBase exactly once before localMedia validation.

ProjectIndex derives options from its supplied approved entries. Category,
technology and status filters combine with AND. Native labelled selects and a
reset button support keyboards; an aria-live result count announces updates.
The form is hidden until enhancement is ready. Without JavaScript, all supplied
projects remain visible. Empty collections render no nonfunctional filters.
Missing matches offer filter recovery without changing the source collection.

## Engineering case studies

The static generator calls getCollection and render from astro:content.
CaseStudyLayout uses CaseStudyContent for title, summary, category/status,
timeline, personal role, technologies, table of contents, optional gallery,
local user-initiated video, approved external demonstration/repository links,
and navigation back to projects.

Trusted Markdown/MDX supplies only available engineering sections: problem,
objectives, architecture, hardware/software, implementation/algorithms, personal
contributions, challenges, validation, results, limitations and future work.
Unavailable sections are omitted. Existing project schema and fail-closed
production loader are unchanged.

## Development and test fixtures

/__design/ retains the component lab. /__pages/ demonstrates populated home,
filters and profile states; /__case-study/ demonstrates reading structure.
All are injected only for Astro dev and clearly labelled illustrative.

The isolated compiler-site has its own synthetic collection and route generator.
It exercises actual Markdown/MDX render and the same CaseStudyLayout while
outputting exclusively to ignored test output. Production remains zero projects,
zero profile records and zero engineering media. Verification rejects fixture
markers, routes and assets in dist.

## Composition and verification

The owner-supplied personal layout uses an identity-first compact hero and early
featured work. With no approved identity/image, the neutral introduction remains
compact and no portrait region is drawn. Conditional profile sections preserve
the requested order without fabricating data. Page-specific heading clamps top
out at 4rem; global tokens and font files stay unchanged.

All new section/category/status metadata follows the relevant title. Existing
keyboard, theme-state/label separation, reduced motion, media validation and
tablet video behavior remain in place. QA screenshots and detailed evidence
live outside this repository. Coverage and limitations are recorded in the
private phase report; targeted checks do not claim formal WCAG conformance.


## Rendering projections and evidence inspection

ProjectListItem and CaseStudyView are schema-derived presentation types. They do
not grant publication permission; the public data provider and release guards
remain authoritative. A private sibling review can render incomplete draft
metadata without assigning false project types or release approval.

CaseStudyContent optionally enables inspectMedia. MediaGallery then provides a
descriptive caption and a named full-size local-image link, preserving original
plates for detailed inspection. The option defaults off. Source URLs still pass
localMedia validation and receive their repository base exactly once upstream.

## Presentation refinement extension

A presentation may provide coverImage independently of approvedMedia. Undefined
retains the legacy first-image behavior; null deliberately chooses the neutral
cover fallback. Both Home and Projects must use the same adapter. Cover framing
is CSS only: contain retains the complete product, while portrait-video focuses
a portrait clip inside a landscape frame. Original engineering media stay intact.

CaseStudyContent supports named hero/facts slots and optional showGallery.
When a conditional named slot can be empty, hasHero explicitly controls the
header grid. Inline evidence is supplied by the caller; the default gallery,
video and repository actions remain available to ordinary collection pages.

The no-photo Home hero is compact and can expose profile-provided links/contact
alongside its project action. A provided focus list replaces the extra title row
in this composition. Portrait/CV/contact rendering still depends on profile data
from the guarded provider; presentation options do not change publication rights.
