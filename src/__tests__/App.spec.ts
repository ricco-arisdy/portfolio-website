import { describe, expect, it } from 'vitest'
import { shallowMount } from '@vue/test-utils'

import App from '@/App.vue'
import MainLayout from '@/layouts/MainLayout.vue'

describe('App', () => {
  it('renders the main application layout', () => {
    const wrapper = shallowMount(App)

    expect(wrapper.findComponent(MainLayout).exists()).toBe(true)

    wrapper.unmount()
  })
})
