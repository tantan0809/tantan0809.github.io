# Engineering Portfolio — UI Foundation

The static Astro foundation now includes a Phase 04 component library. The single production English page
is a technical smoke test. It is not the final portfolio homepage.

## Local runtime

Use the existing workspace-local Node **24.23.0** and npm **11.21.3**.
In PowerShell, start from the parent workspace and activate its existing
`.tools/Use-Node24.ps1` script, then enter `website`. The runtime is intentionally
outside this public repository. System Node and global configuration stay unchanged.

```powershell
. ..\.tools\Use-Node24.ps1
npm.cmd ci
npm.cmd run dev
```

The activation command above assumes the terminal is already in `website`.
Open the printed loopback URL (normally http://127.0.0.1:4321/).
Stop your server with Ctrl+C. No remote or hosting is configured.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Loopback development server |
| `npm run check` | Separate Astro/TypeScript diagnostics (`astro check`) |
| `npm run build` | Content and source guards, then static production build |
| `npm run preview` | Loopback preview of the existing production build |
| `npm test` | Deterministic schema, approval lock, media boundary and URL tests |
| `npm run test:compiler` | Actual Markdown/MDX CLI compilation in a synthetic fixture site |
| `npm run verify:dependencies` | Check lockfile prereleases against explicitly approved exceptions |
| `npm run verify:audit` | Run the npm security audit, failing on findings |
| `npm run verify:content` | Fail-closed empty production content/media check |
| `npm run verify:source` | Inspect source paths, imports and private directory boundaries |
| `npm run verify:build` | Inspect generated HTML/CSS, zero projects and configured base |
| `npm run verify` | Run dependency policy, source, content, tests, type checks, compiler test, build, output and security audit checks; fail on first nonzero exit |

Use `npm.cmd` instead of `npm` if Windows resolves another launcher.
Build output is `dist/`. Compiler fixture output is only in ignored
`.test-output/`; it is never copied to the production build.

## Dependencies

Exact direct versions are pinned; package-lock.json v3 fixes the resolved graph.
Verified with local Node 24.23.0 / npm 11.21.3:

| Package | Version |
| --- | --- |
| Astro | 7.4.7 |
| @astrojs/mdx | 8.1.6 |
| Vite | 8.4.0 |
| Tailwind CSS / @tailwindcss/vite | 4.3.5 |
| TypeScript | 6.0.3 |
| @astrojs/check | 0.9.12 |
| @types/node | 24.19.4 |
| YAML | 2.9.1 |

Zod 4.6.7 is consumed through Astro's supported astro/zod export.
TypeScript 6 stays within the checker's official peer range; TypeScript 7
is not supported by the selected checker. Node's stable built-in type stripping
runs the verification scripts.

### Narrow prerelease exception

The owner approved exactly get-tsconfig@5.0.0-beta.6 as an indirect dependency
required by the official stable Astro release, on 2026-12-01.
It is not a direct application dependency. npm explain confirms:
Astro 7.4.7 -> get-tsconfig 5.0.0-beta.6.

dependency-policy.json declares only that exact lockfile entry.
The verifier also enforces the stable Astro parent relationship, exact stable
direct versions, no direct parser dependency, and rejection of every other
prerelease, including optional platform packages. Build and full verify run this
gate. Tests reject attempts to broaden the exception or change its version.

Astro 7.4.8 and 7.4.13 were evaluated using official metadata and resolution-only
candidate lockfiles. Both resolved extra beta WASM dependencies through their
Rolldown constraints and were rejected. Astro 7.4.7 declares ^1.2.16 for Rolldown,
which legitimately resolves stable 1.3.4 with no extra beta packages. No override,
fork or out-of-range dependency is used. Future upgrades must rerun the same gates.

Both full and production-only npm audits reported zero vulnerabilities after
remediation. This is a point-in-time audit result. The parser remains a prerelease
build-time configuration dependency; its narrow approval does not establish a
general prerelease policy or guarantee future package behavior.

## Public collection and schema

`src/content.config.ts` defines a build-time custom loader restricted to
`src/content/projects/`. In bootstrap mode the loader verifies the publication
lock and clears its store. There are **zero production projects**.

`src/lib/project-schema.ts` is the shared strict Zod contract, using Astro's
supported `astro/zod` export. Fields:
projectId, title, routeId, summary, engineeringCategory, projectType,
developmentStatus, optional timeline (known YYYY-MM values only), optional
individualRole, technologyStack, featured, approvedMedia, optional githubUrl
and videoUrl, publicationEligibility. Unknown optional facts stay absent.
The stable `routeId` avoids overloading Astro's reserved slug handling.
`validateProjectSet` rejects duplicate IDs/routes. Media paths are restricted
to `/media/` and can be checked against existing regular files in
`public/media/`. HTTPS links reject credentials and loopback hosts; GitHub
links must identify a repository.

The deliberate Phase 03 custom loader is empty rather than a glob loader:
it cannot accidentally ingest a new Markdown file. Markdown/MDX support is
verified separately through the stable Astro CLI. The future approved export
loader is work for the authorized content integration phase.

## Publication procedure and limits

`content-release.json` is locked to `{ "phase": "bootstrap", "projects": [] }`.
Every production content or media file except empty directory markers fails
verification and build. Setting `publicationEligibility: approved` in a document
cannot unlock this gate.

Before a later content integration:
1. The owner reviews each private publication record and the right to disclose
   employer/client material, third-party images, source and personal data.
2. Resolve pending or denied permission outside this repository.
3. Prepare a sanitized export with only supported public fields and approved
   assets. Keep original reports, evidence registries and approval correspondence private.
4. Review the export and public Git diff, including filenames and metadata.
5. In the authorized content phase, replace the zero-entry lock with an exact
   reviewed release manifest (IDs, routes, hashes of content/assets and opaque
   approval references), validate uniqueness and asset boundaries, then enable
   the restricted Markdown/MDX loader.
6. Run validation and review the complete static output before any publication.

A manifest is a review declaration, not independent proof of real-world
permission. Schema validation and automated scans do not replace human review
of confidentiality or truthfulness. MDX is executable trusted source and must
be reviewed before export. No real owner project or contact details are present.

## Base paths

`src/lib/paths.ts` centralizes safe base and internal URL handling.
`PORTFOLIO_BASE` defaults to `/`. No production origin, owner username or
repository name has been guessed. Future GitHub Pages deployment must set
a verified Astro `site` URL and the repository `base`.

Explicit local-only subpath test:

```powershell
$env:PORTFOLIO_BASE='/__bootstrap-test__/'
npm.cmd run build
npm.cmd run verify:build
npm.cmd run preview
# Visit the printed origin + /__bootstrap-test__/
# Stop the preview, remove the test override, and restore the root build:
Remove-Item Env:PORTFOLIO_BASE
npm.cmd run build
```

## Repository and verification boundaries

Git is local to this application. Dependencies, generated output, caches,
environment files, logs and test artifacts are ignored. No remote or deployment
workflow is configured. Source guard checks paths and imports; review staging
manually as well. Production output is checked for a single bootstrap route,
zero projects, compiled Tailwind and absence of private path/evidence markers.

The test fixture site and synthetic project fixture describe no real achievement.
The verification tests validate software behavior, not robot hardware or research
results. Browser appearance, responsive design and accessibility audits belong to
later UI phases; this phase checks actual HTTP responses and generated resources.

## Phase 04 design preview

The reusable Astro library and local composition laboratory are available during
`npm run dev` at **http://127.0.0.1:4321/__design/**.
The root page remains a neutral bootstrap. Neither is a final portfolio homepage.

The preview is injected only for Astro's dev command. Production builds contain
no preview route, generic fixture content, SVG diagram or motion clip. Both
root and repository-subpath preview URLs return 404 in the production server.

### Components

| Family | Components |
| --- | --- |
| Layout | BaseLayout, Container, Header, Footer |
| Navigation | ThemeToggle, MobileMenu |
| UI | Button, SectionHeading, TechTag, ProjectStatus, EmptyState, Icon |
| Projects | ProjectCard, ProjectGrid |
| Profile | SkillCard, ExperienceItem |
| Media | MediaGallery, VideoEmbed |

Props are typed in each component; shared data shapes live in src/lib/ui.ts.
Components contain no personal details or real project records.
ProjectCard accepts optional media/status/tags/detail links. Missing images use
a neutral fallback; absent links are omitted. ProjectGrid supports zero entries.
The lab exercises missing and long data separately from Content Collections.

### Themes, interaction and media

An inline head script resolves light/dark/system before styles render.
The theme choice persists locally when storage works; blocked storage falls back
to an in-memory choice. System changes are observed when system mode is selected.
Theme-label elements use their own attribute, separate from the root state.

Mobile navigation uses native details/summary with Escape dismissal, visible
focus, heading focus after an anchor, and closure when switching to desktop.
Desktop links and all preview anchors point to existing local sections.

Video loads after the user activates its control and does not autoplay.
Local playback is browser-tested; YouTube URL normalization is tested without
making third-party playback requests. Gallery images have alt text and captions.

### Fonts and asset boundaries

Inter v4.1 and JetBrains Mono v2.304 are self-hosted under src/styles/fonts.
Original OFL licenses and source/hash manifests accompany the files; licenses
are linked in generated HTML. No external font requests are made.

src/dev/assets contains exactly two explicitly synthetic fixtures, with hashes:
a geometric SVG and a short motion test. They are not project evidence.
scripts/design-assets.ts permits only these reviewed UI files and the licensed
fonts. Every other source media file remains rejected. The original public
content guard and zero-project release manifest are unchanged.

The preview uses the existing withBase helper exactly once for local asset URLs.
Vite can inline a small SVG import as data:, which localMedia intentionally
rejects. Fixtures therefore use stable dev-local paths; the validator still
rejects data URLs, external paths, query flags, encoded traversal and filesystem URLs.

### Verification scope

Existing tests are preserved. UI URL/media regressions, strict diagnostics,
production-output checks and the normal verify pipeline cover the new library.
Actual Edge QA checks both themes at 320, 375, 768, 1024 and 1440 pixels,
menu/focus/keyboard, theme persistence and blocked storage, media, contrast,
console and failed requests. Browser tooling and screenshots remain outside
public application assets. This is targeted component verification, not formal
WCAG conformance or an all-browser audit.

User visual approval and final page/content integration are separate steps.
Phase 05, real content publication, remote repositories and deployment are not
part of this change.

## Official references

- [Astro installation](https://docs.astro.build/en/install-and-setup/)
- [Strict TypeScript and astro check](https://docs.astro.build/en/guides/typescript/)
- [Content Collections and custom loaders](https://docs.astro.build/en/guides/content-collections/)
- [MDX integration](https://docs.astro.build/en/guides/integrations-guide/mdx/)
- [Tailwind Vite integration for Astro](https://tailwindcss.com/docs/installation/framework-guides/astro)
- [GitHub Pages site/base](https://docs.astro.build/en/guides/deploy/github/)
- [Node 24 TypeScript](https://nodejs.org/docs/latest-v24.x/api/typescript.html)
- [npm registry metadata](https://registry.npmjs.org/)
- [YAML parser](https://eemeli.org/yaml/)

Phase 03 and its verification history are retained. Phase 04 supplies visual direction, typography,
tokens and reusable components under owner authorization. Stop before Phase 05.


## Phase 05 — current implementation

The owner accepted Phase 04 and authorized page implementation. Earlier phase
checkpoints above are historical. See PAGE_ARCHITECTURE.md for routes, typed public
profile, project adapters/filters, case-study rendering and privacy controls.

Run npm run dev to inspect /, /projects/, /experience/, /achievements/, /about/
and /404.html. The design lab remains /__design/; illustrative populated layouts
are /__pages/ and /__case-study/, development only.

The production profile is pending/null; no actual identity, contact/CV, project
or engineering media has been approved. Production has six static HTML files
and no detail pages. Phase 06, remotes, push and deployment are not authorized.
