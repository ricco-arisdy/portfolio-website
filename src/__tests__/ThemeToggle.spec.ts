import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computed, defineComponent, h, nextTick, ref } from 'vue'
import { Moon, Sun } from '@lucide/vue'

import ThemeToggle from '@/components/common/ThemeToggle.vue'
import type { ResolvedTheme, ThemePreference } from '@/types/theme'

enableAutoUnmount(afterEach)

// Shared mock theme state
const theme = ref<ThemePreference>('system')
const systemTheme = ref<ResolvedTheme>('light')

const isDark = computed(() => {
  return theme.value === 'system' ? systemTheme.value === 'dark' : theme.value === 'dark'
})

const setTheme = vi.fn<(value: ThemePreference) => void>((value) => {
  theme.value = value
})

// Mock the useTheme composable
vi.mock('@/composables/useTheme', () => ({
  useTheme: () => ({
    theme,
    isDark,
    setTheme,
  }),
}))

// Render default slots without dropdown behavior
const SlotStub = defineComponent({
  setup(_, { slots }) {
    return () => h('div', slots.default?.())
  },
})

// Render the trigger slot without adding another button
const TriggerStub = defineComponent({
  props: {
    asChild: Boolean,
  },
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

// Preserve the radio group's public props and events
const RadioGroupStub = defineComponent({
  props: {
    modelValue: String,
  },
  emits: ['update:modelValue'],
  setup(_, { slots }) {
    return () => h('div', slots.default?.())
  },
})

// Preserve each radio item's value and content
const RadioItemStub = defineComponent({
  props: {
    value: {
      type: String,
      required: true,
    },
  },
  setup(_, { slots }) {
    return () => h('div', slots.default?.())
  },
})

function mountThemeToggle() {
  return mount(ThemeToggle, {
    global: {
      stubs: {
        DropdownMenu: SlotStub,
        DropdownMenuTrigger: TriggerStub,
        DropdownMenuContent: SlotStub,
        DropdownMenuRadioGroup: RadioGroupStub,
        DropdownMenuRadioItem: RadioItemStub,
      },
    },
  })
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    theme.value = 'system'
    systemTheme.value = 'light'
    setTheme.mockClear()
  })

  it('renders the theme trigger button', () => {
    const wrapper = mountThemeToggle()

    const button = wrapper.get('button')

    expect(button.attributes('type')).toBe('button')
  })

  it('renders an accessible name containing the current preference', () => {
    const wrapper = mountThemeToggle()

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: system',
    )
  })

  it('displays the Sun icon in light mode', () => {
    theme.value = 'light'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Sun).exists()).toBe(true)
    expect(button.findComponent(Moon).exists()).toBe(false)
  })

  it('displays the Moon icon in dark mode', () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Moon).exists()).toBe(true)
    expect(button.findComponent(Sun).exists()).toBe(false)
  })

  it('provides Light, Dark, and System theme options', () => {
    const wrapper = mountThemeToggle()

    const options = wrapper.findAllComponents(RadioItemStub)

    expect(options).toHaveLength(3)

    expect(options.map((option) => option.props('value'))).toEqual(['light', 'dark', 'system'])

    expect(options.map((option) => option.text())).toEqual(['Light', 'Dark', 'System'])
  })

  it('applies the Light theme preference', async () => {
    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'light')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('light')
    expect(theme.value).toBe('light')
  })

  it('applies the Dark theme preference', async () => {
    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'dark')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('dark')
    expect(theme.value).toBe('dark')
  })

  it('applies the System theme preference', async () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'system')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('system')
    expect(theme.value).toBe('system')
  })

  it('rejects invalid theme values', async () => {
    const wrapper = mountThemeToggle()
    const radioGroup = wrapper.getComponent(RadioGroupStub)

    radioGroup.vm.$emit('update:modelValue', 'invalid')
    radioGroup.vm.$emit('update:modelValue', null)
    radioGroup.vm.$emit('update:modelValue', undefined)
    radioGroup.vm.$emit('update:modelValue', 123)

    await nextTick()

    expect(setTheme).not.toHaveBeenCalled()
    expect(theme.value).toBe('system')
  })

  it('reflects the current preference in the radio group', async () => {
    const wrapper = mountThemeToggle()
    const radioGroup = wrapper.getComponent(RadioGroupStub)

    expect(radioGroup.props('modelValue')).toBe('system')

    theme.value = 'dark'

    await nextTick()

    expect(radioGroup.props('modelValue')).toBe('dark')
  })

  it('updates the accessible name when the preference changes', async () => {
    const wrapper = mountThemeToggle()

    theme.value = 'dark'

    await nextTick()

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: dark',
    )
  })

  it('synchronizes multiple ThemeToggle instances through shared state', async () => {
    const firstWrapper = mountThemeToggle()
    const secondWrapper = mountThemeToggle()

    firstWrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'dark')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)

    expect(firstWrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: dark',
    )

    expect(secondWrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: dark',
    )

    expect(firstWrapper.get('button').findComponent(Moon).exists()).toBe(true)

    expect(secondWrapper.get('button').findComponent(Moon).exists()).toBe(true)

    expect(secondWrapper.getComponent(RadioGroupStub).props('modelValue')).toBe('dark')
  })
})
