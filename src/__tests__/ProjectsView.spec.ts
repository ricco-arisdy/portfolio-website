import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub, type VueWrapper } from '@vue/test-utils'

import ProjectsView from '@/views/ProjectsView.vue'
import EmptyState from '@/components/common/EmptyState.vue'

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
    featured: true,
    repositoryUrl: null,
    demoUrl: null,
    caseStudy: null,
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
    featured: false,
    repositoryUrl: null,
    demoUrl: null,
    caseStudy: null,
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
  it('renders one project list item for each available project', () => {
    const wrapper = mountProjectsView()

    const projectList = wrapper.get('ul')
    const projectItems = projectList.findAll('li')

    expect(projectItems).toHaveLength(testProjects.length)

    expect(wrapper.findComponent(EmptyState).exists()).toBe(false)
  })

  // TC-PROJECTS-003
  it('renders the title of each available project', () => {
    const wrapper = mountProjectsView()

    const projectTitles = wrapper
      .get('ul')
      .findAll('li h2')
      .map((heading) => heading.text())

    expect(projectTitles).toEqual(testProjects.map((project) => project.title))
  })

  // TC-PROJECTS-004
  it('renders the category of each available project', () => {
    const wrapper = mountProjectsView()

    const projectCategories = wrapper
      .get('ul')
      .findAll('li p')
      .map((paragraph) => paragraph.text())

    expect(projectCategories).toEqual(testProjects.map((project) => project.category))
  })

  // TC-PROJECTS-005
  it('provides project detail links using the corresponding project slugs', () => {
    const wrapper = mountProjectsView()

    const projectLinks: VueWrapper<InstanceType<typeof RouterLinkStub>>[] = wrapper
      .get('ul')
      .findAllComponents(RouterLinkStub)

    expect(projectLinks).toHaveLength(testProjects.length)

    expect(projectLinks.map((link) => link.props('to'))).toEqual(
      testProjects.map((project) => `/projects/${project.slug}`),
    )

    expect(projectLinks.map((link) => link.attributes('aria-label'))).toEqual(
      testProjects.map((project) => `View project: ${project.title}`),
    )

    expect(projectLinks.every((link) => link.text() === 'View Project')).toBe(true)
  })

  // TC-PROJECTS-006
  it('provides a Back to Home link to the homepage', () => {
    const wrapper = mountProjectsView()

    const backLink = wrapper.getComponent(RouterLinkStub)

    expect(backLink.text()).toBe('Back to Home')
    expect(backLink.props('to')).toBe('/')
  })

  // TC-PROJECTS-007
  it('renders the empty state when no projects are available', () => {
    setProjects([])

    const wrapper = mountProjectsView()

    const emptyState = wrapper.getComponent(EmptyState)

    expect(emptyState.props('title')).toBe('No projects available')

    expect(emptyState.props('description')).toBe('New projects will be added in the future.')

    expect(emptyState.text()).toContain('No projects available')

    expect(emptyState.text()).toContain('New projects will be added in the future.')

    expect(wrapper.find('ul').exists()).toBe(false)

    const backLink = wrapper.getComponent(RouterLinkStub)

    expect(backLink.text()).toBe('Back to Home')
    expect(backLink.props('to')).toBe('/')
  })

  // TC-PROJECTS-008
  it('preserves the heading hierarchy when the empty state is rendered', () => {
    setProjects([])

    const wrapper = mountProjectsView()

    const emptyState = wrapper.getComponent(EmptyState)

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('h1').text()).toBe('Projects')

    expect(emptyState.props('headingLevel')).toBe('h2')
    expect(emptyState.get('h2').text()).toBe('No projects available')

    expect(emptyState.find('h3').exists()).toBe(false)

    expect(wrapper.findAll('h1, h2, h3').map((heading) => heading.element.tagName)).toEqual([
      'H1',
      'H2',
    ])
  })
})
