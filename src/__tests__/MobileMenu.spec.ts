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

  // TC-MENU-012
  it('closes the navigation menu when the desktop breakpoint is reached', async () => {
    wrapper = mountMobileMenu()

    await openMenu()

    expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 1024px)')

    changeDesktopViewport(true)

    await nextTick()

    expect(getPanel().isVisible()).toBe(false)
  })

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
})
