import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { defineComponent, h, nextTick, readonly, ref } from 'vue'

import MainLayout from '@/layouts/MainLayout.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

import type { SectionId } from '@/utils/constants'

// ==================================================
// A. ACTIVE SECTION MOCK
// ==================================================

const activeSection = ref<SectionId | null>(null)

vi.mock('@/composables/useActiveSection', () => ({
  useActiveSection: () => ({
    activeSection: readonly(activeSection),
  }),
}))

// ==================================================
// B. ROUTER VIEW STUB
// ==================================================

const RouterViewStub = defineComponent({
  name: 'RouterViewStub',

  setup() {
    return () =>
      h(
        'div',
        {
          'data-testid': 'routed-content',
        },
        'Test routed page content',
      )
  },
})

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountMainLayout() {
  return shallowMount(MainLayout, {
    global: {
      stubs: {
        RouterView: RouterViewStub,
      },
    },
  })
}

// ==================================================
// D. MAIN LAYOUT TESTING
// ==================================================

describe('MainLayout', () => {
  beforeEach(() => {
    activeSection.value = null
  })

  // TC-LAYOUT-001
  it('renders the shared AppNavbar component', () => {
    const wrapper = mountMainLayout()

    expect(wrapper.findAllComponents(AppNavbar)).toHaveLength(1)
  })

  // TC-LAYOUT-002
  it('renders a single main content landmark', () => {
    const wrapper = mountMainLayout()

    expect(wrapper.findAll('main')).toHaveLength(1)

    expect(wrapper.get('main').attributes('id')).toBe('main-content')
  })

  // TC-LAYOUT-003
  it('renders routed page content inside the main landmark', () => {
    const wrapper = mountMainLayout()

    const main = wrapper.get('main')

    const routedContent = main.get('[data-testid="routed-content"]')

    expect(routedContent.text()).toBe('Test routed page content')

    expect(wrapper.findAll('[data-testid="routed-content"]')).toHaveLength(1)
  })

  // TC-LAYOUT-004
  it('renders the shared AppFooter component', () => {
    const wrapper = mountMainLayout()

    expect(wrapper.findAllComponents(AppFooter)).toHaveLength(1)
  })

  // TC-LAYOUT-005
  it('renders the skip navigation link before the shared layout content', () => {
    const wrapper = mountMainLayout()

    const skipLink = wrapper.get('a[href="#main-content"]')

    expect(skipLink.text()).toBe('Skip to main content')

    expect(wrapper.element.firstElementChild).toBe(skipLink.element)
  })

  // TC-LAYOUT-006
  it('links skip navigation to the main content landmark', () => {
    const wrapper = mountMainLayout()

    const skipLink = wrapper.get('a[href="#main-content"]')
    const main = wrapper.get('main')

    expect(skipLink.attributes('href')).toBe('#main-content')

    expect(skipLink.attributes('href')).toBe(`#${main.attributes('id')}`)

    expect(wrapper.findAll('#main-content')).toHaveLength(1)
  })

  // TC-LAYOUT-007
  it('allows the main content landmark to receive programmatic focus', () => {
    const wrapper = mountMainLayout()

    expect(wrapper.get('main').attributes('tabindex')).toBe('-1')
  })

  // TC-LAYOUT-008
  it('forwards reactive active section changes to the AppNavbar component', async () => {
    activeSection.value = 'home'

    const wrapper = mountMainLayout()
    const navbar = wrapper.getComponent(AppNavbar)

    expect(navbar.props('activeSection')).toBe('home')

    activeSection.value = 'about'

    await nextTick()

    expect(navbar.props('activeSection')).toBe('about')

    activeSection.value = 'projects'

    await nextTick()

    expect(navbar.props('activeSection')).toBe('projects')

    activeSection.value = null

    await nextTick()

    expect(navbar.props('activeSection')).toBeNull()
  })
})
