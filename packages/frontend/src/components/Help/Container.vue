<script setup lang="ts">
import Card from "primevue/card";
import { onMounted, onUnmounted, ref } from "vue";

import Content from "./Content.vue";
import Header from "./Header.vue";
import { useSidebar } from "./useSidebar";

const { sections, activeSection, scrollToSection } = useSidebar();

const contentRef = ref<HTMLElement>();

const handleScroll = () => {
  if (contentRef.value === undefined) return;

  const scrollPosition = contentRef.value.scrollTop + 200;

  for (let i = sections.length - 1; i >= 0; i--) {
    const section = sections[i];
    if (section === undefined) continue;

    const element = document.getElementById(section.id);
    if (element !== null && element.offsetTop <= scrollPosition) {
      activeSection.value = section.id;
      break;
    }
  }
};

onMounted(() => {
  contentRef.value?.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  contentRef.value?.removeEventListener("scroll", handleScroll);
});

const isSectionActive = (sectionId: string) => {
  return activeSection.value === sectionId;
};
</script>

<template>
  <div class="h-full flex flex-col gap-1">
    <Header />

    <div class="flex gap-1 h-full overflow-auto">
      <Card
        class="h-full w-50"
        :pt="{
          body: { class: 'h-full p-0 flex flex-col' },
          content: { class: 'h-full flex flex-col' },
        }"
      >
        <template #content>
          <div class="h-full overflow-auto p-4">
            <nav class="space-y-1">
              <div
                v-for="section in sections"
                :key="section.id"
                class="cursor-pointer py-2 px-3 rounded text-caption transition-colors"
                :class="
                  isSectionActive(section.id)
                    ? 'bg-surface-selected text-fg-strong font-medium'
                    : 'text-fg-default hover:bg-surface-hover hover:text-fg-strong'
                "
                @click="scrollToSection(section.id)"
              >
                {{ section.title }}
              </div>
            </nav>
          </div>
        </template>
      </Card>
      <Card
        class="h-full flex-1"
        :pt="{
          body: { class: 'h-full p-0 flex flex-col' },
          content: { class: 'h-full flex flex-col overflow-auto' },
        }"
      >
        <template #content>
          <div ref="contentRef" class="h-full overflow-auto p-4">
            <Content />
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
