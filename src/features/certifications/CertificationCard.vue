<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Award, CalendarDays, ExternalLink, Eye } from '@lucide/vue'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import { formatDate } from '@/utils/dateFormatter'
import type { Certification } from '@/types/certification'

const props = defineProps<{
  certification: Certification
}>()

const isPreviewOpen = ref(false)
const hasImageError = ref(false)

const certificateImage = computed(() => props.certification.image?.trim() || null)

const canPreviewImage = computed(() => Boolean(certificateImage.value) && !hasImageError.value)

const credentialId = computed(() => props.certification.credentialId?.trim() || null)

const credentialUrl = computed(() => {
  const value = props.certification.credentialUrl?.trim()

  if (!value) {
    return null
  }

  try {
    const url = new URL(value)

    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
      return null
    }

    return url.href
  } catch {
    return null
  }
})

const issueDate = computed(() => formatDate(props.certification.issueDate))

const expiryDate = computed(() =>
  props.certification.expiryDate ? formatDate(props.certification.expiryDate) : null,
)

const hasActions = computed(() => canPreviewImage.value || Boolean(credentialUrl.value))

function handleImageError() {
  hasImageError.value = true
  isPreviewOpen.value = false
}

watch(certificateImage, () => {
  hasImageError.value = false
  isPreviewOpen.value = false
})
</script>

<template>
  <Card
    class="h-full min-w-0 gap-3 bg-background p-3 motion-safe:transition-colors motion-safe:duration-200 hover:border-primary/40"
  >
    <!-- Certification information -->
    <div class="flex min-w-0 items-start gap-3 sm:gap-4">
      <!-- Certificate thumbnail -->
      <div
        class="relative aspect-[4/3] w-[32%] max-w-36 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
      >
        <img
          v-if="canPreviewImage && certificateImage"
          :src="certificateImage"
          :alt="`Certificate of ${certification.name}`"
          class="size-full object-contain"
          loading="lazy"
          decoding="async"
          @error="handleImageError"
        />

        <!-- Image fallback -->
        <div
          v-else
          class="flex size-full items-center justify-center bg-primary/5"
          aria-hidden="true"
        >
          <div
            class="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"
          >
            <Award class="size-6" />
          </div>
        </div>
      </div>

      <!-- Certificate details -->
      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 class="wrap-break-word text-lg leading-snug font-semibold text-heading">
          {{ certification.name }}
        </h3>

        <p class="wrap-break-word text-small text-muted-foreground">
          {{ certification.issuer }}
        </p>

        <!-- Issue date -->
        <div class="flex items-start gap-1.5 text-xs text-muted-foreground">
          <CalendarDays class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />

          <span>Issued {{ issueDate }}</span>
        </div>

        <!-- Expiry date -->
        <div v-if="expiryDate" class="flex items-start gap-1.5 text-xs text-muted-foreground">
          <CalendarDays class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />

          <span>Expires {{ expiryDate }}</span>
        </div>

        <!-- Credential ID -->
        <p v-if="credentialId" class="wrap-break-word text-xs text-muted-foreground">
          Credential ID: {{ credentialId }}
        </p>
      </div>
    </div>

    <!-- Card footer -->
    <div v-if="hasActions" class="mt-auto flex flex-col gap-1 border-t border-border pt-2">
      <!-- Certificate image lightbox -->
      <Dialog v-if="canPreviewImage" v-model:open="isPreviewOpen">
        <DialogTrigger as-child>
          <button
            type="button"
            class="group flex min-h-11 w-full items-center rounded-md"
            :aria-label="`View certificate: ${certification.name}`"
          >
            <span
              class="flex min-h-8 w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-primary motion-safe:transition-colors group-hover:border-primary/40 group-hover:bg-primary/5"
            >
              <Eye class="size-4 shrink-0" aria-hidden="true" />

              View Certificate
            </span>
          </button>
        </DialogTrigger>

        <DialogContent class="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-4xl">
          <DialogHeader class="pr-6 text-left">
            <DialogTitle class="wrap-break-word text-h3">
              {{ certification.name }}
            </DialogTitle>

            <DialogDescription>
              {{ certification.issuer }} · Issued {{ issueDate }}
            </DialogDescription>
          </DialogHeader>

          <!-- Full certificate image -->
          <div
            v-if="certificateImage"
            class="flex min-w-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted p-2"
          >
            <img
              :src="certificateImage"
              :alt="`Full certificate of ${certification.name}`"
              class="max-h-[65dvh] w-full object-contain"
              @error="handleImageError"
            />
          </div>

          <!-- Close action -->
          <div class="flex justify-end">
            <Button
              type="button"
              variant="outline"
              class="touch-target"
              @click="isPreviewOpen = false"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <!-- External credential verification -->
      <a
        v-if="credentialUrl"
        :href="credentialUrl"
        target="_blank"
        rel="noopener noreferrer"
        tabindex="0"
        class="group flex min-h-11 w-full items-center rounded-md"
        :aria-label="`Verify credential: ${certification.name} (opens in a new tab)`"
      >
        <span
          class="flex min-h-8 w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-primary motion-safe:transition-colors group-hover:border-primary/40 group-hover:bg-primary/5"
        >
          Verify Credential

          <ExternalLink class="size-3.5 shrink-0" aria-hidden="true" />
        </span>
      </a>
    </div>
  </Card>
</template>
