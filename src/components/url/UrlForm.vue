<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRequest } from '@/composables/useRequest'
import type { UrlRequest, UrlResponse } from '@/network'
import { fromLocalInput, toLocalInput } from '@/utils/datetime'

const props = defineProps<{
  initial: UrlResponse | null
  save: (req: UrlRequest) => Promise<unknown>
}>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const originalUrl = ref('')
const expiresAt = ref('')
const isEdit = computed(() => props.initial !== null)
const { loading, error, run } = useRequest(props.save)

function reset() {
  originalUrl.value = props.initial?.original_url ?? ''
  expiresAt.value = toLocalInput(props.initial?.expires_at ?? null)
  error.value = null
}
watch(() => props.initial, reset, { immediate: true })

async function submit() {
  await run({ original_url: originalUrl.value.trim(), expires_at: fromLocalInput(expiresAt.value) })
  if (error.value) return
  if (!isEdit.value) reset()
  emit('saved')
}
</script>

<template>
  <form class="url-form" novalidate @submit.prevent="submit">
    <div v-if="isEdit" class="field">
      <label>Short code</label>
      <input :value="initial!.short_code" readonly />
    </div>

    <div class="field grow">
      <label for="original_url">Long URL</label>
      <input
        id="original_url"
        v-model="originalUrl"
        type="url"
        placeholder="https://example.com/a/very/long/path"
        required
        :aria-invalid="!!error?.errors?.original_url"
        aria-describedby="original_url-error"
      />
      <small v-if="error?.errors?.original_url" id="original_url-error" class="field-error">
        {{ error.errors.original_url }}
      </small>
    </div>

    <div class="field">
      <label for="expires_at">Expires <span class="muted">(optional)</span></label>
      <input id="expires_at" v-model="expiresAt" type="datetime-local" />
      <small v-if="error?.errors?.expires_at" class="field-error">{{ error.errors.expires_at }}</small>
    </div>

    <div class="actions">
      <button type="submit" :disabled="loading">
        {{ loading ? 'Saving…' : isEdit ? 'Save' : 'Shorten' }}
      </button>
      <button v-if="isEdit" type="button" class="ghost" @click="emit('cancel')">Cancel</button>
    </div>

    <p v-if="error && !error.errors" class="form-error" role="alert">{{ error.detail }}</p>
  </form>
</template>
