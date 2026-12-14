import { computed, readonly, ref, watch } from 'vue'
import type { ResolvedTheme, ThemePreference } from '@/types/theme'

const STORAGE_KEY = 'portfolio.theme'
const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'

/* ========================================
   GLOBAL STATE
   ======================================== */

const theme = ref<ThemePreference>('system')
const systemTheme = ref<ResolvedTheme>('light')

let initialized = false

/* ========================================
   COMPUTED STATE
   ======================================== */

const resolvedTheme = computed<ResolvedTheme>(() => {
  return theme.value === 'system' ? systemTheme.value : theme.value
})

const isDark = computed(() => resolvedTheme.value === 'dark')

/* ========================================
   STORAGE MANAGEMENT
   ======================================== */

function isValidTheme(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function getStoredTheme(): ThemePreference {
  try {
    const storedTheme = localStorage.getItem(STORAGE_KEY)

    return isValidTheme(storedTheme) ? storedTheme : 'system'
  } catch {
    return 'system'
  }
}

function saveTheme(value: ThemePreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // The selected theme remains active even if storage is unavailable.
  }
}

/* ========================================
   THEME APPLICATION
   ======================================== */

function applyTheme(value: ResolvedTheme): void {
  document.documentElement.classList.toggle('dark', value === 'dark')
}

function setTheme(value: ThemePreference): void {
  theme.value = value
}

/* ========================================
   INITIALIZATION
   ======================================== */

function initializeTheme(): void {
  if (initialized || typeof window === 'undefined') {
    return
  }

  const mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY)

  systemTheme.value = mediaQuery.matches ? 'dark' : 'light'
  theme.value = getStoredTheme()

  applyTheme(resolvedTheme.value)

  mediaQuery.addEventListener('change', (event) => {
    systemTheme.value = event.matches ? 'dark' : 'light'
  })

  watch(
    theme,
    (value) => {
      saveTheme(value)
    },
    { flush: 'sync' },
  )

  watch(
    resolvedTheme,
    (value) => {
      applyTheme(value)
    },
    { flush: 'sync' },
  )

  initialized = true
}

/* ========================================
   PUBLIC COMPOSABLE
   ======================================== */

export function useTheme() {
  return {
    theme: readonly(theme),
    systemTheme: readonly(systemTheme),
    resolvedTheme,
    isDark,
    setTheme,
    initializeTheme,
  }
}
