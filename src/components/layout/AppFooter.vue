<script setup lang="ts">
import { ArrowUp, CodeXml, BriefcaseBusiness, Mail, MessageCircle } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { profile } from '@/data/profile'
import { socialLinks } from '@/data/socialLink'
import type { SocialPlatform } from '@/types/socialLink'

const currentYear = new Date().getFullYear()

const socialIcons = {
  github: CodeXml,
  linkedin: BriefcaseBusiness,
  email: Mail,
  whatsapp: MessageCircle,
} satisfies Record<SocialPlatform, typeof CodeXml>

function isValidSocialUrl(url: string | null): url is string {
  if (!url?.trim()) {
    return false
  }

  try {
    const parsedUrl = new URL(url)

    return (
      (parsedUrl.protocol === 'https:' && Boolean(parsedUrl.hostname)) ||
      (parsedUrl.protocol === 'mailto:' && Boolean(parsedUrl.pathname))
    )
  } catch {
    return false
  }
}

const availableSocialLinks = socialLinks.filter((link) => isValidSocialUrl(link.url))

function scrollToTop() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'instant' : 'smooth',
  })
}
</script>

<template>
  <footer class="border-t border-border bg-surface">
    <div class="page-container py-8">
      <div class="flex flex-col gap-6">
        <!-- Professional Identity & Social Links -->
        <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <!-- Professional Identity -->
          <div class="flex flex-col gap-1">
            <p class="text-h4 font-semibold text-heading">
              {{ profile.fullName }}
            </p>

            <p class="text-small text-muted-foreground">
              {{ profile.headline }}
            </p>
          </div>

          <!-- Social Links -->
          <nav v-if="availableSocialLinks.length > 0" aria-label="Social links">
            <ul class="flex flex-wrap items-center gap-2">
              <li v-for="link in availableSocialLinks" :key="link.id">
                <Button as-child variant="outline" size="icon" class="touch-target">
                  <a
                    :href="link.url ?? undefined"
                    tabindex="0"
                    :aria-label="link.label"
                    :target="link.id === 'email' ? undefined : '_blank'"
                    :rel="link.id === 'email' ? undefined : 'noopener noreferrer'"
                  >
                    <component :is="socialIcons[link.id]" class="size-5" aria-hidden="true" />
                  </a>
                </Button>
              </li>
            </ul>
          </nav>
        </div>

        <!-- Divider -->
        <div class="border-t border-border" aria-hidden="true" />

        <!-- Copyright & Back to Top -->
        <div class="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <p class="text-small text-muted-foreground">
            &copy; {{ currentYear }} {{ profile.fullName }}. All rights reserved.
          </p>

          <Button type="button" variant="ghost" class="touch-target" @click="scrollToTop">
            Back to Top

            <ArrowUp class="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  </footer>
</template>
