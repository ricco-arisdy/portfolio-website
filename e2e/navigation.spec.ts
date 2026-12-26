import { test, expect, type Page, type Locator } from '@playwright/test'

import {
  getBrandLink,
  getDesktopNavigation,
  getMobileMenuToggle,
  getMobileNavigation,
} from './helpers/navigation.js'

const DESKTOP_VIEWPORT = {
  width: 1440,
  height: 900,
}

const MOBILE_VIEWPORT = {
  width: 390,
  height: 844,
}

const HOME_HEADING = 'Muhamad Ricco Arisdy'

const PROJECTS = [
  {
    slug: 'palm-oil-management',
    title: 'Palm Oil Plantation Management App',
  },
  {
    slug: 'personal-portfolio',
    title: 'Personal Portfolio Website',
  },
] as const

const HOME_SECTIONS = [
  { id: 'about', label: 'About', regionName: 'About' },
  { id: 'experience', label: 'Experience', regionName: 'Experience' },
  { id: 'skills', label: 'Skills', regionName: 'Skills' },
  { id: 'projects', label: 'Projects', regionName: 'Featured Projects' },
  {
    id: 'certifications',
    label: 'Certifications',
    regionName: 'Certifications',
  },
  { id: 'contact', label: 'Contact', regionName: 'Contact' },
] as const

const DIRECT_ROUTES = [
  {
    path: '/',
    heading: HOME_HEADING,
  },
  {
    path: '/projects',
    heading: 'Projects',
  },
  {
    path: '/projects/palm-oil-management',
    heading: 'Palm Oil Plantation Management App',
  },
  {
    path: '/projects/personal-portfolio',
    heading: 'Personal Portfolio Website',
  },
  {
    path: '/projects/unknown-project',
    heading: 'Project Not Found',
  },
  {
    path: '/unknown-page',
    heading: 'Page Not Found',
  },
] as const

// ==================================================
// A. NAVIGATION ASSERTION HELPERS
// ==================================================

async function expectActiveNavigation(page: Page, label: string) {
  const navigation = getDesktopNavigation(page)

  await expect(navigation).toBeVisible()

  await expect(
    navigation.getByRole('link', {
      name: label,
      exact: true,
    }),
  ).toHaveAttribute('aria-current', 'location')

  await expect(navigation.locator('[aria-current]')).toHaveCount(1)
}

async function expectNoActiveNavigation(page: Page) {
  const navigation = getDesktopNavigation(page)

  await expect(navigation).toBeVisible()

  await expect(navigation.getByRole('link')).toHaveCount(7)

  await expect(navigation.locator('[aria-current]')).toHaveCount(0)
}

// ==================================================
// B. NAVIGATION & ROUTING TESTING
// ==================================================

test.describe('Navigation & Routing', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)
  })

  // E2E-NAV-001
  test('navigates to homepage via brand link', async ({ page }) => {
    // Arrange
    await page.goto('/projects')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Projects',
        exact: true,
      }),
    ).toBeVisible()

    // Act
    await getBrandLink(page).click()

    // Assert
    await expect(page).toHaveURL('/')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: HOME_HEADING,
        exact: true,
      }),
    ).toBeVisible()
  })

  // E2E-NAV-002
  test('navigates to homepage sections using desktop navigation', async ({ page }) => {
    // Arrange
    await page.goto('/')

    const navigation = getDesktopNavigation(page)

    await expect(navigation).toBeVisible()

    for (const section of HOME_SECTIONS) {
      await test.step(`Navigate to ${section.label}`, async () => {
        const link = navigation.getByRole('link', {
          name: section.label,
          exact: true,
        })

        const region = page.getByRole('region', {
          name: section.regionName,
          exact: true,
        })

        // Assert: navigation destination
        await expect(link).toHaveAttribute('href', `/#${section.id}`)

        // Act
        await link.click()

        // Assert: route and destination section
        await expect(page).toHaveURL(`/#${section.id}`)

        await expect(region).toHaveAttribute('id', section.id)

        await expect(region).toBeVisible()

        await expect(region).toBeInViewport()
      })
    }

    // Act: return to homepage
    await navigation
      .getByRole('link', {
        name: 'Home',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/')

    const homeHeading = page.getByRole('heading', {
      level: 1,
      name: HOME_HEADING,
      exact: true,
    })

    await expect(homeHeading).toBeVisible()

    await expect(homeHeading).toBeInViewport()
  })

  // E2E-NAV-003
  test('opens and closes mobile navigation', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)
    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(navigation).toBeHidden()

    // Act
    await toggle.click()

    // Assert
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(toggle).toHaveAccessibleName('Close navigation menu')
    await expect(navigation).toBeVisible()

    await expect(navigation.getByRole('link')).toHaveCount(7)

    // Act
    await toggle.click()

    // Assert
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAccessibleName('Open navigation menu')
    await expect(navigation).toBeHidden()
  })

  // E2E-NAV-004
  test('closes mobile navigation after selecting a link', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)
    await page.goto('/projects')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await toggle.click()
    await expect(navigation).toBeVisible()

    // Act
    await navigation
      .getByRole('link', {
        name: 'About',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#about')
    await expect(navigation).toBeHidden()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    const aboutSection = page.getByRole('region', {
      name: 'About',
      exact: true,
    })

    await expect(aboutSection).toHaveAttribute('id', 'about')

    await expect(aboutSection).toBeVisible()

    await expect(aboutSection).toBeInViewport()
  })

  // E2E-NAV-005
  test('closes mobile navigation on outside click', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)
    await page.goto('/projects')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    const heading = page.getByRole('heading', {
      level: 1,
      name: 'Projects',
      exact: true,
    })

    await expect(heading).toBeVisible()

    await toggle.click()

    await expect(navigation).toBeVisible()

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    // Find a non-interactive point outside the mobile menu.
    // The heading may be covered by the menu on a narrow viewport.
    const outsidePoint = await page.evaluate(() => {
      const header = document.getElementById('app-navbar')
      const menu = document.getElementById('mobile-navigation')
      const main = document.getElementById('main-content')

      if (!header || !menu || !main) {
        return null
      }

      const headerRect = header.getBoundingClientRect()
      const menuRect = menu.getBoundingClientRect()

      const startY = Math.ceil(Math.max(headerRect.bottom, menuRect.bottom)) + 8

      for (let y = startY; y < window.innerHeight - 8; y += 16) {
        for (let x = 16; x < window.innerWidth - 8; x += 16) {
          const target = document.elementFromPoint(x, y)

          if (
            target &&
            main.contains(target) &&
            !target.closest(
              'a, button, input, select, textarea, label, [role="button"], [role="link"], [contenteditable]',
            )
          ) {
            return { x, y }
          }
        }
      }

      return null
    })

    expect(
      outsidePoint,
      'A non-interactive point outside the mobile navigation must exist.',
    ).not.toBeNull()

    // Act: click outside the menu without triggering navigation.
    await page.mouse.click(outsidePoint!.x, outsidePoint!.y)

    // Assert
    await expect(page).toHaveURL('/projects')

    await expect(navigation).toBeHidden()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(toggle).toHaveAccessibleName('Open navigation menu')

    await expect(heading).toBeVisible()
  })

  // E2E-NAV-006
  test('closes mobile navigation when resizing to desktop', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)
    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await toggle.click()
    await expect(navigation).toBeVisible()

    // Act
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Assert
    await expect(getDesktopNavigation(page)).toBeVisible()
    await expect(toggle).toBeHidden()
    await expect(navigation).toBeHidden()

    // Act
    await page.setViewportSize(MOBILE_VIEWPORT)

    // Assert
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(navigation).toBeHidden()
  })

  // E2E-NAV-007
  test('navigates from homepage to projects listing', async ({ page }) => {
    // Arrange
    await page.goto('/')

    // Act
    await page
      .getByRole('main')
      .getByRole('link', {
        name: 'View Projects',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/projects')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Projects',
        exact: true,
      }),
    ).toBeVisible()

    for (const project of PROJECTS) {
      await expect(
        page.getByRole('link', {
          name: `View case study: ${project.title}`,
          exact: true,
        }),
      ).toBeVisible()
    }
  })

  function getExpectedProjectDetailHeadings(page: Page, slug: string): [Locator, Locator] {
    return slug === 'palm-oil-management' || slug === 'personal-portfolio'
      ? [
          page.getByRole('heading', {
            level: 2,
            name: 'Technology Stack',
            exact: true,
          }),
          page.getByRole('heading', {
            level: 2,
            name: 'Project Overview',
            exact: true,
          }),
        ]
      : [page.locator('#tech-stack-heading'), page.locator('#case-study-heading')]
  }

  // E2E-NAV-008
  test('navigates from projects listing to valid project detail', async ({ page }) => {
    for (const project of PROJECTS) {
      await test.step(`Open ${project.title}`, async () => {
        // Arrange
        await page.goto('/projects')

        // Act
        await page
          .getByRole('link', {
            name: `View case study: ${project.title}`,
            exact: true,
          })
          .click()

        // Assert
        await expect(page).toHaveURL(`/projects/${project.slug}`)

        await expect(
          page.getByRole('heading', {
            level: 1,
            name: project.title,
            exact: true,
          }),
        ).toBeVisible()

        const [techStackHeading, contentHeading] = getExpectedProjectDetailHeadings(
          page,
          project.slug,
        )

        await expect(techStackHeading).toBeVisible()

        await expect(contentHeading).toBeVisible()
      })
    }
  })

  // E2E-NAV-009
  test('navigates from project detail to featured projects section', async ({ page }) => {
    // Arrange
    await page.goto('/projects/palm-oil-management')

    // Act
    await getDesktopNavigation(page)
      .getByRole('link', {
        name: 'Projects',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#projects')

    const projectsSection = page.getByRole('region', {
      name: 'Featured Projects',
      exact: true,
    })

    await expect(projectsSection).toBeVisible()

    await expect(projectsSection).toBeInViewport()
  })

  // E2E-NAV-010
  test('supports direct route access and page refresh', async ({ page }) => {
    test.setTimeout(60_000)

    // Kode selanjutnya tetap sama.
    for (const route of DIRECT_ROUTES) {
      await test.step(`Access and refresh ${route.path}`, async () => {
        // Arrange & Act
        const response = await page.goto(route.path)

        // Assert
        expect(response?.ok()).toBe(true)

        await expect(page).toHaveURL(route.path)

        const heading = page.getByRole('heading', {
          level: 1,
          name: route.heading,
          exact: true,
        })

        await expect(heading).toBeVisible()

        // Act
        const reloadResponse = await page.reload()

        // Assert
        expect(reloadResponse?.ok() || reloadResponse?.status() === 304).toBe(true)

        await expect(page).toHaveURL(route.path)
        await expect(heading).toBeVisible()
      })
    }
  })

  // E2E-NAV-011
  test('supports browser back and forward navigation', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await page
      .getByRole('main')
      .getByRole('link', {
        name: 'View Projects',
        exact: true,
      })
      .click()

    await expect(page).toHaveURL('/projects')

    await page
      .getByRole('link', {
        name: 'View case study: Palm Oil Plantation Management App',
        exact: true,
      })
      .click()

    await expect(page).toHaveURL('/projects/palm-oil-management')

    // Act & Assert
    await page.goBack()

    await expect(page).toHaveURL('/projects')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Projects',
        exact: true,
      }),
    ).toBeVisible()

    await page.goBack()

    await expect(page).toHaveURL('/')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: HOME_HEADING,
        exact: true,
      }),
    ).toBeVisible()

    await page.goForward()

    await expect(page).toHaveURL('/projects')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Projects',
        exact: true,
      }),
    ).toBeVisible()

    await page.goForward()

    await expect(page).toHaveURL('/projects/palm-oil-management')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Palm Oil Plantation Management App',
        exact: true,
      }),
    ).toBeVisible()
  })

  // E2E-NAV-012
  test('displays invalid project fallback and recovery navigation', async ({ page }) => {
    // Arrange
    await page.goto('/projects/unknown-project')

    // Assert
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Project Not Found',
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      page.getByText('The requested project does not exist or may have been removed.', {
        exact: true,
      }),
    ).toBeVisible()

    await expectNoActiveNavigation(page)

    // Act
    await getDesktopNavigation(page)
      .getByRole('link', {
        name: 'Projects',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/#projects')

    const projectsSection = page.getByRole('region', {
      name: 'Featured Projects',
      exact: true,
    })

    await expect(projectsSection).toBeVisible()

    await expect(projectsSection).toBeInViewport()

    await expectActiveNavigation(page, 'Projects')
  })

  // E2E-NAV-013
  test('displays unknown route fallback and recovery navigation', async ({ page }) => {
    // Arrange
    await page.goto('/unknown-page')

    // Assert
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Page Not Found',
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      page.getByRole('main').getByText('404', {
        exact: true,
      }),
    ).toBeVisible()

    await expectNoActiveNavigation(page)

    // Act
    await page
      .getByRole('link', {
        name: 'Back to Home',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: HOME_HEADING,
        exact: true,
      }),
    ).toBeVisible()

    await expectActiveNavigation(page, 'Home')

    // Arrange
    await page.goto('/unknown-page')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Page Not Found',
        exact: true,
      }),
    ).toBeVisible()

    await expectNoActiveNavigation(page)

    // Act
    await page
      .getByRole('main')
      .getByRole('link', {
        name: 'View Projects',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/projects')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Projects',
        exact: true,
      }),
    ).toBeVisible()

    await expectActiveNavigation(page, 'Projects')
  })
})
