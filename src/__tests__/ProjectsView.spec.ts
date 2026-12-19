import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub } from '@vue/test-utils'

import ProjectsView from '@/views/ProjectsView.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ProjectGrid from '@/features/projects/components/ProjectGrid.vue'
import ProjectCard from '@/features/projects/components/ProjectCard.vue'

import type { Project } from '@/types/project'

// ==================================================
// A. MOCK PROJECT DATA
// ==================================================

const { mockProjects } = vi.hoisted(() => ({
  mockProjects: [] as Project[],
}))

vi.mock('@/data/projects', () => ({
  projects: mockProjects,
}))

const testProjects: Project[] = [
  {
    id: 'test-project-001',
    slug: 'test-mobile-app',
    title: 'Test Mobile Application',
    description: 'A sample mobile application for component testing.',
    category: 'mobile',
    status: 'completed',
    startDate: '2025-10',
    endDate: '2025-12',
    technologies: ['Flutter', 'Dart'],
    coverImage: null,
    mockupImage: null,
    featured: true,
    repositoryUrl: null,
    demoUrl: null,
    caseStudy: 'test-mobile-app.md',
  },
  {
    id: 'test-project-002',
    slug: 'test-web-app',
    title: 'Test Web Application',
    description: 'A sample web application for component testing.',
    category: 'web',
    status: 'in-progress',
    startDate: '2026-12',
    endDate: null,
    technologies: ['Vue.js', 'TypeScript'],
    coverImage: null,
    mockupImage: null,
    featured: false,
    repositoryUrl: null,
    demoUrl: null,
    caseStudy: 'test-web-app.md',
  },
]

function setProjects(projects: Project[]) {
  mockProjects.splice(
    0,
    mockProjects.length,
    ...projects.map((project) => ({
      ...project,
      technologies: [...project.technologies],
    })),
  )
}

// ==================================================
// B. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountProjectsView() {
  return mount(ProjectsView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

// ==================================================
// C. PROJECTS VIEW TESTING
// ==================================================

describe('ProjectsView', () => {
  beforeEach(() => {
    setProjects(testProjects)
  })

  // TC-PROJECTS-001
  it('renders Projects as the main page heading', () => {
    const wrapper = mountProjectsView()

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('h1').text()).toBe('Projects')
  })

  // TC-PROJECTS-002
  it('renders one project card for each available project', () => {
    const wrapper = mountProjectsView()

    const projectCards = wrapper.findAllComponents(ProjectCard)

    expect(projectCards).toHaveLength(testProjects.length)

    expect(wrapper.findComponent(EmptyState).exists()).toBe(false)
  })

  // TC-PROJECTS-003
  it('renders the title of each available project', () => {
    const wrapper = mountProjectsView()

    const projectTitles = wrapper
      .findAllComponents(ProjectCard)
      .map((card) => card.get('h3').text())

    expect(projectTitles).toEqual(testProjects.map((project) => project.title))
  })

  // TC-PROJECTS-004
  it('renders the category of each available project', () => {
    const wrapper = mountProjectsView()

    const projectCards = wrapper.findAllComponents(ProjectCard)

    expect(projectCards[0]!.text()).toContain('Mobile Application')
    expect(projectCards[1]!.text()).toContain('Web Development')
  })

  // TC-PROJECTS-005
  it('provides case study links using the corresponding project slugs', () => {
    const wrapper = mountProjectsView()

    const projectLinks = wrapper.findAllComponents(RouterLinkStub)

    expect(projectLinks).toHaveLength(testProjects.length)

    expect(projectLinks.map((link) => link.props('to'))).toEqual(
      testProjects.map((project) => `/projects/${project.slug}`),
    )

    expect(projectLinks.map((link) => link.attributes('aria-label'))).toEqual(
      testProjects.map((project) => `View case study: ${project.title}`),
    )

    expect(projectLinks.every((link) => link.text() === 'View Case Study')).toBe(true)
  })

  // TC-PROJECTS-006
  it('renders the project grid using the all projects variant', () => {
    const wrapper = mountProjectsView()

    const projectGrid = wrapper.getComponent(ProjectGrid)

    expect(projectGrid.props('variant')).toBe('all')
    expect(projectGrid.props('projects')).toEqual(testProjects)
  })

  // TC-PROJECTS-007
  it('renders the empty state when no projects are available', () => {
    setProjects([])

    const wrapper = mountProjectsView()

    const emptyState = wrapper.getComponent(EmptyState)

    expect(emptyState.props('title')).toBe('No projects available')

    expect(emptyState.props('description')).toBe('There are no projects to display at the moment.')

    expect(emptyState.text()).toContain('No projects available')

    expect(emptyState.text()).toContain('There are no projects to display at the moment.')

    expect(wrapper.findAllComponents(ProjectCard)).toHaveLength(0)

    expect(wrapper.findComponent(RouterLinkStub).exists()).toBe(false)
  })

  // TC-PROJECTS-008
  it('preserves the heading hierarchy when the empty state is rendered', () => {
    setProjects([])

    const wrapper = mountProjectsView()

    const emptyState = wrapper.getComponent(EmptyState)

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('h1').text()).toBe('Projects')

    expect(emptyState.get('h2').text()).toBe('No projects available')

    expect(emptyState.find('h3').exists()).toBe(false)

    expect(wrapper.findAll('h1, h2, h3').map((heading) => heading.element.tagName)).toEqual([
      'H1',
      'H2',
    ])
  })
})
