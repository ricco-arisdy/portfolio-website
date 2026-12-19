<script setup lang="ts">
import ProjectGrid from '@/features/projects/components/ProjectGrid.vue'

import { projects } from '@/data/projects'
</script>

<template>
  <div class="page-container py-8 md:py-12">
    <div class="flex flex-col gap-8">
      <!-- Page Heading -->
      <header class="flex flex-col gap-3">
        <h1 class="text-h1 font-semibold text-heading">Projects</h1>

        <p class="text-body text-muted-foreground">
          Explore my software development projects and case studies.
        </p>
      </header>

      <!-- Project List -->
      <ProjectGrid :projects="projects" variant="all" />
    </div>
  </div>
</template>
