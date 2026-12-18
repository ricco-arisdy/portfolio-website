<script setup lang="ts">
import { CalendarDays, GraduationCap, MapPin, UserRound } from '@lucide/vue'

import SectionHeading from '@/components/common/SectionHeading.vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

import { aboutParagraphs } from '@/data/about'
import { profile } from '@/data/profile'
import { education } from '@/data/education'

import type { Education, EducationStatus } from '@/types/education'

const educationItems: readonly Education[] = education

const educationStatusLabels: Record<EducationStatus, string> = {
  ongoing: 'Ongoing',
  graduated: 'Graduated',
  incomplete: 'Incomplete',
}

function formatEducationPeriod(item: Education): string {
  return `${item.startYear} – ${item.endYear ?? 'Present'}`
}
</script>

<template>
  <section id="about" class="anchor-offset bg-surface pt-4 pb-12" aria-label="About">
    <div class="page-container">
      <div class="flex flex-col gap-4">
        <SectionHeading
          title="About Me"
          description="A closer look at my professional background and education."
        />

        <div class="layout-grid items-stretch">
          <!-- Professional Background -->
          <Card class="col-span-full min-w-0 gap-3 bg-background py-4 md:col-span-4 lg:col-span-7">
            <CardHeader>
              <div class="flex items-center gap-3">
                <div
                  class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <UserRound class="size-5" aria-hidden="true" />
                </div>

                <CardTitle class="text-h3 leading-snug text-heading">
                  Professional Background
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent class="flex flex-1 flex-col gap-3">
              <div class="space-y-3">
                <p
                  v-for="paragraph in aboutParagraphs"
                  :key="paragraph"
                  class="text-body leading-relaxed text-foreground"
                >
                  {{ paragraph }}
                </p>
              </div>

              <div v-if="profile.location.trim()" class="mt-auto flex flex-col gap-3">
                <Separator />

                <div class="flex items-center gap-2 text-small text-muted-foreground">
                  <MapPin class="size-5 shrink-0" aria-hidden="true" />

                  <span>{{ profile.location }}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- Education -->
          <Card class="col-span-full min-w-0 gap-3 bg-background py-4 md:col-span-4 lg:col-span-5">
            <CardHeader>
              <div class="flex items-center gap-3">
                <div
                  class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <GraduationCap class="size-5" aria-hidden="true" />
                </div>

                <CardTitle class="text-h3 leading-snug text-heading"> Education </CardTitle>
              </div>
            </CardHeader>

            <CardContent>
              <ul v-if="educationItems.length" class="flex flex-col gap-5">
                <li
                  v-for="(item, index) in educationItems"
                  :key="item.id"
                  class="flex flex-col gap-3"
                >
                  <Separator v-if="index > 0" />

                  <div class="space-y-1">
                    <h4 class="text-h4 font-semibold text-heading">
                      {{ item.degree }}
                    </h4>

                    <p class="font-medium text-foreground">
                      {{ item.fieldOfStudy }}
                    </p>

                    <p class="text-small text-muted-foreground">
                      {{ item.institution }}
                    </p>
                  </div>

                  <div class="flex flex-col gap-2 text-small text-muted-foreground">
                    <div class="flex items-center gap-2">
                      <CalendarDays class="size-4 shrink-0" aria-hidden="true" />

                      <span>
                        {{ formatEducationPeriod(item) }}
                      </span>
                    </div>

                    <div v-if="item.location.trim()" class="flex items-center gap-2">
                      <MapPin class="size-4 shrink-0" aria-hidden="true" />

                      <span>{{ item.location }}</span>
                    </div>
                  </div>

                  <Separator />

                  <div class="flex flex-wrap items-center gap-2">
                    <Badge
                      v-if="item.gpa !== null"
                      as="span"
                      variant="secondary"
                      class="px-3 py-1 text-small"
                    >
                      GPA {{ item.gpa.toFixed(2) }}
                      <template v-if="item.gpaScale !== null">
                        / {{ item.gpaScale.toFixed(2) }}
                      </template>
                    </Badge>

                    <Badge
                      as="span"
                      variant="outline"
                      class="px-3 py-1 text-small"
                      :class="
                        item.status === 'graduated'
                          ? 'border-success bg-success/10 text-success'
                          : 'border-border text-muted-foreground'
                      "
                    >
                      {{ educationStatusLabels[item.status] }}
                    </Badge>
                  </div>
                </li>
              </ul>

              <p v-else class="text-small text-muted-foreground">
                Education information is currently unavailable.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </section>
</template>
