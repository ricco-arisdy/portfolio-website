<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight, House } from '@lucide/vue'

import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="page-container section-spacing flex flex-1 flex-col">
    <div class="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <!-- Error Code -->
      <p class="text-7xl font-bold text-primary sm:text-8xl">404</p>

      <!-- Page Information -->
      <div class="flex max-w-md flex-col gap-3">
        <h1 class="text-h1 font-semibold text-heading">Page Not Found</h1>

        <p class="text-body text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>
      </div>

      <!-- Recovery Navigation -->
      <div class="flex flex-wrap items-center justify-center gap-3">
        <Button as-child class="touch-target">
          <RouterLink to="/" tabindex="0">
            <House class="size-4" aria-hidden="true" />

            Back to Home
          </RouterLink>
        </Button>

        <Button as-child variant="outline" class="touch-target">
          <RouterLink to="/projects" tabindex="0">
            View Projects

            <ArrowRight class="size-4" aria-hidden="true" />
          </RouterLink>
        </Button>
      </div>
    </div>
  </div>
</template>
