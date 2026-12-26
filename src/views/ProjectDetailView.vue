<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  Code2,
  FileText,
  FolderCode,
  FolderSearch,
  Globe,
  Monitor,
  Smartphone,
} from '@lucide/vue'

import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

import EmptyState from '@/components/common/EmptyState.vue'
import TechBadge from '@/components/common/TechBadge.vue'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { projects } from '@/data/projects'
import { formatDate, formatDateRange } from '@/utils/dateFormatter'
import type { Project, ProjectCategory, ProjectStatus } from '@/types/project'

const route = useRoute()

const hasImageError = ref(false)

// Project data
const project = computed<Project | undefined>(() => {
  const slug = route.params.slug

  return projects.find((item) => item.slug === slug)
})

// Category configuration
const categoryConfig = {
  mobile: {
    label: 'Mobile Application',
    icon: Smartphone,
  },
  qa: {
    label: 'Software Testing',
    icon: ClipboardCheck,
  },
  web: {
    label: 'Web Development',
    icon: Monitor,
  },
  other: {
    label: 'Other Project',
    icon: FolderCode,
  },
} satisfies Record<
  ProjectCategory,
  {
    label: string
    icon: typeof Smartphone
  }
>

// Status configuration
const statusConfig = {
  planned: {
    label: 'Planned',
    className: 'border-border text-muted-foreground',
  },
  'in-progress': {
    label: 'In Progress',
    className: 'border-warning/30 bg-warning/10 text-warning',
  },
  completed: {
    label: 'Completed',
    className: 'border-success/30 bg-success/10 text-success',
  },
  archived: {
    label: 'Archived',
    className: 'border-border text-muted-foreground',
  },
} satisfies Record<
  ProjectStatus,
  {
    label: string
    className: string
  }
>

const category = computed(() => (project.value ? categoryConfig[project.value.category] : null))
const status = computed(() => (project.value ? statusConfig[project.value.status] : null))

// Project period
const projectPeriod = computed(() => {
  if (!project.value) {
    return null
  }

  const { startDate, endDate, status } = project.value

  if (!startDate.trim()) {
    return null
  }

  if (endDate !== null) {
    return formatDateRange(startDate, endDate)
  }

  if (status === 'in-progress') {
    return formatDateRange(startDate, null)
  }

  return formatDate(startDate)
})

// Project mockup
const mockupImage = computed(() => project.value?.mockupImage?.trim() || null)

watch(
  () => project.value?.slug,
  () => {
    hasImageError.value = false
  },
)

function handleImageError(): void {
  hasImageError.value = true
}

// Markdown configuration
const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: false,
  breaks: false,
})

// Load local Markdown files
const caseStudyFiles = import.meta.glob<string>('/src/content/projects/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

// Resolve case study content
const caseStudyContent = computed(() => {
  const filename = project.value?.caseStudy?.trim()

  if (!filename) {
    return null
  }

  return caseStudyFiles[`/src/content/projects/${filename}`] ?? null
})

// Render and sanitize Markdown
const caseStudyHtml = computed(() => {
  const content = caseStudyContent.value

  if (!content?.trim()) {
    return ''
  }

  return DOMPurify.sanitize(markdown.render(content))
})

// External project links
function getExternalUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

const repositoryUrl = computed(() => getExternalUrl(project.value?.repositoryUrl))

const repositoryLinks = computed(() =>
  (project.value?.repositories ?? []).flatMap((repository) => {
    const url = getExternalUrl(repository.url)

    return url
      ? [
          {
            label: repository.label,
            url,
          },
        ]
      : []
  }),
)

const documentationUrl = computed(() => getExternalUrl(project.value?.documentationUrl))
const demoUrl = computed(() => getExternalUrl(project.value?.demoUrl))

// Project detail layout
const isCompactDetail = computed(() => project.value?.detailLayout === 'compact')
</script>

<template>
  <div class="page-container py-8 md:py-12">
    <article v-if="project" class="flex min-w-0 flex-col gap-10">
      <!-- Project Hero -->
      <header
        class="grid min-w-0 grid-cols-1 items-center gap-8 py-4 md:gap-10 md:py-6 lg:grid-cols-2 lg:gap-12 lg:py-10"
      >
        <!-- Project Information -->
        <div class="flex min-w-0 flex-col gap-5">
          <!-- Category and Status -->
          <div class="flex flex-wrap items-center gap-3">
            <span v-if="category" class="text-small font-medium text-primary">
              {{ category.label }}
            </span>

            <Badge v-if="status" as="span" variant="outline" :class="status.className">
              {{ status.label }}
            </Badge>
          </div>

          <!-- Project Title -->
          <h1 class="text-h1 font-semibold wrap-break-word text-heading">
            {{ project.title }}
          </h1>

          <!-- Project Period -->
          <div
            v-if="projectPeriod"
            class="flex items-center gap-2 text-small text-muted-foreground"
          >
            <CalendarDays class="size-4 shrink-0" aria-hidden="true" />

            <span>{{ projectPeriod }}</span>
          </div>

          <!-- Project Description -->
          <p class="max-w-xl text-body leading-relaxed text-muted-foreground">
            {{ project.description }}
          </p>

          <!-- Primary Technologies -->
          <div v-if="project.technologies.length" class="flex flex-wrap gap-2">
            <TechBadge
              v-for="technology in project.technologies.slice(0, 4)"
              :key="technology"
              :name="technology"
            />
          </div>

          <!-- External Project Links -->
          <div
            v-if="!isCompactDetail && (repositoryUrl || demoUrl)"
            class="flex flex-wrap items-center gap-3 pt-1"
          >
            <Button v-if="repositoryUrl" as-child variant="outline" class="touch-target">
              <a :href="repositoryUrl" target="_blank" rel="noopener noreferrer">
                <Code2 class="size-4" aria-hidden="true" />

                GitHub Repository

                <ArrowUpRight class="size-4" aria-hidden="true" />
              </a>
            </Button>

            <Button v-if="demoUrl" as-child class="touch-target">
              <a :href="demoUrl" target="_blank" rel="noopener noreferrer">
                Live Demo

                <ArrowUpRight class="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>

        <!-- Project Mockup -->
        <div class="relative isolate flex min-w-0 items-center justify-center">
          <!-- Soft Background Glow -->
          <div
            class="pointer-events-none absolute inset-[15%] -z-10 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />

          <!-- Device Mockup -->
          <img
            v-if="mockupImage && !hasImageError"
            :src="mockupImage"
            :alt="`Device mockup of ${project.title}`"
            decoding="async"
            class="relative h-auto w-full max-w-2xl object-contain"
            @error="handleImageError"
          />

          <!-- Mockup Fallback -->
          <div
            v-else
            class="flex aspect-[3/2] w-full items-center justify-center"
            aria-hidden="true"
          >
            <div
              class="flex size-24 items-center justify-center rounded-2xl bg-primary/10 text-primary md:size-32"
            >
              <component :is="category?.icon ?? FolderCode" class="size-12 md:size-16" />
            </div>
          </div>
        </div>
      </header>

      <!-- Tech Stack -->
      <section
        v-if="!isCompactDetail && project.technologies.length"
        class="flex flex-col gap-4 border-t border-border pt-8"
        aria-labelledby="tech-stack-heading"
      >
        <h2 id="tech-stack-heading" class="text-h2 font-semibold text-heading">Tech Stack</h2>

        <div class="flex flex-wrap gap-2">
          <TechBadge
            v-for="technology in project.technologies"
            :key="technology"
            :name="technology"
          />
        </div>
      </section>

      <!-- Case Study -->
      <section
        class="flex min-w-0 flex-col gap-6 border-t border-border pt-8"
        :aria-labelledby="isCompactDetail ? undefined : 'case-study-heading'"
        :aria-label="isCompactDetail ? 'Project details' : undefined"
      >
        <h2
          v-if="!isCompactDetail"
          id="case-study-heading"
          class="text-h2 font-semibold text-heading"
        >
          Case Study
        </h2>

        <!-- Sanitized Markdown Content -->
        <div v-if="caseStudyHtml" class="case-study-content min-w-0" v-html="caseStudyHtml" />

        <!-- Case Study Fallback -->
        <EmptyState
          v-else
          heading-level="h3"
          title="Case study unavailable"
          description="Detailed project documentation will be added when available."
        />
      </section>

      <!-- Project Documentation -->
      <section
        v-if="
          documentationUrl ||
          (isCompactDetail && (repositoryUrl || repositoryLinks.length || demoUrl))
        "
        class="flex flex-col gap-4 border-t border-border pt-8"
        aria-labelledby="documentation-heading"
      >
        <h2 id="documentation-heading" class="text-h2 font-semibold text-heading">
          {{ documentationUrl ? 'Project Documentation' : 'Project Links' }}
        </h2>

        <p v-if="documentationUrl" class="max-w-xl text-body leading-relaxed text-muted-foreground">
          Explore the complete project documentation, covering requirements analysis, system design,
          implementation, and software testing.
        </p>

        <!-- Documentation and Repository Actions -->
        <div class="flex flex-wrap items-center gap-3">
          <!-- Full Documentation -->
          <Button v-if="documentationUrl" as-child class="touch-target">
            <a :href="documentationUrl" target="_blank" rel="noopener noreferrer">
              <FileText class="size-4" aria-hidden="true" />

              View Full Documentation

              <ArrowUpRight class="size-4" aria-hidden="true" />
            </a>
          </Button>

          <!-- Multiple GitHub Repositories -->
          <DropdownMenu v-if="repositoryLinks.length">
            <DropdownMenuTrigger as-child>
              <Button variant="outline" class="touch-target">
                <Code2 class="size-4" aria-hidden="true" />

                GitHub Repositories

                <ChevronDown class="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start" class="min-w-56">
              <DropdownMenuItem
                v-for="repository in repositoryLinks"
                :key="repository.url"
                as-child
                class="cursor-pointer"
              >
                <a :href="repository.url" target="_blank" rel="noopener noreferrer">
                  <span>{{ repository.label }}</span>

                  <ArrowUpRight class="ml-auto size-4" aria-hidden="true" />
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Single GitHub Repository -->
          <Button
            v-else-if="isCompactDetail && repositoryUrl"
            as-child
            variant="outline"
            class="touch-target"
          >
            <a :href="repositoryUrl" target="_blank" rel="noopener noreferrer">
              <Code2 class="size-4" aria-hidden="true" />

              GitHub Repository

              <ArrowUpRight class="size-4" aria-hidden="true" />
            </a>
          </Button>

          <!-- Live Demo -->
          <Button v-if="isCompactDetail && demoUrl" as-child variant="outline" class="touch-target">
            <a :href="demoUrl" target="_blank" rel="noopener noreferrer">
              <Globe class="size-4" aria-hidden="true" />

              Live Demo

              <ArrowUpRight class="size-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </article>

    <!-- Invalid Project Fallback -->
    <div v-else class="flex flex-col gap-6">
      <h1 class="text-h1 font-semibold text-heading">Project Not Found</h1>

      <EmptyState
        heading-level="h2"
        title="Project not found"
        description="The requested project does not exist or may have been removed."
      >
        <template #icon>
          <FolderSearch class="size-6" aria-hidden="true" />
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped>
.case-study-content {
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.case-study-content :deep(h2) {
  margin-top: 2.5rem;
  margin-bottom: 1rem;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--heading);
}

.case-study-content :deep(h2:first-child) {
  margin-top: 0;
}

.case-study-content :deep(h3) {
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5;
}

.case-study-content :deep(p) {
  margin-bottom: 1rem;
}

.case-study-content :deep(ul),
.case-study-content :deep(ol) {
  margin-bottom: 1.25rem;
  padding-left: 1.5rem;
}

.case-study-content :deep(ul) {
  list-style-type: disc;
}

.case-study-content :deep(ol) {
  list-style-type: decimal;
}

.case-study-content :deep(li) {
  margin-bottom: 0.375rem;
}

.case-study-content :deep(strong) {
  font-weight: 600;
}

.case-study-content :deep(a) {
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.case-study-content :deep(table) {
  display: block;
  width: 100%;
  margin-block: 1.25rem;
  overflow-x: auto;
  border-collapse: collapse;
}

.case-study-content :deep(th),
.case-study-content :deep(td) {
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  text-align: left;
}

.case-study-content :deep(th) {
  background-color: var(--muted);
  font-weight: 600;
}

.case-study-content :deep(blockquote) {
  margin-block: 1.25rem;
  padding-left: 1rem;
  border-left: 3px solid var(--primary);
  color: var(--muted-foreground);
}

.case-study-content :deep(pre) {
  margin-block: 1.25rem;
  padding: 1rem;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background-color: var(--muted);
}

.case-study-content :deep(pre code) {
  white-space: pre;
}

.case-study-content :deep(img) {
  max-width: 100%;
  height: auto;
  margin-block: 1.5rem;
  border-radius: 0.5rem;
}

.case-study-content :deep(hr) {
  margin-block: 2rem;
  border-color: var(--border);
}
</style>
