import type { Page } from '@playwright/test'

export function getDesktopNavigation(page: Page) {
  return page.getByRole('navigation', {
    name: 'Main navigation',
    exact: true,
  })
}

export function getMobileNavigation(page: Page) {
  return page.getByRole('navigation', {
    name: 'Mobile navigation',
    exact: true,
  })
}

export function getMobileMenuToggle(page: Page) {
  return page.getByRole('button', {
    name: /^(Open|Close) navigation menu$/,
  })
}

export function getBrandLink(page: Page) {
  return page.getByRole('link', {
    name: 'Ricco — Home',
    exact: true,
  })
}

export function getThemeToggle(page: Page) {
  return page.getByRole('button', {
    name: /^Change theme,/,
  })
}
