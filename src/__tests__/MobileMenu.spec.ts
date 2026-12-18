import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'

import MobileMenu from '@/components/layout/MobileMenu.vue'

import { NAVIGATION_ITEMS } from '@/utils/constants'
import type { SectionId } from '@/utils/constants'

// ==================================================
// A. MOCK ROUTE
// ==================================================

const route = reactive({
  fullPath: '/',
})

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>()

  return {
    ...actual,
    useRoute: () => route,
  }
})

// ==================================================
// B. MOCK MEDIA QUERY
// ==================================================

const mediaQueryTarget = new EventTarget()

const addMediaQueryListener = vi.fn<EventTarget['addEventListener']>(
  mediaQueryTarget.addEventListener.bind(mediaQueryTarget),
)

const removeMediaQueryListener = vi.fn<EventTarget['removeEventListener']>(
  mediaQueryTarget.removeEventListener.bind(mediaQueryTarget),
)

const mediaQuery = {
  matches: false as boolean,
  media: '(min-width: 1024px)',
  onchange: null,
  addListener: vi.fn<MediaQueryList['addListener']>(),
  removeListener: vi.fn<MediaQueryList['removeListener']>(),
  addEventListener: addMediaQueryListener,
  removeEventListener: removeMediaQueryListener,
  dispatchEvent: mediaQueryTarget.dispatchEvent.bind(mediaQueryTarget),
} satisfies MediaQueryList

function changeDesktopViewport(matches: boolean) {
  mediaQuery.matches = matches

  const event = Object.assign(new Event('change'), {
    matches,
    media: mediaQuery.media,
  })

  mediaQuery.dispatchEvent(event)
}

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

function mountMobileMenu(activeSection: SectionId | null = null) {
  return mount(MobileMenu, {
    attachTo: document.body,
    props: {
      activeSection,
    },
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

type MenuWrapper = ReturnType<typeof mountMobileMenu>

let wrapper: MenuWrapper | undefined

function getMenu() {
  if (!wrapper) {
    throw new Error('MobileMenu has not been mounted')
  }

  return wrapper
}

function getTrigger() {
  return getMenu().get('button[aria-controls="mobile-navigation"]')
}

function getPanel() {
  return getMenu().get('#mobile-navigation')
}

async function openMenu() {
  await getTrigger().trigger('click')
}

async function pressEscape() {
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    }),
  )

  await nextTick()
}

// ==================================================
// D. MOBILE MENU TESTING
// ==================================================

describe('MobileMenu', () => {
  beforeEach(() => {
    route.fullPath = '/'
    mediaQuery.matches = false

    addMediaQueryListener.mockClear()
    removeMediaQueryListener.mockClear()

    vi.stubGlobal(
      'matchMedia',
      vi.fn<typeof window.matchMedia>(() => mediaQuery),
    )
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined

    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  // ==================================================
  // 1. MENU STATE & NAVIGATION
  // ==================================================

  // TC-MENU-001
  it('initially renders the navigation menu closed', () => {
    wrapper = mountMobileMenu()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')
  })

  // TC-MENU-002
  it('opens the navigation menu when the trigger is clicked', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)
    expect(getTrigger().attributes('aria-expanded')).toBe('true')
  })

  // TC-MENU-003
  it('closes the navigation menu when the trigger is clicked again', async () => {
    wrapper = mountMobileMenu()

    await openMenu()
    await getTrigger().trigger('click')

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')
  })

  // TC-MENU-004
  it('renders all required navigation items', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    const links = getPanel().findAll('a')

    expect(links).toHaveLength(NAVIGATION_ITEMS.length)

    expect(links.map((link) => link.text())).toEqual(NAVIGATION_ITEMS.map((item) => item.label))
  })

  // TC-MENU-005
  it('renders the correct navigation destinations', () => {
    wrapper = mountMobileMenu()

    const links = wrapper.findAllComponents(RouterLinkStub)

    expect(links.map((link) => link.props('to'))).toEqual(NAVIGATION_ITEMS.map((item) => item.to))
  })

  // TC-MENU-006
  it('closes the navigation menu when a navigation link is clicked', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    await getPanel().get('a').trigger('click')

    expect(getPanel().isVisible()).toBe(false)
  })

  // TC-MENU-007
  it('closes the navigation menu when the route changes', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    route.fullPath = '/projects'

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
  })

  // ==================================================
  // 2. KEYBOARD & POINTER INTERACTION
  // ==================================================

  // TC-MENU-008
  it('closes the navigation menu when Escape is pressed', async () => {
    wrapper = mountMobileMenu()

    await openMenu()
    await pressEscape()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')
  })

  // TC-MENU-009
  it('restores focus to the trigger when Escape closes the menu', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    const link = getPanel().get('a')

    link.element.setAttribute('tabindex', '0')
    link.element.focus()

    expect(document.activeElement).toBe(link.element)

    await pressEscape()

    expect(document.activeElement).toBe(getTrigger().element)
  })

  // TC-MENU-010
  it('closes the navigation menu when a pointer event occurs outside', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    document.body.dispatchEvent(
      new Event('pointerdown', {
        bubbles: true,
      }),
    )

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
  })

  // TC-MENU-011
  it('keeps the navigation menu open when a pointer event occurs inside', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    getPanel().element.dispatchEvent(
      new Event('pointerdown', {
        bubbles: true,
      }),
    )

    await nextTick()

    expect(getPanel().isVisible()).toBe(true)
  })

  // ==================================================
  // 3. RESPONSIVE BEHAVIOR
  // ==================================================

  // TC-MENU-012
  it('closes the navigation menu when the desktop breakpoint is reached', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 1024px)')

    changeDesktopViewport(true)

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
  })

  // ==================================================
  // 4. ACCESSIBILITY & ACTIVE STATE
  // ==================================================

  // TC-MENU-013
  it('updates the accessible name according to the menu state', async () => {
    wrapper = mountMobileMenu()

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')

    await openMenu()

    expect(getTrigger().attributes('aria-label')).toBe('Close navigation menu')

    await getTrigger().trigger('click')

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')
  })

  // TC-MENU-014
  it('updates aria-expanded according to the menu state', async () => {
    wrapper = mountMobileMenu()

    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    await openMenu()

    expect(getTrigger().attributes('aria-expanded')).toBe('true')

    await getTrigger().trigger('click')

    expect(getTrigger().attributes('aria-expanded')).toBe('false')
  })

  // TC-MENU-015
  it('associates the trigger with the navigation panel', () => {
    wrapper = mountMobileMenu()

    expect(getTrigger().attributes('aria-controls')).toBe(getPanel().attributes('id'))

    expect(getPanel().attributes('id')).toBe('mobile-navigation')

    expect(getPanel().attributes('aria-label')).toBe('Mobile navigation')
  })

  // TC-MENU-016
  it('reflects the active section through styling and ARIA attributes', async () => {
    wrapper = mountMobileMenu('about')

    await openMenu()

    const activeLink = getPanel().get('a[aria-current="location"]')

    expect(activeLink.text()).toBe('About')
    expect(activeLink.classes()).toContain('bg-accent')
    expect(activeLink.classes()).toContain('text-primary')
    expect(activeLink.classes()).toContain('underline')
    expect(activeLink.classes()).toContain('underline-offset-4')

    expect(getPanel().findAll('a[aria-current]')).toHaveLength(1)

    await wrapper.setProps({
      activeSection: 'projects',
    })

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('Projects')

    await wrapper.setProps({
      activeSection: null,
    })

    expect(getPanel().findAll('a[aria-current]')).toHaveLength(0)

    expect(
      getPanel()
        .findAll('a')
        .every(
          (link) =>
            link.classes().includes('text-muted-foreground') &&
            !link.classes().includes('underline'),
        ),
    ).toBe(true)
  })

  // ==================================================
  // 5. LIFECYCLE MANAGEMENT
  // ==================================================

  // TC-MENU-017
  it('removes registered event listeners when unmounted', () => {
    const addDocumentListener = vi.spyOn(document, 'addEventListener')

    const removeDocumentListener = vi.spyOn(document, 'removeEventListener')

    wrapper = mountMobileMenu()

    const pointerRegistration = addDocumentListener.mock.calls.find(
      ([eventName]) => eventName === 'pointerdown',
    )

    const keyboardRegistration = addDocumentListener.mock.calls.find(
      ([eventName]) => eventName === 'keydown',
    )

    const mediaRegistration = addMediaQueryListener.mock.calls.find(
      ([eventName]) => eventName === 'change',
    )

    expect(pointerRegistration).toBeDefined()
    expect(keyboardRegistration).toBeDefined()
    expect(mediaRegistration).toBeDefined()

    wrapper.unmount()
    wrapper = undefined

    expect(removeDocumentListener).toHaveBeenCalledWith('pointerdown', pointerRegistration?.[1])

    expect(removeDocumentListener).toHaveBeenCalledWith('keydown', keyboardRegistration?.[1])

    expect(removeMediaQueryListener).toHaveBeenCalledWith('change', mediaRegistration?.[1])
  })

  // ==================================================
  // 6. ADDITIONAL ACTIVE STATE TESTING
  // ==================================================

  // TC-MENU-018
  it('handles an omitted activeSection prop without marking any navigation item as active', async () => {
    wrapper = mount(MobileMenu, {
      attachTo: document.body,
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    })

    expect(wrapper.props('activeSection')).toBeUndefined()

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    expect(getPanel().findAll('a')).toHaveLength(NAVIGATION_ITEMS.length)

    expect(getPanel().findAll('a[aria-current]')).toHaveLength(0)
    expect(getPanel().findAll('a.underline')).toHaveLength(0)
    expect(getPanel().findAll('a.bg-accent')).toHaveLength(0)

    expect(getPanel().findAll('a.text-muted-foreground')).toHaveLength(NAVIGATION_ITEMS.length)
  })

  // TC-MENU-019
  it('correctly activates every supported navigation item', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    for (const item of NAVIGATION_ITEMS) {
      await wrapper.setProps({
        activeSection: item.id,
      })

      const activeLink = getPanel().get('a[aria-current="location"]')

      expect(activeLink.text()).toBe(item.label)

      expect(activeLink.classes()).toContain('bg-accent')
      expect(activeLink.classes()).toContain('text-primary')
      expect(activeLink.classes()).toContain('underline')
      expect(activeLink.classes()).toContain('underline-offset-4')

      expect(activeLink.classes()).not.toContain('text-muted-foreground')

      expect(getPanel().findAll('a[aria-current]')).toHaveLength(1)
      expect(getPanel().findAll('a.underline')).toHaveLength(1)
      expect(getPanel().findAll('a.bg-accent')).toHaveLength(1)

      expect(getPanel().findAll('a.text-muted-foreground')).toHaveLength(
        NAVIGATION_ITEMS.length - 1,
      )

      expect(getPanel().isVisible()).toBe(true)
    }
  })

  // TC-MENU-020
  it('synchronizes the active section while the navigation menu is closed', async () => {
    wrapper = mountMobileMenu('home')

    expect(getPanel().isVisible()).toBe(false)

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('Home')

    await wrapper.setProps({
      activeSection: 'certifications',
    })

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('Certifications')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    const activeLink = getPanel().get('a[aria-current="location"]')

    expect(activeLink.text()).toBe('Certifications')
    expect(activeLink.classes()).toContain('underline')
    expect(activeLink.classes()).toContain('text-primary')

    expect(getPanel().findAll('a[aria-current]')).toHaveLength(1)
  })

  // ==================================================
  // 7. ADDITIONAL KEYBOARD & POINTER TESTING
  // ==================================================

  // TC-MENU-021
  it('does not close the menu or prevent default for unrelated keyboard events', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    const keys = ['Tab', 'Enter', 'ArrowDown', 'ArrowUp', 'a']

    for (const key of keys) {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      })

      document.dispatchEvent(event)

      await nextTick()

      expect(event.defaultPrevented).toBe(false)
      expect(getPanel().isVisible()).toBe(true)
      expect(getTrigger().attributes('aria-expanded')).toBe('true')
    }
  })

  // TC-MENU-022
  it('does not steal focus or prevent default when Escape is pressed while the menu is closed', async () => {
    wrapper = mountMobileMenu()

    const externalButton = document.createElement('button')

    externalButton.type = 'button'
    externalButton.textContent = 'External action'

    document.body.appendChild(externalButton)

    try {
      externalButton.focus()

      expect(document.activeElement).toBe(externalButton)
      expect(getPanel().isVisible()).toBe(false)

      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })

      externalButton.dispatchEvent(event)

      await nextTick()

      expect(event.defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(externalButton)
      expect(getPanel().isVisible()).toBe(false)
      expect(getTrigger().attributes('aria-expanded')).toBe('false')
    } finally {
      externalButton.remove()
    }
  })

  // TC-MENU-023
  it('keeps the menu open during pointerdown on the trigger and closes it on click', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    getTrigger().element.dispatchEvent(
      new Event('pointerdown', {
        bubbles: true,
      }),
    )

    await nextTick()

    expect(getPanel().isVisible()).toBe(true)
    expect(getTrigger().attributes('aria-expanded')).toBe('true')

    await getTrigger().trigger('click')

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')
  })

  // ==================================================
  // 8. ADDITIONAL ROUTE SYNCHRONIZATION
  // ==================================================

  // TC-MENU-024
  it('closes the navigation menu when only the route hash changes', async () => {
    route.fullPath = '/#about'

    wrapper = mountMobileMenu('about')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    route.fullPath = '/#skills'

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')

    await wrapper.setProps({
      activeSection: 'skills',
    })

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('Skills')
  })

  // TC-MENU-025
  it('closes the navigation menu when only the route query changes', async () => {
    route.fullPath = '/?source=portfolio#about'

    wrapper = mountMobileMenu('about')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    route.fullPath = '/?source=resume#about'

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('About')
  })

  // ==================================================
  // 9. ADDITIONAL RESPONSIVE & RECOVERY TESTING
  // ==================================================

  // TC-MENU-026
  it('remains closed after returning from the desktop breakpoint to mobile', async () => {
    wrapper = mountMobileMenu('experience')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    // Mobile -> Desktop
    changeDesktopViewport(true)

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    // Desktop -> Mobile
    changeDesktopViewport(false)

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')

    expect(getTrigger().attributes('aria-label')).toBe('Open navigation menu')

    // The menu can still be opened manually.
    await openMenu()

    expect(getPanel().isVisible()).toBe(true)
    expect(getTrigger().attributes('aria-expanded')).toBe('true')

    expect(getPanel().get('a[aria-current="location"]').text()).toBe('Experience')
  })

  // TC-MENU-027
  it('can reopen the navigation menu after Escape closes it', async () => {
    wrapper = mountMobileMenu('contact')

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)

    const escapeEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    })

    document.dispatchEvent(escapeEvent)

    await nextTick()

    expect(escapeEvent.defaultPrevented).toBe(true)
    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(getTrigger().element)

    await openMenu()

    expect(getPanel().isVisible()).toBe(true)
    expect(getTrigger().attributes('aria-expanded')).toBe('true')

    expect(getTrigger().attributes('aria-label')).toBe('Close navigation menu')

    const activeLink = getPanel().get('a[aria-current="location"]')

    expect(activeLink.text()).toBe('Contact')
    expect(activeLink.classes()).toContain('underline')

    expect(getPanel().findAll('a[aria-current]')).toHaveLength(1)

    await pressEscape()

    expect(getPanel().isVisible()).toBe(false)
    expect(getTrigger().attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(getTrigger().element)
  })
})
