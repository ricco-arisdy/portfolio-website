<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeft, ArrowRight } from '@lucide/vue'

import EmptyState from '@/components/common/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { projects } from '@/data/projects'
</script>

<template>
  <div class="page-container section-spacing">
    <div class="flex flex-col gap-8">
      <!-- Back Navigation -->
      <div>
        <Button as-child variant="ghost" class="touch-target">
          <RouterLink to="/" tabindex="0">
            <ArrowLeft class="size-4" aria-hidden="true" />
            Back to Home
          </RouterLink>
        </Button>
      </div>

      <!-- Page Heading -->
      <header class="flex flex-col gap-3">
        <h1 class="text-h1 font-semibold text-heading">Projects</h1>

        <p class="text-body text-muted-foreground">
          Explore my software development projects and case studies.
        </p>
      </header>

      <!-- Temporary Project List -->
      <ul v-if="projects.length > 0" class="grid gap-4">
        <li
          v-for="project in projects"
          :key="project.id"
          class="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6"
        >
          <div class="flex flex-col gap-2">
            <h2 class="text-h3 font-semibold text-heading">
              {{ project.title }}
            </h2>

            <p class="text-small capitalize text-muted-foreground">
              {{ project.category }}
            </p>
          </div>

          <Button as-child variant="outline" class="touch-target">
            <RouterLink
              :to="`/projects/${project.slug}`"
              tabindex="0"
              :aria-label="`View project: ${project.title}`"
            >
              View Project

              <ArrowRight class="size-4" aria-hidden="true" />
            </RouterLink>
          </Button>
        </li>
      </ul>

      <!-- Empty State -->
      <EmptyState
        v-else
        heading-level="h2"
        title="No projects available"
        description="New projects will be added in the future."
      />
    </div>
  </div>
</template>
