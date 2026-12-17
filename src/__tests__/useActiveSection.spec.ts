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
