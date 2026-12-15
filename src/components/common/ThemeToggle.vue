<script setup lang="ts">
import { Check, Monitor, Moon, Sun } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useTheme } from '@/composables/useTheme'
import type { ThemePreference } from '@/types/theme'

const { theme, isDark, setTheme } = useTheme()

const themeOptions = [
  {
    value: 'light',
    label: 'Light',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'System',
    icon: Monitor,
  },
] satisfies {
  value: ThemePreference
  label: string
  icon: typeof Sun
}[]

function handleThemeChange(value: unknown): void {
  if (value === 'light' || value === 'dark' || value === 'system') {
    setTheme(value)
  }
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        type="button"
        variant="outline"
        size="icon"
        class="touch-target"
        :aria-label="`Change theme, current preference: ${theme}`"
      >
        <Moon v-if="isDark" class="size-5" aria-hidden="true" />

        <Sun v-else class="size-5" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="min-w-36" aria-label="Theme options">
      <DropdownMenuRadioGroup :model-value="theme" @update:model-value="handleThemeChange">
        <DropdownMenuRadioItem
          v-for="option in themeOptions"
          :key="option.value"
          :value="option.value"
          class="min-h-11"
        >
          <template #indicator-icon>
            <Check class="size-3.5" aria-hidden="true" />
          </template>

          <component :is="option.icon" class="size-4" aria-hidden="true" />

          {{ option.label }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
