import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import productionRouter from '@/router'

// ==================================================
// A. TEST ROUTER SETUP
// ==================================================

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: productionRouter.options.routes,
  })
}

// ==================================================
// B. ROUTE INTEGRATION TESTING
// ==================================================

describe('Vue Router Integration', () => {
  // TC-ROUTER-001
  it('resolves the homepage route', () => {
    const router = createTestRouter()

    const route = router.resolve('/')

    expect(route.name).toBe('home')
    expect(route.path).toBe('/')
    expect(route.matched).toHaveLength(1)
  })

  // TC-ROUTER-002
  it('resolves the project listing route', () => {
    const router = createTestRouter()

    const route = router.resolve('/projects')

    expect(route.name).toBe('projects')
    expect(route.path).toBe('/projects')
    expect(route.matched).toHaveLength(1)
  })

  // TC-ROUTER-003
  it('resolves the project detail route', () => {
    const router = createTestRouter()

    const route = router.resolve('/projects/palm-oil-management')

    expect(route.name).toBe('project-detail')

    expect(route.path).toBe('/projects/palm-oil-management')

    expect(route.matched).toHaveLength(1)
  })

  // TC-ROUTER-004
  it('extracts the dynamic project slug parameter', () => {
    const router = createTestRouter()

    const mobileRoute = router.resolve('/projects/palm-oil-management')

    const webRoute = router.resolve('/projects/personal-portfolio')

    const unknownProjectRoute = router.resolve('/projects/unknown-project')

    expect(mobileRoute.params.slug).toBe('palm-oil-management')

    expect(webRoute.params.slug).toBe('personal-portfolio')

    expect(unknownProjectRoute.name).toBe('project-detail')

    expect(unknownProjectRoute.params.slug).toBe('unknown-project')
  })

  // TC-ROUTER-005
  it('resolves an unknown URL to the not found route', () => {
    const router = createTestRouter()

    const route = router.resolve('/unknown-page')

    expect(route.name).toBe('not-found')

    expect(route.params.pathMatch).toEqual(['unknown-page'])
  })

  // TC-ROUTER-006
  it('resolves a nested unknown URL to the not found route', () => {
    const router = createTestRouter()

    const route = router.resolve('/projects/unknown/extra')

    expect(route.name).toBe('not-found')

    expect(route.params.pathMatch).toEqual(['projects', 'unknown', 'extra'])
  })

  // TC-ROUTER-007
  it('preserves homepage section hashes during route resolution', () => {
    const router = createTestRouter()

    const aboutRoute = router.resolve('/#about')
    const contactRoute = router.resolve('/#contact')

    expect(aboutRoute.name).toBe('home')
    expect(aboutRoute.path).toBe('/')
    expect(aboutRoute.hash).toBe('#about')
    expect(aboutRoute.fullPath).toBe('/#about')

    expect(contactRoute.name).toBe('home')
    expect(contactRoute.path).toBe('/')
    expect(contactRoute.hash).toBe('#contact')
    expect(contactRoute.fullPath).toBe('/#contact')
  })

  // TC-ROUTER-008
  it('generates the correct URLs from named routes', () => {
    const router = createTestRouter()

    const homeRoute = router.resolve({
      name: 'home',
    })

    const projectsRoute = router.resolve({
      name: 'projects',
    })

    const projectDetailRoute = router.resolve({
      name: 'project-detail',
      params: {
        slug: 'personal-portfolio',
      },
    })

    const notFoundRoute = router.resolve({
      name: 'not-found',
      params: {
        pathMatch: ['unknown', 'page'],
      },
    })

    expect(homeRoute.fullPath).toBe('/')

    expect(projectsRoute.fullPath).toBe('/projects')

    expect(projectDetailRoute.fullPath).toBe('/projects/personal-portfolio')

    expect(notFoundRoute.fullPath).toBe('/unknown/page')
  })

  // TC-ROUTER-009
  it('navigates between application routes', async () => {
    const router = createTestRouter()

    // Homepage
    expect(await router.push('/')).toBeUndefined()

    await router.isReady()

    expect(router.currentRoute.value.name).toBe('home')
    expect(router.currentRoute.value.fullPath).toBe('/')

    // Project listing
    expect(await router.push('/projects')).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('projects')

    expect(router.currentRoute.value.fullPath).toBe('/projects')

    // Project detail
    expect(await router.push('/projects/palm-oil-management')).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('project-detail')

    expect(router.currentRoute.value.params.slug).toBe('palm-oil-management')

    // Unknown page
    expect(await router.push('/unknown-page')).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('not-found')

    expect(router.currentRoute.value.fullPath).toBe('/unknown-page')

    // Return to homepage
    expect(await router.push('/')).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('home')
    expect(router.currentRoute.value.fullPath).toBe('/')
  }, 30_000)

  // TC-ROUTER-010
  it('updates the current route when navigating between project slugs', async () => {
    const router = createTestRouter()

    // Initial project
    expect(await router.push('/projects/palm-oil-management')).toBeUndefined()

    await router.isReady()

    expect(router.currentRoute.value.name).toBe('project-detail')

    expect(router.currentRoute.value.params.slug).toBe('palm-oil-management')

    // Navigate to another project
    expect(
      await router.push({
        name: 'project-detail',
        params: {
          slug: 'personal-portfolio',
        },
      }),
    ).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('project-detail')

    expect(router.currentRoute.value.params.slug).toBe('personal-portfolio')

    expect(router.currentRoute.value.fullPath).toBe('/projects/personal-portfolio')

    // Return to the initial project
    expect(await router.push('/projects/palm-oil-management')).toBeUndefined()

    expect(router.currentRoute.value.name).toBe('project-detail')

    expect(router.currentRoute.value.params.slug).toBe('palm-oil-management')

    expect(router.currentRoute.value.fullPath).toBe('/projects/palm-oil-management')
  })
})

// ==================================================
// C. SCROLL BEHAVIOR TEST SETUP
// ==================================================

function mockReducedMotion(matches: boolean) {
  const matchMediaMock = vi.fn<typeof window.matchMedia>((query: string): MediaQueryList => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn<MediaQueryList['addListener']>(),
    removeListener: vi.fn<MediaQueryList['removeListener']>(),
    addEventListener: vi.fn<MediaQueryList['addEventListener']>(),
    removeEventListener: vi.fn<MediaQueryList['removeEventListener']>(),
    dispatchEvent: vi.fn<MediaQueryList['dispatchEvent']>(() => true),
  }))

  vi.stubGlobal('matchMedia', matchMediaMock)

  return matchMediaMock
}

function createSection(id: string) {
  const section = document.createElement('section')

  section.id = id

  document.body.appendChild(section)

  return section
}

function createNavbar(height: number) {
  const navbar = document.createElement('header')

  navbar.id = 'app-navbar'

  document.body.appendChild(navbar)

  vi.spyOn(navbar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1200, height))

  return navbar
}

async function resolveScrollPosition(
  to: string,
  from: string,
  savedPosition: {
    left: number
    top: number
  } | null = null,
) {
  const router = createTestRouter()

  const scrollBehavior = productionRouter.options.scrollBehavior

  if (!scrollBehavior) {
    throw new Error('Production router scrollBehavior is not configured.')
  }

  // Resolve the initial route through actual navigation
  await router.push(from)
  await router.isReady()

  const fromRoute = router.currentRoute.value

  // Resolve the destination through actual navigation
  await router.push(to)

  const toRoute = router.currentRoute.value

  // Execute the actual production scroll behavior
  return await scrollBehavior(toRoute, fromRoute, savedPosition)
}

// ==================================================
// D. SCROLL BEHAVIOR TESTING
// ==================================================

describe('Vue Router Scroll Behavior', () => {
  beforeEach(() => {
    mockReducedMotion(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()

    document.body.replaceChildren()
  })

  // TC-SCROLL-001
  it('returns the correct target for a valid homepage anchor', async () => {
    const section = createSection('about')

    createNavbar(72)

    const position = await resolveScrollPosition('/#about', '/')

    expect(position).toEqual({
      el: section,
      top: 72,
      behavior: 'smooth',
    })
  })

  // TC-SCROLL-002
  it('calculates the scroll offset from the actual navbar height', async () => {
    const section = createSection('skills')
    const navbar = createNavbar(72)

    const desktopPosition = await resolveScrollPosition('/#skills', '/')

    expect(desktopPosition).toEqual({
      el: section,
      top: 72,
      behavior: 'smooth',
    })

    vi.mocked(navbar.getBoundingClientRect).mockReturnValue(new DOMRect(0, 0, 768, 64))

    const mobilePosition = await resolveScrollPosition('/#skills', '/')

    expect(mobilePosition).toEqual({
      el: section,
      top: 64,
      behavior: 'smooth',
    })

    // Missing navbar fallback
    navbar.remove()

    const positionWithoutNavbar = await resolveScrollPosition('/#skills', '/')

    expect(positionWithoutNavbar).toEqual({
      el: section,
      top: 0,
      behavior: 'smooth',
    })
  })

  // TC-SCROLL-003
  it('returns the correct anchor position during cross-page navigation', async () => {
    const section = createSection('contact')

    createNavbar(72)

    const positionFromProjects = await resolveScrollPosition('/#contact', '/projects')

    expect(positionFromProjects).toEqual({
      el: section,
      top: 72,
      behavior: 'smooth',
    })

    const positionFromProjectDetail = await resolveScrollPosition(
      '/#contact',
      '/projects/palm-oil-management',
    )

    expect(positionFromProjectDetail).toEqual({
      el: section,
      top: 72,
      behavior: 'smooth',
    })
  })

  // TC-SCROLL-004
  it('scrolls to the top when navigating to a different page', async () => {
    const projectsPosition = await resolveScrollPosition('/projects', '/')

    expect(projectsPosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })

    const homePosition = await resolveScrollPosition('/', '/projects')

    expect(homePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })

    const detailPosition = await resolveScrollPosition('/projects/palm-oil-management', '/projects')

    expect(detailPosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })

    // Same-page homepage navigation
    const samePagePosition = await resolveScrollPosition('/', '/#about')

    expect(samePagePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })
  })

  // TC-SCROLL-005
  it('restores saved scroll coordinates before evaluating other scroll rules', async () => {
    createSection('about')
    createNavbar(72)

    const matchMediaMock = mockReducedMotion(false)

    const savedPosition = {
      left: 24,
      top: 480,
    }

    const position = await resolveScrollPosition('/#about', '/projects', savedPosition)

    expect(position).toEqual({
      left: 24,
      top: 480,
      behavior: 'instant',
    })

    expect(matchMediaMock).not.toHaveBeenCalled()

    expect(savedPosition).toEqual({
      left: 24,
      top: 480,
    })
  })

  // TC-SCROLL-006
  it('uses instant scrolling when reduced motion is preferred', async () => {
    const section = createSection('about')

    createNavbar(72)

    const matchMediaMock = mockReducedMotion(true)

    const anchorPosition = await resolveScrollPosition('/#about', '/')

    expect(anchorPosition).toEqual({
      el: section,
      top: 72,
      behavior: 'instant',
    })

    const homePosition = await resolveScrollPosition('/', '/#about')

    expect(homePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })

    expect(matchMediaMock).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  // TC-SCROLL-007
  it('falls back to the top for an unknown homepage hash', async () => {
    createSection('unknown-section')

    createNavbar(72)

    const samePagePosition = await resolveScrollPosition('/#unknown-section', '/')

    expect(samePagePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })

    const crossPagePosition = await resolveScrollPosition('/#unknown-section', '/projects')

    expect(crossPagePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  })

  // TC-SCROLL-008
  it('falls back to the top when a valid anchor target is missing', async () => {
    createNavbar(72)

    expect(document.getElementById('about')).toBeNull()

    const samePagePosition = await resolveScrollPosition('/#about', '/')

    expect(samePagePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'smooth',
    })

    const crossPagePosition = await resolveScrollPosition('/#about', '/projects')

    expect(crossPagePosition).toEqual({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  })
})
