<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight } from '@lucide/vue'

import ProjectGrid from './ProjectGrid.vue'

import { projects } from '@/data/projects'
import { featuredProjectPreview } from '@/data/featuredProjectPreview'

import type { Project } from '@/types/project'

const MAX_FEATURED_PROJECTS = 3

const featuredProjects: readonly Project[] = projects
  .filter((project) => project.featured)
  .slice(0, MAX_FEATURED_PROJECTS)

const displayedProjects: readonly Project[] =
  import.meta.env.DEV && featuredProjects.length === 2
    ? [...featuredProjects, featuredProjectPreview]
    : featuredProjects
</script>

<template>
  <section
    id="projects"
    class="anchor-offset bg-background pt-4 pb-12"
    aria-labelledby="projects-heading"
  >
    <div class="page-container">
      <div class="flex flex-col gap-3">
        <!-- Compact section header -->
        <div class="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between">
          <!-- Section heading -->
          <div class="flex min-w-0 flex-1 flex-col gap-2">
            <h2 id="projects-heading" class="text-h2 font-semibold text-heading">
              Featured Projects
            </h2>

            <p class="text-small text-muted-foreground">
              Selected projects showcasing my development experience.
            </p>

            <span class="h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
          </div>

          <!-- Compact View All Projects -->
          <RouterLink
            v-if="projects.length"
            to="/projects"
            tabindex="0"
            class="group inline-flex min-h-11 shrink-0 items-center rounded-md"
          >
            <span
              class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium whitespace-nowrap text-foreground motion-safe:transition-colors motion-safe:duration-150 group-hover:border-primary/50 group-hover:bg-primary/5 group-hover:text-primary"
            >
              View All Projects

              <ArrowRight class="size-3.5 shrink-0" aria-hidden="true" />
            </span>
          </RouterLink>
        </div>

        <!-- Featured project grid -->
        <ProjectGrid :projects="displayedProjects" variant="featured" />
      </div>
    </div>
  </section>
</template>
