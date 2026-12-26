import { test, expect } from '@playwright/test'

import {
  getBrandLink,
  getDesktopNavigation,
  getMobileMenuToggle,
  getMobileNavigation,
  getThemeToggle,
} from './helpers/navigation.js'

const DESKTOP_VIEWPORT = {
  width: 1440,
  height: 900,
}

const MOBILE_VIEWPORT = {
  width: 390,
  height: 844,
}

const SUPPORTED_VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const

const APPLICATION_ROUTES = [
  {
    path: '/',
    heading: 'Muhamad Ricco Arisdy',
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

test.describe('Application Layout', () => {
  // E2E-LAYOUT-001
  test('displays homepage and correct main heading', async ({ page }) => {
    // Arrange
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Act
    const response = await page.goto('/')

    // Assert
    expect(response?.ok()).toBe(true)

    await expect(page).toHaveURL(/\/$/)
    await expect(page).toHaveTitle('Muhamad Ricco Arisdy | Portfolio')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Muhamad Ricco Arisdy',
        exact: true,
      }),
    ).toBeVisible()

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  })

  // E2E-LAYOUT-002
  test('displays shared navbar, main content, and footer', async ({ page }) => {
    // Arrange
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Act
    await page.goto('/')

    // Assert
    const navbar = page.getByRole('banner')
    const main = page.getByRole('main')
    const footer = page.getByRole('contentinfo')

    await expect(navbar).toBeVisible()
    await expect(main).toBeVisible()
    await expect(footer).toBeVisible()

    await expect(navbar).toHaveCount(1)
    await expect(main).toHaveCount(1)
    await expect(footer).toHaveCount(1)

    await expect(getBrandLink(page)).toBeVisible()
    await expect(getThemeToggle(page)).toBeVisible()

    await expect(
      footer.getByText('Muhamad Ricco Arisdy', {
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      footer.getByRole('button', {
        name: 'Back to Top',
        exact: true,
      }),
    ).toBeVisible()
  })

  // E2E-LAYOUT-003
  test('preserves shared layout across application routes', async ({ page }) => {
    // Arrange
    await page.setViewportSize(DESKTOP_VIEWPORT)

    for (const route of APPLICATION_ROUTES) {
      await test.step(`Verify shared layout on ${route.path}`, async () => {
        // Act
        await page.goto(route.path)

        // Assert
        await expect(page.getByRole('banner')).toBeVisible()
        await expect(page.getByRole('main')).toBeVisible()
        await expect(page.getByRole('contentinfo')).toBeVisible()

        await expect(getBrandLink(page)).toBeVisible()
        await expect(getThemeToggle(page)).toBeVisible()

        await expect(
          page.getByRole('heading', {
            level: 1,
            name: route.heading,
            exact: true,
          }),
        ).toBeVisible()

        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      })
    }
  })

  // E2E-LAYOUT-004
  test('displays desktop navigation at desktop viewport', async ({ page }) => {
    // Arrange
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Act
    await page.goto('/')

    // Assert
    const navigation = getDesktopNavigation(page)

    await expect(navigation).toBeVisible()
    await expect(getMobileMenuToggle(page)).toBeHidden()

    const expectedLinks = [
      'Home',
      'About',
      'Experience',
      'Skills',
      'Projects',
      'Certifications',
      'Contact',
    ]

    await expect(navigation.getByRole('link')).toHaveCount(expectedLinks.length)

    for (const name of expectedLinks) {
      await expect(
        navigation.getByRole('link', {
          name,
          exact: true,
        }),
      ).toBeVisible()
    }
  })

  // E2E-LAYOUT-005
  test('displays mobile navigation trigger at mobile viewport', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)

    // Act
    await page.goto('/')

    // Assert
    await expect(getDesktopNavigation(page)).toBeHidden()

    const menuToggle = getMobileMenuToggle(page)

    await expect(menuToggle).toBeVisible()

    await expect(menuToggle).toHaveAccessibleName('Open navigation menu')

    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false')

    await expect(menuToggle).toHaveAttribute('aria-controls', 'mobile-navigation')

    await expect(getMobileNavigation(page)).toBeHidden()
    await expect(getBrandLink(page)).toBeVisible()
    await expect(getThemeToggle(page)).toBeVisible()
  })

  // E2E-LAYOUT-006
  test('prevents horizontal overflow at supported viewports', async ({ page }) => {
    test.setTimeout(120_000)
    for (const viewport of SUPPORTED_VIEWPORTS) {
      await page.setViewportSize(viewport)

      for (const route of APPLICATION_ROUTES) {
        await test.step(`Verify ${route.path} at ${viewport.width}x${viewport.height}`, async () => {
          // Arrange & Act
          await page.goto(route.path)

          await expect(
            page.getByRole('heading', {
              level: 1,
              name: route.heading,
              exact: true,
            }),
          ).toBeVisible()

          // Assert
          await expect
            .poll(() =>
              page.evaluate(() =>
                Math.max(
                  0,
                  document.documentElement.scrollWidth - document.documentElement.clientWidth,
                ),
              ),
            )
            .toBeLessThanOrEqual(1)
        })
      }
    }
  })

  // E2E-LAYOUT-007
  test('keeps footer at viewport bottom on short pages', async ({ page }) => {
    // Arrange
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Act
    await page.goto('/unknown-page')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Page Not Found',
        exact: true,
      }),
    ).toBeVisible()

    // Assert
    const footer = page.getByRole('contentinfo')

    await expect(footer).toBeVisible()

    await expect
      .poll(() =>
        page.evaluate(() =>
          Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        ),
      )
      .toBeLessThanOrEqual(1)

    await expect
      .poll(() =>
        footer.evaluate((element) =>
          Math.abs(element.getBoundingClientRect().bottom - window.innerHeight),
        ),
      )
      .toBeLessThanOrEqual(4)
  })

  // E2E-LAYOUT-008
  test('loads application routes without unexpected runtime errors', async ({ page }) => {
    // Arrange
    const runtimeErrors: string[] = []
    const consoleErrors: string[] = []

    page.on('pageerror', (error) => {
      runtimeErrors.push(error.message)
    })

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text())
      }
    })

    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Act
    for (const route of APPLICATION_ROUTES) {
      await test.step(`Load ${route.path}`, async () => {
        const response = await page.goto(route.path)

        // Assert
        expect(response?.ok()).toBe(true)

        await expect(
          page.getByRole('heading', {
            level: 1,
            name: route.heading,
            exact: true,
          }),
        ).toBeVisible()

        await expect(page.getByRole('main')).toBeVisible()
      })
    }

    // Assert
    expect(runtimeErrors).toEqual([])
    expect(consoleErrors).toEqual([])
  })
})
