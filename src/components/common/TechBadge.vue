<script setup lang="ts">
import { Badge } from '@/components/ui/badge'

interface Props {
  name: string
}

defineProps<Props>()
</script>

<template>
  <Badge as="span" variant="secondary">
    {{ name }}
  </Badge>
</template>
