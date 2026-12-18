<script setup lang="ts">
import { computed } from 'vue'

import {
  Smartphone,
  ClipboardCheck,
  Layers,
  Database,
  ShieldCheck,
  Terminal,
  Users,
  CodeXml,
} from '@lucide/vue'

import { Card } from '@/components/ui/card'
import TechBadge from '@/components/common/TechBadge.vue'

import type { SkillCategory } from '@/types/skill'

const props = defineProps<{
  category: SkillCategory
}>()

const categoryIcons: Record<string, typeof Smartphone> = {
  'mobile-development': Smartphone,
  'software-testing': ClipboardCheck,
  'software-engineering': Layers,
  'backend-database': Database,
  'mobile-security': ShieldCheck,
  'development-tools': Terminal,
  'soft-skills': Users,
}

const categoryIcon = computed(() => categoryIcons[props.category.id] ?? CodeXml)

const isSoftSkills = computed(() => props.category.id === 'soft-skills')
</script>

<template>
  <Card class="h-full min-w-0 gap-0 bg-background px-4 py-3">
    <div
      class="flex min-w-0 flex-col gap-2"
      :class="isSoftSkills ? 'lg:flex-row lg:items-center lg:gap-4' : ''"
    >
      <!-- Category header -->
      <div class="flex min-w-0 items-center gap-2" :class="isSoftSkills ? 'lg:shrink-0' : ''">
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
        >
          <component :is="categoryIcon" class="size-4" aria-hidden="true" />
        </div>

        <h3
          class="text-h4 leading-snug font-semibold text-heading"
          :class="isSoftSkills ? 'lg:whitespace-nowrap' : 'min-w-0 wrap-break-word'"
        >
          {{ category.name }}
        </h3>
      </div>

      <!-- Category skills -->
      <div class="min-w-0" :class="isSoftSkills ? 'lg:flex-1' : ''">
        <ul
          v-if="category.skills.length"
          :aria-label="`${category.name} skills`"
          class="flex flex-wrap items-center gap-1.5"
        >
          <li v-for="skill in category.skills" :key="skill.name" class="min-w-0 max-w-full">
            <TechBadge :name="skill.name" class="max-w-full wrap-break-word whitespace-normal" />
          </li>
        </ul>

        <p v-else class="text-small text-muted-foreground">No skills available.</p>
      </div>
    </div>
  </Card>
</template>
