<script setup lang="ts">
interface Props {
  title: string
  description?: string
  align?: 'left' | 'center'
}

withDefaults(defineProps<Props>(), {
  align: 'left',
})
</script>

<template>
  <div
    class="flex flex-col gap-3"
    :class="align === 'center' ? 'items-center text-center' : 'items-start text-left'"
  >
    <h2 class="text-h2 font-semibold text-heading">
      {{ title }}
    </h2>

    <p v-if="description" class="max-w-2xl text-body text-muted-foreground">
      {{ description }}
    </p>

    <span class="h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
  </div>
</template>
