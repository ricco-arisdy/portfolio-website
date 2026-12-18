import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppFooter from '@/components/layout/AppFooter.vue'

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
// B. BROWSER API MOCKS
// ==================================================

let prefersReducedMotion = false

const scrollTo = vi.fn<typeof window.scrollTo>()

const matchMedia = vi.fn<typeof window.matchMedia>((query) => ({
  matches: prefersReducedMotion,
  media: query,
  onchange: null,
  addListener: vi.fn<MediaQueryList['addListener']>(),
  removeListener: vi.fn<MediaQueryList['removeListener']>(),
  addEventListener: vi.fn<MediaQueryList['addEventListener']>(),
  removeEventListener: vi.fn<MediaQueryList['removeEventListener']>(),
  dispatchEvent: vi.fn<MediaQueryList['dispatchEvent']>(() => true),
}))

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

async function mountFooter(initialPath = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        name: 'home',
        component: { template: '<div>Home</div>' },
      },
      {
        path: '/projects',
        name: 'projects',
        component: { template: '<div>Projects</div>' },
      },
    ],
  })

  await router.push(initialPath)
  await router.isReady()

  const wrapper = mount(AppFooter, {
    global: {
      plugins: [router],
    },
  })

  return { wrapper, router }
}

describe('AppFooter', () => {
  beforeEach(() => {
    prefersReducedMotion = false

    scrollTo.mockClear()
    matchMedia.mockClear()

    vi.stubGlobal('scrollTo', scrollTo)
    vi.stubGlobal('matchMedia', matchMedia)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  // ==================================================
  // D. PROFILE INFORMATION
  // ==================================================

  // TC-FOOTER-001
  it('renders the profile full name', async () => {
    const { wrapper } = await mountFooter()

    const paragraphs = wrapper.get('footer').findAll('p')

    expect(paragraphs.map((paragraph) => paragraph.text())).toContain(mockProfile.fullName)
  })

  // TC-FOOTER-002
  it('renders the profile headline', async () => {
    const { wrapper } = await mountFooter()

    const paragraphs = wrapper.get('footer').findAll('p')

    expect(paragraphs.map((paragraph) => paragraph.text())).toContain(mockProfile.headline)
  })

  // TC-FOOTER-003
  it('does not render social links in the footer', async () => {
    const { wrapper } = await mountFooter()

    expect(wrapper.get('footer').findAll('a')).toHaveLength(0)
  })

  // ==================================================
  // E. COPYRIGHT
  // ==================================================

  // TC-FOOTER-004
  it('renders the copyright using the current system year', async () => {
    vi.setSystemTime(new Date(2031, 5, 15))

    const { wrapper } = await mountFooter()

    expect(wrapper.get('footer').text()).toContain(
      `© 2031 ${mockProfile.fullName}. All rights reserved.`,
    )
  })

  // ==================================================
  // F. BACK TO TOP BUTTON
  // ==================================================

  // TC-FOOTER-005
  it('renders the Back to Top button', async () => {
    const { wrapper } = await mountFooter()

    const button = wrapper.get('button')

    expect(button.text()).toContain('Back to Top')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('disabled')).toBeUndefined()
  })

  // ==================================================
  // G. SCROLL BEHAVIOR
  // ==================================================

  // TC-FOOTER-006
  it('scrolls smoothly on the homepage without a hash', async () => {
    const { wrapper, router } = await mountFooter('/')

    await wrapper.get('button').trigger('click')

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

    expect(scrollTo).toHaveBeenCalledTimes(1)

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    })

    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  // TC-FOOTER-007
  it('scrolls instantly when reduced motion is preferred', async () => {
    prefersReducedMotion = true

    const { wrapper } = await mountFooter()

    await wrapper.get('button').trigger('click')

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

    expect(scrollTo).toHaveBeenCalledTimes(1)

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'instant',
    })
  })

  // TC-FOOTER-008
  it('removes the homepage hash using router replacement', async () => {
    const { wrapper, router } = await mountFooter('/#about')

    const replace = vi.spyOn(router, 'replace')

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(replace).toHaveBeenCalledTimes(1)

    expect(replace).toHaveBeenCalledWith({
      path: '/',
      query: {},
      hash: '',
    })

    expect(router.currentRoute.value.hash).toBe('')
    expect(router.currentRoute.value.fullPath).toBe('/')

    expect(scrollTo).not.toHaveBeenCalled()
  })

  // TC-FOOTER-009
  it('preserves query parameters when removing the homepage hash', async () => {
    const { wrapper, router } = await mountFooter('/?source=portfolio#contact')

    const replace = vi.spyOn(router, 'replace')

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(replace).toHaveBeenCalledWith({
      path: '/',
      query: { source: 'portfolio' },
      hash: '',
    })

    expect(router.currentRoute.value.query).toEqual({
      source: 'portfolio',
    })

    expect(router.currentRoute.value.hash).toBe('')
    expect(router.currentRoute.value.fullPath).toBe('/?source=portfolio')

    expect(scrollTo).not.toHaveBeenCalled()
  })

  // TC-FOOTER-010
  it('scrolls to the top on a non-homepage route', async () => {
    const { wrapper, router } = await mountFooter('/projects')

    const replace = vi.spyOn(router, 'replace')

    await wrapper.get('button').trigger('click')

    expect(scrollTo).toHaveBeenCalledTimes(1)

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    })

    expect(replace).not.toHaveBeenCalled()
    expect(router.currentRoute.value.fullPath).toBe('/projects')
  })

  // TC-FOOTER-011
  it('does not remove the hash on a non-homepage route', async () => {
    const { wrapper, router } = await mountFooter('/projects#details')

    const replace = vi.spyOn(router, 'replace')

    await wrapper.get('button').trigger('click')

    expect(replace).not.toHaveBeenCalled()

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    })

    expect(router.currentRoute.value.hash).toBe('#details')
  })
})
