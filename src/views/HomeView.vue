<script setup lang="ts">
import { RouterLink } from 'vue-router'

import SectionHeading from '@/components/common/SectionHeading.vue'
import { Button } from '@/components/ui/button'
import { NAVIGATION_ITEMS } from '@/utils/constants'
import { profile } from '@/data/profile'

const sections = NAVIGATION_ITEMS.filter((item) => item.id !== 'home')
</script>

<template>
  <div>
    <section
      id="home"
      class="anchor-offset section-spacing flex min-h-[70vh] items-center"
      aria-labelledby="home-heading"
    >
      <div class="page-container">
        <div class="flex flex-col items-start gap-4">
          <h1 id="home-heading" class="text-display font-semibold text-heading">
            {{ profile.fullName }}
          </h1>

          <p class="text-h3 text-muted-foreground">
            {{ profile.headline }}
          </p>

          <p class="text-body text-muted-foreground">
            Homepage content will be implemented in Development 08.
          </p>

          <Button as-child class="touch-target">
            <RouterLink to="/projects" tabindex="0"> View Projects </RouterLink>
          </Button>
        </div>
      </div>
    </section>

    <section
      v-for="(section, index) in sections"
      :id="section.id"
      :key="section.id"
      class="anchor-offset section-spacing min-h-[60vh]"
      :class="index % 2 === 0 ? 'bg-surface' : 'bg-background'"
      :aria-label="section.label"
    >
      <div class="page-container">
        <SectionHeading
          :title="section.label"
          :description="`${section.label} content will be implemented in Development 08.`"
        />
      </div>
    </section>
  </div>
</template>
