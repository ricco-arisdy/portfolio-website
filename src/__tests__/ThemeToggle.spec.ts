import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computed, defineComponent, h, nextTick, ref } from 'vue'
import { Monitor, Moon, Sun } from '@lucide/vue'

import ThemeToggle from '@/components/common/ThemeToggle.vue'
import type { ResolvedTheme, ThemePreference } from '@/types/theme'

enableAutoUnmount(afterEach)

// ==================================================
// A. MOCK THEME STATE
// ==================================================

const theme = ref<ThemePreference>('system')
const systemTheme = ref<ResolvedTheme>('light')

const isDark = computed(() => {
  return theme.value === 'system' ? systemTheme.value === 'dark' : theme.value === 'dark'
})

const setTheme = vi.fn<(value: ThemePreference) => void>((value) => {
  theme.value = value
})

vi.mock('@/composables/useTheme', () => ({
  useTheme: () => ({
    theme,
    isDark,
    setTheme,
  }),
}))

// ==================================================
// B. COMPONENT STUBS
// ==================================================

const SlotStub = defineComponent({
  setup(_, { slots }) {
    return () => h('div', slots.default?.())
  },
})

const TriggerStub = defineComponent({
  props: {
    asChild: Boolean,
  },
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

const RadioGroupStub = defineComponent({
  props: {
    modelValue: String,
  },
  emits: ['update:modelValue'],
  setup(_, { slots }) {
    return () => h('div', slots.default?.())
  },
})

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

// ==================================================
// C. TEST SUITE
// ==================================================

describe('ThemeToggle', () => {
  beforeEach(() => {
    theme.value = 'system'
    systemTheme.value = 'light'
    setTheme.mockClear()
  })

  // ==================================================
  // 1. TRIGGER & ACCESSIBILITY
  // ==================================================

  // TC-THEME-001
  it('renders the theme trigger button', () => {
    const wrapper = mountThemeToggle()

    expect(wrapper.get('button').attributes('type')).toBe('button')
  })

  // TC-THEME-002
  it('renders an accessible name containing the current preference', () => {
    const wrapper = mountThemeToggle()

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: system',
    )
  })

  // TC-THEME-003
  it('provides an accessible name for the theme options container', () => {
    const wrapper = mountThemeToggle()

    expect(wrapper.find('[aria-label="Theme options"]').exists()).toBe(true)
  })

  // TC-THEME-004
  it('hides the decorative trigger icon from assistive technology', async () => {
    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.getComponent(Sun).attributes('aria-hidden')).toBe('true')

    theme.value = 'dark'

    await nextTick()

    expect(button.getComponent(Moon).attributes('aria-hidden')).toBe('true')
  })

  // ==================================================
  // 2. THEME ICON RENDERING
  // ==================================================

  // TC-THEME-005
  it('displays the Sun icon in light mode', () => {
    theme.value = 'light'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Sun).exists()).toBe(true)
    expect(button.findComponent(Moon).exists()).toBe(false)
  })

  // TC-THEME-006
  it('displays the Moon icon in dark mode', () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Moon).exists()).toBe(true)
    expect(button.findComponent(Sun).exists()).toBe(false)
  })

  // TC-THEME-007
  it('displays the Sun icon when system preference resolves to light', () => {
    theme.value = 'system'
    systemTheme.value = 'light'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Sun).exists()).toBe(true)
    expect(button.findComponent(Moon).exists()).toBe(false)
  })

  // TC-THEME-008
  it('displays the Moon icon when system preference resolves to dark', () => {
    theme.value = 'system'
    systemTheme.value = 'dark'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Moon).exists()).toBe(true)
    expect(button.findComponent(Sun).exists()).toBe(false)
  })

  // TC-THEME-009
  it('updates the trigger icon when the system theme changes', async () => {
    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    expect(button.findComponent(Sun).exists()).toBe(true)

    systemTheme.value = 'dark'

    await nextTick()

    expect(button.findComponent(Moon).exists()).toBe(true)
    expect(button.findComponent(Sun).exists()).toBe(false)

    systemTheme.value = 'light'

    await nextTick()

    expect(button.findComponent(Sun).exists()).toBe(true)
    expect(button.findComponent(Moon).exists()).toBe(false)
  })

  // TC-THEME-010
  it('preserves the light icon when explicit light preference overrides system dark', async () => {
    theme.value = 'light'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    systemTheme.value = 'dark'

    await nextTick()

    expect(button.findComponent(Sun).exists()).toBe(true)
    expect(button.findComponent(Moon).exists()).toBe(false)
  })

  // TC-THEME-011
  it('preserves the dark icon when explicit dark preference overrides system light', async () => {
    theme.value = 'dark'
    systemTheme.value = 'dark'

    const wrapper = mountThemeToggle()
    const button = wrapper.get('button')

    systemTheme.value = 'light'

    await nextTick()

    expect(button.findComponent(Moon).exists()).toBe(true)
    expect(button.findComponent(Sun).exists()).toBe(false)
  })

  // ==================================================
  // 3. THEME OPTIONS
  // ==================================================

  // TC-THEME-012
  it('provides Light, Dark, and System theme options', () => {
    const wrapper = mountThemeToggle()

    const options = wrapper.findAllComponents(RadioItemStub)

    expect(options).toHaveLength(3)

    expect(options.map((option) => option.props('value'))).toEqual(['light', 'dark', 'system'])

    expect(options.map((option) => option.text())).toEqual(['Light', 'Dark', 'System'])
  })

  // TC-THEME-013
  it('renders the appropriate decorative icon for each theme option', () => {
    const wrapper = mountThemeToggle()

    const options = wrapper.findAllComponents(RadioItemStub)

    const lightOption = options.find((option) => option.props('value') === 'light')

    const darkOption = options.find((option) => option.props('value') === 'dark')

    const systemOption = options.find((option) => option.props('value') === 'system')

    expect(lightOption?.getComponent(Sun).attributes('aria-hidden')).toBe('true')

    expect(darkOption?.getComponent(Moon).attributes('aria-hidden')).toBe('true')

    expect(systemOption?.getComponent(Monitor).attributes('aria-hidden')).toBe('true')
  })

  // ==================================================
  // 4. THEME SELECTION
  // ==================================================

  // TC-THEME-014
  it('applies the Light theme preference', async () => {
    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'light')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('light')
    expect(theme.value).toBe('light')
  })

  // TC-THEME-015
  it('applies the Dark theme preference', async () => {
    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'dark')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('dark')
    expect(theme.value).toBe('dark')
  })

  // TC-THEME-016
  it('applies the System theme preference', async () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()

    wrapper.getComponent(RadioGroupStub).vm.$emit('update:modelValue', 'system')

    await nextTick()

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith('system')
    expect(theme.value).toBe('system')
  })

  // TC-THEME-017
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

  // TC-THEME-018
  it('preserves the current preference when additional invalid values are emitted', async () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()
    const radioGroup = wrapper.getComponent(RadioGroupStub)

    const invalidValues: unknown[] = ['', ' ', 'Dark', 'LIGHT', ' system ', true, false, {}, []]

    for (const value of invalidValues) {
      radioGroup.vm.$emit('update:modelValue', value)
    }

    await nextTick()

    expect(setTheme).not.toHaveBeenCalled()
    expect(theme.value).toBe('dark')
    expect(radioGroup.props('modelValue')).toBe('dark')
  })

  // TC-THEME-019
  it('supports sequential theme preference changes', async () => {
    const wrapper = mountThemeToggle()
    const radioGroup = wrapper.getComponent(RadioGroupStub)

    radioGroup.vm.$emit('update:modelValue', 'dark')

    await nextTick()

    expect(radioGroup.props('modelValue')).toBe('dark')

    radioGroup.vm.$emit('update:modelValue', 'light')

    await nextTick()

    expect(radioGroup.props('modelValue')).toBe('light')

    radioGroup.vm.$emit('update:modelValue', 'system')

    await nextTick()

    expect(radioGroup.props('modelValue')).toBe('system')

    expect(setTheme.mock.calls).toEqual([['dark'], ['light'], ['system']])
  })

  // ==================================================
  // 5. REACTIVITY & STATE SYNCHRONIZATION
  // ==================================================

  // TC-THEME-020
  it('reflects the current preference in the radio group', async () => {
    const wrapper = mountThemeToggle()
    const radioGroup = wrapper.getComponent(RadioGroupStub)

    expect(radioGroup.props('modelValue')).toBe('system')

    theme.value = 'dark'

    await nextTick()

    expect(radioGroup.props('modelValue')).toBe('dark')
  })

  // TC-THEME-021
  it('updates the accessible name when the preference changes', async () => {
    const wrapper = mountThemeToggle()

    theme.value = 'dark'

    await nextTick()

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: dark',
    )
  })

  // TC-THEME-022
  it('preserves the system preference label and radio selection when the system theme changes', async () => {
    const wrapper = mountThemeToggle()

    systemTheme.value = 'dark'

    await nextTick()

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Change theme, current preference: system',
    )

    expect(wrapper.getComponent(RadioGroupStub).props('modelValue')).toBe('system')

    expect(setTheme).not.toHaveBeenCalled()
  })

  // TC-THEME-023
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

  // TC-THEME-024
  it('does not change the theme preference when the component is mounted', () => {
    theme.value = 'dark'

    const wrapper = mountThemeToggle()

    expect(theme.value).toBe('dark')
    expect(setTheme).not.toHaveBeenCalled()

    expect(wrapper.getComponent(RadioGroupStub).props('modelValue')).toBe('dark')
  })
})
