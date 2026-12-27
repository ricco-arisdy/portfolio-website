import type { Project } from '@/types/project'

import palmOilCover from '@/assets/images/projects/palm-oil-management/cover.webp'
import palmOilMockup from '@/assets/images/projects/palm-oil-management/mockup.webp'

import portfolioCover from '@/assets/images/projects/personal-portfolio/cover.webp'
import portfolioMockup from '@/assets/images/projects/personal-portfolio/mockup.webp'

export const projects = [
  {
    id: 'project-001',

    slug: 'palm-oil-management',

    title: 'Palm Oil Plantation Management App',

    description:
      'An end-to-end Android application featuring 7 functional modules for digitizing palm oil plantation records, managing harvest and maintenance activities, visualizing financial data, and generating PDF reports.',
    category: 'mobile',

    status: 'completed',

    startDate: '2025-10',

    endDate: '2025-12',

    technologies: [
      'Flutter',
      'Dart',
      'MVVM',
      'Provider',
      'PHP',
      'MySQL',
      'REST API',
      'Three-Tier Architecture',
      'System Design',
      'Software Testing',
    ],

    coverImage: palmOilCover,

    mockupImage: palmOilMockup,

    featured: true,

    repositoryUrl: null,

    repositories: [
      {
        label: 'Mobile Application (Flutter)',
        url: 'https://github.com/ricco-arisdy/project_taniapp_ta.git',
      },
      {
        label: 'Backend API (PHP)',
        url: 'https://github.com/ricco-arisdy/backend-ta.git',
      },
    ],

    demoUrl: null,

    documentationUrl:
      'https://drive.google.com/file/d/1kmYf6PUqZwJPVXkyCgH8TuruRI9kxGlx/view?usp=sharing',

    detailLayout: 'compact',

    caseStudy: 'palm-oil-management.md',
  },
  {
    id: 'project-002',

    slug: 'personal-portfolio',

    title: 'Personal Portfolio Website',

    description:
      'A responsive professional portfolio website showcasing work experience, technical skills, certifications, and detailed project case studies.',

    category: 'web',

    status: 'completed',

    startDate: '2026-12',

    endDate: '2026-12',

    technologies: [
      'Vue.js',
      'TypeScript',
      'Vite',
      'Vue Router',
      'Tailwind CSS',
      'shadcn-vue',
      'Vitest',
      'Playwright',
    ],

    coverImage: portfolioCover,

    mockupImage: portfolioMockup,

    featured: true,

    repositoryUrl: 'https://github.com/ricco-arisdy/portfolio-website',

    demoUrl: 'https://ricco-arisdy-portfolio.vercel.app',

    documentationUrl:
      'https://drive.google.com/file/d/1umrMLTMox8NWDkUMg2O7swfUS5havebX/view?usp=sharing',

    detailLayout: 'compact',

    caseStudy: 'personal-portfolio.md',
  },
] satisfies Project[]
