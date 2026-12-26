export type ProjectCategory = 'mobile' | 'qa' | 'web' | 'other'

export type ProjectStatus = 'planned' | 'in-progress' | 'completed' | 'archived'

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  category: ProjectCategory
  status: ProjectStatus
  startDate: string
  endDate: string | null
  technologies: string[]
  coverImage: string | null
  mockupImage: string | null
  featured: boolean
  repositoryUrl: string | null

  repositories?: {
    label: string
    url: string
  }[]
  demoUrl: string | null
  caseStudy: string | null
  documentationUrl?: string | null
  detailLayout?: 'standard' | 'compact'
}
