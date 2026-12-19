import type { Project } from '@/types/project'

/**
 * Temporary project for development layout preview.
 * This is not a real portfolio project.
 */
export const featuredProjectPreview = {
  id: 'preview-project-001',
  slug: 'upcoming-project-preview',
  title: 'Upcoming Project',
  description:
    'Space reserved for my next software development project. This is a temporary development placeholder.',
  category: 'other',
  status: 'planned',
  startDate: '',
  endDate: null,
  technologies: [],
  coverImage: null,
  mockupImage: null,
  featured: true,
  repositoryUrl: null,
  demoUrl: null,
  caseStudy: null,
} satisfies Project
