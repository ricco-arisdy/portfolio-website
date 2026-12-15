import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import SectionHeading from '@/components/common/SectionHeading.vue'

enableAutoUnmount(afterEach)

describe('SectionHeading', () => {
  it('renders the required title', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    expect(wrapper.get('h2').text()).toBe('About Me')
  })

  it('renders the optional description', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
        description: 'Learn more about my professional journey.',
      },
    })

    expect(wrapper.get('p').text()).toBe('Learn more about my professional journey.')
  })

  it('does not render a description when it is not provided', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Certifications',
      },
    })

    expect(wrapper.find('p').exists()).toBe(false)
  })

  it('applies left alignment by default', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')
  })

  it('applies center alignment when specified', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Technical Skills',
        align: 'center',
      },
    })

    expect(wrapper.classes()).toContain('items-center')
    expect(wrapper.classes()).toContain('text-center')
  })

  it('applies left alignment when explicitly specified', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'Projects',
        align: 'left',
      },
    })

    expect(wrapper.classes()).toContain('items-start')
    expect(wrapper.classes()).toContain('text-left')
  })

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

  it('hides the decorative accent from assistive technology', () => {
    const wrapper = mount(SectionHeading, {
      props: {
        title: 'About Me',
      },
    })

    const accent = wrapper.get('span')

    expect(accent.attributes('aria-hidden')).toBe('true')
  })
})
