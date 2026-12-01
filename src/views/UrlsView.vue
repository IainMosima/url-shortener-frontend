<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import UrlForm from '@/components/url/UrlForm.vue'
import UrlTable from '@/components/url/UrlTable.vue'
import { useUrls } from '@/composables/useUrls'
import type { UrlRequest, UrlResponse } from '@/network'

const { urls, loading, listError, removeError, load, create, update, remove } = useUrls()

const editing = ref<UrlResponse | null>(null)
const dialog = ref<HTMLDialogElement>()
watch(editing, (u) => (u ? dialog.value?.showModal() : dialog.value?.close()))

const saveEdit = (req: UrlRequest) => update(editing.value!.short_code, req)

onMounted(load)
</script>

<template>
  <main class="page">
    <header>
      <h1>Shortener</h1>
      <p class="muted">Paste a long link, get a short one.</p>
    </header>

    <section class="card">
      <UrlForm :initial="null" :save="create" />
    </section>

    <p v-if="listError || removeError" class="banner" role="alert">
      {{ (listError ?? removeError)!.detail }}
      <button v-if="listError" type="button" class="ghost small" @click="load">Retry</button>
    </p>

    <section>
      <UrlTable :urls="urls" :loading="loading" @edit="editing = $event" @remove="remove" />
    </section>

    <dialog ref="dialog" @close="editing = null">
      <h2>Edit link</h2>
      <UrlForm v-if="editing" :initial="editing" :save="saveEdit" @saved="editing = null" @cancel="editing = null" />
    </dialog>
  </main>
</template>
