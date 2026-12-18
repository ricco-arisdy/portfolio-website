import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'

import EmptyState from '@/components/common/EmptyState.vue'

enableAutoUnmount(afterEach)

describe('EmptyState', () => {
  // ==================================================
  // A. CONTENT RENDERING
  // ==================================================

  // TC-EMPTY-001
  it('renders the required title', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
    })

    expect(wrapper.get('h3').text()).toBe('No projects found')
  })

  // TC-EMPTY-002
  it('renders the optional description', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
        description: 'There are no matching projects.',
      },
    })

    expect(wrapper.get('p').text()).toBe('There are no matching projects.')
  })

  // TC-EMPTY-003
  it('does not render a description when it is not provided', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // TC-EMPTY-004
  it('does not render a description when it is empty', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
        description: '',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // ==================================================
  // B. SLOT RENDERING
  // ==================================================

  // TC-EMPTY-005
  it('renders the custom icon slot', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
      slots: {
        icon: '<svg data-testid="empty-state-icon"></svg>',
      },
    })

    expect(wrapper.find('[data-testid="empty-state-icon"]').exists()).toBe(true)
  })

  // TC-EMPTY-006
  it('does not render the icon container when the slot is absent', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false)
  })

  // TC-EMPTY-007
  it('renders the custom action slot', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
      slots: {
        action: '<button type="button">Reset filters</button>',
      },
    })

    expect(wrapper.get('button').text()).toBe('Reset filters')
  })

  // TC-EMPTY-008
  it('does not render the action container when the slot is absent', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.element.children).toHaveLength(1)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  // TC-EMPTY-009
  it('renders the title, description, icon, and action together', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No matching projects',
        description: 'Try changing your search filters.',
        headingLevel: 'h2',
      },
      slots: {
        icon: '<svg data-testid="empty-state-icon"></svg>',
        action: '<button type="button">Reset filters</button>',
      },
    })

    expect(wrapper.get('h2').text()).toBe('No matching projects')
    expect(wrapper.get('p').text()).toBe('Try changing your search filters.')
    expect(wrapper.find('[data-testid="empty-state-icon"]').exists()).toBe(true)
    expect(wrapper.get('button').text()).toBe('Reset filters')
  })

  // TC-EMPTY-010
  it('supports multiple actions in the action slot', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No matching projects',
      },
      slots: {
        action: () => [
          h('button', { type: 'button' }, 'Reset filters'),
          h('a', { href: '/' }, 'Return home'),
        ],
      },
    })

    expect(wrapper.get('button').text()).toBe('Reset filters')
    expect(wrapper.get('a').text()).toBe('Return home')
    expect(wrapper.get('a').attributes('href')).toBe('/')
  })

  // ==================================================
  // C. USER INTERACTION
  // ==================================================

  // TC-EMPTY-011
  it('executes the parent action handler when the action is clicked', async () => {
    const handleReset = vi.fn<() => void>()

    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
      slots: {
        action: () =>
          h(
            'button',
            {
              type: 'button',
              onClick: handleReset,
            },
            'Reset filters',
          ),
      },
    })

    await wrapper.get('button').trigger('click')

    expect(handleReset).toHaveBeenCalledTimes(1)
  })

  // ==================================================
  // D. SEMANTICS & ACCESSIBILITY
  // ==================================================

  // TC-EMPTY-012
  it('renders a semantic h3 heading by default', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No certifications available',
      },
    })

    expect(wrapper.findAll('h3')).toHaveLength(1)
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.find('h2').exists()).toBe(false)
  })

  // TC-EMPTY-013
  it('hides the decorative icon from assistive technology', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
      slots: {
        icon: '<svg data-testid="empty-state-icon"></svg>',
      },
    })

    const iconContainer = wrapper.get('[aria-hidden="true"]')

    expect(iconContainer.attributes('aria-hidden')).toBe('true')
    expect(iconContainer.find('[data-testid="empty-state-icon"]').exists()).toBe(true)
  })

  // TC-EMPTY-014
  it('renders an h2 heading when headingLevel is h2', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No data available',
        headingLevel: 'h2',
      },
    })

    expect(wrapper.get('h2').text()).toBe('No data available')
    expect(wrapper.find('h3').exists()).toBe(false)
  })

  // ==================================================
  // E. PROP REACTIVITY
  // ==================================================

  // TC-EMPTY-015
  it('updates the title when the title prop changes', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
    })

    await wrapper.setProps({
      title: 'No certifications found',
    })

    expect(wrapper.get('h3').text()).toBe('No certifications found')
  })

  // TC-EMPTY-016
  it('renders a description when it is added dynamically', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)

    await wrapper.setProps({
      description: 'Try changing your filters.',
    })

    expect(wrapper.get('p').text()).toBe('Try changing your filters.')
  })

  // TC-EMPTY-017
  it('updates and removes the description when the prop changes', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
        description: 'Initial description.',
      },
    })

    await wrapper.setProps({
      description: 'Updated description.',
    })

    expect(wrapper.get('p').text()).toBe('Updated description.')

    await wrapper.setProps({
      description: '',
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // TC-EMPTY-018
  it('updates the semantic heading when headingLevel changes', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No data available',
        headingLevel: 'h3',
      },
    })

    expect(wrapper.get('h3').text()).toBe('No data available')

    await wrapper.setProps({
      headingLevel: 'h2',
    })

    expect(wrapper.get('h2').text()).toBe('No data available')
    expect(wrapper.find('h3').exists()).toBe(false)

    await wrapper.setProps({
      headingLevel: 'h3',
    })

    expect(wrapper.get('h3').text()).toBe('No data available')
    expect(wrapper.find('h2').exists()).toBe(false)
  })

  // ==================================================
  // F. ATTRIBUTE FORWARDING
  // ==================================================

  // TC-EMPTY-019
  it('forwards custom attributes to the root element', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No data available',
      },
      attrs: {
        id: 'empty-projects',
        'data-testid': 'empty-state',
        'aria-label': 'Empty project results',
      },
    })

    expect(wrapper.attributes('id')).toBe('empty-projects')
    expect(wrapper.attributes('data-testid')).toBe('empty-state')
    expect(wrapper.attributes('aria-label')).toBe('Empty project results')
  })

  // TC-EMPTY-020
  it('merges custom classes with the default root classes', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No data available',
      },
      attrs: {
        class: 'custom-empty-state',
      },
    })

    expect(wrapper.classes()).toContain('custom-empty-state')
    expect(wrapper.classes()).toContain('flex')
    expect(wrapper.classes()).toContain('text-center')
  })
})
