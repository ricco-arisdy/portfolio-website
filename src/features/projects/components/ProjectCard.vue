<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import { RouterLink } from 'vue-router'

import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  FolderCode,
  Monitor,
  Smartphone,
} from '@lucide/vue'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import TechBadge from '@/components/common/TechBadge.vue'

import { formatDate, formatDateRange } from '@/utils/dateFormatter'

import type { Project, ProjectCategory, ProjectStatus } from '@/types/project'

const props = defineProps<{
  project: Project
}>()

const MAX_VISIBLE_TECHNOLOGIES = 4

const hasImageError = ref(false)

const technologyContainer = ref<HTMLElement | null>(null)
const technologyMeasurement = ref<HTMLElement | null>(null)

const visibleTechnologyCount = ref(0)

let resizeObserver: ResizeObserver | null = null
let isMounted = false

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

const category = computed(() => categoryConfig[props.project.category])

const status = computed(() => statusConfig[props.project.status])

const coverImage = computed(() => props.project.coverImage?.trim() || null)

const candidateTechnologies = computed(() =>
  props.project.technologies.slice(0, MAX_VISIBLE_TECHNOLOGIES),
)

const visibleTechnologies = computed(() =>
  candidateTechnologies.value.slice(0, visibleTechnologyCount.value),
)

const remainingTechnologyCount = computed(() =>
  Math.max(0, props.project.technologies.length - visibleTechnologies.value.length),
)

const projectPeriod = computed(() => {
  const { startDate, endDate, status } = props.project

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

const hasCaseStudy = computed(() => Boolean(props.project.caseStudy?.trim()))

/**
 * Calculates how many technology badges can fit
 * within the available width without wrapping.
 */
function updateVisibleTechnologies(): void {
  const container = technologyContainer.value
  const measurement = technologyMeasurement.value

  if (!container || !measurement) {
    visibleTechnologyCount.value = 0
    return
  }

  const totalTechnologies = props.project.technologies.length

  if (totalTechnologies === 0) {
    visibleTechnologyCount.value = 0
    return
  }

  const availableWidth = container.getBoundingClientRect().width

  const gap = Number.parseFloat(window.getComputedStyle(container).columnGap) || 0

  const badgeElements = Array.from(
    measurement.querySelectorAll<HTMLElement>('[data-technology-badge]'),
  )

  const counterElements = Array.from(
    measurement.querySelectorAll<HTMLElement>('[data-remaining-count]'),
  )

  const badgeWidths = badgeElements.map((element) => element.getBoundingClientRect().width)

  const counterWidths = new Map<number, number>()

  for (const element of counterElements) {
    const count = Number(element.dataset.remainingCount)

    counterWidths.set(count, element.getBoundingClientRect().width)
  }

  const maximumCount = Math.min(MAX_VISIBLE_TECHNOLOGIES, totalTechnologies, badgeWidths.length)

  for (let count = maximumCount; count >= 0; count--) {
    const remaining = totalTechnologies - count

    const badgesWidth = badgeWidths.slice(0, count).reduce((total, width) => total + width, 0)

    const counterWidth =
      remaining > 0 ? (counterWidths.get(remaining) ?? Number.POSITIVE_INFINITY) : 0

    const itemCount = count + (remaining > 0 ? 1 : 0)

    const totalGap = Math.max(0, itemCount - 1) * gap

    const requiredWidth = badgesWidth + counterWidth + totalGap

    if (requiredWidth <= availableWidth) {
      visibleTechnologyCount.value = count
      return
    }
  }

  visibleTechnologyCount.value = 0
}

function connectResizeObserver(): void {
  resizeObserver?.disconnect()

  if (typeof ResizeObserver === 'undefined' || !technologyContainer.value) {
    return
  }

  resizeObserver ??= new ResizeObserver(() => {
    updateVisibleTechnologies()
  })

  resizeObserver.observe(technologyContainer.value)

  if (technologyMeasurement.value) {
    resizeObserver.observe(technologyMeasurement.value)
  }
}

function handleImageError(): void {
  hasImageError.value = true
}

watch(coverImage, () => {
  hasImageError.value = false
})

watch(
  () => props.project.technologies,
  async () => {
    await nextTick()

    if (!isMounted) {
      return
    }

    connectResizeObserver()
    updateVisibleTechnologies()
  },
  {
    deep: true,
    flush: 'post',
  },
)

onMounted(async () => {
  isMounted = true

  await nextTick()

  if (!isMounted) {
    return
  }

  updateVisibleTechnologies()
  connectResizeObserver()

  window.addEventListener('resize', updateVisibleTechnologies)

  if (document.fonts) {
    void document.fonts.ready.then(() => {
      if (isMounted) {
        updateVisibleTechnologies()
      }
    })
  }
})

onUnmounted(() => {
  isMounted = false

  resizeObserver?.disconnect()
  resizeObserver = null

  window.removeEventListener('resize', updateVisibleTechnologies)
})
</script>

<template>
  <Card
    class="h-full min-w-0 gap-0 overflow-hidden bg-surface py-0 motion-safe:transition-colors motion-safe:duration-200 hover:border-primary/40"
  >
    <!-- Project cover -->
    <div
      class="relative aspect-[2/1] w-full shrink-0 overflow-hidden border-b border-border bg-muted lg:aspect-[2.4/1]"
    >
      <img
        v-if="coverImage && !hasImageError"
        :src="coverImage"
        :alt="`Cover image of ${project.title}`"
        width="800"
        height="400"
        loading="lazy"
        decoding="async"
        class="size-full object-cover"
        @error="handleImageError"
      />

      <!-- Cover fallback -->
      <div
        v-else
        class="flex size-full items-center justify-center bg-primary/5"
        aria-hidden="true"
      >
        <div class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <component :is="category.icon" class="size-5" />
        </div>
      </div>
    </div>

    <!-- Project content -->
    <div class="flex min-w-0 flex-1 flex-col gap-2 p-3">
      <!-- Category and status -->
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <span class="text-xs font-medium text-primary">
          {{ category.label }}
        </span>

        <Badge as="span" variant="outline" :class="status.className">
          {{ status.label }}
        </Badge>
      </div>

      <!-- Project identity -->
      <div class="flex min-w-0 flex-col gap-1">
        <h3 class="text-lg leading-snug font-semibold wrap-break-word text-heading">
          {{ project.title }}
        </h3>

        <div v-if="projectPeriod" class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays class="size-3.5 shrink-0" aria-hidden="true" />

          <span>{{ projectPeriod }}</span>
        </div>
      </div>

      <!-- Compact description -->
      <p class="line-clamp-2 text-small leading-relaxed wrap-break-word text-foreground">
        {{ project.description }}
      </p>

      <!-- Adaptive single-line technologies -->
      <div v-if="project.technologies.length" class="relative min-w-0 overflow-hidden">
        <ul
          ref="technologyContainer"
          :aria-label="`Main technologies used in ${project.title}`"
          class="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap"
        >
          <li v-for="technology in visibleTechnologies" :key="technology" class="shrink-0">
            <TechBadge :name="technology" />
          </li>

          <li v-if="remainingTechnologyCount > 0" class="shrink-0">
            <Badge
              as="span"
              variant="outline"
              :aria-label="`${remainingTechnologyCount} additional technologies`"
              class="text-muted-foreground"
            >
              +{{ remainingTechnologyCount }}
            </Badge>
          </li>
        </ul>

        <!--
          Invisible measurement elements.
          Used to calculate actual badge widths.
          Excluded from the accessibility tree.
        -->
        <div
          ref="technologyMeasurement"
          aria-hidden="true"
          class="pointer-events-none invisible absolute top-0 left-0 flex w-max items-center gap-1.5 whitespace-nowrap"
        >
          <span
            v-for="technology in candidateTechnologies"
            :key="technology"
            data-technology-badge
            class="inline-flex shrink-0"
          >
            <TechBadge :name="technology" />
          </span>

          <span
            v-for="count in project.technologies.length"
            :key="`remaining-${count}`"
            :data-remaining-count="count"
            class="inline-flex shrink-0"
          >
            <Badge as="span" variant="outline" class="text-muted-foreground"> +{{ count }} </Badge>
          </span>
        </div>
      </div>

      <!-- Compact full-width project action -->
      <div class="mt-auto pt-1">
        <RouterLink
          v-if="hasCaseStudy"
          :to="`/projects/${project.slug}`"
          :aria-label="`View case study: ${project.title}`"
          tabindex="0"
          class="group flex min-h-11 w-full items-center rounded-md"
        >
          <span
            class="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium text-primary motion-safe:transition-colors motion-safe:duration-150 group-hover:border-primary/50 group-hover:bg-primary/5"
          >
            View Case Study

            <ArrowRight class="size-3.5 shrink-0" aria-hidden="true" />
          </span>
        </RouterLink>

        <!-- Noninteractive fallback -->
        <div v-else class="flex min-h-11 w-full items-center">
          <span
            class="flex h-8 w-full items-center justify-center rounded-md border border-border px-3 text-center text-xs font-medium text-muted-foreground"
          >
            {{ project.status === 'planned' ? 'Coming Soon' : 'Case Study Unavailable' }}
          </span>
        </div>
      </div>
    </div>
  </Card>
</template>
