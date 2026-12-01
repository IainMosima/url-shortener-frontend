<script setup lang="ts">
import type { UrlResponse } from '@/network'
import UrlRow from './UrlRow.vue'

defineProps<{ urls: UrlResponse[]; loading: boolean }>()
const emit = defineEmits<{ edit: [url: UrlResponse]; remove: [code: string] }>()
</script>

<template>
  <p v-if="loading && !urls.length" class="muted">Loading links…</p>
  <p v-else-if="!urls.length" class="empty">No links yet</p>
  <div v-else class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Short link</th>
          <th>Original URL</th>
          <th class="num">Clicks</th>
          <th>Expires</th>
          <th>Created</th>
          <th><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <UrlRow
          v-for="url in urls"
          :key="url.short_code"
          :url="url"
          @edit="emit('edit', $event)"
          @remove="emit('remove', $event)"
        />
      </tbody>
    </table>
  </div>
</template>
