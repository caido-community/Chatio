<script setup lang="ts">
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import { computed } from "vue";

const { visible, images, currentIndex } = defineProps<{
  visible: boolean;
  images: { name: string; content: string; type: string }[];
  currentIndex: number;
}>();

const emit = defineEmits<{
  "update:visible": [value: boolean];
  navigate: [direction: "prev" | "next"];
}>();

const currentImage = computed(() => images[currentIndex]);
const hasPrev = computed(() => currentIndex > 0);
const hasNext = computed(() => currentIndex < images.length - 1);
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :header="currentImage?.name ?? 'Image Viewer'"
    class="w-4/5 max-w-6xl"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="flex items-center justify-center min-h-100 relative">
      <Button
        v-if="hasPrev"
        icon="fas fa-chevron-left"
        text
        class="absolute left-0"
        @click="emit('navigate', 'prev')"
      />
      <!-- eslint-disable design/no-arbitrary-value -- the preview must fit the window height, which no spacing step can express -->
      <img
        v-if="currentImage !== undefined"
        :src="currentImage.content"
        :alt="currentImage.name"
        class="max-h-[70vh] max-w-full object-contain"
      />
      <!-- eslint-enable design/no-arbitrary-value -->
      <Button
        v-if="hasNext"
        icon="fas fa-chevron-right"
        text
        class="absolute right-0"
        @click="emit('navigate', 'next')"
      />
    </div>
    <div v-if="images.length > 1" class="flex justify-center gap-2 mt-4">
      <div
        v-for="(_, index) in images"
        :key="index"
        class="w-2 h-2 rounded-full cursor-pointer"
        :class="index === currentIndex ? 'bg-fill-primary' : 'bg-fill-neutral'"
      />
    </div>
    <template #footer>
      <span class="text-caption text-fg-muted"
        >{{ currentIndex + 1 }} / {{ images.length }}</span
      >
      <Button label="Close" @click="emit('update:visible', false)" />
    </template>
  </Dialog>
</template>
