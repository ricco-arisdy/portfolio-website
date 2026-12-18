<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, MapPin, Mail } from '@lucide/vue'

import SectionHeading from '@/components/common/SectionHeading.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { Card } from '@/components/ui/card'

import { profile } from '@/data/profile'
import { socialLinks } from '@/data/socialLink'

import { getValidSocialLinks, isExternalSocialUrl, socialIcons } from '@/utils/socialLinks'

import type { SocialPlatform } from '@/types/socialLink'

const contactOrder: readonly SocialPlatform[] = ['email', 'whatsapp', 'linkedin', 'github']

const contactDescriptions: Record<SocialPlatform, string> = {
  email: 'Send me an email',
  whatsapp: 'Start a conversation',
  linkedin: 'Connect professionally',
  github: 'Explore my repositories',
}

const contactMethods = computed(() => {
  const validLinks = getValidSocialLinks(socialLinks)

  return contactOrder.flatMap((platform) => {
    const link = validLinks.find((item) => item.id === platform)

    if (!link) {
      return []
    }

    return [
      {
        ...link,
        description: contactDescriptions[platform],
        icon: socialIcons[platform],
        isExternal: isExternalSocialUrl(link.url),
      },
    ]
  })
})

const location = computed(() => profile.location?.trim() || null)
</script>

<template>
  <section id="contact" aria-label="Contact" class="anchor-offset bg-background pt-4 pb-4">
    <div class="page-container">
      <div class="mx-auto flex w-full max-w-[800px] flex-col gap-4">
        <!-- Section heading -->
        <SectionHeading
          title="Let's Work Together"
          description="I'm open to career opportunities, professional connections, and collaborations in mobile development and software quality assurance."
          align="center"
        />

        <!-- Contact methods -->
        <ul
          v-if="contactMethods.length"
          class="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2"
          aria-label="Contact methods"
        >
          <li v-for="contact in contactMethods" :key="contact.id" class="min-w-0">
            <a
              :href="contact.url"
              :target="contact.isExternal ? '_blank' : undefined"
              :rel="contact.isExternal ? 'noopener noreferrer' : undefined"
              :aria-label="
                `${contact.label}: ${contact.description}` +
                (contact.isExternal ? ' (opens in a new tab)' : '')
              "
              tabindex="0"
              class="group block h-full rounded-xl"
            >
              <Card
                class="h-full min-w-0 gap-0 bg-surface p-4 motion-safe:transition-colors motion-safe:duration-200 group-hover:border-primary/50 group-hover:bg-primary/5 group-focus-visible:border-primary"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <!-- Contact icon -->
                  <div
                    class="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
                    aria-hidden="true"
                  >
                    <component :is="contact.icon" class="size-5" />
                  </div>

                  <!-- Contact information -->
                  <div class="flex min-w-0 flex-1 flex-col gap-1">
                    <h3
                      class="wrap-break-word text-base font-semibold text-heading motion-safe:transition-colors group-hover:text-primary"
                    >
                      {{ contact.label }}
                    </h3>

                    <p class="wrap-break-word text-small text-muted-foreground">
                      {{ contact.description }}
                    </p>
                  </div>

                  <!-- Navigation indicator -->
                  <ArrowUpRight
                    class="size-4 shrink-0 text-muted-foreground motion-safe:transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
              </Card>
            </a>
          </li>
        </ul>

        <!-- Empty state -->
        <EmptyState
          v-else
          title="No contact methods available"
          description="Contact information will be added when available."
        >
          <template #icon>
            <Mail class="size-6" />
          </template>
        </EmptyState>

        <!-- Location -->
        <div
          v-if="location"
          class="flex items-center justify-center gap-2 text-center text-small text-muted-foreground"
        >
          <MapPin class="size-4 shrink-0" aria-hidden="true" />

          <span class="wrap-break-word">
            {{ location }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
