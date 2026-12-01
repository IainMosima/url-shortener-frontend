<script setup lang="ts">
import { computed, ref } from 'vue'
import type { UrlResponse } from '@/network'
import { formatDate, isExpired } from '@/utils/datetime'

const props = defineProps<{ url: UrlResponse }>()
const emit = defineEmits<{ edit: [url: UrlResponse]; remove: [code: string] }>()

const expired = computed(() => isExpired(props.url.expires_at))
const copied = ref(false)

async function copy() {
  await navigator.clipboard.writeText(props.url.short_url)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}

function remove() {
  if (confirm(`Delete ${props.url.short_url}?`)) emit('remove', props.url.short_code)
}
</script>

<template>
  <tr :class="{ expired }">
    <td class="nowrap">
      <a :href="url.short_url" target="_blank" rel="noopener">{{ url.short_url }}</a>
      <button type="button" class="ghost small" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </td>
    <td class="truncate" :title="url.original_url">{{ url.original_url }}</td>
    <td class="num">{{ url.click_count }}</td>
    <td class="nowrap">
      <span v-if="!url.expires_at" class="muted">Never</span>
      <template v-else>
        {{ formatDate(url.expires_at) }}
        <span v-if="expired" class="badge">Expired</span>
      </template>
    </td>
    <td class="nowrap">{{ formatDate(url.created_at) }}</td>
    <td class="nowrap actions">
      <button type="button" class="ghost small" @click="emit('edit', url)">Edit</button>
      <button type="button" class="ghost small danger" @click="remove">Delete</button>
    </td>
  </tr>
</template>
