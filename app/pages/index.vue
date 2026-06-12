<script setup lang="ts">
// Shared fetch key: on client-side navigation this resolves instantly from
// the payload cache, so Suspense resolves ~1 tick after onPending fires.
const { data } = await useFetch('/api/flag', { key: 'shared' })

useHead({ title: 'Home' })
</script>

<template>
  <div>
    <h1>Home ({{ data?.value }})</h1>
    <NuxtLink to="/about">
      go
    </NuxtLink>
  </div>
</template>
