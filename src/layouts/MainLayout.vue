<script setup lang="ts">
import { RouterView } from 'vue-router'

import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { useActiveSection } from '@/composables/useActiveSection'

const { activeSection } = useActiveSection()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-background">
    <!-- Skip Navigation -->
    <a
      href="#main-content"
      tabindex="0"
      class="sr-only z-60 rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to main content
    </a>

    <!-- Shared Header -->
    <AppNavbar :active-section="activeSection" />

    <!-- Main Content -->
    <main id="main-content" class="flex flex-1 flex-col" tabindex="-1">
      <RouterView />
    </main>

    <!-- Shared Footer -->
    <AppFooter />
  </div>
</template>
