<script setup lang="ts">
import { ArrowUp } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'

import { profile } from '@/data/profile'

const route = useRoute()
const router = useRouter()

const currentYear = new Date().getFullYear()

async function scrollToTop() {
  if (route.name === 'home' && route.hash) {
    await router.replace({
      path: route.path,
      query: route.query,
      hash: '',
    })

    return
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'instant' : 'smooth',
  })
}
</script>

<template>
  <footer class="border-t border-border bg-surface">
    <div class="page-container py-4">
      <div class="flex min-w-0 flex-col gap-2">
        <!-- Professional identity -->
        <div class="flex min-w-0 flex-col gap-1">
          <p class="wrap-break-word text-lg font-semibold text-heading">
            {{ profile.fullName }}
          </p>

          <p class="wrap-break-word text-small text-muted-foreground">
            {{ profile.headline }}
          </p>
        </div>

        <!-- Copyright and back to top -->
        <div
          class="flex min-w-0 flex-col items-start gap-2 md:flex-row md:items-center md:justify-between"
        >
          <p class="wrap-break-word text-small text-muted-foreground">
            © {{ currentYear }} {{ profile.fullName }}. All rights reserved.
          </p>

          <button
            type="button"
            class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md text-small font-medium text-foreground motion-safe:transition-colors motion-safe:duration-200 hover:text-primary"
            @click="scrollToTop"
          >
            Back to Top

            <ArrowUp class="size-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </footer>
</template>
