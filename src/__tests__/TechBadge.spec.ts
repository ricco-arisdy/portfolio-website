import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import TechBadge from '@/components/common/TechBadge.vue'

enableAutoUnmount(afterEach)

describe('TechBadge', () => {
  // ==================================================
  // A. CONTENT RENDERING
  // ==================================================

  // TC-BADGE-001
  it('renders the technology name', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Flutter',
      },
    })

    expect(wrapper.text()).toBe('Flutter')
  })

  // TC-BADGE-002
  it('renders the complete text of a long technology name', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Feature-based Architecture',
      },
    })

    expect(wrapper.text()).toBe('Feature-based Architecture')
  })

  // TC-BADGE-003
  it('preserves special characters in technology names', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'C++ / C# & .NET',
      },
    })

    expect(wrapper.text()).toBe('C++ / C# & .NET')
  })

  // TC-BADGE-004
  it('preserves Unicode characters in technology names', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Café UI — 日本語',
      },
    })

    expect(wrapper.text()).toBe('Café UI — 日本語')
  })

  // TC-BADGE-005
  it('renders HTML-like technology names as plain text', () => {
    const name = '<strong>Flutter</strong>'

    const wrapper = mount(TechBadge, {
      props: {
        name,
      },
    })

    expect(wrapper.text()).toBe(name)
    expect(wrapper.find('strong').exists()).toBe(false)
  })

  // ==================================================
  // B. PROP REACTIVITY
  // ==================================================

  // TC-BADGE-006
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

  // TC-BADGE-007
  it('preserves the semantic element and variant after a name update', async () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Vue.js',
      },
    })

    await wrapper.setProps({
      name: 'TypeScript',
    })

    expect(wrapper.text()).toBe('TypeScript')
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('bg-secondary')
    expect(wrapper.classes()).toContain('text-secondary-foreground')
  })

  // ==================================================
  // C. SEMANTICS & STYLING
  // ==================================================

  // TC-BADGE-008
  it('renders a semantic span element', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Vue.js',
      },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
  })

  // TC-BADGE-009
  it('applies the secondary badge variant', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'TypeScript',
      },
    })

    expect(wrapper.classes()).toContain('bg-secondary')
    expect(wrapper.classes()).toContain('text-secondary-foreground')
  })

  // TC-BADGE-010
  it('remains a non-interactive component by default', () => {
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

  // ==================================================
  // D. ATTRIBUTE FORWARDING
  // ==================================================

  // TC-BADGE-011
  it('forwards custom attributes to the rendered badge', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Flutter',
      },
      attrs: {
        id: 'flutter-badge',
        'data-testid': 'technology-badge',
        title: 'Mobile development framework',
      },
    })

    expect(wrapper.attributes('id')).toBe('flutter-badge')
    expect(wrapper.attributes('data-testid')).toBe('technology-badge')
    expect(wrapper.attributes('title')).toBe('Mobile development framework')
  })

  // TC-BADGE-012
  it('merges custom classes with the secondary badge variant', () => {
    const wrapper = mount(TechBadge, {
      props: {
        name: 'Flutter',
      },
      attrs: {
        class: 'custom-tech-badge',
      },
    })

    expect(wrapper.classes()).toContain('custom-tech-badge')
    expect(wrapper.classes()).toContain('bg-secondary')
    expect(wrapper.classes()).toContain('text-secondary-foreground')
  })
})
