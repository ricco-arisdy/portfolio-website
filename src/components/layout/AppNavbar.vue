<script setup lang="ts">
import { RouterLink } from 'vue-router'

import ThemeToggle from '@/components/common/ThemeToggle.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import { NAVIGATION_ITEMS, SITE_BRAND, type SectionId } from '@/utils/constants'

defineProps<{
  activeSection?: SectionId | null
}>()
</script>

<template>
  <header id="app-navbar" class="sticky top-0 z-40 border-b border-border bg-background">
    <div class="page-container navbar-height flex items-center justify-between gap-4">
      <!-- Brand Identity -->
      <RouterLink
        to="/"
        tabindex="0"
        class="touch-target inline-flex shrink-0 items-center text-h3 font-bold text-heading"
        aria-label="Ricco — Home"
      >
        {{ SITE_BRAND }}
      </RouterLink>

      <!-- Desktop Navigation -->
      <nav class="hidden lg:block" aria-label="Main navigation">
        <ul class="flex items-center gap-4 xl:gap-6">
          <li v-for="item in NAVIGATION_ITEMS" :key="item.id">
            <RouterLink
              :to="item.to"
              tabindex="0"
              class="touch-target inline-flex items-center justify-center whitespace-nowrap text-small font-medium transition-colors hover:text-primary"
              :class="
                activeSection === item.id
                  ? 'text-primary underline underline-offset-8'
                  : 'text-muted-foreground'
              "
              :aria-current="activeSection === item.id ? 'location' : undefined"
            >
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>

      <!-- Navbar Actions -->
      <div class="flex shrink-0 items-center gap-2">
        <ThemeToggle />

        <MobileMenu :active-section="activeSection" />
      </div>
    </div>
  </header>
</template>
