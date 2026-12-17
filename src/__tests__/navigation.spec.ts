import { describe, expect, it } from 'vitest'

import { NAVIGATION_ITEMS, SITE_BRAND } from '@/utils/constants'

// ==================================================
// A. EXPECTED NAVIGATION CONFIGURATION
// ==================================================

const expectedNavigationItems = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'about', label: 'About', to: '/#about' },
  { id: 'experience', label: 'Experience', to: '/#experience' },
  { id: 'skills', label: 'Skills', to: '/#skills' },
  { id: 'projects', label: 'Projects', to: '/#projects' },
  { id: 'certifications', label: 'Certifications', to: '/#certifications' },
  { id: 'contact', label: 'Contact', to: '/#contact' },
] as const

// ==================================================
// B. NAVIGATION CONFIGURATION TESTING
// ==================================================

describe('Navigation Configuration', () => {
  // TC-NAV-001
  it('should contain non-empty and unique navigation IDs', () => {
    const ids = NAVIGATION_ITEMS.map((item) => item.id)

    expect(ids.every((id) => id.trim().length > 0)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  // TC-NAV-002
  it('should contain valid navigation labels', () => {
    const labels = NAVIGATION_ITEMS.map((item) => item.label)

    const expectedLabels = expectedNavigationItems.map((item) => item.label)

    expect(labels.every((label) => label.trim().length > 0)).toBe(true)
    expect(labels).toEqual(expectedLabels)
  })

  // TC-NAV-003
  it('should contain the correct navigation destinations', () => {
    const destinations = NAVIGATION_ITEMS.map(({ id, to }) => ({
      id,
      to,
    }))

    const expectedDestinations = expectedNavigationItems.map(({ id, to }) => ({
      id,
      to,
    }))

    expect(destinations).toEqual(expectedDestinations)
  })

  // TC-NAV-004
  it('should contain all required navigation items', () => {
    const ids = NAVIGATION_ITEMS.map((item) => item.id)

    const expectedIds = expectedNavigationItems.map((item) => item.id)

    expect(NAVIGATION_ITEMS).toHaveLength(expectedIds.length)
    expect(new Set(ids)).toEqual(new Set(expectedIds))
  })

  // TC-NAV-005
  it('should maintain the required navigation order', () => {
    const ids = NAVIGATION_ITEMS.map((item) => item.id)

    const expectedIds = expectedNavigationItems.map((item) => item.id)

    expect(ids).toEqual(expectedIds)
  })

  // TC-NAV-006
  it('should contain the correct site brand', () => {
    expect(SITE_BRAND).toBe('Ricco.')
  })
})
