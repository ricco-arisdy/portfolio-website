<script setup lang="ts">
import { FolderOpen } from '@lucide/vue'

import EmptyState from '@/components/common/EmptyState.vue'
import ProjectCard from './ProjectCard.vue'

import type { Project } from '@/types/project'

withDefaults(
  defineProps<{
    projects: readonly Project[]
    variant?: 'featured' | 'all'
  }>(),
  {
    variant: 'all',
  },
)
</script>

<template>
  <div
    v-if="projects.length"
    class="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3"
  >
    <ProjectCard v-for="project in projects" :key="project.id" :project="project" />
  </div>

  <EmptyState
    v-else
    :heading-level="variant === 'featured' ? 'h3' : 'h2'"
    title="No projects available"
    :description="
      variant === 'featured'
        ? 'Featured projects will be displayed here when available.'
        : 'There are no projects to display at the moment.'
    "
  >
    <template #icon>
      <FolderOpen class="size-6" aria-hidden="true" />
    </template>
  </EmptyState>
</template>
