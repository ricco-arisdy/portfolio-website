import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ThemePreference } from '@/types/theme'

// ==================================================
// A. CONSTANTS & BROWSER MOCKS
// ==================================================

const STORAGE_KEY = 'portfolio.theme'
const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'

type MediaChangeListener = (event: MediaQueryListEvent) => void

type MediaEventHandler = (type: string, listener: MediaChangeListener) => void

function createMediaQueryMock(initialMatches = false) {
  let matches = initialMatches

  const listeners = new Set<MediaChangeListener>()

  const addEventListener = vi.fn<MediaEventHandler>((type, listener) => {
    if (type === 'change') {
      listeners.add(listener)
    }
  })

  const removeEventListener = vi.fn<MediaEventHandler>((type, listener) => {
    if (type === 'change') {
      listeners.delete(listener)
    }
  })

  const mediaQuery = {
    get matches() {
      return matches
    },

    media: SYSTEM_THEME_QUERY,
    onchange: null,
    addEventListener,
    removeEventListener,

    addListener: vi.fn<(listener: MediaChangeListener | null) => void>(),

    removeListener: vi.fn<(listener: MediaChangeListener | null) => void>(),

    dispatchEvent: vi.fn<(event: Event) => boolean>(() => true),
  }

  const matchMedia = vi.fn<(query: string) => typeof mediaQuery>(() => mediaQuery)

  function changeSystemTheme(value: boolean): void {
    matches = value

    const event = {
      matches: value,
      media: SYSTEM_THEME_QUERY,
    } as MediaQueryListEvent

    for (const listener of listeners) {
      listener(event)
    }
  }

  return {
    matchMedia,
    addEventListener,
    changeSystemTheme,
  }
}

async function loadTheme() {
  const { useTheme } = await import('@/composables/useTheme')

  return useTheme()
}

// ==================================================
// B. TEST SUITE
// ==================================================

describe('useTheme', () => {
  let media: ReturnType<typeof createMediaQueryMock>

  beforeEach(() => {
    vi.resetModules()

    localStorage.clear()
    document.documentElement.classList.remove('dark')

    media = createMediaQueryMock()

    vi.stubGlobal('matchMedia', media.matchMedia)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()

    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  // ==================================================
  // 1. DEFAULT STATE & INITIALIZATION
  // ==================================================

  // TC-COMPOSABLE-THEME-001
  it('provides the default state before initialization', async () => {
    const state = await loadTheme()

    expect(state.theme.value).toBe('system')
    expect(state.systemTheme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)
    expect(media.matchMedia).not.toHaveBeenCalled()
  })

  // TC-COMPOSABLE-THEME-002
  it('initializes system preference with a light color scheme', async () => {
    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('system')
    expect(state.systemTheme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-003
  it('initializes system preference with a dark color scheme', async () => {
    media.changeSystemTheme(true)

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('system')
    expect(state.systemTheme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-004
  it('queries the supported system color scheme and registers a change listener', async () => {
    const state = await loadTheme()

    state.initializeTheme()

    expect(media.matchMedia).toHaveBeenCalledTimes(1)

    expect(media.matchMedia).toHaveBeenCalledWith(SYSTEM_THEME_QUERY)

    expect(media.addEventListener).toHaveBeenCalledTimes(1)

    expect(media.addEventListener).toHaveBeenCalledWith('change', expect.any(Function))
  })

  // TC-COMPOSABLE-THEME-005
  it('initializes the theme only once', async () => {
    const state = await loadTheme()

    state.initializeTheme()
    state.initializeTheme()
    state.initializeTheme()

    expect(media.matchMedia).toHaveBeenCalledTimes(1)
    expect(media.addEventListener).toHaveBeenCalledTimes(1)
  })

  // ==================================================
  // 2. STORED THEME PREFERENCES
  // ==================================================

  // TC-COMPOSABLE-THEME-006
  it('restores a stored light preference', async () => {
    localStorage.setItem(STORAGE_KEY, 'light')
    media.changeSystemTheme(true)

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('light')
    expect(state.systemTheme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-007
  it('restores a stored dark preference', async () => {
    localStorage.setItem(STORAGE_KEY, 'dark')

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('dark')
    expect(state.systemTheme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-008
  it('restores a stored system preference', async () => {
    localStorage.setItem(STORAGE_KEY, 'system')
    media.changeSystemTheme(true)

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('system')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)
  })

  // TC-COMPOSABLE-THEME-009
  it('falls back to system when the stored preference is unsupported', async () => {
    localStorage.setItem(STORAGE_KEY, 'invalid')

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('system')
    expect(state.resolvedTheme.value).toBe('light')
  })

  // TC-COMPOSABLE-THEME-010
  it('falls back to system when the stored preference is empty', async () => {
    localStorage.setItem(STORAGE_KEY, '')

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.theme.value).toBe('system')
  })

  // TC-COMPOSABLE-THEME-011
  it('falls back to system when reading localStorage fails', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable')
    })

    const state = await loadTheme()

    expect(() => state.initializeTheme()).not.toThrow()

    expect(getItem).toHaveBeenCalledWith(STORAGE_KEY)
    expect(state.theme.value).toBe('system')
    expect(state.resolvedTheme.value).toBe('light')
  })

  // ==================================================
  // 3. THEME SELECTION & PERSISTENCE
  // ==================================================

  // TC-COMPOSABLE-THEME-012
  it('applies and persists the light preference', async () => {
    localStorage.setItem(STORAGE_KEY, 'dark')

    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('light')

    expect(state.theme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light')

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-013
  it('applies and persists the dark preference', async () => {
    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('dark')

    expect(state.theme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark')

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-014
  it('applies and persists the system preference', async () => {
    localStorage.setItem(STORAGE_KEY, 'dark')

    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('system')

    expect(state.theme.value).toBe('system')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('system')

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-015
  it('keeps the selected theme active when writing localStorage fails', async () => {
    const state = await loadTheme()

    state.initializeTheme()

    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable')
    })

    expect(() => state.setTheme('dark')).not.toThrow()

    expect(setItem).toHaveBeenCalledWith(STORAGE_KEY, 'dark')
    expect(state.theme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-016
  it('persists sequential theme preference changes', async () => {
    const state = await loadTheme()

    state.initializeTheme()

    const preferences: ThemePreference[] = ['dark', 'light', 'system']

    for (const preference of preferences) {
      state.setTheme(preference)

      expect(state.theme.value).toBe(preference)
      expect(localStorage.getItem(STORAGE_KEY)).toBe(preference)
    }
  })

  // ==================================================
  // 4. SYSTEM THEME REACTIVITY
  // ==================================================

  // TC-COMPOSABLE-THEME-017
  it('updates the resolved theme when system preference changes to dark', async () => {
    const state = await loadTheme()

    state.initializeTheme()

    media.changeSystemTheme(true)

    expect(state.theme.value).toBe('system')
    expect(state.systemTheme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-018
  it('updates the resolved theme when system preference changes to light', async () => {
    media.changeSystemTheme(true)

    const state = await loadTheme()

    state.initializeTheme()

    media.changeSystemTheme(false)

    expect(state.theme.value).toBe('system')
    expect(state.systemTheme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-019
  it('preserves explicit light preference when the system changes to dark', async () => {
    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('light')

    media.changeSystemTheme(true)

    expect(state.theme.value).toBe('light')
    expect(state.systemTheme.value).toBe('dark')
    expect(state.resolvedTheme.value).toBe('light')
    expect(state.isDark.value).toBe(false)

    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-020
  it('preserves explicit dark preference when the system changes to light', async () => {
    media.changeSystemTheme(true)

    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('dark')

    media.changeSystemTheme(false)

    expect(state.theme.value).toBe('dark')
    expect(state.systemTheme.value).toBe('light')
    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-021
  it('uses the latest system theme when switching back to system preference', async () => {
    const state = await loadTheme()

    state.initializeTheme()
    state.setTheme('light')

    media.changeSystemTheme(true)

    expect(state.resolvedTheme.value).toBe('light')

    state.setTheme('system')

    expect(state.resolvedTheme.value).toBe('dark')
    expect(state.isDark.value).toBe(true)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  // TC-COMPOSABLE-THEME-022
  it('does not overwrite the stored preference when the system theme changes', async () => {
    localStorage.setItem(STORAGE_KEY, 'system')

    const state = await loadTheme()

    state.initializeTheme()

    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    media.changeSystemTheme(true)
    media.changeSystemTheme(false)

    expect(setItem).not.toHaveBeenCalled()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('system')
  })

  // ==================================================
  // 5. SHARED STATE & DOM SYNCHRONIZATION
  // ==================================================

  // TC-COMPOSABLE-THEME-023
  it('shares reactive state across multiple composable instances', async () => {
    const first = await loadTheme()
    const second = await loadTheme()

    first.initializeTheme()
    first.setTheme('dark')

    expect(second.theme.value).toBe('dark')
    expect(second.resolvedTheme.value).toBe('dark')
    expect(second.isDark.value).toBe(true)

    second.setTheme('light')

    expect(first.theme.value).toBe('light')
    expect(first.resolvedTheme.value).toBe('light')
    expect(first.isDark.value).toBe(false)
  })

  // TC-COMPOSABLE-THEME-024
  it('does not register duplicate listeners across composable instances', async () => {
    const first = await loadTheme()
    const second = await loadTheme()

    first.initializeTheme()
    second.initializeTheme()

    expect(media.matchMedia).toHaveBeenCalledTimes(1)
    expect(media.addEventListener).toHaveBeenCalledTimes(1)
  })

  // TC-COMPOSABLE-THEME-025
  it('removes an existing dark class during light theme initialization', async () => {
    document.documentElement.classList.add('dark')

    const state = await loadTheme()

    state.initializeTheme()

    expect(state.resolvedTheme.value).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  // TC-COMPOSABLE-THEME-026
  it('preserves unrelated document classes when applying themes', async () => {
    const root = document.documentElement

    root.classList.add('custom-theme-test')

    try {
      const state = await loadTheme()

      state.initializeTheme()
      state.setTheme('dark')

      expect(root.classList.contains('dark')).toBe(true)
      expect(root.classList.contains('custom-theme-test')).toBe(true)

      state.setTheme('light')

      expect(root.classList.contains('dark')).toBe(false)
      expect(root.classList.contains('custom-theme-test')).toBe(true)
    } finally {
      root.classList.remove('custom-theme-test')
    }
  })
})
