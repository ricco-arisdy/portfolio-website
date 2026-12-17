<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, FolderSearch } from '@lucide/vue'

import EmptyState from '@/components/common/EmptyState.vue'
import TechBadge from '@/components/common/TechBadge.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { projects } from '@/data/projects'

const route = useRoute()

const project = computed(() => {
  const slug = route.params.slug

  return projects.find((item) => item.slug === slug)
})
</script>

<template>
  <div class="page-container section-spacing">
    <div v-if="project" class="flex flex-col gap-8">
      <!-- Back Navigation -->
      <div>
        <Button as-child variant="ghost" class="touch-target">
          <RouterLink to="/projects" tabindex="0">
            <ArrowLeft class="size-4" aria-hidden="true" />
            Back to Projects
          </RouterLink>
        </Button>
      </div>

      <!-- Project Information -->
      <header class="flex flex-col gap-4">
        <h1 class="text-h1 font-semibold text-heading">
          {{ project.title }}
        </h1>

        <div class="flex flex-wrap gap-2">
          <Badge variant="secondary" class="capitalize">
            {{ project.category }}
          </Badge>

          <Badge variant="outline" class="capitalize">
            {{ project.status.replace(/-/g, ' ') }}
          </Badge>
        </div>

        <p class="max-w-3xl text-body text-muted-foreground">
          {{ project.description }}
        </p>
      </header>

      <!-- Tech Stack -->
      <section class="flex flex-col gap-4" aria-labelledby="tech-stack-heading">
        <h2 id="tech-stack-heading" class="text-h2 font-semibold text-heading">Tech Stack</h2>

        <div class="flex flex-wrap gap-2">
          <TechBadge
            v-for="technology in project.technologies"
            :key="technology"
            :name="technology"
          />
        </div>
      </section>

      <!-- Temporary Case Study -->
      <section
        class="flex flex-col gap-3 rounded-lg border border-border bg-card p-6"
        aria-labelledby="case-study-heading"
      >
        <h2 id="case-study-heading" class="text-h2 font-semibold text-heading">Case Study</h2>

        <p class="text-body text-muted-foreground">
          Full case study content will be implemented in Development 09.
        </p>
      </section>
    </div>

    <!-- Invalid Project Fallback -->
    <div v-else class="flex flex-col gap-6">
      <h1 class="text-h1 font-semibold text-heading">Project Not Found</h1>

      <EmptyState
        heading-level="h2"
        title="Project not found"
        description="The requested project does not exist or may have been removed."
      >
        <template #icon>
          <FolderSearch class="size-6" />
        </template>

        <template #action>
          <Button as-child variant="outline" class="touch-target">
            <RouterLink to="/projects" tabindex="0">
              <ArrowLeft class="size-4" aria-hidden="true" />
              Back to Projects
            </RouterLink>
          </Button>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
