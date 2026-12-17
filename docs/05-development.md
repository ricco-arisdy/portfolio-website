# Development

## Development 04 — Design System Implementation

### Objective

Implement a consistent, responsive, accessible, and maintainable design system based on the approved UI/UX Design v1.0.

### Implementation

- Self-hosted Inter Variable font.
- Tailwind CSS v4 semantic design tokens.
- Light and dark color palettes.
- Responsive typography system.
- Four-point spacing system.
- Border radius and elevation tokens.
- Responsive container and grid utilities.
- shadcn-vue theme integration.
- Global theme management using Vue Composition API.
- Light, dark, and system theme preferences.
- Theme persistence using localStorage.
- Invalid theme preference fallback.
- Reactive system theme detection.
- Keyboard focus indicators.
- Reduced motion CSS support.
- Reusable touch target utility.

### Main Files

- `src/assets/styles/main.css`
- `src/assets/styles/theme.css`
- `src/composables/useTheme.ts`
- `src/types/theme.ts`
- `src/main.ts`

### Manual Testing Results

| Test Category                  | Total | Passed | Failed |
| ------------------------------ | ----: | -----: | -----: |
| Initial Theme Testing          |     5 |      5 |      0 |
| Functional & Visual Validation |    22 |     22 |      0 |
| Accessibility Initial Testing  |     8 |      8 |      0 |
| Total                          |    35 |     35 |      0 |

Manual testing pass rate: 100%.

### Regression Testing Results

| Test                      | Result                                   |
| ------------------------- | ---------------------------------------- |
| Type Checking             | Passed                                   |
| ESLint                    | Passed                                   |
| Oxlint                    | Passed — 0 warnings, 0 errors            |
| Unit Testing              | Passed — 1/1                             |
| Production Build          | Passed                                   |
| End-to-End Testing        | Passed — 3/3                             |
| Production Security Audit | Passed — 0 reported vulnerabilities      |
| Full Security Audit       | Known Issue — 5 moderate vulnerabilities |

### Production Build Metrics

| Metric              | Result   |
| ------------------- | -------- |
| Modules Transformed | 28       |
| Build Duration      | 213 ms   |
| CSS Bundle          | 22.59 KB |
| CSS Gzip            | 5.34 KB  |
| JavaScript Bundle   | 88.68 KB |
| JavaScript Gzip     | 34.46 KB |

### Known Security Issues

Five moderate vulnerabilities remain in transitive development dependencies associated with `@vue/test-utils`, `js-beautify`, `glob`, `editorconfig`, and `minimatch`.

The production dependency audit reports zero vulnerabilities.

A forced dependency downgrade is deferred due to potential compatibility issues. Temporary risk acceptance is proposed, with reassessment required before deployment.

### Technical Notes

- The temporary Design System Playground was removed after manual validation.
- The original App.vue was restored.
- Existing unit and E2E tests passed but do not specifically cover theme management.
- Full WCAG 2.2 AA compliance has not yet been verified.
- Color contrast and theme flash prevention require further validation.
- JavaScript-based animations must respect reduced motion preferences.
- Touch target utilities must be applied to permanent interactive components.

### Status

Implementation, initial validation, and development phase completed.

---

## Development 05 — Data Model & Static Content

### Objective

Implement strongly typed data models, centralized static portfolio content, Markdown-based project case studies, and automated data validation to establish a consistent and maintainable data foundation for subsequent UI development.

### Implementation

- TypeScript data models for all portfolio content.
- Centralized static data modules.
- Type-safe static data using the TypeScript `satisfies` operator.
- Personal profile and contact information.
- Educational background data.
- Professional experience data.
- Technical and soft skill categories.
- Project metadata and project status definitions.
- Professional certification data.
- Social media and contact links.
- Email and WhatsApp links generated from profile data.
- Markdown-based project case studies.
- Profile photo and curriculum vitae references.
- Nullable references for unavailable optional assets.
- Manual data consistency validation.
- Automated static data testing using Vitest.
- Test code refactoring to comply with linting rules.
- Application regression testing.

### Development Branch

- Branch: `feat/data-model-static-content`
- Base branch: `main`

### Main Files

#### Type Definitions

- `src/types/profile.ts`
- `src/types/education.ts`
- `src/types/experience.ts`
- `src/types/skill.ts`
- `src/types/project.ts`
- `src/types/certification.ts`
- `src/types/socialLink.ts`

#### Static Data

- `src/data/profile.ts`
- `src/data/education.ts`
- `src/data/experiences.ts`
- `src/data/skills.ts`
- `src/data/projects.ts`
- `src/data/certifications.ts`
- `src/data/socialLink.ts`

#### Markdown Content

- `src/content/projects/palm-oil-management.md`
- `src/content/projects/personal-portfolio.md`

#### Automated Testing

- `src/__tests__/static-data.spec.ts`

### Data Model Summary

| Data Model    | Purpose                                    |
| ------------- | ------------------------------------------ |
| Profile       | Personal profile and contact information   |
| Education     | Educational background                     |
| Experience    | Professional experience                    |
| Skill         | Technical and soft skill categories        |
| Project       | Project metadata and case study references |
| Certification | Professional certifications                |
| Social Link   | Social media and contact links             |

All portfolio data is maintained through static TypeScript modules without requiring a backend, database, authentication system, or CMS.

### Markdown Case Study Content

Two project case studies have been prepared:

- Palm Oil Plantation Management App.
- Personal Portfolio Website.

Each case study follows a consistent content structure:

1. Overview
2. Problem Statement
3. Objectives
4. My Role
5. Tech Stack
6. Key Features
7. System Architecture
8. Database Design or Data Management
9. UI/UX Design
10. Testing & Quality
11. Challenges & Solutions
12. Results & Achievements
13. Project Links

Markdown content is maintained separately from project metadata to improve content organization and maintainability.

Markdown rendering and UI integration will be implemented during Development 09 — Projects & Case Study.

### Asset Management

| Asset                       | Status    |
| --------------------------- | --------- |
| Profile Photo               | Available |
| Curriculum Vitae (PDF)      | Available |
| Palm Oil Project Cover      | Pending   |
| Personal Portfolio Cover    | Pending   |
| Application Screenshots     | Pending   |
| System Architecture Diagram | Pending   |
| ERD Diagram                 | Pending   |
| UI/UX Design Screenshots    | Pending   |
| BNSP Certificate            | Pending   |
| Certiport Certificate       | Pending   |
| Website Favicon             | Pending   |

Optional project and certification asset references remain nullable until the corresponding assets are available.

### Manual Testing Results

| Test Category      | Total | Passed | Failed |
| ------------------ | ----: | -----: | -----: |
| Profile Data       |     6 |      6 |      0 |
| Education Data     |     6 |      6 |      0 |
| Experience Data    |     6 |      6 |      0 |
| Skill Data         |     5 |      5 |      0 |
| Project Data       |    13 |     13 |      0 |
| Certification Data |     7 |      7 |      0 |
| Social Link Data   |     6 |      6 |      0 |
| Markdown Content   |     5 |      5 |      0 |
| Total              |    54 |     54 |      0 |

Manual testing pass rate: 100%.

### Unit Testing Results

Testing framework: Vitest v5.1.2.

Test file: `src/__tests__/static-data.spec.ts`.

| Test Suite         | Total | Passed | Failed |
| ------------------ | ----: | -----: | -----: |
| Profile Data       |     4 |      4 |      0 |
| Education Data     |     4 |      4 |      0 |
| Experience Data    |     4 |      4 |      0 |
| Skill Data         |     4 |      4 |      0 |
| Project Data       |     7 |      7 |      0 |
| Certification Data |     4 |      4 |      0 |
| Social Link Data   |     5 |      5 |      0 |
| Markdown Content   |     3 |      3 |      0 |
| Static Data Total  |    35 |     35 |      0 |
| Existing App Test  |     1 |      1 |      0 |
| Overall Total      |    36 |     36 |      0 |

Unit testing pass rate: 100%.

#### Validation Scope

- Required profile information.
- Email and phone number formats.
- Profile photo and CV references.
- Unique data identifiers.
- Valid date formats and date ranges.
- Education status consistency.
- GPA value consistency.
- Required experience information.
- Skill category and skill name consistency.
- Duplicate skill prevention.
- Unique and valid project slugs.
- Project status consistency.
- External URL formats.
- Optional asset and credential references.
- Social link consistency.
- Markdown file references.
- Required case study sections.

### Test Code Refactoring

Initial linting identified 25 errors related to the `vitest(no-conditional-expect)` rule.

Conditional assertions were refactored into unconditional assertions using short-circuit boolean expressions.

Additional improvements include:

- Improved date validation.
- Rejection of invalid year `0000`.
- Stricter profile contact information validation.
- Stricter profile asset reference validation.
- Explicit social link existence validation.
- Consistent test code organization.

| Validation        | Before       | After  |
| ----------------- | ------------ | ------ |
| Type Checking     | Passed       | Passed |
| Oxlint Errors     | 25           | 0      |
| Oxlint Warnings   | 0            | 0      |
| ESLint            | Not executed | Passed |
| Static Data Tests | 35/35        | 35/35  |
| Full Unit Tests   | 36/36        | 36/36  |

All identified linting errors were resolved without disabling linting rules or reducing the number of test cases.

No additional dependencies were required.

### Regression Testing Results

| Test                      | Result                                   |
| ------------------------- | ---------------------------------------- |
| Type Checking             | Passed                                   |
| ESLint                    | Passed                                   |
| Oxlint                    | Passed — 0 warnings, 0 errors            |
| Unit Testing              | Passed — 36/36                           |
| Production Build          | Passed                                   |
| End-to-End Testing        | Passed — 3/3                             |
| Production Security Audit | Passed — 0 reported vulnerabilities      |
| Full Security Audit       | Known Issue — 5 moderate vulnerabilities |

#### Testing Metrics

| Metric             | Result      |
| ------------------ | ----------- |
| Unit Test Files    | 2           |
| Total Unit Tests   | 36          |
| Passed Unit Tests  | 36          |
| Failed Unit Tests  | 0           |
| Unit Test Duration | 718 ms      |
| Total E2E Tests    | 3           |
| Passed E2E Tests   | 3           |
| Failed E2E Tests   | 0           |
| E2E Test Duration  | 9.5 seconds |

### Production Build Metrics

| Metric              | Result   |
| ------------------- | -------- |
| Modules Transformed | 28       |
| Build Duration      | 200 ms   |
| HTML Bundle         | 0.42 KB  |
| HTML Gzip           | 0.28 KB  |
| CSS Bundle          | 22.91 KB |
| CSS Gzip            | 5.42 KB  |
| JavaScript Bundle   | 88.68 KB |
| JavaScript Gzip     | 34.46 KB |

### Regression Comparison

| Metric                      | Development 04 | Development 05 |
| --------------------------- | -------------- | -------------- |
| Unit Tests Passed           | 1/1            | 36/36          |
| E2E Tests Passed            | 3/3            | 3/3            |
| Modules Transformed         | 28             | 28             |
| CSS Bundle                  | 22.59 KB       | 22.91 KB       |
| CSS Gzip                    | 5.34 KB        | 5.42 KB        |
| JavaScript Bundle           | 88.68 KB       | 88.68 KB       |
| JavaScript Gzip             | 34.46 KB       | 34.46 KB       |
| Production Vulnerabilities  | 0              | 0              |
| Development Vulnerabilities | 5              | 5              |

No regression failures were detected within the existing automated test scope.

Static data and Markdown content have not yet been integrated into the application UI. Production bundle size will be reassessed after UI integration.

### Known Security Issues

Five moderate vulnerabilities remain in transitive development dependencies associated with:

- `@vue/test-utils`
- `js-beautify`
- `glob`
- `editorconfig`
- `minimatch`

Related security advisories:

- GHSA-qxr8-q827-836c
- GHSA-c6wh-w8c3-cv3g
- GHSA-g3hv-75wg-m249
- GHSA-c859-jr93-m5j4

The production dependency audit reports zero vulnerabilities.

No new vulnerabilities were identified compared with Development 04.

The forced dependency downgrade to `@vue/test-utils@2.4.11` was not applied due to potential compatibility issues and the breaking change reported by npm audit.

The vulnerabilities remain unresolved and are documented as known development dependency issues.

Compatible security fixes must be reviewed, and the vulnerabilities must be reassessed before deployment.

### Technical Notes

- Portfolio content is centralized in static TypeScript modules.
- Data definitions are separated from presentation components.
- Optional properties remain nullable to support incomplete content.
- Email, phone number, profile photo, and CV references are required by the current profile tests.
- Email and WhatsApp links are derived from profile data to avoid duplication.
- Project and certification assets remain partially incomplete.
- Asset reference validation does not guarantee physical file availability.
- External URL validation checks URL formats rather than destination availability.
- Markdown rendering and sanitization have not yet been implemented.
- Static data has not yet been integrated into UI components.
- Automated data tests do not verify the factual accuracy of portfolio content.
- Code coverage percentage has not yet been measured.
- Existing E2E tests do not cover the final portfolio features.
- Five moderate development dependency vulnerabilities remain unresolved.
- Public contact information and personal documents must be reviewed before deployment.

### Status

Implementation, manual data validation, unit testing, regression testing, and development documentation completed.

Git finalization completed. Pull Request #4 merged into `main`.

- Implementation commit: `026c5da`
- Merge commit: `a060fa7`
- Status: Completed.

Next development phase: Development 06 — Reusable UI Components.

---

## Development 06 — Reusable UI Components

### Objective

Implement reusable, type-safe, responsive, and accessible UI components based on the approved design system, reducing duplication and establishing a consistent foundation for application layouts and feature sections.

### Development Branch

- Branch: `feat/reusable-ui-components`
- Base branch: `main`
- Base commit: `a060fa7`

### Implementation

- Reviewed component requirements and existing shadcn-vue primitives.
- Implemented SectionHeading, TechBadge, EmptyState, and ThemeToggle.
- Reused semantic design tokens and existing theme management.
- Added shadcn-vue Dropdown Menu for theme selection.
- Preserved the self-hosted Inter font and existing global styles by reverting unintended CLI-generated CSS changes.
- Created a temporary component playground for integration and visual validation.
- Performed responsive, accessibility, component unit, and regression testing.
- Removed the temporary playground and restored the original App.vue.

### Component Specifications

| Component | Public Interface | Responsibility |
| --- | --- | --- |
| SectionHeading | `title`, optional `description`, optional `align` (left or center; default left) | Semantic h2 heading, description, and decorative accent |
| TechBadge | `name` | Non-interactive technology badge using the secondary Badge variant |
| EmptyState | `title`, optional `description`, named `icon` and `action` slots | Empty content presentation with optional parent-provided action |
| ThemeToggle | No custom props or emitted events | Light, dark, and system theme selection through `useTheme()` |

ThemeToggle uses a controlled dropdown radio group, validates incoming preference values, displays the resolved theme icon, and exposes the current preference through its accessible name. The trigger uses the existing touch target utility. EmptyState uses a semantic h3 and hides its decorative icon from assistive technology.

### Main Files

#### Common Components

- `src/components/common/SectionHeading.vue`
- `src/components/common/TechBadge.vue`
- `src/components/common/EmptyState.vue`
- `src/components/common/ThemeToggle.vue`

#### UI Primitives

- `src/components/ui/dropdown-menu/` — generated shadcn-vue components and exports.
- Existing Button, Badge, Card, and Separator primitives were reviewed; Button and Badge are reused by the new common components.

#### Automated Testing

- `src/__tests__/SectionHeading.spec.ts`
- `src/__tests__/TechBadge.spec.ts`
- `src/__tests__/EmptyState.spec.ts`
- `src/__tests__/ThemeToggle.spec.ts`

#### Dependency Files

- `package.json`
- `package-lock.json`

### Dependency Changes

| Dependency | Previous Version | Current Version |
| --- | --- | --- |
| @lucide/vue | 1.91.0 | 1.92.0 |
| reka-ui | 2.12.0 | 2.12.0 |
| @vueuse/core (direct) | 15.1.0 | 15.1.0 |
| class-variance-authority | 0.7.1 | 0.7.1 |
| cn | 0.5.2 | 0.5.2 |

Dropdown Menu was generated using shadcn-vue CLI 2.9.0. The only direct dependency version change in package.json was the Lucide update. No additional testing dependencies were required.

Reka UI uses VueUse 14.4.0 transitively, while the project and motion-v use 15.1.0. No missing or invalid dependencies were reported. Forced deduplication and dependency overrides were not applied.

### Manual Testing Results

| Test Category | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| SectionHeading | 6 | 6 | 0 |
| TechBadge | 5 | 5 | 0 |
| EmptyState | 8 | 8 | 0 |
| ThemeToggle | 11 | 11 | 0 |
| Component Integration | 5 | 5 | 0 |
| Total | 35 | 35 | 0 |

Validation included optional content, alignment, long labels, slots, parent actions, theme selection, theme persistence, and synchronization between ThemeToggle instances.

### Responsive & Accessibility Testing

| Test Category | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| Responsive Validation | 15 | 15 | 0 |
| Accessibility Validation | 20 | 20 | 0 |
| Total | 35 | 35 | 0 |

Responsive validation covered mobile, tablet, and desktop widths, breakpoint transitions, content wrapping, horizontal overflow, and dropdown positioning. Accessibility validation covered keyboard navigation, visible focus, focus restoration, semantic elements, accessible names, selected states, decorative icons, touch targets, contrast, and reduced motion.

Combined manual testing: 70/70 passed (100%), based on developer-reported results. Full WCAG 2.2 AA compliance has not been established.

### Component Unit Testing Results

Testing framework: Vitest 5.1.2, Vue Test Utils 2.6.0, and jsdom 31.3.0.

| Test Suite | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| SectionHeading | 8 | 8 | 0 |
| TechBadge | 6 | 6 | 0 |
| EmptyState | 10 | 10 | 0 |
| ThemeToggle | 12 | 12 | 0 |
| New Component Total | 36 | 36 | 0 |
| Existing Static Data | 35 | 35 | 0 |
| Existing App | 1 | 1 | 0 |
| Overall Total | 72 | 72 | 0 |

#### Validation Scope

- SectionHeading: required title, optional description, alignment, semantic heading, and decorative accent accessibility.
- TechBadge: technology name, reactive prop updates, semantic span, secondary variant, long text content, and non-interactive behavior.
- EmptyState: required and optional content, named slots, absent slot containers, parent action callback, semantic heading, and decorative icon accessibility.
- ThemeToggle: trigger, accessible name, light and dark icons, available preferences, valid and invalid update events, radio group state, reactive labels, and multiple instances responding to shared mock state.

ThemeToggle tests use a mocked `useTheme()` composable and dropdown component stubs to isolate component behavior. They do not automatically validate the real composable, browser storage, system media queries, or actual dropdown interactions.

### Defect Tracking & Resolution

| Defect ID | Issue | Resolution | Status |
| --- | --- | --- | --- |
| DEV06-UT-001 | Missing mock function type parameter in EmptyState test | Added explicit `vi.fn<() => void>()` type parameter | Closed |
| DEV06-UT-002 | Unsupported `.exists()` call on the result of `wrapper.get()` | Removed redundant assertion; `get()` fails when the element is absent | Closed |

Both defects were confined to test code. All tests passed after correction without disabling linting rules or changing production components.

### Regression Testing Results

| Test | Result |
| --- | --- |
| Type Checking | Passed |
| ESLint | Passed |
| Oxlint | Passed — 0 warnings, 0 errors; 65 files checked |
| Unit Testing | Passed — 72/72 |
| Production Build | Passed |
| End-to-End Testing | Passed — 3/3 |
| Production Security Audit | Passed — 0 reported vulnerabilities |
| Full Security Audit | Known Issue — 5 existing moderate vulnerabilities |
| Dependency Validation | No reported missing or invalid dependencies |
| Git Changes Validation | Expected paths; tracked whitespace check passed |
| Regression Comparison | No blocking regression identified within tested scope |

#### Testing Metrics

| Metric | Result |
| --- | --- |
| Unit Test Files | 6 |
| Total Unit Tests | 72 |
| Passed Unit Tests | 72 |
| Failed Unit Tests | 0 |
| Unit Test Duration | 2.15 seconds |
| Total E2E Tests | 3 |
| Passed E2E Tests | 3 |
| Failed E2E Tests | 0 |
| E2E Test Duration | 8.5 seconds |

### Production Build Metrics

Vite version: 8.4.3.

| Metric | Result |
| --- | --- |
| Modules Transformed | 28 |
| Build Duration | 439 ms |
| HTML Bundle | 0.42 kB |
| HTML Gzip | 0.28 kB |
| CSS Bundle | 29.14 kB |
| CSS Gzip | 6.65 kB |
| JavaScript Bundle | 88.68 kB |
| JavaScript Gzip | 34.46 kB |

### Regression Comparison

| Metric | Development 05 | Development 06 | Change |
| --- | ---: | ---: | ---: |
| Unit Test Files | 2 | 6 | +4 |
| Unit Tests Passed | 36 | 72 | +36 |
| Unit Tests Failed | 0 | 0 | 0 |
| Unit Test Duration | 718 ms | 2.15 s | +1.432 s |
| Build Duration | 200 ms | 439 ms | +239 ms |
| Modules Transformed | 28 | 28 | 0 |
| CSS Bundle | 22.91 kB | 29.14 kB | +6.23 kB |
| CSS Gzip | 5.42 kB | 6.65 kB | +1.23 kB |
| JavaScript Bundle | 88.68 kB | 88.68 kB | 0 |
| JavaScript Gzip | 34.46 kB | 34.46 kB | 0 |
| E2E Tests Passed | 3 | 3 | 0 |
| Production Vulnerabilities | 0 | 0 | 0 |
| Full Audit Vulnerabilities | 5 | 5 | 0 |

CSS size increased by approximately 27.19%, and compressed CSS size increased by approximately 22.69%. Additional Tailwind utility detection is a plausible explanation, but bundle contents have not been analyzed to confirm the cause. JavaScript size remains unchanged because the new components are not yet integrated into the permanent application layout.

Bundle optimization is deferred until layout and homepage integration. Single-run timing measurements are not sufficient to establish a performance regression.

### Known Security Issues

Five moderate vulnerabilities remain in the development dependency chain involving `@vue/test-utils`, `js-beautify`, `glob`, `editorconfig`, and `minimatch`.

Related advisories:

- GHSA-qxr8-q827-836c
- GHSA-c6wh-w8c3-cv3g
- GHSA-g3hv-75wg-m249
- GHSA-c859-jr93-m5j4

The production dependency audit reports zero vulnerabilities. The full audit reports the same five moderate vulnerabilities as Development 05.

The forced downgrade to `@vue/test-utils@2.4.11` was not applied because npm reports a breaking change. These issues remain unresolved. Compatible fixes and development-environment risks must be reassessed before deployment.

### Technical Notes

- Common components are independent of feature-specific portfolio data.
- Existing theme management and semantic design tokens were preserved.
- The temporary ComponentPlayground was removed and the original App.vue restored.
- Permanent layout and routing integration are deferred to Development 07.
- Production build metrics do not represent the fully integrated portfolio application.
- Existing Playwright tests cover the starter application, not the new components or final portfolio features.
- ThemeToggle unit tests validate component behavior against mocked dependencies; actual theme and dropdown behavior was validated manually.
- jsdom assertions do not establish visual layout, text clipping, or full browser accessibility behavior.
- Code coverage has not been measured; test pass rate is not code coverage.
- Full WCAG 2.2 AA compliance has not been verified.
- The existing unmatched root route warning is expected until routing integration.
- Tracked changes passed `git diff --check`; new untracked files require a staged whitespace check before commit.
- Validation results are based on developer-reported manual tests and terminal output, not an independent repository audit.

### Status

Implementation, manual validation, component unit testing, and regression testing completed.

Development documentation and Git finalization completed. Pull Request #5 merged into `main`.

- Implementation commit: `01a6c1a`
- Merge commit: `9fd28e5`
- Status: Completed.

Next development phase: Development 07 — Layout & Routing.

---

## Development 07 — Layout & Routing

### Objective

Integrate the design system, reusable components, static content, shared application layout, navigation, and routing into a responsive portfolio foundation. Full homepage sections and Markdown case study rendering remain outside this stage.

### Development Branch

- Branch: `feat/layout-routing`
- Base branch: `main`
- Base commit: `9fd28e5`
- Final regression date: 2026-12-17

### Implementation

- Centralized navigation configuration and section identifiers.
- Shared MainLayout with sticky navbar, flexible main content, footer, and keyboard skip link.
- Desktop navigation and expandable mobile navigation; mobile menu closes on navigation, Escape, outside interaction, and desktop breakpoint transition.
- Footer with validated social links, dynamic year, and back-to-top action.
- Lazy-loaded Vue Router views using HTML5 history.
- Active section tracking, sticky-header anchor offsets, saved scroll positions, and reduced-motion-aware scrolling.
- Existing theme selection integrated into the permanent layout.
- EmptyState heading level made configurable (h2 or h3; default h3).
- HTML language set to English and document title set to Portfolio.
- Explicit sequential keyboard focus for application links to address observed WebKit behavior.
- Light-mode muted foreground contrast improved; see `04-ui-ux-design.md`.
- No new dependencies; E2E TypeScript validation script added.

### Architecture and Routes

App.vue renders MainLayout, which contains AppNavbar, RouterView, and AppFooter. AppNavbar uses MobileMenu and ThemeToggle. The useActiveSection composable coordinates active navigation with the current route and homepage scroll position. Static TypeScript data supplies profile, project, and social information.

| Route | View | Responsibility |
| --- | --- | --- |
| `/` | HomeView | Homepage foundation and section anchors |
| `/projects` | ProjectsView | Project list foundation |
| `/projects/:slug` | ProjectDetailView | Project lookup, metadata, and invalid-slug fallback |
| Catch-all | NotFoundView | Unknown route fallback |

Homepage anchors: `#about`, `#experience`, `#skills`, `#projects`, `#certifications`, `#contact`. Home navigation returns to `/`. Manual scrolling updates active navigation without rewriting the URL hash. Valid project detail routes activate Projects; invalid slugs and unknown routes have no active section. Production hosting must support SPA history fallback; deployment configuration remains pending.

### Main Files

| File | Responsibility |
| --- | --- |
| `src/App.vue` | Root layout integration |
| `src/layouts/MainLayout.vue` | Shared page structure and skip link |
| `src/components/layout/AppNavbar.vue` | Desktop navigation and theme integration |
| `src/components/layout/MobileMenu.vue` | Responsive navigation panel |
| `src/components/layout/AppFooter.vue` | Social links and footer actions |
| `src/composables/useActiveSection.ts` | Route-aware active section and listener lifecycle |
| `src/utils/constants.ts` | Brand and navigation configuration |
| `src/router/index.ts` | Routes and scroll behavior |
| `src/views/HomeView.vue` | Homepage placeholders and anchors |
| `src/views/ProjectsView.vue` | Project list |
| `src/views/ProjectDetailView.vue` | Project detail foundation |
| `src/views/NotFoundView.vue` | Unknown route fallback |
| `src/components/common/EmptyState.vue` | Configurable heading semantics |
| `src/assets/styles/main.css` | Anchor offset utility |
| `src/assets/styles/theme.css` | Muted foreground revision |
| `src/data/socialLink.ts` | LinkedIn URL update |
| `index.html` | Language and title |
| `package.json`, `e2e/tsconfig.json`, `playwright.config.ts` | E2E typing and testing configuration |

### Manual Validation

Developer-reported results from successive validation rounds (not distinct cumulative test counts):

| Validation round | Passed |
| --- | ---: |
| Layout integration smoke checks | 31/31 |
| Active section and scroll management | 126/126 |
| Layout and routing integration | 152/152 |
| Final integration checks | 19/19 |
| Responsive and accessibility checks | 325/325 |
| Targeted responsive/accessibility retesting | 17/17 |
| DEV07-006 visual retesting | 10/10 |
| Lighthouse checks | 24/24 reported |

Lighthouse checks covered six route scenarios, desktop/mobile, and light/dark modes. Individual scores are not all retained in the available evidence. These checks do not establish full WCAG 2.2 AA compliance or final-feature performance.

### Automated Testing

Vitest 5.1.2, Vue Test Utils, jsdom, and Playwright 1.66.0. Eleven new unit/integration suites were added; existing App and EmptyState tests were updated.

| Suite | Passed |
| --- | ---: |
| navigation | 6/6 |
| AppNavbar | 12/12 |
| MobileMenu | 17/17 |
| AppFooter | 14/14 |
| MainLayout | 8/8 |
| HomeView | 6/6 |
| ProjectsView | 8/8 |
| ProjectDetailView | 12/12 |
| NotFoundView | 5/5 |
| router | 18/18 |
| useActiveSection | 21/21 |
| New suite subtotal | 127/127 |
| Existing suites, including updated EmptyState | 73/73 |
| Total | 200/200 |

Permanent E2E files: `e2e/layout.spec.ts`, `e2e/navigation.spec.ts`, `e2e/scroll.spec.ts`, `e2e/theme.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/helpers/navigation.ts`, `e2e/helpers/scroll.ts`, and `e2e/tsconfig.json`. Starter `e2e/vue.spec.ts` and temporary diagnostic tests were removed.

| E2E suite | Cases per engine | Executions passed |
| --- | ---: | ---: |
| Layout | 8 | 24/24 |
| Navigation | 13 | 39/39 |
| Scroll | 12 | 36/36 |
| Theme | 7 | 21/21 |
| Accessibility | 9 | 27/27 |
| Total | 49 | 147/147 |

Chromium, Firefox, and WebKit each passed 49 cases. There are 249 distinct automated cases and 347 final executions. HTML reports and test results are Git-ignored. The earlier consolidated report showed 147 passed, zero failed, flaky, or skipped; the final regression terminal separately confirms 147 passed.

### Defect Tracking and Resolution

Consolidated register based on historical development records. Descriptive titles are normalized; exact original wording, individual severity/priority, and detection dates are not available for every record. Fixed denotes a reported correction, not independent verification of every historical root cause.

| ID | Finding | Corrective action / disposition | Status |
| --- | --- | --- | --- |
| DEV07-001 | Unsupported Lucide brand icon exports | Generic footer icons; official brand icons deferred | Fixed |
| DEV07-002 | View Projects navigation concern | Could not reproduce | Not reproducible |
| DEV07-003 | Active navigation after refresh | Wait for router readiness and DOM update | Fixed |
| DEV07-004 | Missing HTML language | Set `lang="en"` | Fixed |
| DEV07-005 | Default page title | Set Portfolio title | Fixed |
| DEV07-006 | Muted contrast limitation | Darken light muted foreground; preventive improvement | Fixed |
| DEV07-007 | Color-only active navigation | Add underline indicator | Fixed |
| DEV07-008 | EmptyState heading hierarchy | Add headingLevel and use h2 for view fallbacks | Fixed |
| DEV07-009 | Outdated starter E2E assertion | Replace starter suite with permanent suites | Fixed |
| DEV07-UT-001 | Boolean type inference issue | Correct test typing; exact historical declaration unavailable | Fixed |
| DEV07-UT-002 | EventTarget method context | Bind methods in typed mocks | Fixed |
| DEV07-UT-003 | Implicit any | Type test wrappers | Fixed |
| DEV07-UT-004 | VueWrapper generic incompatibility | Type RouterLinkStub wrappers | Fixed |
| DEV07-UT-005 | Normalized route type mismatch | Use actual memory-history navigation | Fixed |
| DEV07-UT-006 | Intermittent router test timeout | Serial unit execution; root cause unconfirmed | Mitigated |
| DEV07-UT-007 | matchMedia mock typing | Typed mocks | Fixed |
| DEV07-UT-008 | Lifecycle coverage gap | Add lifecycle tests | Fixed |
| DEV07-E2E-001 | ESM import extension error | Explicit `.js` relative imports | Fixed |
| DEV07-E2E-002 | Short-page vertical overflow | Flexible main and NotFoundView layout | Fixed |
| DEV07-E2E-003 | Window type assertion error | Typed Window intersection and guard | Fixed |
| DEV07-E2E-004 | Missing direct assertions | Add direct test assertions | Fixed |
| DEV07-E2E-005 | Theme menu locator mismatch | Locate menu by contained radio item | Fixed |
| DEV07-E2E-006 | Focus outline offset mismatch | Use numeric tolerance for fractional rendering | Fixed |
| DEV07-E2E-007 | Hidden theme trigger during expanded menu | Include hidden trigger for expanded-state assertion | Fixed |
| DEV07-E2E-008 | Horizontal overflow test timeout | Serial E2E execution; root cause unconfirmed | Mitigated |
| DEV07-E2E-009 | Firefox reload HTTP 304 assertion | Accept successful response or 304; retain navigation assertions | Fixed |
| DEV07-E2E-010 | Firefox direct hash offset | Add CSS anchor-offset utility to homepage sections | Fixed |
| DEV07-E2E-011 | WebKit sequential keyboard navigation | Add tabindex=0 to 12 link declarations across eight files | Fixed |

Summary: 28 records, 25 fixed/improved, 2 mitigated, 1 not reproducible. No known open blocking defects within the tested scope. Official brand icon enhancement DEV10-ENH-001 is deferred and excluded from the defect count.

#### Key Retesting Evidence

- DEV07-E2E-002: layout suite 8/8 and manual retest 5/5 after flex layout correction.
- DEV07-E2E-009/010: isolated Firefox tests passed; direct anchor offset error reduced from approximately 72.67 px to 0.33 px, within the 4 px tolerance. Firefox and Chromium full suites passed after correction.
- DEV07-E2E-011: plain HTML diagnostic reproduced native-link focus behavior in the tested WebKit environment. Explicit tabindex=0 restored sequential focus. Four previously failing tests and all nine WebKit accessibility tests passed; subsequent full cross-browser regression passed. Internal browser setting was not established.
- DEV07-UT-006 and DEV07-E2E-008: isolated/serial retests passed. Parallel resource contention is suspected, not confirmed. No permanent timeout increase or worker configuration change was made.
- DEV07-006: light-mode muted foreground changed from `#64748b` to `#475569`. Static validation passed; targeted accessibility E2E 27/27 passed in 1.3 minutes; manual visual checks 10/10 passed. A design-token limitation was confirmed, not a rendered normal-text WCAG violation. Final full regression passed after the change.

### Final Regression Testing

Environment: Windows, Node.js 26.15.0, npm 12.2.3, Vitest 5.1.2, Vite 8.4.3, Playwright 1.66.0.

| Validation | Result |
| --- | --- |
| Branch and tracked whitespace check | Passed |
| Application TypeScript | Passed |
| E2E TypeScript | Passed |
| Oxlint | 0 warnings, 0 errors; 92 files, 144 rules |
| ESLint | Passed |
| Unit/integration | 200/200; 17 files; 17.31 s |
| Production build | Passed |
| E2E | 147/147; 9.0 minutes |
| Production dependency audit | 0 reported vulnerabilities |
| Full dependency audit | 5 moderate vulnerabilities; unresolved |

Commands used:

```powershell
npm run type-check
npm run type-check:e2e
npm run lint
npm run test:unit -- --run --maxWorkers=1
npm run build
npm run test:e2e -- --workers=1 --reporter=line,html
npm audit --omit=dev
npm audit
```

### Production Build Metrics

| Metric | Result |
| --- | ---: |
| Modules transformed | 2,979 |
| Build duration | 11.77 s |
| HTML / gzip | 0.41 / 0.28 kB |
| CSS / gzip | 32.26 / 7.37 kB |
| Main JS / gzip | 240.97 / 85.88 kB |
| Total JS / gzip | 251.35 / 90.90 kB |
| Profile image | 14.57 kB |
| Font assets (seven subsets) | 218.81 kB |

| JavaScript chunk | kB | Gzip kB |
| --- | ---: | ---: |
| Main | 240.97 | 85.88 |
| HomeView | 1.85 | 0.92 |
| ProjectsView | 1.70 | 0.85 |
| ProjectDetailView | 4.13 | 1.74 |
| NotFoundView | 1.48 | 0.76 |
| EmptyState | 1.05 | 0.59 |
| ArrowRight | 0.17 | 0.16 |

Totals are sums of displayed rounded chunk sizes. Lazy route chunks do not all represent initial page downloads. Bundle attribution and final performance optimization remain pending.

### Regression Comparison

| Metric | Development 06 | Development 07 |
| --- | ---: | ---: |
| Unit/integration cases passed | 72 | 200 |
| E2E executions passed | 3 | 147 |
| CSS / gzip (kB) | 29.14 / 6.65 | 32.26 / 7.37 |
| Total JS / gzip (kB) | 88.68 / 34.46 | 251.35 / 90.90 |
| Production audit findings | 0 | 0 |
| Full audit findings | 5 | 5 |

### Known Security Issues

The same five moderate vulnerabilities remain in the development dependency chain involving `@vue/test-utils`, `js-beautify`, `glob`, `editorconfig`, and `minimatch`. Advisories: GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4. npm proposes a forced downgrade to `@vue/test-utils@2.4.11` and reports a breaking change. This was not applied. Review compatible fixes and reassess development-environment risks before deployment. Zero production audit findings do not establish absence of all security risks.

### Technical Notes and Limitations

- Homepage sections are placeholders; complete homepage implementation is Development 08. Markdown rendering and sanitization remain Development 09 work.
- Final E2E regression used the Vite development server, not production preview. Production build succeeded separately.
- Single-worker execution mitigates intermittent timeouts; root causes remain unconfirmed.
- Individual traceability of the 38 automated testing requirements was not reverified; area-level acceptance was used.
- Full WCAG 2.2 AA compliance, code coverage, screen-reader testing, and actual Safari compatibility have not been established.
- Theme flash prevention and final performance assessment remain pending.
- Favicon and optional project/certification assets remain pending; review public contact information and documents before deployment.
- Historical defect evidence is incomplete for some records; do not interpret the register as an independent audit.
- Tracked whitespace check passed; staged whitespace check including new files is required before commit.
- Development 01–03 historical documentation is not present in this file and has not been reconstructed.

### Status

Implementation, manual validation, automated testing, defect review, and final regression completed with documented limitations. Development documentation prepared for review. Git commit, push, and pull request merge pending.

Next development phase after merge: Development 08 — Homepage Implementation.
