## Overview

The Personal Portfolio Website is a responsive web application developed to showcase my professional experience, technical skills, certifications, and software development projects.

The project demonstrates the practical application of a structured Software Development Life Cycle (SDLC), covering requirement analysis, system design, UI/UX design, development, software testing, and production deployment.

## Problem Statement

Traditional resumes provide limited space to explain technical projects, architectural decisions, development processes, and software testing activities.

A dedicated portfolio website provides a centralized platform to present professional information and detailed project documentation in a structured and accessible format.

## Objectives

- Establish a professional online presence.
- Showcase technical skills and work experience.
- Present detailed project case studies.
- Demonstrate software engineering practices.
- Implement a responsive and accessible user interface.
- Apply software testing and quality assurance practices.
- Maintain a scalable and maintainable portfolio website.

## My Role

Independent Developer.

My responsibilities include:

- Project planning.
- Requirement analysis.
- System design.
- UI/UX design.
- Frontend development.
- Software testing.
- Version control and repository management.
- Production deployment.
- Project documentation.

## Tech Stack

### Frontend

- Vue.js
- TypeScript
- Vite
- Vue Router

### UI and Styling

- Tailwind CSS
- shadcn-vue
- Reka UI
- Lucide
- Motion for Vue

### Content Management

- TypeScript Static Data
- Markdown
- markdown-it
- DOMPurify

### Software Testing

- Vitest
- Vue Test Utils
- Playwright

### Development Tools

- Git
- GitHub
- ESLint
- Oxlint
- Prettier

### Deployment

- Vercel
- GitHub Integration

## Development Process

The project follows a structured Software Development Life Cycle.

### Requirement Analysis

Defined the project objectives, functional requirements, non-functional requirements, target audience, and application scope.

### System Design

Designed the application architecture, directory structure, data models, routing structure, and component organization.

### UI/UX Design

Defined the visual identity, design system, page layouts, responsive behavior, and user interface components.

### Development

Implemented the application incrementally using reusable components, feature modules, composables, and structured content.

### Testing and Validation

Conducted unit testing, component testing, cross-browser end-to-end testing, static code validation, production build validation, and production preview verification.

### Production Deployment

Configured the application for static hosting and deployed it to Vercel through GitHub integration.

## Key Features

### Professional Profile

- Professional introduction.
- About section.
- Education history.
- Work experience.
- Categorized technical skills.
- Professional certifications.

### Project Showcase

- Featured projects on the homepage.
- Dedicated projects listing page.
- Individual project detail pages.
- Project cover images and device mockups.
- Technology stack information.
- Markdown-based project case studies.
- Project repository and live demo links when available.

### Contact and Professional Resources

- Professional contact information.
- Social profile links.
- Downloadable CV.

### User Experience

- Responsive desktop, tablet, and mobile layouts.
- Light and dark themes.
- System theme preference.
- Active section navigation.
- Mobile navigation.
- Keyboard navigation and focus indicators.
- Reduced motion support.

## System Architecture

The website uses a client-side rendered architecture built with Vue.js.

The architecture separates presentation components, feature modules, composables, static data, and content files.

### Presentation Layer

Vue components, feature modules, and layouts handle user interaction and visual presentation.

Reusable UI components provide consistent styling and behavior across the application.

### Application Logic

Vue composables provide reusable application logic, including theme management and active section tracking.

Vue Router manages navigation between the homepage, projects listing page, project detail pages, and fallback routes.

### Data and Content

TypeScript files store structured portfolio information, while Markdown files contain detailed project documentation.

Markdown content is processed using markdown-it and sanitized using DOMPurify before rendering.

### Infrastructure

The website is hosted on Vercel without requiring a dedicated backend server or database.

SPA rewrite configuration is provided through vercel.json to support direct URL access and page refreshes on client-side routes.

## Data Management

Portfolio information is managed through structured TypeScript data models:

- Profile
- Education
- Experience
- Skill
- Project
- Certification
- Social Link

Detailed project case studies are stored in separate Markdown files.

This approach allows portfolio content to be updated independently of presentation components.

## UI/UX Design

The website follows a minimalist professional design approach combined with a Bento Grid layout.

The design system includes:

- Semantic color tokens.
- Consistent typography.
- Responsive spacing.
- Reusable UI components.
- Light and dark themes.
- Keyboard focus indicators.
- Reduced motion support.

The interface is designed to provide a consistent experience across desktop, tablet, and mobile devices.

## Testing & Quality

### Static Code Validation

Code quality and consistency are evaluated using:

- TypeScript type checking.
- ESLint.
- Oxlint.
- Prettier.

### Unit and Component Testing

Vitest and Vue Test Utils are used to evaluate:

- Utility functions.
- Data models and validation.
- Application composables.
- Reusable UI components.
- Navigation and routing behavior.
- Page and feature components.

### End-to-End Testing

Playwright is used to evaluate application behavior across three browser engines:

- Chromium.
- Firefox.
- WebKit.

The test suite covers navigation, scrolling behavior, responsive layouts, theme management, and accessibility-related interactions.

### Release Validation Results

The pre-deployment release validation recorded the following results:

| Validation               | Result         |
| ------------------------ | -------------- |
| TypeScript Type Checking | Passed         |
| ESLint and Oxlint        | Passed         |
| Unit and Component Tests | 625/625 passed |
| Chromium E2E             | 53/53 passed   |
| Firefox E2E              | 53/53 passed   |
| WebKit E2E               | 53/53 passed   |
| Production Build         | Passed         |
| Production Preview       | Passed         |

A total of 784 test executions passed across unit, component, and cross-browser end-to-end testing.

These results were combined from full test runs and targeted retests, with no unresolved test failures at the completion of pre-deployment validation.

Existing tests were updated when implemented features changed the expected application behavior.

## Version Control and Development Workflow

Git and GitHub are used for source code management and development tracking.

The development workflow includes:

- Feature-based branches.
- Incremental implementation.
- Conventional commit messages.
- Pull requests.
- Feature integration into the main branch.
- Branch cleanup after merging.

This workflow supports organized development and traceable project changes.

## Deployment

The website is deployed to Vercel using GitHub repository integration.

### Deployment Configuration

| Configuration     | Value         |
| ----------------- | ------------- |
| Hosting Platform  | Vercel        |
| Git Provider      | GitHub        |
| Production Branch | main          |
| Framework         | Vite          |
| Build Command     | npm run build |
| Output Directory  | dist          |
| Architecture      | Static SPA    |
| Protocol          | HTTPS         |

### Automated Build and Deployment

The GitHub integration supports automated builds and deployments when changes are pushed to the repository.

The intended deployment workflow includes:

- Local development and validation.
- Feature branch commits and pushes.
- Preview deployments.
- Pull request review and integration.
- Automated production builds and deployment from the main branch.

Linting, unit testing, and end-to-end testing are performed separately from the Vercel deployment pipeline.

## Challenges & Solutions

### Content Maintainability

**Challenge:** Portfolio information should remain easy to update without modifying presentation components.

**Solution:** Separated structured TypeScript data and Markdown content from Vue components.

### Theme Consistency

**Challenge:** Maintaining a consistent visual appearance across light and dark modes.

**Solution:** Implemented semantic design tokens and centralized theme management.

### Navigation and Responsive Behavior

**Challenge:** Maintaining consistent navigation behavior across homepage sections, project pages, and different screen sizes.

**Solution:** Implemented reusable navigation components, Vue Router integration, active section tracking, and responsive layouts.

### Project Scalability

**Challenge:** Supporting additional projects and portfolio information without restructuring the application.

**Solution:** Applied a hybrid feature-based and layer-based project structure with reusable project components and structured data models.

### Test Maintenance

**Challenge:** Existing test expectations became outdated as page content, navigation behavior, and component implementations evolved.

**Solution:** Updated affected test expectations and selectors to reflect the implemented behavior, followed by targeted validation of the affected features.

### SPA Deployment

**Challenge:** Client-side routes require appropriate hosting configuration to support direct URL access and page refreshes.

**Solution:** Added SPA rewrite configuration through vercel.json to route application requests to the Vue application entry point.

## Results & Achievements

Completed development milestones include:

- Project planning and requirement analysis.
- System design.
- UI/UX design specification.
- Vue.js project initialization.
- Dependency configuration.
- Project structure setup.
- Reusable UI component implementation.
- Layout and routing implementation.
- Homepage implementation.
- Projects listing page implementation.
- Project detail page implementation.
- Markdown-based case study integration.
- Unit, component, and cross-browser end-to-end testing.
- Production build validation.
- Production preview validation.
- GitHub and Vercel integration.
- Initial production deployment.

The website provides a centralized platform for presenting professional information and documenting software development projects.

The initial development scope has been implemented, validated, and deployed to production.

The website is publicly accessible and can be maintained through future repository updates.

## Project Links

- [GitHub Repository](https://github.com/ricco-arisdy/portfolio-website)
- [Live Website](https://ricco-arisdy-portfolio.vercel.app)
