import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub, type VueWrapper } from '@vue/test-utils'

import NotFoundView from '@/views/NotFoundView.vue'

// ==================================================
// A. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountNotFoundView() {
  return mount(NotFoundView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

// ==================================================
// B. NOT FOUND VIEW TESTING
// ==================================================

describe('NotFoundView', () => {
  // TC-ERROR-001
  it('renders the 404 error code', () => {
    const wrapper = mountNotFoundView()

    const paragraphs = wrapper.findAll('p').map((paragraph) => paragraph.text())

    expect(paragraphs).toContain('404')
  })

  // TC-ERROR-002
  it('renders the page not found heading and description', () => {
    const wrapper = mountNotFoundView()

    expect(wrapper.get('h1').text()).toBe('Page Not Found')

    const paragraphs = wrapper.findAll('p').map((paragraph) => paragraph.text())

    expect(paragraphs).toContain(
      'The page you are looking for does not exist or may have been moved.',
    )
  })

  // TC-ERROR-003
  it('provides a Back to Home link to the homepage', () => {
    const wrapper = mountNotFoundView()

    const links: VueWrapper<InstanceType<typeof RouterLinkStub>>[] =
      wrapper.findAllComponents(RouterLinkStub)

    const homeLink = links.find((link) => link.text() === 'Back to Home')

    expect(homeLink).toBeDefined()

    expect(homeLink?.props('to')).toBe('/')
  })

  // TC-ERROR-004
  it('provides a View Projects link to the project listing page', () => {
    const wrapper = mountNotFoundView()

    const links: VueWrapper<InstanceType<typeof RouterLinkStub>>[] =
      wrapper.findAllComponents(RouterLinkStub)

    const projectsLink = links.find((link) => link.text() === 'View Projects')

    expect(projectsLink).toBeDefined()

    expect(projectsLink?.props('to')).toBe('/projects')
  })

  // TC-ERROR-005
  it('renders a single main page heading', () => {
    const wrapper = mountNotFoundView()

    const headings = wrapper.findAll('h1')

    expect(headings).toHaveLength(1)

    expect(wrapper.get('h1').text()).toBe('Page Not Found')
  })
})
