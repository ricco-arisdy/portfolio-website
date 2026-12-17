import type { Page } from '@playwright/test'

export const SCROLL_TOLERANCE = 4

export async function getScrollPosition(page: Page): Promise<number> {
  return page.evaluate(() => window.scrollY)
}

export async function getMaximumScrollPosition(page: Page): Promise<number> {
  return page.evaluate(() =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  )
}

export async function getNavbarHeight(page: Page): Promise<number> {
  return page.locator('#app-navbar').evaluate((element) => {
    return element.getBoundingClientRect().height
  })
}

export async function getSectionTop(page: Page, sectionId: string): Promise<number> {
  return page.locator(`#${sectionId}`).evaluate((element) => {
    return element.getBoundingClientRect().top
  })
}

export async function getExpectedSectionScrollPosition(
  page: Page,
  sectionId: string,
): Promise<number> {
  return page.locator(`#${sectionId}`).evaluate((section) => {
    const navbar = document.getElementById('app-navbar')

    const navbarHeight = navbar?.getBoundingClientRect().height ?? 0

    const sectionDocumentTop = section.getBoundingClientRect().top + window.scrollY

    const maximumScrollPosition = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    )

    return Math.min(maximumScrollPosition, Math.max(0, sectionDocumentTop - navbarHeight))
  })
}

export async function scrollToPosition(page: Page, position: number): Promise<void> {
  await page.evaluate((top) => {
    window.scrollTo({
      top,
      behavior: 'instant',
    })
  }, position)
}
