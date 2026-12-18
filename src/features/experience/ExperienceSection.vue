<script setup lang="ts">
import { computed, ref } from 'vue'

import { BriefcaseBusiness, ChevronDown, ChevronUp } from '@lucide/vue'

import SectionHeading from '@/components/common/SectionHeading.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { Button } from '@/components/ui/button'

import ExperienceCard from './ExperienceCard.vue'

import { experiences } from '@/data/experiences'

import type { Experience } from '@/types/experience'

const DEFAULT_VISIBLE_COUNT = 2

const isExpanded = ref(false)

const sortedExperiences: Experience[] = [...experiences].sort((first, second) =>
  second.startDate.localeCompare(first.startDate),
)

const hasMoreExperiences = computed(() => sortedExperiences.length > DEFAULT_VISIBLE_COUNT)

const visibleExperiences = computed(() =>
  isExpanded.value ? sortedExperiences : sortedExperiences.slice(0, DEFAULT_VISIBLE_COUNT),
)

function toggleExperiences(): void {
  isExpanded.value = !isExpanded.value
}
</script>

<template>
  <section id="experience" class="anchor-offset bg-background pt-4 pb-12" aria-label="Experience">
    <div class="page-container">
      <div class="flex flex-col gap-4">
        <SectionHeading
          title="Experience"
          description="My professional journey and hands-on industry experience."
        />

        <!-- Professional timeline -->
        <ol
          v-if="visibleExperiences.length"
          id="experience-timeline"
          aria-label="Professional experience timeline"
          class="flex flex-col"
        >
          <li
            v-for="(experience, index) in visibleExperiences"
            :key="experience.id"
            class="relative min-w-0 pl-7 md:pl-10"
            :class="index < visibleExperiences.length - 1 ? 'pb-4' : ''"
          >
            <!-- Timeline connector -->
            <div
              v-if="index < visibleExperiences.length - 1"
              class="absolute top-6 left-[7px] h-full w-0.5 bg-border md:left-[11px]"
              aria-hidden="true"
            />

            <!-- Timeline marker -->
            <div
              class="absolute top-6 left-0 z-10 size-4 rounded-full border-2 border-primary bg-background md:left-1"
              aria-hidden="true"
            />

            <ExperienceCard :experience="experience" />
          </li>
        </ol>

        <!-- Empty state -->
        <EmptyState
          v-else
          title="No experience available"
          description="Professional experience information will be available here."
        >
          <template #icon>
            <BriefcaseBusiness class="size-6" aria-hidden="true" />
          </template>
        </EmptyState>

        <!-- Expand and collapse experiences -->
        <div v-if="hasMoreExperiences" class="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            class="touch-target"
            :aria-expanded="isExpanded"
            aria-controls="experience-timeline"
            @click="toggleExperiences"
          >
            {{ isExpanded ? 'Show Less' : 'View All Experiences' }}

            <ChevronUp v-if="isExpanded" class="size-4" aria-hidden="true" />

            <ChevronDown v-else class="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  </section>
</template>
