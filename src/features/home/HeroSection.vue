<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, Download, UserRound } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { profile } from '@/data/profile'
import type { AvailabilityStatus, Profile } from '@/types/profile'

const heroProfile: Profile = profile

const availabilityConfig = {
  'open-to-work': {
    label: 'Open to Work',
    className: 'border-success bg-success/10 text-success',
  },
  employed: {
    label: 'Currently Employed',
    className: 'border-primary bg-primary/10 text-primary',
  },
  'not-available': {
    label: 'Not Available',
    className: 'border-border bg-muted text-muted-foreground',
  },
} satisfies Record<
  AvailabilityStatus,
  {
    label: string
    className: string
  }
>

const availabilityIndicator = computed(() => {
  const availability = heroProfile.availability

  return availability ? availabilityConfig[availability] : null
})

const hasImageError = ref(false)

function handleImageError() {
  hasImageError.value = true
}
</script>

<template>
  <section
    id="home"
    class="anchor-offset bg-background pt-8 md:pt-12 lg:flex lg:min-h-[calc(100dvh-var(--navbar-height))] lg:flex-col lg:justify-end lg:pt-16"
    aria-labelledby="home-heading"
  >
    <div class="page-container">
      <div class="layout-grid items-end">
        <!-- Professional Identity -->
        <div
          class="col-span-full flex min-w-0 flex-col gap-6 md:col-span-5 md:pb-6 lg:col-span-7 lg:pb-8"
        >
          <div class="flex flex-col gap-3">
            <p class="text-body font-medium text-primary">Hello, I'm</p>

            <h1 id="home-heading" class="text-display font-semibold text-heading">
              {{ heroProfile.fullName }}
            </h1>

            <p class="text-h3 font-medium text-primary">
              {{ heroProfile.headline }}
            </p>
          </div>

          <p class="max-w-2xl text-body leading-relaxed text-foreground">
            {{ heroProfile.summary }}
          </p>

          <!-- Availability Indicator -->
          <div v-if="availabilityIndicator">
            <Badge
              as="span"
              variant="outline"
              class="gap-2 rounded-full px-3 py-1 text-small font-medium"
              :class="availabilityIndicator.className"
            >
              <span class="size-2 shrink-0 rounded-full bg-current" aria-hidden="true" />

              {{ availabilityIndicator.label }}
            </Badge>
          </div>

          <!-- Primary & Secondary CTA -->
          <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button as-child size="lg" class="touch-target w-full sm:w-auto">
              <RouterLink to="/projects" tabindex="0">
                View Projects

                <ArrowRight class="size-4" aria-hidden="true" />
              </RouterLink>
            </Button>

            <Button
              v-if="heroProfile.cvUrl?.trim()"
              as-child
              variant="outline"
              size="lg"
              class="touch-target w-full sm:w-auto"
            >
              <a :href="heroProfile.cvUrl" download tabindex="0">
                <Download class="size-4" aria-hidden="true" />

                Download CV
              </a>
            </Button>
          </div>
        </div>

        <!-- Flush-bottom Profile Portrait -->
        <div class="col-span-full flex min-w-0 justify-center md:col-span-3 lg:col-span-5">
          <div class="w-full max-w-80">
            <img
              v-if="heroProfile.avatar && !hasImageError"
              :src="heroProfile.avatar"
              :alt="`Profile photo of ${heroProfile.fullName}`"
              width="1086"
              height="1448"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              class="block h-auto w-full object-contain"
              @error="handleImageError"
            />

            <div
              v-else
              class="flex aspect-[3/4] w-full items-center justify-center"
              aria-hidden="true"
            >
              <UserRound class="size-24 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
