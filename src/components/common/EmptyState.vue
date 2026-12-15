<script setup lang="ts">
interface Props {
  title: string
  description?: string
}

defineProps<Props>()
</script>

<template>
  <div
    class="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center"
  >
    <div
      v-if="$slots.icon"
      class="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>

    <h3 class="text-h4 font-semibold text-heading">
      {{ title }}
    </h3>

    <p v-if="description" class="max-w-sm text-small text-muted-foreground">
      {{ description }}
    </p>

    <div v-if="$slots.action" class="mt-2 flex flex-wrap items-center justify-center gap-2">
      <slot name="action" />
    </div>
  </div>
</template>
