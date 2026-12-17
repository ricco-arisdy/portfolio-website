import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub } from '@vue/test-utils'

import HomeView from '@/views/HomeView.vue'
import { NAVIGATION_ITEMS } from '@/utils/constants'

import type { Profile } from '@/types/profile'

// ==================================================
// A. MOCK PROFILE DATA
// ==================================================

const { mockProfile } = vi.hoisted(() => ({
  mockProfile: {
    fullName: 'Test Developer',
    headline: 'Junior Mobile Developer | Software QA Enthusiast',
    summary: 'Test profile summary.',
    location: 'Indonesia',
    email: 'developer@example.com',
    phone: null,
    avatar: null,
    cvUrl: null,
    availability: 'open-to-work',
  } satisfies Profile,
}))

vi.mock('@/data/profile', () => ({
  profile: mockProfile,
}))

// ==================================================
// B. EXPECTED SECTION CONFIGURATION
// ==================================================

const expectedSectionIds = [
  'home',
  'about',
  'experience',
  'skills',
  'projects',
  'certifications',
  'contact',
] as const

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountHomeView() {
  return mount(HomeView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

// ==================================================
// D. HOME VIEW TESTING
// ==================================================

describe('HomeView', () => {
  // TC-HOME-001
  it('renders the profile full name as the main page heading', () => {
    const wrapper = mountHomeView()

    expect(wrapper.findAll('h1')).toHaveLength(1)

    expect(wrapper.get('h1').text()).toBe(mockProfile.fullName)

    expect(wrapper.get('h1').attributes('id')).toBe('home-heading')
  })

  // TC-HOME-002
  it('renders the profile headline in the home section', () => {
    const wrapper = mountHomeView()

    const homeSection = wrapper.get('section#home')
    const paragraphs = homeSection.findAll('p')

    expect(paragraphs.map((paragraph) => paragraph.text())).toContain(mockProfile.headline)
  })

  // TC-HOME-003
  it('renders all seven required homepage sections', () => {
    const wrapper = mountHomeView()

    const sections = wrapper.findAll('section')

    const sectionIds = sections.map((section) => section.attributes('id'))

    expect(sections).toHaveLength(expectedSectionIds.length)

    expect(sectionIds).toEqual(expect.arrayContaining([...expectedSectionIds]))
  })

  // TC-HOME-004
  it('renders unique and non-empty section IDs', () => {
    const wrapper = mountHomeView()

    const sectionIds = wrapper.findAll('section').map((section) => section.attributes('id'))

    expect(sectionIds).toHaveLength(expectedSectionIds.length)

    expect(sectionIds.every((id) => Boolean(id?.trim()))).toBe(true)

    expect(new Set(sectionIds).size).toBe(sectionIds.length)
  })

  // TC-HOME-005
  it('renders homepage sections in the configured navigation order', () => {
    const wrapper = mountHomeView()

    const sectionIds = wrapper.findAll('section').map((section) => section.attributes('id'))

    expect(sectionIds).toEqual(NAVIGATION_ITEMS.map((item) => item.id))

    expect(sectionIds).toEqual([...expectedSectionIds])
  })

  // TC-HOME-006
  it('provides a View Projects link to the project listing page', () => {
    const wrapper = mountHomeView()

    const homeSection = wrapper.get('section#home')

    const projectLink = homeSection.getComponent(RouterLinkStub)

    expect(projectLink.text()).toBe('View Projects')

    expect(projectLink.props('to')).toBe('/projects')
  })
})
