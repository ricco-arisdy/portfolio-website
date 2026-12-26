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
      'An Android application designed to help palm oil farmers manage plantation records, harvest activities, maintenance expenses, data visualization, and PDF reports.',

    category: 'mobile',

    status: 'completed',

    startDate: '2025-10',

    endDate: '2025-12',

    technologies: [
      'Flutter',
      'Dart',
      'MVVM',
      'PHP',
      'MySQL',
      'REST API',
      'System Design',
      'Software Testing',
    ],

    coverImage: palmOilCover,

    mockupImage: palmOilMockup,

    featured: true,

    // TODO: Add the repository URL if publicly available.
    repositoryUrl: null,

    // TODO: Add the demo URL if available.
    demoUrl: null,

    documentationUrl:
      'https://drive.google.com/file/d/1GHl8AmQv-lJMnd7i20BvSzRxuMygX_-6/view?usp=sharing',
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

    caseStudy: 'personal-portfolio.md',
  },
] satisfies Project[]
