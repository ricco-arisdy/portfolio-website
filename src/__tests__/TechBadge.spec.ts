import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import TechBadge from '@/components/common/TechBadge.vue'

enableAutoUnmount(afterEach)

describe('TechBadge', () => {
  it('renders the technology name', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Flutter',
      },
    })

    expect(wrapper.text()).toBe('Flutter')
  })

  it('updates the technology name when the prop changes', async () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Flutter',
      },
    })

    await wrapper.setProps({
      name: 'Dart',
    })

    expect(wrapper.text()).toBe('Dart')
  })

  it('renders a semantic span element', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Vue.js',
      },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
  })

  it('applies the secondary badge variant', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'TypeScript',
      },
    })

    expect(wrapper.classes()).toContain('bg-secondary')
    expect(wrapper.classes()).toContain('text-secondary-foreground')
  })

  it('renders a long technology name without truncating the text', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Feature-based Architecture',
      },
    })

    expect(wrapper.text()).toBe('Feature-based Architecture')
  })

  it('remains a non-interactive component', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'MySQL',
      },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('tabindex')).toBeUndefined()
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.find('a').exists()).toBe(false)
  })
})
