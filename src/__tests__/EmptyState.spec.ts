import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'

import EmptyState from '@/components/common/EmptyState.vue'

enableAutoUnmount(afterEach)

describe('EmptyState', () => {
  it('renders the required title', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
      },
    })

    expect(wrapper.get('h3').text()).toBe('No projects found')
  })

  it('renders the optional description', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects found',
        description: 'There are no matching projects.',
      },
    })

    expect(wrapper.get('p').text()).toBe('There are no matching projects.')
  })

  it('does not render a description when it is not provided', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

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

  it('does not render the icon container when the slot is absent', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false)
  })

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

  it('does not render the action container when the slot is absent', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No projects available',
      },
    })

    expect(wrapper.element.children).toHaveLength(1)
    expect(wrapper.find('button').exists()).toBe(false)
  })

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

  it('renders a semantic h3 heading', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No certifications available',
      },
    })

    expect(wrapper.findAll('h3')).toHaveLength(1)
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.find('h2').exists()).toBe(false)
  })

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

  it('renders an h2 heading when headingLevel is h2', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'No data available',
        headingLevel: 'h2',
      },
    })

    expect(wrapper.get('h2').text()).toBe('No data available')
    expect(wrapper.find('h3').exists()).toBe(false)

    wrapper.unmount()
  })
})
