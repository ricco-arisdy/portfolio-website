import { test, expect, type Page } from '@playwright/test'

import { getThemeToggle } from './helpers/navigation.js'

const DESKTOP_VIEWPORT = {
  width: 1440,
  height: 900,
}

const MOBILE_VIEWPORT = {
  width: 390,
  height: 844,
}

const STORAGE_KEY = 'portfolio.theme'

type ThemePreference = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

const THEME_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
} as const

const THEME_COLORS = {
  light: {
    background: 'rgb(255, 255, 255)',
    foreground: 'rgb(51, 65, 85)',
  },
  dark: {
    background: 'rgb(11, 17, 32)',
    foreground: 'rgb(203, 213, 225)',
  },
} as const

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

// ==================================================
// A. THEME ASSERTION HELPERS
// ==================================================

function getThemeMenu(page: Page) {
  return page.getByRole('menu').filter({
    has: page.getByRole('menuitemradio', {
      name: 'System',
      exact: true,
    }),
  })
}

async function expectThemePreference(page: Page, preference: ThemePreference) {
  await expect(getThemeToggle(page)).toHaveAccessibleName(
    `Change theme, current preference: ${preference}`,
  )
}

async function expectResolvedTheme(page: Page, resolvedTheme: ResolvedTheme) {
  const root = page.locator('html')
  const body = page.locator('body')

  const colors = THEME_COLORS[resolvedTheme]

  if (resolvedTheme === 'dark') {
    await expect(root).toHaveClass(/\bdark\b/)
  } else {
    await expect(root).not.toHaveClass(/\bdark\b/)
  }

  await expect(root).toHaveCSS('color-scheme', resolvedTheme)

  await expect(body).toHaveCSS('background-color', colors.background)

  await expect(body).toHaveCSS('color', colors.foreground)
}

async function expectStoredTheme(page: Page, preference: ThemePreference | null) {
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY))
    .toBe(preference)
}

async function selectTheme(page: Page, preference: ThemePreference) {
  await getThemeToggle(page).click()

  const menu = getThemeMenu(page)

  await expect(menu).toBeVisible()

  await menu
    .getByRole('menuitemradio', {
      name: THEME_LABELS[preference],
      exact: true,
    })
    .click()

  await expect(menu).toBeHidden()

  await expectThemePreference(page, preference)
}

async function expectSelectedThemeOption(page: Page, preference: ThemePreference) {
  await getThemeToggle(page).click()

  const menu = getThemeMenu(page)

  await expect(menu).toBeVisible()

  await expect(menu.getByRole('menuitemradio')).toHaveCount(3)

  for (const option of ['light', 'dark', 'system'] as const) {
    await expect(
      menu.getByRole('menuitemradio', {
        name: THEME_LABELS[option],
        exact: true,
      }),
    ).toHaveAttribute('aria-checked', String(option === preference))
  }

  await page.keyboard.press('Escape')

  await expect(menu).toBeHidden()
}

// ==================================================
// B. THEME MANAGEMENT TESTING
// ==================================================

test.describe('Theme Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)

    await page.emulateMedia({
      colorScheme: 'light',
    })
  })

  // E2E-THEME-001
  test('uses system preference when no stored preference exists', async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await test.step(`Initialize with ${colorScheme} system preference`, async () => {
        // Arrange
        await page.emulateMedia({
          colorScheme,
        })

        // Act
        await page.goto('/')

        // Assert
        await expect(page).toHaveURL('/')

        // Assert
        await expectThemePreference(page, 'system')

        await expectResolvedTheme(page, colorScheme)

        await expectStoredTheme(page, null)

        await expectSelectedThemeOption(page, 'system')
      })
    }
  })

  // E2E-THEME-002
  test('switches to Light theme', async ({ page }) => {
    // Arrange
    await page.emulateMedia({
      colorScheme: 'dark',
    })

    await page.goto('/')

    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'dark')

    // Act
    await selectTheme(page, 'light')

    await expect(getThemeToggle(page)).toHaveAccessibleName(
      'Change theme, current preference: light',
    )

    // Assert
    await expectThemePreference(page, 'light')

    await expectResolvedTheme(page, 'light')

    await expectStoredTheme(page, 'light')

    await expectSelectedThemeOption(page, 'light')
  })

  // E2E-THEME-003
  test('switches to Dark theme', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/')

    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'light')

    // Act
    await selectTheme(page, 'dark')

    await expect(getThemeToggle(page)).toHaveAccessibleName(
      'Change theme, current preference: dark',
    )

    // Assert
    await expectThemePreference(page, 'dark')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'dark')

    await expectSelectedThemeOption(page, 'dark')
  })

  // E2E-THEME-004
  test('persists selected theme after page reload', async ({ page }) => {
    // Arrange
    await page.goto('/')

    const scenarios = [
      {
        preference: 'dark',
        systemPreference: 'light',
        resolvedTheme: 'dark',
      },
      {
        preference: 'light',
        systemPreference: 'dark',
        resolvedTheme: 'light',
      },
      {
        preference: 'system',
        systemPreference: 'dark',
        resolvedTheme: 'dark',
      },
    ] as const

    for (const scenario of scenarios) {
      await test.step(`Persist ${scenario.preference} preference`, async () => {
        // Arrange
        await page.emulateMedia({
          colorScheme: scenario.systemPreference,
        })

        await selectTheme(page, scenario.preference)

        await expectStoredTheme(page, scenario.preference)

        // Act
        await page.reload()

        await expect(page).toHaveURL('/')

        // Assert
        await expectThemePreference(page, scenario.preference)

        await expectResolvedTheme(page, scenario.resolvedTheme)

        await expectStoredTheme(page, scenario.preference)

        await expectSelectedThemeOption(page, scenario.preference)
      })
    }
  })

  // E2E-THEME-005
  test('preserves theme across application routes', async ({ page }) => {
    test.setTimeout(60_000)
    // Arrange
    await page.goto('/')

    await selectTheme(page, 'dark')

    await expectResolvedTheme(page, 'dark')

    // Act: client-side navigation
    await page
      .getByRole('main')
      .getByRole('link', {
        name: 'View Projects',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/projects')

    await expectThemePreference(page, 'dark')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'dark')

    // Act: navigate to project detail
    await page
      .getByRole('link', {
        name: 'View case study: Palm Oil Plantation Management App',
        exact: true,
      })
      .click()

    // Assert
    await expect(page).toHaveURL('/projects/palm-oil-management')

    await expectThemePreference(page, 'dark')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'dark')

    // Verify both themes across every route.
    for (const preference of ['dark', 'light'] as const) {
      await selectTheme(page, preference)

      for (const route of APPLICATION_ROUTES) {
        await test.step(`Verify ${preference} theme on ${route.path}`, async () => {
          // Act
          await page.goto(route.path)

          // Assert
          await expect(page).toHaveURL(route.path)

          await expect(
            page.getByRole('heading', {
              level: 1,
              name: route.heading,
              exact: true,
            }),
          ).toBeVisible()

          await expectThemePreference(page, preference)

          await expectResolvedTheme(page, preference)

          await expectStoredTheme(page, preference)
        })
      }
    }
  })

  // E2E-THEME-006
  test('responds to system theme preference changes', async ({ page }) => {
    // Arrange
    await page.goto('/')

    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'light')

    // Act: system changes to Dark
    await page.emulateMedia({
      colorScheme: 'dark',
    })

    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    // Assert
    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, null)

    // Act: system changes back to Light
    await page.emulateMedia({
      colorScheme: 'light',
    })

    // Assert
    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'light')

    await expectStoredTheme(page, null)

    // Verify explicit Light preference is not overridden.
    await selectTheme(page, 'light')

    await page.emulateMedia({
      colorScheme: 'dark',
    })

    await expectThemePreference(page, 'light')

    await expectResolvedTheme(page, 'light')

    await expectStoredTheme(page, 'light')

    // Verify explicit Dark preference is not overridden.
    await selectTheme(page, 'dark')

    await page.emulateMedia({
      colorScheme: 'light',
    })

    await expectThemePreference(page, 'dark')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'dark')
  })

  // E2E-THEME-007
  test('restores system-based theme after selecting System', async ({ page }) => {
    // Arrange
    await page.emulateMedia({
      colorScheme: 'dark',
    })

    await page.goto('/')

    await selectTheme(page, 'light')

    await expectResolvedTheme(page, 'light')

    await expectStoredTheme(page, 'light')

    // Act
    await selectTheme(page, 'system')

    await expect(getThemeToggle(page)).toHaveAccessibleName(
      'Change theme, current preference: system',
    )

    // Assert
    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'system')

    await expectSelectedThemeOption(page, 'system')

    // Act: change system preference
    await page.emulateMedia({
      colorScheme: 'light',
    })

    // Assert
    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'light')

    await expectStoredTheme(page, 'system')

    // Act: change system preference again
    await page.emulateMedia({
      colorScheme: 'dark',
    })

    // Assert
    await expectThemePreference(page, 'system')

    await expectResolvedTheme(page, 'dark')

    await expectStoredTheme(page, 'system')
  })
})
