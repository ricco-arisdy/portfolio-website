<script setup lang="ts">
import { computed, ref } from 'vue'
import { Award, ChevronDown, ChevronUp } from '@lucide/vue'

import SectionHeading from '@/components/common/SectionHeading.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import CertificationCard from './CertificationCard.vue'

import { certifications } from '@/data/certifications'
import type { Certification } from '@/types/certification'

const MAX_VISIBLE_CERTIFICATIONS = 2

const isExpanded = ref(false)

const certificationItems: readonly Certification[] = certifications

const sortedCertifications = computed(() =>
  [...certificationItems].sort((first, second) => second.issueDate.localeCompare(first.issueDate)),
)

const hasMoreCertifications = computed(
  () => sortedCertifications.value.length > MAX_VISIBLE_CERTIFICATIONS,
)

const visibleCertifications = computed(() =>
  isExpanded.value
    ? sortedCertifications.value
    : sortedCertifications.value.slice(0, MAX_VISIBLE_CERTIFICATIONS),
)

function toggleCertifications() {
  isExpanded.value = !isExpanded.value
}
</script>

<template>
  <section
    id="certifications"
    aria-label="Certifications"
    class="anchor-offset bg-surface pt-4 pb-12"
  >
    <div class="page-container flex flex-col gap-4">
      <!-- Section heading -->
      <SectionHeading
        title="Certifications"
        description="Professional certifications and credentials supporting my technical expertise."
      />

      <!-- Certifications grid -->
      <div
        v-if="sortedCertifications.length"
        id="certifications-grid"
        class="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2"
      >
        <CertificationCard
          v-for="certification in visibleCertifications"
          :key="certification.id"
          :certification="certification"
        />
      </div>

      <!-- Empty state -->
      <EmptyState
        v-else
        title="No certifications available"
        description="Professional certifications will be added here when available."
      >
        <template #icon>
          <Award class="size-6" />
        </template>
      </EmptyState>

      <!-- Expand or collapse certifications -->
      <div v-if="hasMoreCertifications" class="flex justify-center">
        <button
          type="button"
          :aria-expanded="isExpanded"
          aria-controls="certifications-grid"
          class="group inline-flex min-h-11 items-center rounded-md"
          @click="toggleCertifications"
        >
          <span
            class="inline-flex min-h-8 items-center justify-center gap-2 rounded-md border border-border px-4 py-1.5 text-xs font-medium text-foreground motion-safe:transition-colors group-hover:border-primary/40 group-hover:text-primary"
          >
            {{ isExpanded ? 'Show Less' : 'View All Certifications' }}

            <ChevronUp v-if="isExpanded" class="size-4 shrink-0" aria-hidden="true" />

            <ChevronDown v-else class="size-4 shrink-0" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
