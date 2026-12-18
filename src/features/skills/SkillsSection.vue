<script setup lang="ts">
import { CodeXml } from '@lucide/vue'

import SectionHeading from '@/components/common/SectionHeading.vue'
import EmptyState from '@/components/common/EmptyState.vue'

import SkillCard from './SkillCard.vue'

import { skillCategories } from '@/data/skills'

import type { SkillCategory } from '@/types/skill'

const categories: readonly SkillCategory[] = skillCategories
</script>

<template>
  <section id="skills" class="anchor-offset bg-surface pt-4 pb-12" aria-label="Skills">
    <div class="page-container">
      <div class="flex flex-col gap-4">
        <!-- Section heading -->
        <SectionHeading
          title="Skills"
          description="Technologies, tools, and competencies that support my development journey."
        />

        <!-- Compact skills grid -->
        <ul
          v-if="categories.length"
          aria-label="Skill categories"
          class="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <li
            v-for="category in categories"
            :key="category.id"
            class="min-w-0"
            :class="category.id === 'soft-skills' ? 'col-span-full' : ''"
          >
            <SkillCard :category="category" />
          </li>
        </ul>

        <!-- Empty state -->
        <EmptyState
          v-else
          title="No skills available"
          description="Skills and competencies will be available here."
        >
          <template #icon>
            <CodeXml class="size-6" aria-hidden="true" />
          </template>
        </EmptyState>
      </div>
    </div>
  </section>
</template>
