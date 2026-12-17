import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, RouterLinkStub, shallowMount } from '@vue/test-utils'

import AppNavbar from '@/components/layout/AppNavbar.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import ThemeToggle from '@/components/common/ThemeToggle.vue'

import { NAVIGATION_ITEMS, SITE_BRAND } from '@/utils/constants'
import type { SectionId } from '@/utils/constants'

// ==================================================
// A. TEST SETUP
// ==================================================

enableAutoUnmount(afterEach)

function mountNavbar(activeSection: SectionId | null = null) {
  return shallowMount(AppNavbar, {
    props: {
      activeSection,
    },
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        ThemeToggle: true,
        MobileMenu: true,
      },
    },
  })
}

// ==================================================
// B. APP NAVBAR TESTING
// ==================================================

describe('AppNavbar', () => {
  // TC-NAVBAR-001
  it('renders the site brand', () => {
    const wrapper = mountNavbar()

    const brand = wrapper.get('[aria-label="Ricco — Home"]')

    expect(brand.text()).toBe(SITE_BRAND)
  })

  // TC-NAVBAR-002
  it('links the site brand to the homepage', () => {
    const wrapper = mountNavbar()

    const brand = wrapper.getComponent(RouterLinkStub)

    expect(brand.props('to')).toBe('/')
  })

  // TC-NAVBAR-003
  it('renders all required navigation links', () => {
    const wrapper = mountNavbar()

    const navigation = wrapper.get('nav[aria-label="Main navigation"]')
    const links = navigation.findAll('a')

    expect(links).toHaveLength(NAVIGATION_ITEMS.length)
    expect(links.map((link) => link.text())).toEqual(NAVIGATION_ITEMS.map((item) => item.label))
  })

  // TC-NAVBAR-004
  it('renders the correct navigation destinations', () => {
    const wrapper = mountNavbar()

    const links = wrapper.findAllComponents(RouterLinkStub).slice(1)

    expect(links.map((link) => link.props('to'))).toEqual(NAVIGATION_ITEMS.map((item) => item.to))
  })

  // TC-NAVBAR-005
  it('renders the ThemeToggle component', () => {
    const wrapper = mountNavbar()

    expect(wrapper.findComponent(ThemeToggle).exists()).toBe(true)
  })

  // TC-NAVBAR-006
  it('renders the MobileMenu component', () => {
    const wrapper = mountNavbar()

    expect(wrapper.findComponent(MobileMenu).exists()).toBe(true)
  })

  // TC-NAVBAR-007
  it('applies primary styling to the active navigation item', () => {
    const wrapper = mountNavbar('about')

    const activeLink = wrapper.get('nav[aria-label="Main navigation"] a[aria-current="location"]')

    expect(activeLink.text()).toBe('About')
    expect(activeLink.classes()).toContain('text-primary')
    expect(activeLink.classes()).not.toContain('text-muted-foreground')
  })

  // TC-NAVBAR-008
  it('applies an underline to the active navigation item', () => {
    const wrapper = mountNavbar('skills')

    const activeLink = wrapper.get('nav[aria-label="Main navigation"] a[aria-current="location"]')

    expect(activeLink.text()).toBe('Skills')
    expect(activeLink.classes()).toContain('underline')
    expect(activeLink.classes()).toContain('underline-offset-8')
  })

  // TC-NAVBAR-009
  it('sets aria-current only on the active navigation item', () => {
    const wrapper = mountNavbar('experience')

    const navigation = wrapper.get('nav[aria-label="Main navigation"]')
    const currentLinks = navigation.findAll('a[aria-current]')

    expect(currentLinks).toHaveLength(1)

    const activeLink = navigation.get('a[aria-current="location"]')

    expect(activeLink.text()).toBe('Experience')
  })

  // TC-NAVBAR-010
  it('updates the active navigation when the active section changes', async () => {
    const wrapper = mountNavbar('about')

    const navigation = wrapper.get('nav[aria-label="Main navigation"]')

    expect(navigation.get('a[aria-current="location"]').text()).toBe('About')

    await wrapper.setProps({
      activeSection: 'projects',
    })

    expect(navigation.get('a[aria-current="location"]').text()).toBe('Projects')
    expect(navigation.findAll('a[aria-current]')).toHaveLength(1)

    const inactiveLinks = navigation.findAll('a:not([aria-current])')

    expect(
      inactiveLinks.every(
        (link) =>
          link.classes().includes('text-muted-foreground') && !link.classes().includes('underline'),
      ),
    ).toBe(true)
  })

  // TC-NAVBAR-011
  it('does not mark any navigation item as active when the active section is null', () => {
    const wrapper = mountNavbar(null)

    const navigation = wrapper.get('nav[aria-label="Main navigation"]')
    const links = navigation.findAll('a')

    expect(navigation.findAll('a[aria-current]')).toHaveLength(0)

    expect(
      links.every(
        (link) =>
          link.classes().includes('text-muted-foreground') && !link.classes().includes('underline'),
      ),
    ).toBe(true)
  })

  // TC-NAVBAR-012
  it('forwards the active section to the MobileMenu component', async () => {
    const wrapper = mountNavbar('certifications')

    const mobileMenu = wrapper.getComponent(MobileMenu)

    expect(mobileMenu.props('activeSection')).toBe('certifications')

    await wrapper.setProps({
      activeSection: 'contact',
    })

    expect(mobileMenu.props('activeSection')).toBe('contact')
  })
})
