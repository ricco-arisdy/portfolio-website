<script setup lang="ts">
import { BriefcaseBusiness, CalendarDays, Check } from '@lucide/vue'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import TechBadge from '@/components/common/TechBadge.vue'

import { formatDateRange } from '@/utils/dateFormatter'

import type { EmploymentType, Experience } from '@/types/experience'

defineProps<{
  experience: Experience
}>()

const employmentTypeLabels: Record<EmploymentType, string> = {
  internship: 'Internship',
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  contract: 'Contract',
  freelance: 'Freelance',
}
</script>

<template>
  <Card class="min-w-0 gap-2 bg-surface py-4">
    <!-- Experience header -->
    <CardHeader class="gap-2 px-4 md:px-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <!-- Position and company -->
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <BriefcaseBusiness class="size-5" aria-hidden="true" />
          </div>

          <div class="flex min-w-0 flex-col gap-1">
            <CardTitle class="text-h3 leading-snug break-words text-heading">
              {{ experience.position }}
            </CardTitle>

            <p class="font-medium break-words text-primary">
              {{ experience.company }}
            </p>
          </div>
        </div>

        <!-- Employment type and period -->
        <div
          class="flex min-w-0 flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-end sm:gap-1"
        >
          <Badge as="span" variant="secondary" class="px-3 py-1 text-small">
            {{ employmentTypeLabels[experience.employmentType] }}
          </Badge>

          <div class="flex items-center gap-2 text-small text-muted-foreground">
            <CalendarDays class="size-4 shrink-0" aria-hidden="true" />

            <span>
              {{ formatDateRange(experience.startDate, experience.endDate) }}
            </span>
          </div>
        </div>
      </div>
    </CardHeader>

    <!-- Experience content -->
    <CardContent class="flex flex-col gap-2 px-4 md:px-6">
      <!-- Responsibilities -->
      <template v-if="experience.responsibilities.length">
        <Separator />

        <ul aria-label="Responsibilities" class="flex flex-col gap-1">
          <li
            v-for="(responsibility, index) in experience.responsibilities"
            :key="index"
            class="flex items-start gap-2"
          >
            <Check class="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />

            <span class="min-w-0 text-body leading-relaxed break-words text-foreground">
              {{ responsibility }}
            </span>
          </li>
        </ul>
      </template>

      <!-- Technologies -->
      <ul
        v-if="experience.technologies.length"
        class="flex flex-wrap items-center gap-2"
        aria-label="Technologies"
      >
        <li v-for="technology in experience.technologies" :key="technology">
          <TechBadge :name="technology" />
        </li>
      </ul>
    </CardContent>
  </Card>
</template>
