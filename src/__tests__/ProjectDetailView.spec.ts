import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub, type VueWrapper } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'

import ProjectDetailView from '@/views/ProjectDetailView.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import TechBadge from '@/components/common/TechBadge.vue'
import { Badge } from '@/components/ui/badge'

import type { Project } from '@/types/project'

// ==================================================
// A. MOCK PROJECT DATA
// ==================================================

const { mockProjects } = vi.hoisted(() => ({
  mockProjects: [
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
      mockupImage: null,
      featured: false,
      repositoryUrl: null,
      demoUrl: null,
      caseStudy: null,
    },
  ] satisfies [Project, Project],
}))

vi.mock('@/data/projects', () => ({
  projects: mockProjects,
}))

const [mobileProject, webProject] = mockProjects

// ==================================================
// B. REACTIVE ROUTE MOCK
// ==================================================

const mockRoute = reactive({
  params: {
    slug: '',
  },
})

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>()

  return {
    ...actual,
    useRoute: () => mockRoute,
  }
})

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountProjectDetailView(slug = mobileProject.slug) {
  mockRoute.params.slug = slug

  return mount(ProjectDetailView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

// ==================================================
// D. PROJECT DETAIL VIEW TESTING
// ==================================================

describe('ProjectDetailView', () => {
  beforeEach(() => {
    mockRoute.params.slug = mobileProject.slug
  })

  // TC-DETAIL-001
  it('resolves the correct project from a valid route slug', () => {
    const wrapper = mountProjectDetailView(webProject.slug)

    expect(wrapper.get('h1').text()).toBe(webProject.title)

    expect(wrapper.text()).not.toContain(mobileProject.title)

    expect(wrapper.find('article').exists()).toBe(true)

    expect(wrapper.text()).not.toContain('Project Not Found')
  })

  // TC-DETAIL-002
  it('renders the project title as the main page heading', () => {
    const wrapper = mountProjectDetailView()

    expect(wrapper.findAll('h1')).toHaveLength(1)

    expect(wrapper.get('header h1').text()).toBe(mobileProject.title)
  })

  // TC-DETAIL-003
  it('renders the description of the selected project', () => {
    const wrapper = mountProjectDetailView()

    expect(wrapper.get('header p').text()).toBe(mobileProject.description)
  })

  // TC-DETAIL-004
  it('renders the category of the selected project', () => {
    const wrapper = mountProjectDetailView()

    expect(wrapper.get('header').text()).toContain('Mobile Application')
  })

  // TC-DETAIL-005
  it('renders the project status in a readable format', () => {
    const wrapper = mountProjectDetailView(webProject.slug)

    const badges: VueWrapper<InstanceType<typeof Badge>>[] = wrapper.findAllComponents(Badge)

    const statusBadge = badges.find((badge) => badge.props('variant') === 'outline')

    expect(statusBadge?.text()).toBe('In Progress')

    expect(statusBadge?.text()).not.toBe(webProject.status)
  })

  // TC-DETAIL-006
  it('renders a technology badge for each project technology', () => {
    const wrapper = mountProjectDetailView()

    const techSection = wrapper.get('section[aria-labelledby="tech-stack-heading"]')

    expect(techSection.get('h2').text()).toBe('Tech Stack')

    const techBadges: VueWrapper<InstanceType<typeof TechBadge>>[] =
      techSection.findAllComponents(TechBadge)

    expect(techBadges).toHaveLength(mobileProject.technologies.length)

    expect(techBadges.map((badge) => badge.props('name'))).toEqual(mobileProject.technologies)

    expect(techBadges.map((badge) => badge.text())).toEqual(mobileProject.technologies)
  })

  // TC-DETAIL-007
  it('renders the case study fallback when documentation is unavailable', () => {
    const wrapper = mountProjectDetailView()

    const caseStudySection = wrapper.get('section[aria-labelledby="case-study-heading"]')

    expect(caseStudySection.get('h2').text()).toBe('Case Study')

    const emptyState = caseStudySection.getComponent(EmptyState)

    expect(emptyState.props('title')).toBe('Case study unavailable')

    expect(emptyState.props('description')).toBe(
      'Detailed project documentation will be added when available.',
    )

    expect(emptyState.props('headingLevel')).toBe('h3')

    expect(emptyState.get('h3').text()).toBe('Case study unavailable')
  })

  // TC-DETAIL-008
  it('does not render a Back to Projects link when the project is not found', () => {
    const wrapper = mountProjectDetailView('unknown-project')

    expect(wrapper.findComponent(RouterLinkStub).exists()).toBe(false)
  })

  // TC-DETAIL-009
  it('renders the project not found fallback for an invalid slug', () => {
    const wrapper = mountProjectDetailView('unknown-project')

    expect(wrapper.get('h1').text()).toBe('Project Not Found')

    const emptyState = wrapper.getComponent(EmptyState)

    expect(emptyState.props('title')).toBe('Project not found')

    expect(emptyState.props('description')).toBe(
      'The requested project does not exist or may have been removed.',
    )

    expect(emptyState.text()).toContain(
      'The requested project does not exist or may have been removed.',
    )
  })

  // TC-DETAIL-010
  it('preserves the heading hierarchy in the invalid project fallback', () => {
    const wrapper = mountProjectDetailView('unknown-project')

    const emptyState = wrapper.getComponent(EmptyState)

    expect(wrapper.findAll('h1')).toHaveLength(1)

    expect(wrapper.get('h1').text()).toBe('Project Not Found')

    expect(emptyState.props('headingLevel')).toBe('h2')

    expect(emptyState.get('h2').text()).toBe('Project not found')

    expect(emptyState.find('h3').exists()).toBe(false)

    expect(wrapper.findAll('h1, h2, h3').map((heading) => heading.element.tagName)).toEqual([
      'H1',
      'H2',
    ])
  })

  // TC-DETAIL-011
  it('does not render valid project content for an invalid slug', () => {
    const wrapper = mountProjectDetailView('unknown-project')

    expect(wrapper.find('header').exists()).toBe(false)

    expect(wrapper.find('#tech-stack-heading').exists()).toBe(false)

    expect(wrapper.find('#case-study-heading').exists()).toBe(false)

    expect(wrapper.findAllComponents(TechBadge)).toHaveLength(0)

    expect(wrapper.findAllComponents(Badge)).toHaveLength(0)

    expect(wrapper.text()).not.toContain(mobileProject.title)

    expect(wrapper.text()).not.toContain(webProject.title)
  })

  // TC-DETAIL-012
  it('reactively updates project content when the route slug changes', async () => {
    const wrapper = mountProjectDetailView(mobileProject.slug)

    expect(wrapper.get('h1').text()).toBe(mobileProject.title)

    expect(wrapper.get('header p').text()).toBe(mobileProject.description)

    // Valid project to another valid project
    mockRoute.params.slug = webProject.slug

    await nextTick()

    expect(wrapper.get('h1').text()).toBe(webProject.title)

    expect(wrapper.get('header p').text()).toBe(webProject.description)

    expect(wrapper.text()).not.toContain(mobileProject.title)

    // Valid project to invalid project
    mockRoute.params.slug = 'unknown-project'

    await nextTick()

    expect(wrapper.get('h1').text()).toBe('Project Not Found')

    expect(wrapper.find('article').exists()).toBe(false)

    expect(wrapper.getComponent(EmptyState).props('title')).toBe('Project not found')

    expect(wrapper.find('#tech-stack-heading').exists()).toBe(false)

    // Invalid project back to a valid project
    mockRoute.params.slug = mobileProject.slug

    await nextTick()

    expect(wrapper.get('h1').text()).toBe(mobileProject.title)

    expect(wrapper.find('article').exists()).toBe(true)

    expect(wrapper.text()).not.toContain('Project Not Found')

    expect(wrapper.find('#tech-stack-heading').exists()).toBe(true)
  })
})
