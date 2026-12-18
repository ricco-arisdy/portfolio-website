import { test, expect, type Page } from '@playwright/test'

import {
  getDesktopNavigation,
  getMobileMenuToggle,
  getMobileNavigation,
} from './helpers/navigation.js'

import {
  SCROLL_TOLERANCE,
  getScrollPosition,
  getMaximumScrollPosition,
  getNavbarHeight,
  getSectionTop,
  getExpectedSectionScrollPosition,
  scrollToPosition,
} from './helpers/scroll.js'

const DESKTOP_VIEWPORT = {
  width: 1440,
  height: 900,
}

const MOBILE_VIEWPORT = {
  width: 390,
  height: 844,
}

const HOME_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const

// ==================================================
// A. SCROLL ASSERTION HELPERS
// ==================================================

async function expectScrollPosition(page: Page, expectedPosition: number) {
  await expect
    .poll(async () => Math.abs((await getScrollPosition(page)) - expectedPosition))
    .toBeLessThanOrEqual(SCROLL_TOLERANCE)
}

async function expectActiveSection(page: Page, label: string) {
  const navigation = getDesktopNavigation(page)

  await expect(
    navigation.getByRole('link', {
      name: label,
      exact: true,
    }),
  ).toHaveAttribute('aria-current', 'location')

  await expect(navigation.locator('[aria-current="location"]')).toHaveCount(1)
}

async function expectAnchorPosition(page: Page, sectionId: string) {
  const expectedPosition = await getExpectedSectionScrollPosition(page, sectionId)

  await expectScrollPosition(page, expectedPosition)
}

async function scrollToSection(page: Page, sectionId: string) {
  const expectedPosition = await getExpectedSectionScrollPosition(page, sectionId)

  const maximumPosition = await getMaximumScrollPosition(page)

  // Move slightly inside the section to avoid
  // fractional pixel activation boundary issues.
  const targetPosition = Math.min(expectedPosition + 8, maximumPosition)

  await scrollToPosition(page, targetPosition)

  await expectScrollPosition(page, targetPosition)
}

// ==================================================
// B. SCROLL & ACTIVE SECTION TESTING
// ==================================================

test.describe('Scroll & Active Section', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)

    await page.emulateMedia({
      reducedMotion: 'no-preference',
    })
  })

  // E2E-SCROLL-001
  test('activates Home at the top of the homepage', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    // Assert
    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')
  })

  // E2E-SCROLL-002
  test('updates the active section during programmatic scrolling', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    for (const section of HOME_SECTIONS) {
      await test.step(`Scroll to ${section.label}`, async () => {
        // Act
        await scrollToSection(page, section.id)

        // Assert
        await expectActiveSection(page, section.label)

        // Programmatic scrolling must not modify the URL.
        await expect(page).toHaveURL('/')
      })
    }
  })

  // E2E-SCROLL-003
  test('updates the active section when scrolling upward', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    await scrollToSection(page, 'certifications')

    await expectActiveSection(page, 'Certifications')

    const previousSections = [
      { id: 'projects', label: 'Projects' },
      { id: 'skills', label: 'Skills' },
      { id: 'experience', label: 'Experience' },
      { id: 'about', label: 'About' },
    ] as const

    for (const section of previousSections) {
      await test.step(`Scroll upward to ${section.label}`, async () => {
        // Act
        await scrollToSection(page, section.id)

        // Assert
        await expectActiveSection(page, section.label)
      })
    }

    // Act
    await scrollToPosition(page, 0)

    // Assert
    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')

    await expect(page).toHaveURL('/')
  })

  // E2E-SCROLL-004
  test('activates Contact at the bottom of the homepage', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    const maximumPosition = await getMaximumScrollPosition(page)

    expect(maximumPosition).toBeGreaterThan(0)

    // Act
    await scrollToPosition(page, maximumPosition)

    // Assert
    await expectScrollPosition(page, maximumPosition)

    await expectActiveSection(page, 'Contact')
  })

  // E2E-SCROLL-005
  test('respects the sticky navbar offset during anchor navigation', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    // Desktop anchor navigation
    await getDesktopNavigation(page)
      .getByRole('link', {
        name: 'Skills',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#skills')

    await expectAnchorPosition(page, 'skills')

    await expect
      .poll(async () =>
        Math.abs((await getSectionTop(page, 'skills')) - (await getNavbarHeight(page))),
      )
      .toBeLessThanOrEqual(SCROLL_TOLERANCE)

    await expectActiveSection(page, 'Skills')

    // Mobile anchor navigation
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await toggle.click()

    await expect(navigation).toBeVisible()

    // Act
    await navigation
      .getByRole('link', {
        name: 'Skills',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#skills')

    await expect(navigation).toBeHidden()

    await expectAnchorPosition(page, 'skills')

    await expect
      .poll(async () =>
        Math.abs((await getSectionTop(page, 'skills')) - (await getNavbarHeight(page))),
      )
      .toBeLessThanOrEqual(SCROLL_TOLERANCE)

    // Verify mobile active navigation.
    await toggle.click()

    await expect(
      navigation.getByRole('link', {
        name: 'Skills',
        exact: true,
      }),
    ).toHaveAttribute('aria-current', 'location')

    await expect(navigation.locator('[aria-current="location"]')).toHaveCount(1)
  })

  // E2E-SCROLL-006
  test('supports cross-page section navigation', async ({ page }) => {
    const sourceRoutes = ['/projects', '/projects/palm-oil-management'] as const

    for (const sourceRoute of sourceRoutes) {
      await test.step(`Navigate from ${sourceRoute} to About`, async () => {
        // Arrange
        await page.goto(sourceRoute)

        await expectActiveSection(page, 'Projects')

        // Act
        await getDesktopNavigation(page)
          .getByRole('link', {
            name: 'About',
            exact: true,
          })
          .click()

        // Assert
        await expect(page).toHaveURL('/#about')

        await expectAnchorPosition(page, 'about')

        await expectActiveSection(page, 'About')
      })
    }
  })

  // E2E-SCROLL-007
  test('restores the active section after refreshing a hash URL', async ({ page }) => {
    // Arrange
    await page.goto('/#experience')

    await expectAnchorPosition(page, 'experience')

    await expectActiveSection(page, 'Experience')

    // Act
    await page.reload()

    // Assert
    await expect(page).toHaveURL('/#experience')

    await expectAnchorPosition(page, 'experience')

    await expectActiveSection(page, 'Experience')
  })

  // E2E-SCROLL-008
  test('activates Projects on listing and valid project detail routes', async ({ page }) => {
    const projectRoutes = [
      '/projects',
      '/projects/palm-oil-management',
      '/projects/personal-portfolio',
    ] as const

    for (const route of projectRoutes) {
      await test.step(`Verify active navigation on ${route}`, async () => {
        // Arrange & Act
        await page.goto(route)

        // Assert
        await expect(page).toHaveURL(route)

        await expectActiveSection(page, 'Projects')
      })
    }
  })

  // E2E-SCROLL-009
  test('clears active navigation on invalid project and unknown routes', async ({ page }) => {
    const invalidRoutes = [
      {
        path: '/projects/unknown-project',
        heading: 'Project Not Found',
      },
      {
        path: '/unknown-page',
        heading: 'Page Not Found',
      },
    ] as const

    for (const route of invalidRoutes) {
      await test.step(`Verify inactive navigation on ${route.path}`, async () => {
        // Arrange
        await page.goto(route.path)

        // Assert
        await expect(
          page.getByRole('heading', {
            level: 1,
            name: route.heading,
            exact: true,
          }),
        ).toBeVisible()

        const navigation = getDesktopNavigation(page)

        await expect(navigation).toBeVisible()

        await expect(navigation.getByRole('link')).toHaveCount(7)

        await expect(navigation.locator('[aria-current]')).toHaveCount(0)
      })
    }
  })

  // E2E-SCROLL-010
  test('restores scroll positions through browser back and forward navigation', async ({
    page,
  }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    const navigation = getDesktopNavigation(page)

    await navigation
      .getByRole('link', {
        name: 'About',
        exact: true,
      })
      .click()

    await expect(page).toHaveURL('/#about')

    await expectAnchorPosition(page, 'about')

    await expectActiveSection(page, 'About')

    // Save a position different from the anchor.
    const aboutAnchor = await getExpectedSectionScrollPosition(page, 'about')

    const aboutPosition = aboutAnchor + 80

    await scrollToPosition(page, aboutPosition)

    await expectScrollPosition(page, aboutPosition)

    await expectActiveSection(page, 'About')

    // Navigate to another history entry.
    await navigation
      .getByRole('link', {
        name: 'Skills',
        exact: true,
      })
      .click()

    await expect(page).toHaveURL('/#skills')

    await expectAnchorPosition(page, 'skills')

    await expectActiveSection(page, 'Skills')

    const skillsAnchor = await getExpectedSectionScrollPosition(page, 'skills')

    const skillsPosition = skillsAnchor + 100

    await scrollToPosition(page, skillsPosition)

    await expectScrollPosition(page, skillsPosition)

    await expectActiveSection(page, 'Skills')

    // Act: browser Back
    await page.goBack()

    // Assert
    await expect(page).toHaveURL('/#about')

    await expectScrollPosition(page, aboutPosition)

    await expectActiveSection(page, 'About')

    // Act: browser Forward
    await page.goForward()

    // Assert
    await expect(page).toHaveURL('/#skills')

    await expectScrollPosition(page, skillsPosition)

    await expectActiveSection(page, 'Skills')
  })

  // E2E-SCROLL-011
  test('returns to the top using the Back to Top button', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectActiveSection(page, 'Home')

    const maximumPosition = await getMaximumScrollPosition(page)

    expect(maximumPosition).toBeGreaterThan(0)

    await scrollToPosition(page, maximumPosition)

    await expectScrollPosition(page, maximumPosition)

    await expectActiveSection(page, 'Contact')

    // Act
    await page
      .getByRole('contentinfo')
      .getByRole('button', {
        name: 'Back to Top',
        exact: true,
      })
      .click()

    // Assert
    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')

    await expect(page).toHaveURL('/')
  })

  // E2E-SCROLL-012
  test('respects reduced motion during anchor navigation and Back to Top', async ({ page }) => {
    // Arrange
    await page.emulateMedia({
      reducedMotion: 'reduce',
    })

    await page.goto('/')

    await expectActiveSection(page, 'Home')

    expect(
      await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    ).toBe(true)

    // Observe actual browser scroll requests
    // without replacing their native behavior.
    await page.evaluate(() => {
      const originalScrollTo = window.scrollTo.bind(window)

      const observedBehaviors: string[] = []

      Object.defineProperty(window, '__e2eScrollBehaviors', {
        value: observedBehaviors,
        configurable: true,
      })

      window.scrollTo = (...args: [options?: ScrollToOptions] | [x: number, y: number]) => {
        if (typeof args[0] === 'number') {
          originalScrollTo(args[0], args[1] ?? 0)
          return
        }

        observedBehaviors.push(args[0]?.behavior ?? 'auto')

        originalScrollTo(args[0])
      }
    })

    const readScrollBehaviors = () =>
      page.evaluate(() => {
        const observedWindow = window as Window & {
          __e2eScrollBehaviors?: string[]
        }

        const behaviors = observedWindow.__e2eScrollBehaviors

        if (!behaviors) {
          throw new Error('Scroll behavior instrumentation is not initialized.')
        }

        return [...behaviors]
      })

    // Act: anchor navigation
    await getDesktopNavigation(page)
      .getByRole('link', {
        name: 'Skills',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#skills')

    await expectAnchorPosition(page, 'skills')

    await expectActiveSection(page, 'Skills')

    await expect.poll(readScrollBehaviors).toContain('instant')

    expect(await readScrollBehaviors()).not.toContain('smooth')

    // Arrange: move to the footer.
    const maximumPosition = await getMaximumScrollPosition(page)

    await scrollToPosition(page, maximumPosition)

    await expectScrollPosition(page, maximumPosition)

    await expectActiveSection(page, 'Contact')

    // Clear previous observations.
    await page.evaluate(() => {
      const observedWindow = window as Window & {
        __e2eScrollBehaviors?: string[]
      }

      const behaviors = observedWindow.__e2eScrollBehaviors

      if (!behaviors) {
        throw new Error('Scroll behavior instrumentation is not initialized.')
      }

      behaviors.length = 0
    })

    // Act: Back to Top
    await page
      .getByRole('contentinfo')
      .getByRole('button', {
        name: 'Back to Top',
        exact: true,
      })
      .click()

    // Assert
    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')

    await expect.poll(readScrollBehaviors).toContain('instant')

    expect(await readScrollBehaviors()).not.toContain('smooth')
  })

  // E2E-SCROLL-013
  test('updates active navigation across SPA route transitions', async ({ page }) => {
    // Arrange: initialize the application once.
    await page.goto('/')

    const navigation = getDesktopNavigation(page)
    const main = page.getByRole('main')

    await expect(navigation).toBeVisible()

    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')

    // Mark the current document to detect unexpected full-page reloads.
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-e2e-spa-session', 'active')
    })

    const expectSameDocument = async () => {
      await expect(page.locator('html')).toHaveAttribute('data-e2e-spa-session', 'active')
    }

    await test.step('Navigate from Home to Skills', async () => {
      // Act
      await navigation
        .getByRole('link', {
          name: 'Skills',
          exact: true,
        })
        .click()

      // Assert
      await expect(page).toHaveURL('/#skills')

      await expectAnchorPosition(page, 'skills')

      await expectActiveSection(page, 'Skills')

      await expectSameDocument()
    })

    await test.step('Navigate from homepage to projects listing', async () => {
      // Act
      await main
        .getByRole('link', {
          name: 'View Projects',
          exact: true,
        })
        .click()

      // Assert
      await expect(page).toHaveURL('/projects')

      await expect(
        main.getByRole('heading', {
          level: 1,
          name: 'Projects',
          exact: true,
        }),
      ).toBeVisible()

      await expectScrollPosition(page, 0)

      await expectActiveSection(page, 'Projects')

      await expectSameDocument()
    })

    await test.step('Navigate from projects listing to project detail', async () => {
      // Arrange
      const projectLink = main.getByRole('link', {
        name: 'View project: Palm Oil Plantation Management App',
        exact: true,
      })

      await expect(projectLink).toHaveCount(1)

      await expect(projectLink).toBeVisible()

      // Act
      await projectLink.click()

      // Assert
      await expect(page).toHaveURL('/projects/palm-oil-management')

      await expect(
        main.getByRole('heading', {
          level: 1,
          name: 'Palm Oil Plantation Management App',
          exact: true,
        }),
      ).toBeVisible()

      await expectScrollPosition(page, 0)

      await expectActiveSection(page, 'Projects')

      await expectSameDocument()
    })

    await test.step('Return from project detail to projects listing', async () => {
      // Act
      await main
        .getByRole('link', {
          name: 'Back to Projects',
          exact: true,
        })
        .click()

      // Assert
      await expect(page).toHaveURL('/projects')

      await expect(
        main.getByRole('heading', {
          level: 1,
          name: 'Projects',
          exact: true,
        }),
      ).toBeVisible()

      await expectScrollPosition(page, 0)

      await expectActiveSection(page, 'Projects')

      await expectSameDocument()
    })

    await test.step('Navigate from projects listing to About', async () => {
      // Act
      await navigation
        .getByRole('link', {
          name: 'About',
          exact: true,
        })
        .click()

      // Assert
      await expect(page).toHaveURL('/#about')

      await expectAnchorPosition(page, 'about')

      await expectActiveSection(page, 'About')

      await expectSameDocument()
    })

    await test.step('Return from About to Home', async () => {
      // Act
      await navigation
        .getByRole('link', {
          name: 'Home',
          exact: true,
        })
        .click()

      // Assert
      await expect(page).toHaveURL('/')

      await expectScrollPosition(page, 0)

      await expectActiveSection(page, 'Home')

      await expectSameDocument()
    })
  })

  // E2E-SCROLL-014
  test('clears the hash and restores Home when using Back to Top', async ({ page }) => {
    // Arrange: open the homepage with a Contact hash.
    await page.goto('/#contact')

    await expect(page).toHaveURL('/#contact')

    await expectAnchorPosition(page, 'contact')

    await expectActiveSection(page, 'Contact')

    const contactSection = page.getByRole('region', {
      name: 'Contact',
      exact: true,
    })

    await expect(contactSection).toHaveAttribute('id', 'contact')

    await expect(contactSection).toBeVisible()

    await expect(contactSection).toBeInViewport()

    expect(await getScrollPosition(page)).toBeGreaterThan(0)

    const backToTopButton = page.getByRole('contentinfo').getByRole('button', {
      name: 'Back to Top',
      exact: true,
    })

    await expect(backToTopButton).toBeVisible()

    // Act
    await backToTopButton.click()

    // Assert: the hash is cleared.
    await expect(page).toHaveURL('/')

    expect(await page.evaluate(() => window.location.hash)).toBe('')

    // Assert: scroll position and active navigation are restored.
    await expectScrollPosition(page, 0)

    await expectActiveSection(page, 'Home')

    const navigation = getDesktopNavigation(page)

    await expect(
      navigation.getByRole('link', {
        name: 'Contact',
        exact: true,
      }),
    ).not.toHaveAttribute('aria-current', 'location')

    await expect(
      page.getByRole('main').getByRole('heading', {
        level: 1,
        name: 'Muhamad Ricco Arisdy',
        exact: true,
      }),
    ).toBeInViewport()
  })
})
