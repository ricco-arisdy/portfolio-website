<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Menu, X } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { NAVIGATION_ITEMS, type SectionId } from '@/utils/constants'

defineProps<{
  activeSection?: SectionId | null
}>()

const route = useRoute()

const isOpen = ref(false)
const menuRoot = ref<HTMLElement | null>(null)

let desktopMediaQuery: MediaQueryList | null = null

function toggleMenu() {
  isOpen.value = !isOpen.value
}

function closeMenu() {
  isOpen.value = false
}

function handleOutsideClick(event: PointerEvent) {
  if (isOpen.value && event.target instanceof Node && !menuRoot.value?.contains(event.target)) {
    closeMenu()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()

    closeMenu()

    menuRoot.value?.querySelector<HTMLButtonElement>('button')?.focus()
  }
}

function handleViewportChange(event: MediaQueryListEvent) {
  if (event.matches) {
    closeMenu()
  }
}

watch(
  () => route.fullPath,
  () => closeMenu(),
)

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsideClick)

  document.addEventListener('keydown', handleKeydown)

  desktopMediaQuery = window.matchMedia('(min-width: 1024px)')

  desktopMediaQuery.addEventListener('change', handleViewportChange)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', handleOutsideClick)

  document.removeEventListener('keydown', handleKeydown)

  desktopMediaQuery?.removeEventListener('change', handleViewportChange)
})
</script>

<template>
  <div ref="menuRoot" class="lg:hidden">
    <!-- Menu Toggle -->
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="touch-target"
      :aria-label="isOpen ? 'Close navigation menu' : 'Open navigation menu'"
      :aria-expanded="isOpen"
      aria-controls="mobile-navigation"
      @click="toggleMenu"
    >
      <X v-if="isOpen" class="size-5" aria-hidden="true" />

      <Menu v-else class="size-5" aria-hidden="true" />
    </Button>

    <!-- Mobile Navigation Panel -->
    <nav
      v-show="isOpen"
      id="mobile-navigation"
      class="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--navbar-height))] overflow-y-auto border-b border-border bg-background shadow-card"
      aria-label="Mobile navigation"
    >
      <div class="page-container py-4">
        <ul class="flex flex-col gap-1">
          <li v-for="item in NAVIGATION_ITEMS" :key="item.id">
            <RouterLink
              :to="item.to"
              tabindex="0"
              class="touch-target flex items-center rounded-md px-3 text-small font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              :class="
                activeSection === item.id
                  ? 'bg-accent text-primary underline underline-offset-4'
                  : 'text-muted-foreground'
              "
              :aria-current="activeSection === item.id ? 'location' : undefined"
              @click="closeMenu"
            >
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>
