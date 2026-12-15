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

Git finalization and pull request merge pending.

Next development phase: Development 06 — Reusable UI Components.
