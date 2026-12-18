import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import SectionHeading from '@/components/common/SectionHeading.vue'

enableAutoUnmount(afterEach)

describe('SectionHeading', () => {
  // ==================================================
  // A. CONTENT RENDERING
  // ==================================================

  // TC-HEADING-001
  it('renders the required title', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    expect(wrapper.get('h2').text()).toBe('About Me')
  })

  // TC-HEADING-002
  it('renders the optional description', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
        description: 'Learn more about my professional journey.',
      },
    })

    expect(wrapper.get('p').text()).toBe('Learn more about my professional journey.')
  })

  // TC-HEADING-003
  it('does not render a description when it is not provided', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Certifications',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // TC-HEADING-004
  it('does not render a description when it is empty', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Certifications',
        description: '',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // ==================================================
  // B. ALIGNMENT
  // ==================================================

  // TC-HEADING-005
  it('applies left alignment by default', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')
    expect(wrapper.classes()).not.toContain('items-center')
    expect(wrapper.classes()).not.toContain('text-center')
  })

  // TC-HEADING-006
  it('applies center alignment when specified', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Technical Skills',
        align: 'center',
      },
    })

    expect(wrapper.classes()).toContain('items-center')
    expect(wrapper.classes()).toContain('text-center')
    expect(wrapper.classes()).not.toContain('items-start')
    expect(wrapper.classes()).not.toContain('text-left')
  })

  // TC-HEADING-007
  it('applies left alignment when explicitly specified', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Projects',
        align: 'left',
      },
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')
    expect(wrapper.classes()).not.toContain('items-center')
    expect(wrapper.classes()).not.toContain('text-center')
  })

  // ==================================================
  // C. SEMANTICS & ACCESSIBILITY
  // ==================================================

  // TC-HEADING-008
  it('renders a semantic h2 heading', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Experience',
      },
    })

    expect(wrapper.findAll('h2')).toHaveLength(1)
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.find('h3').exists()).toBe(false)
  })

  // TC-HEADING-009
  it('hides the decorative accent from assistive technology', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    const accent = wrapper.get('span')

    expect(accent.attributes('aria-hidden')).toBe('true')
  })

  // TC-HEADING-010
  it('preserves the semantic heading and description with center alignment', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Technical Skills',
        description: 'Technologies and tools I use.',
        align: 'center',
      },
    })

    expect(wrapper.get('h2').text()).toBe('Technical Skills')
    expect(wrapper.get('p').text()).toBe('Technologies and tools I use.')
    expect(wrapper.get('span').attributes('aria-hidden')).toBe('true')
  })

  // ==================================================
  // D. PROP REACTIVITY
  // ==================================================

  // TC-HEADING-011
  it('updates the title when the title prop changes', async () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    await wrapper.setProps({
      title: 'Professional Experience',
    })

    expect(wrapper.get('h2').text()).toBe('Professional Experience')
  })

  // TC-HEADING-012
  it('renders a description when it is added dynamically', async () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Projects',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)

    await wrapper.setProps({
      description: 'Explore my featured projects.',
    })

    expect(wrapper.get('p').text()).toBe('Explore my featured projects.')
  })

  // TC-HEADING-013
  it('updates and removes the description when the prop changes', async () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Projects',
        description: 'Initial description.',
      },
    })

    await wrapper.setProps({
      description: 'Updated description.',
    })

    expect(wrapper.get('p').text()).toBe('Updated description.')

    await wrapper.setProps({
      description: undefined,
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  // TC-HEADING-014
  it('updates alignment without retaining conflicting classes', async () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Technical Skills',
        align: 'left',
      },
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')

    await wrapper.setProps({
      align: 'center',
    })

    expect(wrapper.classes()).toContain('items-center')
    expect(wrapper.classes()).toContain('text-center')
    expect(wrapper.classes()).not.toContain('items-start')
    expect(wrapper.classes()).not.toContain('text-left')

    await wrapper.setProps({
      align: 'left',
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')
    expect(wrapper.classes()).not.toContain('items-center')
    expect(wrapper.classes()).not.toContain('text-center')

    expect(wrapper.get('h2').text()).toBe('Technical Skills')
  })

  // ==================================================
  // E. ATTRIBUTE FORWARDING
  // ==================================================

  // TC-HEADING-015
  it('forwards custom attributes to the root element', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
      attrs: {
        id: 'about-section-heading',
        'data-testid': 'section-heading',
      },
    })

    expect(wrapper.attributes('id')).toBe('about-section-heading')
    expect(wrapper.attributes('data-testid')).toBe('section-heading')
  })

  // TC-HEADING-016
  it('merges custom classes with the default alignment classes', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
        align: 'center',
      },
      attrs: {
        class: 'custom-section-heading',
      },
    })

    expect(wrapper.classes()).toContain('custom-section-heading')
    expect(wrapper.classes()).toContain('flex')
    expect(wrapper.classes()).toContain('items-center')
    expect(wrapper.classes()).toContain('text-center')
  })
})
