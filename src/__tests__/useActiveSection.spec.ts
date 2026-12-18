import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'

import { defineComponent, h, nextTick, reactive } from 'vue'

import { useActiveSection } from '@/composables/useActiveSection'

import { NAVIGATION_ITEMS, type SectionId } from '@/utils/constants'

// ==================================================
// A. TEST CONFIGURATION
// ==================================================

const VIEWPORT_HEIGHT = 800
const NAVBAR_HEIGHT = 72
const SECTION_HEIGHT = 600
const DOCUMENT_HEIGHT = 4400

const SECTION_IDS = NAVIGATION_ITEMS.map((item) => item.id)

// ==================================================
// B. ROUTER MOCKS
// ==================================================

interface MockRoute {
  name: string
  path: string
  params: {
    slug?: string
  }
}

const mockRoute = reactive<MockRoute>({
  name: 'home',
  path: '/',
  params: {},
})

const mockRouter = {
  isReady: vi.fn<() => Promise<void>>(),
}

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>()

  return {
    ...actual,
    useRoute: () => mockRoute,
    useRouter: () => mockRouter,
  }
})

function setRoute(name: string, path: string, slug?: string) {
  mockRoute.name = name
  mockRoute.params = slug === undefined ? {} : { slug }

  mockRoute.path = path
}

async function navigateTo(name: string, path: string, slug?: string) {
  setRoute(name, path, slug)

  await nextTick()
  await flushPromises()
  await nextTick()
}

function createDeferredPromise() {
  let resolve!: () => void

  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise
  })

  return {
    promise,
    resolve,
  }
}

// ==================================================
// C. BROWSER API MOCKS
// ==================================================

const observerInstances: MockIntersectionObserver[] = []

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null
  readonly rootMargin: string
  readonly thresholds: ReadonlyArray<number>
  readonly scrollMargin = '0px'

  readonly observe = vi.fn<IntersectionObserver['observe']>()

  readonly unobserve = vi.fn<IntersectionObserver['unobserve']>()

  readonly disconnect = vi.fn<IntersectionObserver['disconnect']>()

  readonly takeRecords = vi.fn<IntersectionObserver['takeRecords']>(() => [])

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.root = options?.root ?? null
    this.rootMargin = options?.rootMargin ?? '0px'

    this.thresholds = Array.isArray(options?.threshold)
      ? options.threshold
      : [options?.threshold ?? 0]

    observerInstances.push(this)
  }

  trigger() {
    this.callback([], this)
  }
}

let nextFrameId = 0

const pendingFrames = new Map<number, FrameRequestCallback>()

const requestAnimationFrameMock = vi.fn<typeof window.requestAnimationFrame>((callback) => {
  const id = ++nextFrameId

  pendingFrames.set(id, callback)

  return id
})

const cancelAnimationFrameMock = vi.fn<typeof window.cancelAnimationFrame>((id) => {
  pendingFrames.delete(id)
})

async function flushAnimationFrames() {
  const frames = [...pendingFrames.entries()]

  pendingFrames.clear()

  for (const [, callback] of frames) {
    callback(performance.now())
  }

  await nextTick()
}

// ==================================================
// D. DOM & GEOMETRY FIXTURES
// ==================================================

let fixtureRoot: HTMLDivElement
let scrollPosition = 0

function setScrollPosition(position: number) {
  scrollPosition = position
}

function createHomepageFixtures(sectionIds: readonly SectionId[] = SECTION_IDS) {
  const navbar = document.createElement('header')

  navbar.id = 'app-navbar'

  vi.spyOn(navbar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1200, NAVBAR_HEIGHT))

  fixtureRoot.appendChild(navbar)

  for (const id of sectionIds) {
    const section = document.createElement('section')

    section.id = id

    const sectionIndex = SECTION_IDS.indexOf(id)
    const absoluteTop = sectionIndex * SECTION_HEIGHT

    vi.spyOn(section, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, absoluteTop - scrollPosition, 1200, SECTION_HEIGHT),
    )

    fixtureRoot.appendChild(section)
  }
}

async function scrollToPosition(position: number) {
  setScrollPosition(position)

  window.dispatchEvent(new Event('scroll'))

  await flushAnimationFrames()
}

// ==================================================
// E. TEST HARNESS
// ==================================================

const TestHarness = defineComponent({
  name: 'ActiveSectionTestHarness',

  setup() {
    const { activeSection } = useActiveSection()

    return () =>
      h(
        'div',
        {
          'data-testid': 'active-section',
        },
        activeSection.value ?? 'none',
      )
  },
})

let wrapper: VueWrapper | null = null

function mountHarness() {
  const mountedWrapper = mount(TestHarness)

  wrapper = mountedWrapper

  return mountedWrapper
}

async function mountReadyHarness() {
  const mountedWrapper = mountHarness()

  await flushPromises()
  await nextTick()

  return mountedWrapper
}

function getActiveSection(mountedWrapper: VueWrapper) {
  return mountedWrapper.get('[data-testid="active-section"]').text()
}

function unmountHarness() {
  wrapper?.unmount()

  wrapper = null
}

// ==================================================
// F. TEST SETUP & CLEANUP
// ==================================================

beforeEach(() => {
  setRoute('home', '/')

  scrollPosition = 0
  nextFrameId = 0

  observerInstances.length = 0
  pendingFrames.clear()

  mockRouter.isReady.mockReset()
  mockRouter.isReady.mockResolvedValue(undefined)

  requestAnimationFrameMock.mockClear()
  cancelAnimationFrameMock.mockClear()

  fixtureRoot = document.createElement('div')

  fixtureRoot.id = 'active-section-test-fixtures'

  document.body.appendChild(fixtureRoot)

  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollPosition)

  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(VIEWPORT_HEIGHT)

  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(DOCUMENT_HEIGHT)

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

  vi.stubGlobal('requestAnimationFrame', requestAnimationFrameMock)

  vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrameMock)
})

afterEach(() => {
  unmountHarness()

  fixtureRoot.remove()

  pendingFrames.clear()
  observerInstances.length = 0

  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

// ==================================================
// G. ACTIVE SECTION TESTING
// ==================================================

describe('useActiveSection — Active Section', () => {
  // TC-ACTIVE-001
  it('activates Home at the top of the homepage', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(1)

    expect(getActiveSection(mountedWrapper)).toBe('home')
  })

  // TC-ACTIVE-002
  it('activates About when scrolling to its section', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')
  })

  // TC-ACTIVE-003
  it('updates the active section at the navbar activation boundary', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    // About top = 75px, activation point = 74px
    await scrollToPosition(525)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    // About top = 74px
    await scrollToPosition(526)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    // Experience top = 75px
    await scrollToPosition(1125)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    // Experience top = 74px
    await scrollToPosition(1126)

    expect(getActiveSection(mountedWrapper)).toBe('experience')

    // Scroll back above the boundary
    await scrollToPosition(1125)

    expect(getActiveSection(mountedWrapper)).toBe('about')
  })

  // TC-ACTIVE-004
  it('activates Contact at the bottom of the homepage', async () => {
    createHomepageFixtures()

    // Keep Contact below the normal activation point
    // to verify that the bottom rule takes priority.
    const contact = document.getElementById('contact')

    if (!contact) {
      throw new Error('Contact fixture is missing.')
    }

    vi.mocked(contact.getBoundingClientRect).mockReturnValue(new DOMRect(0, 150, 1200, 200))

    const mountedWrapper = await mountReadyHarness()

    await scrollToPosition(3597)

    expect(getActiveSection(mountedWrapper)).toBe('certifications')

    await scrollToPosition(3598)

    expect(getActiveSection(mountedWrapper)).toBe('contact')

    await scrollToPosition(3600)

    expect(getActiveSection(mountedWrapper)).toBe('contact')
  })

  // TC-ACTIVE-005
  it('activates Projects on the project listing route', async () => {
    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')
  })

  // TC-ACTIVE-006
  it('activates Projects for valid project detail routes', async () => {
    setRoute('project-detail', '/projects/palm-oil-management', 'palm-oil-management')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    await navigateTo('project-detail', '/projects/personal-portfolio', 'personal-portfolio')

    expect(getActiveSection(mountedWrapper)).toBe('projects')
  })

  // TC-ACTIVE-007
  it('clears the active section for an invalid project slug', async () => {
    setRoute('project-detail', '/projects/palm-oil-management', 'palm-oil-management')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    await navigateTo('project-detail', '/projects/unknown-project', 'unknown-project')

    expect(getActiveSection(mountedWrapper)).toBe('none')
  })

  // TC-ACTIVE-008
  it('clears the active section on an unknown route', async () => {
    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    await navigateTo('not-found', '/unknown-page')

    expect(getActiveSection(mountedWrapper)).toBe('none')
  })

  // TC-ACTIVE-009
  it('restores homepage section tracking when returning home', async () => {
    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    createHomepageFixtures()

    setScrollPosition(0)

    await navigateTo('home', '/')

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')
  })

  // TC-ACTIVE-010
  it('waits for router readiness before initializing the active section', async () => {
    createHomepageFixtures()

    setScrollPosition(600)

    const readiness = createDeferredPromise()

    mockRouter.isReady.mockReturnValue(readiness.promise)

    const mountedWrapper = mountHarness()

    try {
      await nextTick()

      expect(mockRouter.isReady).toHaveBeenCalledTimes(1)

      expect(getActiveSection(mountedWrapper)).toBe('none')

      expect(observerInstances).toHaveLength(0)
    } finally {
      readiness.resolve()

      await flushPromises()
      await nextTick()
    }

    expect(getActiveSection(mountedWrapper)).toBe('about')

    expect(observerInstances).toHaveLength(1)
  })

  // TC-ACTIVE-011
  it('handles partial and missing homepage section elements safely', async () => {
    // No section elements are available.
    const emptyWrapper = await mountReadyHarness()

    expect(getActiveSection(emptyWrapper)).toBe('none')

    await scrollToPosition(600)

    expect(getActiveSection(emptyWrapper)).toBe('none')

    unmountHarness()

    // Only a subset of homepage sections is available.
    createHomepageFixtures(['home', 'about', 'contact'])

    setScrollPosition(600)

    const partialWrapper = await mountReadyHarness()

    expect(getActiveSection(partialWrapper)).toBe('about')

    // Experience is missing, so About remains active.
    await scrollToPosition(1200)

    expect(getActiveSection(partialWrapper)).toBe('about')

    await scrollToPosition(3600)

    expect(getActiveSection(partialWrapper)).toBe('contact')
  })

  // TC-ACTIVE-012
  it('continues tracking sections when IntersectionObserver is unavailable', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)

    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(observerInstances).toHaveLength(0)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    setScrollPosition(1200)

    window.dispatchEvent(new Event('resize'))

    await flushAnimationFrames()

    expect(getActiveSection(mountedWrapper)).toBe('experience')
  })
})

// ==================================================
// H. LIFECYCLE MANAGEMENT TESTING
// ==================================================

describe('useActiveSection — Lifecycle Management', () => {
  // TC-LIFE-001
  it('initializes IntersectionObserver on the homepage', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(observerInstances).toHaveLength(1)

    const observer = observerInstances[0]!

    expect(observer.thresholds).toEqual([0])
    expect(observer.disconnect).not.toHaveBeenCalled()
    expect(getActiveSection(mountedWrapper)).toBe('home')

    setScrollPosition(600)

    observer.trigger()

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1)

    await flushAnimationFrames()

    expect(getActiveSection(mountedWrapper)).toBe('about')
  })

  // TC-LIFE-002
  it('observes only the available homepage sections', async () => {
    const availableSections = ['home', 'about', 'contact'] as const

    createHomepageFixtures(availableSections)

    await mountReadyHarness()

    expect(observerInstances).toHaveLength(1)

    const observer = observerInstances[0]!

    expect(observer.observe).toHaveBeenCalledTimes(3)

    const expectedElements = availableSections.map((id) => document.getElementById(id))

    expect(observer.observe.mock.calls.map(([element]) => element)).toEqual(expectedElements)
  })

  // TC-LIFE-003
  it('disconnects the previous observer when navigating away from the homepage', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(observerInstances).toHaveLength(1)

    const previousObserver = observerInstances[0]!

    expect(previousObserver.disconnect).not.toHaveBeenCalled()

    await navigateTo('projects', '/projects')

    expect(previousObserver.disconnect).toHaveBeenCalledTimes(1)
    expect(observerInstances).toHaveLength(1)
    expect(getActiveSection(mountedWrapper)).toBe('projects')

    await navigateTo('home', '/')

    expect(observerInstances).toHaveLength(2)

    const newObserver = observerInstances[1]!

    expect(newObserver).not.toBe(previousObserver)
    expect(newObserver.observe).toHaveBeenCalledTimes(SECTION_IDS.length)
    expect(newObserver.disconnect).not.toHaveBeenCalled()
    expect(getActiveSection(mountedWrapper)).toBe('home')
  })

  // TC-LIFE-004
  it('disconnects IntersectionObserver when the component is unmounted', async () => {
    createHomepageFixtures()

    await mountReadyHarness()

    expect(observerInstances).toHaveLength(1)

    const observer = observerInstances[0]!

    expect(observer.disconnect).not.toHaveBeenCalled()

    unmountHarness()

    expect(observer.disconnect).toHaveBeenCalledTimes(1)
  })

  // TC-LIFE-005
  it('removes the scroll event listener when the component is unmounted', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')

    createHomepageFixtures()

    await mountReadyHarness()

    const scrollRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventType]) => eventType === 'scroll',
    )

    expect(scrollRegistrations).toHaveLength(1)

    const registration = scrollRegistrations[0]!
    const scrollListener = registration[1]

    expect(registration[2]).toEqual({
      passive: true,
    })

    removeEventListenerSpy.mockClear()

    unmountHarness()

    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', scrollListener)

    requestAnimationFrameMock.mockClear()

    window.dispatchEvent(new Event('scroll'))

    expect(requestAnimationFrameMock).not.toHaveBeenCalled()
  })

  // TC-LIFE-006
  it('removes the resize event listener when the component is unmounted', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')

    createHomepageFixtures()

    await mountReadyHarness()

    const resizeRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventType]) => eventType === 'resize',
    )

    expect(resizeRegistrations).toHaveLength(1)

    const resizeListener = resizeRegistrations[0]![1]

    removeEventListenerSpy.mockClear()

    unmountHarness()

    expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', resizeListener)

    requestAnimationFrameMock.mockClear()

    window.dispatchEvent(new Event('resize'))

    expect(requestAnimationFrameMock).not.toHaveBeenCalled()
  })

  // TC-LIFE-007
  it('cancels pending animation frames when the component is unmounted', async () => {
    createHomepageFixtures()

    await mountReadyHarness()

    setScrollPosition(600)

    window.dispatchEvent(new Event('scroll'))

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1)
    expect(pendingFrames.size).toBe(1)

    const frameIds = [...pendingFrames.keys()]
    const pendingFrameId = frameIds[0]!

    expect(cancelAnimationFrameMock).not.toHaveBeenCalled()

    unmountHarness()

    expect(cancelAnimationFrameMock).toHaveBeenCalledTimes(1)
    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(pendingFrameId)
    expect(pendingFrames.size).toBe(0)
  })

  // TC-LIFE-008
  it('prevents duplicate pending animation frames during repeated events', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    const observer = observerInstances[0]!

    setScrollPosition(600)

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('resize'))

    observer.trigger()

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1)
    expect(pendingFrames.size).toBe(1)
    expect(getActiveSection(mountedWrapper)).toBe('home')

    await flushAnimationFrames()

    expect(pendingFrames.size).toBe(0)
    expect(getActiveSection(mountedWrapper)).toBe('about')

    setScrollPosition(1200)

    window.dispatchEvent(new Event('scroll'))

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(2)
    expect(pendingFrames.size).toBe(1)

    await flushAnimationFrames()

    expect(pendingFrames.size).toBe(0)
    expect(getActiveSection(mountedWrapper)).toBe('experience')
  })

  // TC-LIFE-009
  it('does not initialize browser resources after unmounting before router readiness', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    createHomepageFixtures()

    const readiness = createDeferredPromise()

    mockRouter.isReady.mockReturnValue(readiness.promise)

    const mountedWrapper = mountHarness()

    try {
      await nextTick()

      expect(mockRouter.isReady).toHaveBeenCalledTimes(1)
      expect(getActiveSection(mountedWrapper)).toBe('none')
      expect(observerInstances).toHaveLength(0)

      unmountHarness()

      addEventListenerSpy.mockClear()
    } finally {
      readiness.resolve()

      await flushPromises()
      await nextTick()
    }

    expect(observerInstances).toHaveLength(0)

    const trackingRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventType]) => eventType === 'scroll' || eventType === 'resize',
    )

    expect(trackingRegistrations).toHaveLength(0)

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('resize'))

    expect(requestAnimationFrameMock).not.toHaveBeenCalled()
    expect(pendingFrames.size).toBe(0)
  })
})

// ==================================================
// I. ADDITIONAL ACTIVE SECTION TESTING
// ==================================================

describe('useActiveSection — Additional Active Section', () => {
  // TC-ACTIVE-013
  it('keeps Home active when the scroll position is negative', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    await scrollToPosition(-1)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(-100)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(0)

    expect(getActiveSection(mountedWrapper)).toBe('home')
  })

  // TC-ACTIVE-014
  it('activates intermediate homepage sections in both scroll directions', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    const scenarios: {
      position: number
      expected: SectionId
    }[] = [
      { position: 600, expected: 'about' },
      { position: 1200, expected: 'experience' },
      { position: 1800, expected: 'skills' },
      { position: 2400, expected: 'projects' },
      { position: 3000, expected: 'certifications' },
      { position: 2400, expected: 'projects' },
      { position: 1800, expected: 'skills' },
      { position: 1200, expected: 'experience' },
      { position: 600, expected: 'about' },
      { position: 0, expected: 'home' },
    ]

    for (const scenario of scenarios) {
      await scrollToPosition(scenario.position)

      expect(
        getActiveSection(mountedWrapper),
        `Unexpected active section at scroll position ${scenario.position}`,
      ).toBe(scenario.expected)
    }
  })

  // TC-ACTIVE-015
  it('tracks homepage sections when the navbar element is missing', async () => {
    createHomepageFixtures()

    const navbar = document.getElementById('app-navbar')

    if (!navbar) {
      throw new Error('Navbar fixture is missing.')
    }

    navbar.remove()

    expect(document.getElementById('app-navbar')).toBeNull()

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('home')

    // Without a navbar, the activation point is 2px.
    // About top = 3px.
    await scrollToPosition(597)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    // About top = 2px.
    await scrollToPosition(598)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    await scrollToPosition(1198)

    expect(getActiveSection(mountedWrapper)).toBe('experience')
  })

  // TC-ACTIVE-016
  it('recalculates the activation boundary when the navbar height changes', async () => {
    createHomepageFixtures()

    const navbar = document.getElementById('app-navbar')

    if (!navbar) {
      throw new Error('Navbar fixture is missing.')
    }

    const mountedWrapper = await mountReadyHarness()

    // About top = 100px.
    // Initial navbar height = 72px.
    // Initial activation point = 74px.
    await scrollToPosition(500)

    expect(getActiveSection(mountedWrapper)).toBe('home')

    // Increase navbar height.
    // New activation point = 102px.
    vi.mocked(navbar.getBoundingClientRect).mockReturnValue(new DOMRect(0, 0, 1200, 100))

    window.dispatchEvent(new Event('resize'))

    await flushAnimationFrames()

    expect(getActiveSection(mountedWrapper)).toBe('about')

    // Restore the original navbar height.
    vi.mocked(navbar.getBoundingClientRect).mockReturnValue(new DOMRect(0, 0, 1200, NAVBAR_HEIGHT))

    window.dispatchEvent(new Event('resize'))

    await flushAnimationFrames()

    expect(getActiveSection(mountedWrapper)).toBe('home')
  })

  // TC-ACTIVE-017
  it('activates the last available section at the bottom of the homepage', async () => {
    createHomepageFixtures(['home', 'about', 'experience', 'skills'])

    const skills = document.getElementById('skills')

    if (!skills) {
      throw new Error('Skills fixture is missing.')
    }

    // Keep Skills below the normal activation point
    // to isolate the bottom-of-page behavior.
    vi.mocked(skills.getBoundingClientRect).mockReturnValue(
      new DOMRect(0, 150, 1200, SECTION_HEIGHT),
    )

    expect(document.getElementById('contact')).toBeNull()

    const mountedWrapper = await mountReadyHarness()

    const bottomPosition = DOCUMENT_HEIGHT - VIEWPORT_HEIGHT

    // Just before the bottom activation boundary.
    await scrollToPosition(bottomPosition - 3)

    expect(getActiveSection(mountedWrapper)).toBe('experience')

    // At the bottom activation boundary.
    await scrollToPosition(bottomPosition - 2)

    expect(getActiveSection(mountedWrapper)).toBe('skills')

    await scrollToPosition(bottomPosition)

    expect(getActiveSection(mountedWrapper)).toBe('skills')
  })

  // TC-ACTIVE-018
  it('clears the active section when a project detail route has no slug', async () => {
    setRoute('project-detail', '/projects/palm-oil-management', 'palm-oil-management')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    // Simulate an incomplete project detail route.
    await navigateTo('project-detail', '/projects/')

    expect(mockRoute.params.slug).toBeUndefined()

    expect(getActiveSection(mountedWrapper)).toBe('none')
  })

  // TC-ACTIVE-019
  // Regression test for FIND-037.
  it('clears stale active state when returning home without available section elements', async () => {
    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    expect(fixtureRoot.querySelectorAll('section')).toHaveLength(0)

    await navigateTo('home', '/')

    expect(getActiveSection(mountedWrapper)).toBe('none')

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('none')

    // Verify that tracking can recover on a later valid navigation.
    await navigateTo('projects', '/projects')

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    createHomepageFixtures()

    setScrollPosition(0)

    await navigateTo('home', '/')

    expect(getActiveSection(mountedWrapper)).toBe('home')

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')
  })
})

// ==================================================
// J. ADDITIONAL LIFECYCLE MANAGEMENT TESTING
// ==================================================

describe('useActiveSection — Additional Lifecycle Management', () => {
  // TC-LIFE-010
  // Regression test for FIND-038.
  it('does not initialize tracking before router readiness when the route changes', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    setRoute('projects', '/projects')

    createHomepageFixtures()

    setScrollPosition(600)

    const readiness = createDeferredPromise()

    mockRouter.isReady.mockReturnValue(readiness.promise)

    const mountedWrapper = mountHarness()

    try {
      await nextTick()

      expect(mockRouter.isReady).toHaveBeenCalledTimes(1)

      expect(getActiveSection(mountedWrapper)).toBe('none')

      expect(observerInstances).toHaveLength(0)

      // Change the route while router readiness is pending.
      await navigateTo('home', '/')

      expect(getActiveSection(mountedWrapper)).toBe('none')

      expect(observerInstances).toHaveLength(0)

      const trackingRegistrations = addEventListenerSpy.mock.calls.filter(
        ([eventType]) => eventType === 'scroll' || eventType === 'resize',
      )

      expect(trackingRegistrations).toHaveLength(0)

      window.dispatchEvent(new Event('scroll'))
      window.dispatchEvent(new Event('resize'))

      expect(requestAnimationFrameMock).not.toHaveBeenCalled()

      expect(pendingFrames.size).toBe(0)
    } finally {
      readiness.resolve()

      await flushPromises()
      await nextTick()
    }

    // Initialization should occur once after router readiness.
    expect(getActiveSection(mountedWrapper)).toBe('about')

    expect(observerInstances).toHaveLength(1)

    const trackingRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventType]) => eventType === 'scroll' || eventType === 'resize',
    )

    expect(trackingRegistrations.filter(([eventType]) => eventType === 'scroll')).toHaveLength(1)

    expect(trackingRegistrations.filter(([eventType]) => eventType === 'resize')).toHaveLength(1)
  })

  // TC-LIFE-011
  it('does not initialize IntersectionObserver on the project listing route', async () => {
    // Homepage elements exist but should not be tracked
    // when the current route is not the homepage.
    createHomepageFixtures()

    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    expect(observerInstances).toHaveLength(0)

    expect(requestAnimationFrameMock).not.toHaveBeenCalled()

    expect(pendingFrames.size).toBe(0)
  })

  // TC-LIFE-012
  it('does not register homepage tracking listeners on non-home routes', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    createHomepageFixtures()

    setRoute('projects', '/projects')

    const mountedWrapper = await mountReadyHarness()

    const scenarios = [
      {
        name: 'project-detail',
        path: '/projects/palm-oil-management',
        slug: 'palm-oil-management',
        expected: 'projects',
      },
      {
        name: 'project-detail',
        path: '/projects/unknown-project',
        slug: 'unknown-project',
        expected: 'none',
      },
      {
        name: 'not-found',
        path: '/unknown-page',
        slug: undefined,
        expected: 'none',
      },
      {
        name: 'projects',
        path: '/projects',
        slug: undefined,
        expected: 'projects',
      },
    ]

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    for (const scenario of scenarios) {
      await navigateTo(scenario.name, scenario.path, scenario.slug)

      expect(getActiveSection(mountedWrapper)).toBe(scenario.expected)

      expect(observerInstances).toHaveLength(0)

      window.dispatchEvent(new Event('scroll'))
      window.dispatchEvent(new Event('resize'))

      expect(requestAnimationFrameMock).not.toHaveBeenCalled()
      expect(pendingFrames.size).toBe(0)
    }

    const trackingRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventType]) => eventType === 'scroll' || eventType === 'resize',
    )

    expect(trackingRegistrations).toHaveLength(0)
  })

  // TC-LIFE-013
  it('cancels pending animation frames when navigating away from the homepage', async () => {
    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    expect(getActiveSection(mountedWrapper)).toBe('home')

    setScrollPosition(600)

    window.dispatchEvent(new Event('scroll'))

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1)

    expect(pendingFrames.size).toBe(1)

    const pendingFrameId = [...pendingFrames.keys()][0]!

    await navigateTo('projects', '/projects')

    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(pendingFrameId)

    expect(pendingFrames.size).toBe(0)

    expect(getActiveSection(mountedWrapper)).toBe('projects')

    await flushAnimationFrames()

    expect(getActiveSection(mountedWrapper)).toBe('projects')
  })

  // TC-LIFE-014
  it('stops responding to scroll and resize events after leaving the homepage', async () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')

    createHomepageFixtures()

    const mountedWrapper = await mountReadyHarness()

    const scrollRegistration = addEventListenerSpy.mock.calls.find(
      ([eventType]) => eventType === 'scroll',
    )

    const resizeRegistration = addEventListenerSpy.mock.calls.find(
      ([eventType]) => eventType === 'resize',
    )

    expect(scrollRegistration).toBeDefined()
    expect(resizeRegistration).toBeDefined()

    await scrollToPosition(600)

    expect(getActiveSection(mountedWrapper)).toBe('about')

    removeEventListenerSpy.mockClear()

    await navigateTo('projects', '/projects')

    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', scrollRegistration?.[1])

    expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', resizeRegistration?.[1])

    requestAnimationFrameMock.mockClear()

    setScrollPosition(1800)

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('resize'))

    await flushAnimationFrames()

    expect(requestAnimationFrameMock).not.toHaveBeenCalled()

    expect(pendingFrames.size).toBe(0)

    expect(getActiveSection(mountedWrapper)).toBe('projects')
  })

  // TC-LIFE-015
  it('preserves the existing observer during hash-only homepage navigation', async () => {
    createHomepageFixtures()

    // Extend the reactive route mock with a hash property
    // without modifying the existing test infrastructure.
    const routeWithHash = mockRoute as typeof mockRoute & {
      hash: string
    }

    routeWithHash.hash = ''

    const mountedWrapper = await mountReadyHarness()

    expect(observerInstances).toHaveLength(1)

    const originalObserver = observerInstances[0]!

    try {
      routeWithHash.hash = '#about'

      await nextTick()
      await flushPromises()

      expect(mockRoute.path).toBe('/')

      expect(observerInstances).toHaveLength(1)

      expect(originalObserver.disconnect).not.toHaveBeenCalled()

      await scrollToPosition(600)

      expect(getActiveSection(mountedWrapper)).toBe('about')

      routeWithHash.hash = '#skills'

      await nextTick()
      await flushPromises()

      expect(observerInstances).toHaveLength(1)

      expect(observerInstances[0]).toBe(originalObserver)

      expect(originalObserver.disconnect).not.toHaveBeenCalled()

      await scrollToPosition(1800)

      expect(getActiveSection(mountedWrapper)).toBe('skills')
    } finally {
      routeWithHash.hash = ''
    }
  })
})
