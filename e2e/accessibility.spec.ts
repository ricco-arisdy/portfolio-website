import { test, expect, type Page } from '@playwright/test'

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

const NAVIGATION_LABELS = [
  'Home',
  'About',
  'Experience',
  'Skills',
  'Projects',
  'Certifications',
  'Contact',
] as const

const FOCUS_COLORS = {
  light: 'rgb(37, 99, 235)',
  dark: 'rgb(96, 165, 250)',
} as const

// ==================================================
// A. ACCESSIBILITY LOCATOR HELPERS
// ==================================================

function getSkipLink(page: Page) {
  return page.getByRole('link', {
    name: 'Skip to main content',
    exact: true,
  })
}

function getThemeMenu(page: Page) {
  return page.getByRole('menu').filter({
    has: page.getByRole('menuitemradio', {
      name: 'System',
      exact: true,
    }),
  })
}

// ==================================================
// B. ACCESSIBILITY & KEYBOARD TESTING
// ==================================================

test.describe('Accessibility & Keyboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)

    await page.emulateMedia({
      colorScheme: 'light',
      reducedMotion: 'reduce',
    })
  })

  // E2E-A11Y-001
  test('supports desktop keyboard navigation and visible focus indicators', async ({
    page,
  }, testInfo) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await test.step(`Verify keyboard navigation in ${colorScheme} theme`, async () => {
        // Arrange
        await page.emulateMedia({
          colorScheme,
        })

        await page.goto('/')

        const skipLink = getSkipLink(page)
        const brandLink = getBrandLink(page)
        const navigation = getDesktopNavigation(page)
        const themeToggle = getThemeToggle(page)

        const main = page.getByRole('main')

        const heroHeading = main.getByRole('heading', {
          level: 1,
          name: 'Muhamad Ricco Arisdy',
          exact: true,
        })

        const viewProjectsLink = main.getByRole('link', {
          name: 'View Projects',
          exact: true,
        })

        // Assert: application and homepage readiness
        await expect(navigation).toBeVisible()

        await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme)

        await expect(main).toHaveCount(1)

        await expect(heroHeading).toBeVisible()

        await expect(viewProjectsLink).toHaveCount(1)

        await expect(viewProjectsLink).toBeVisible()

        await expect(viewProjectsLink).toBeEnabled()

        await expect(viewProjectsLink).toHaveAttribute('href', '/projects')

        // Act & Assert: skip link
        await page.keyboard.press('Tab')

        await expect(skipLink).toBeFocused()

        // Act & Assert: brand link
        await page.keyboard.press('Tab')

        await expect(brandLink).toBeFocused()

        await expect(brandLink).toHaveCSS('outline-style', 'solid')

        await expect(brandLink).toHaveCSS('outline-width', '2px')

        await expect(brandLink).toHaveCSS('outline-color', FOCUS_COLORS[colorScheme])

        // Allow subpixel differences in computed outline offset.
        await expect
          .poll(async () => {
            return brandLink.evaluate((element) => {
              return Number.parseFloat(getComputedStyle(element).outlineOffset)
            })
          })
          .toBeCloseTo(3, 0)

        // Act & Assert: desktop navigation
        for (const label of NAVIGATION_LABELS) {
          await page.keyboard.press('Tab')

          const link = navigation.getByRole('link', {
            name: label,
            exact: true,
          })

          await expect(link).toBeFocused()

          await expect(link).toHaveCSS('outline-style', 'solid')

          await expect(link).toHaveCSS('outline-width', '2px')

          await expect(link).toHaveCSS('outline-color', FOCUS_COLORS[colorScheme])
        }

        // Act & Assert: theme toggle
        await page.keyboard.press('Tab')

        await expect(themeToggle).toBeFocused()

        // Assert: main content action remains available
        await expect(viewProjectsLink).toBeVisible()

        await expect(viewProjectsLink).toBeEnabled()

        await expect(themeToggle).toBeFocused()

        // Act: continue keyboard navigation into main content
        await page.keyboard.press('Tab')

        // Assert: main content action
        try {
          await expect(viewProjectsLink).toBeFocused()
        } catch (error) {
          const focusDiagnostics = await page.evaluate(() => {
            const activeElement = document.activeElement

            return {
              url: window.location.href,
              readyState: document.readyState,
              documentHasFocus: document.hasFocus(),
              activeElement: activeElement
                ? {
                    tagName: activeElement.tagName,
                    id: activeElement.id,
                    text: activeElement.textContent?.trim().slice(0, 200),
                    ariaLabel: activeElement.getAttribute('aria-label'),
                    href: activeElement.getAttribute('href'),
                    tabIndex: activeElement.getAttribute('tabindex'),
                    outerHTML: activeElement.outerHTML.slice(0, 2000),
                  }
                : null,
            }
          })

          await testInfo.attach(`keyboard-focus-diagnostics-${colorScheme}`, {
            body: JSON.stringify(focusDiagnostics, null, 2),
            contentType: 'application/json',
          })

          throw error
        }

        // Act & Assert: reverse keyboard navigation
        await page.keyboard.press('Shift+Tab')

        await expect(themeToggle).toBeFocused()
      })
    }
  })

  // E2E-A11Y-002
  test('activates skip navigation and moves focus to main content', async ({ page }) => {
    // Arrange
    await page.goto('/')

    const skipLink = getSkipLink(page)
    const main = page.getByRole('main')

    const viewProjectsLink = main.getByRole('link', {
      name: 'View Projects',
      exact: true,
    })

    await expect(viewProjectsLink).toBeVisible()
    await expect(viewProjectsLink).toBeEnabled()

    await expect(main).toHaveCount(1)

    await expect(skipLink).toHaveAttribute('href', '#main-content')

    await expect(main).toHaveAttribute('id', 'main-content')

    await expect(main).toHaveAttribute('tabindex', '-1')

    // Act: focus skip link
    await page.keyboard.press('Tab')

    // Assert
    await expect(skipLink).toBeFocused()
    await expect(skipLink).toBeVisible()
    await expect(skipLink).toBeInViewport()

    await expect(skipLink).toHaveCSS('position', 'fixed')

    // Act: activate skip link
    await page.keyboard.press('Enter')

    // Assert
    await expect(main).toBeFocused()

    await expect(page).toHaveURL('/#main-content')

    // Act: continue keyboard navigation
    await page.keyboard.press('Tab')

    // Assert
    await expect(viewProjectsLink).toBeFocused()
  })

  // E2E-A11Y-003
  test('opens mobile navigation using keyboard', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await expect(toggle).toBeVisible()

    await expect(navigation).toBeHidden()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    // Act: navigate to mobile menu toggle
    await page.keyboard.press('Tab')
    await expect(getSkipLink(page)).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(getBrandLink(page)).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(getThemeToggle(page)).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(toggle).toBeFocused()

    // Act: open mobile navigation
    await page.keyboard.press('Enter')

    // Assert
    await expect(navigation).toBeVisible()

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await expect(toggle).toHaveAccessibleName('Close navigation menu')

    // Act & Assert: navigate through menu links
    for (const label of NAVIGATION_LABELS) {
      await page.keyboard.press('Tab')

      await expect(
        navigation.getByRole('link', {
          name: label,
          exact: true,
        }),
      ).toBeFocused()
    }

    // Act & Assert: reverse navigation
    await page.keyboard.press('Shift+Tab')

    await expect(
      navigation.getByRole('link', {
        name: 'Certifications',
        exact: true,
      }),
    ).toBeFocused()
  })

  // E2E-A11Y-004
  test('closes mobile navigation using Escape and restores focus', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    await toggle.focus()

    await expect(toggle).toBeFocused()

    await page.keyboard.press('Enter')

    await expect(navigation).toBeVisible()

    await page.keyboard.press('Tab')

    await expect(
      navigation.getByRole('link', {
        name: 'Home',
        exact: true,
      }),
    ).toBeFocused()

    // Act
    await page.keyboard.press('Escape')

    // Assert
    await expect(navigation).toBeHidden()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(toggle).toHaveAccessibleName('Open navigation menu')

    await expect(toggle).toBeFocused()

    await expect(page).toHaveURL('/')
  })

  // E2E-A11Y-005
  test('exposes correct mobile navigation accessible names and ARIA states', async ({ page }) => {
    // Arrange
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/')

    const toggle = getMobileMenuToggle(page)
    const navigation = getMobileNavigation(page)

    const controlledPanel = page.locator('#mobile-navigation')
    const decorativeIcon = toggle.locator('svg')

    // Assert: closed state
    await expect(toggle).toHaveAccessibleName('Open navigation menu')

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(toggle).toHaveAttribute('aria-controls', 'mobile-navigation')

    await expect(controlledPanel).toHaveCount(1)

    await expect(controlledPanel).toBeHidden()

    await expect(navigation).toHaveCount(0)

    // Assert: closed-state decorative icon
    await expect(decorativeIcon).toHaveCount(1)

    await expect(decorativeIcon).toBeVisible()

    await expect(decorativeIcon).toHaveAttribute('aria-hidden', 'true')

    // Act: open using Space
    await toggle.focus()

    await page.keyboard.press('Space')

    // Assert: opened state
    await expect(toggle).toHaveAccessibleName('Close navigation menu')

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await expect(navigation).toBeVisible()

    await expect(navigation).toHaveAccessibleName('Mobile navigation')

    await expect(navigation).toHaveAttribute('id', 'mobile-navigation')

    // Assert: opened-state decorative icon
    await expect(decorativeIcon).toHaveCount(1)

    await expect(decorativeIcon).toBeVisible()

    await expect(decorativeIcon).toHaveAttribute('aria-hidden', 'true')

    await expect(navigation.getByRole('link')).toHaveCount(NAVIGATION_LABELS.length)

    for (const label of NAVIGATION_LABELS) {
      await expect(
        navigation.getByRole('link', {
          name: label,
          exact: true,
        }),
      ).toHaveAccessibleName(label)
    }

    // Act: close using Space
    await expect(toggle).toBeFocused()

    await page.keyboard.press('Space')

    // Assert: restored closed state
    await expect(controlledPanel).toBeHidden()

    await expect(navigation).toHaveCount(0)

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(toggle).toHaveAccessibleName('Open navigation menu')

    // Assert: restored decorative icon
    await expect(decorativeIcon).toHaveCount(1)

    await expect(decorativeIcon).toBeVisible()

    await expect(decorativeIcon).toHaveAttribute('aria-hidden', 'true')
  })

  // E2E-A11Y-006
  test('navigates and selects theme options using keyboard', async ({ page }) => {
    // Arrange
    await page.goto('/')

    const toggle = getThemeToggle(page)
    const menu = getThemeMenu(page)

    await expect(toggle).toHaveAccessibleName('Change theme, current preference: system')

    await toggle.focus()

    await expect(toggle).toBeFocused()

    // Act: open theme dropdown
    await page.keyboard.press('Enter')

    // Assert
    await expect(menu).toBeVisible()

    // The modal dropdown temporarily hides the application
    // from the accessibility tree.
    const expandedToggle = page.getByRole('button', {
      name: /^Change theme,/,
      includeHidden: true,
    })

    await expect(expandedToggle).toHaveAttribute('aria-expanded', 'true')

    await expect(menu.getByRole('menuitemradio')).toHaveCount(3)

    const lightOption = menu.getByRole('menuitemradio', {
      name: 'Light',
      exact: true,
    })

    const darkOption = menu.getByRole('menuitemradio', {
      name: 'Dark',
      exact: true,
    })

    const systemOption = menu.getByRole('menuitemradio', {
      name: 'System',
      exact: true,
    })

    await expect(systemOption).toHaveAttribute('aria-checked', 'true')

    // Act & Assert: keyboard navigation
    await page.keyboard.press('Home')

    await expect(lightOption).toBeFocused()

    await page.keyboard.press('ArrowDown')

    await expect(darkOption).toBeFocused()

    await page.keyboard.press('ArrowDown')

    await expect(systemOption).toBeFocused()

    await page.keyboard.press('ArrowUp')

    await expect(darkOption).toBeFocused()

    // Act: select Dark theme
    await page.keyboard.press('Enter')

    // Assert
    await expect(menu).toBeHidden()

    await expect(toggle).toHaveAccessibleName('Change theme, current preference: dark')

    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    await expect(toggle).toBeFocused()

    // Act: reopen dropdown
    await page.keyboard.press('Enter')

    // Assert: selected radio state
    await expect(menu).toBeVisible()

    await expect(darkOption).toHaveAttribute('aria-checked', 'true')

    await expect(lightOption).toHaveAttribute('aria-checked', 'false')

    await expect(systemOption).toHaveAttribute('aria-checked', 'false')

    // Cleanup
    await page.keyboard.press('Escape')

    await expect(menu).toBeHidden()
  })

  // E2E-A11Y-007
  test('closes theme dropdown using Escape and restores trigger focus', async ({ page }) => {
    // Arrange
    await page.goto('/')

    const toggle = getThemeToggle(page)
    const menu = getThemeMenu(page)

    await toggle.focus()

    await expect(toggle).toBeFocused()

    await page.keyboard.press('Enter')

    await expect(menu).toBeVisible()

    await page.keyboard.press('Home')

    await expect(
      menu.getByRole('menuitemradio', {
        name: 'Light',
        exact: true,
      }),
    ).toBeFocused()

    // Act
    await page.keyboard.press('Escape')

    // Assert
    await expect(menu).toBeHidden()

    await expect(toggle).toBeFocused()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(toggle).toHaveAccessibleName('Change theme, current preference: system')

    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  })

  // E2E-A11Y-008A
  test('exposes desktop active navigation using ARIA and non-color indicators', async ({
    page,
  }) => {
    // Arrange
    await page.goto('/')

    const desktopNavigation = getDesktopNavigation(page)

    const homeLink = desktopNavigation.getByRole('link', {
      name: 'Home',
      exact: true,
    })

    const aboutLink = desktopNavigation.getByRole('link', {
      name: 'About',
      exact: true,
    })

    // Assert: initial active section
    await expect(homeLink).toHaveAttribute('aria-current', 'location')

    await expect(homeLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(desktopNavigation.locator('[aria-current="location"]')).toHaveCount(1)

    // Act: navigate using keyboard
    await aboutLink.focus()
    await page.keyboard.press('Enter')

    // Assert: active section after navigation
    await expect(page).toHaveURL('/#about')

    await expect(aboutLink).toHaveAttribute('aria-current', 'location')

    await expect(aboutLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(homeLink).not.toHaveAttribute('aria-current', 'location')

    await expect(desktopNavigation.locator('[aria-current="location"]')).toHaveCount(1)
  })

  // E2E-A11Y-008B
  test('exposes mobile active navigation using ARIA and non-color indicators', async ({ page }) => {
    // Arrange: independent mobile viewport
    await page.setViewportSize(MOBILE_VIEWPORT)

    await page.goto('/#about')

    const desktopNavigation = getDesktopNavigation(page)
    const toggle = getMobileMenuToggle(page)
    const mobileNavigation = getMobileNavigation(page)

    const aboutSection = page.getByRole('region', {
      name: 'About',
      exact: true,
    })

    // Assert: initial route and layout
    await expect(page).toHaveURL('/#about')

    await expect(aboutSection).toBeVisible()

    await expect(aboutSection).toBeInViewport()

    await expect(desktopNavigation).toBeHidden()

    await expect(toggle).toBeVisible()

    await expect(mobileNavigation).toBeHidden()

    // Act: open mobile navigation using keyboard
    await toggle.focus()
    await page.keyboard.press('Enter')

    // Assert: mobile active section
    await expect(mobileNavigation).toBeVisible()

    const mobileAboutLink = mobileNavigation.getByRole('link', {
      name: 'About',
      exact: true,
    })

    await expect(mobileAboutLink).toHaveAttribute('aria-current', 'location')

    await expect(mobileAboutLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(mobileNavigation.locator('[aria-current="location"]')).toHaveCount(1)

    // Cleanup
    await page.keyboard.press('Escape')

    await expect(mobileNavigation).toBeHidden()

    await expect(toggle).toBeFocused()
  })

  // E2E-A11Y-008C
  test('restores active navigation after viewport resize and re-anchoring', async ({ page }) => {
    // Arrange: desktop viewport
    await page.setViewportSize(DESKTOP_VIEWPORT)

    await page.goto('/')

    const desktopNavigation = getDesktopNavigation(page)
    const mobileNavigation = getMobileNavigation(page)
    const toggle = getMobileMenuToggle(page)

    const desktopAboutLink = desktopNavigation.getByRole('link', {
      name: 'About',
      exact: true,
    })

    const mobileAboutLink = mobileNavigation.getByRole('link', {
      name: 'About',
      exact: true,
    })

    const aboutSection = page.getByRole('region', {
      name: 'About',
      exact: true,
    })

    // Assert: initial desktop layout
    await expect(desktopNavigation).toBeVisible()

    await expect(toggle).toBeHidden()

    // Act: navigate to About on desktop
    await desktopAboutLink.click()

    // Assert: desktop active state
    await expect(page).toHaveURL('/#about')

    await expect(aboutSection).toBeVisible()

    await expect(aboutSection).toBeInViewport()

    await expect(desktopAboutLink).toHaveAttribute('aria-current', 'location')

    await expect(desktopAboutLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(desktopNavigation.locator('[aria-current="location"]')).toHaveCount(1)

    // Act: transition from desktop to mobile
    await page.setViewportSize(MOBILE_VIEWPORT)

    // Assert: responsive layout
    await expect(desktopNavigation).toBeHidden()

    await expect(toggle).toBeVisible()

    await expect(mobileNavigation).toBeHidden()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(page).toHaveURL('/#about')

    // Act: navigate to About using mobile navigation
    await toggle.click()

    await expect(mobileNavigation).toBeVisible()

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await mobileAboutLink.click()

    // Assert: route and destination section
    await expect(page).toHaveURL('/#about')

    await expect(mobileNavigation).toBeHidden()

    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await expect(aboutSection).toBeInViewport()

    // Act: reopen mobile navigation
    await toggle.click()

    await expect(mobileNavigation).toBeVisible()

    // Assert: mobile active state
    await expect(mobileAboutLink).toHaveAttribute('aria-current', 'location')

    await expect(mobileAboutLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(mobileNavigation.locator('[aria-current="location"]')).toHaveCount(1)

    // Act: transition back to desktop
    await page.setViewportSize(DESKTOP_VIEWPORT)

    // Assert: desktop layout restored
    await expect(desktopNavigation).toBeVisible()

    await expect(mobileNavigation).toBeHidden()

    await expect(toggle).toBeHidden()

    await expect(page).toHaveURL('/#about')

    await expect(aboutSection).toBeInViewport()

    await expect(desktopAboutLink).toHaveAttribute('aria-current', 'location')

    await expect(desktopAboutLink).toHaveCSS('text-decoration-line', 'underline')

    await expect(desktopNavigation.locator('[aria-current="location"]')).toHaveCount(1)
  })

  // E2E-A11Y-009
  test('preserves semantic landmarks and heading hierarchy on fallback pages', async ({ page }) => {
    // Arrange & Act: invalid project
    await page.goto('/projects/unknown-project')

    const main = page.getByRole('main')

    // Assert: semantic landmarks
    await expect(page.getByRole('banner')).toHaveCount(1)

    await expect(main).toHaveCount(1)

    await expect(page.getByRole('contentinfo')).toHaveCount(1)

    // Assert: heading hierarchy
    await expect(
      main.getByRole('heading', {
        level: 1,
        name: 'Project Not Found',
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      main.getByRole('heading', {
        level: 1,
      }),
    ).toHaveCount(1)

    await expect(
      main.getByRole('heading', {
        level: 2,
        name: 'Project not found',
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      main.getByRole('heading', {
        level: 2,
      }),
    ).toHaveCount(1)

    await expect(main.getByRole('heading')).toHaveCount(2)

    await expect(
      main.getByRole('link', {
        name: 'Back to Projects',
        exact: true,
      }),
    ).toHaveCount(0)

    // Act: unknown application route
    await page.goto('/unknown-page')

    // Assert: semantic landmarks
    await expect(page.getByRole('banner')).toHaveCount(1)

    await expect(main).toHaveCount(1)

    await expect(page.getByRole('contentinfo')).toHaveCount(1)

    // Assert: heading hierarchy
    await expect(
      main.getByRole('heading', {
        level: 1,
        name: 'Page Not Found',
        exact: true,
      }),
    ).toBeVisible()

    await expect(main.getByRole('heading')).toHaveCount(1)

    await expect(
      main.getByRole('link', {
        name: 'Back to Home',
        exact: true,
      }),
    ).toBeVisible()

    await expect(
      main.getByRole('link', {
        name: 'View Projects',
        exact: true,
      }),
    ).toBeVisible()
  })
})
