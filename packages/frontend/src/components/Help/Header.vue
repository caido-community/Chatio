<script setup lang="ts">
import Card from "primevue/card";
</script>

<template>
  <Card
    class="h-fit"
    :pt="{
      header: { class: 'border-b-0!' },
      body: { class: 'h-fit p-0 flex flex-col' },
      content: { class: 'h-fit flex flex-col' },
    }"
  >
    <template #header>
      <div class="flex items-center justify-between">
        <div class="p-4">
          <h2 class="text-heading font-bold">Help</h2>
          <p class="text-caption text-fg-subtle">
            Learn how to use Chatio for AI-powered security analysis
          </p>
        </div>
      </div>
    </template>
  </Card>
</template>
