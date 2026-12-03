<script setup lang="ts">
import DOMPurify from "dompurify";
import MarkdownIt from "markdown-it";
import { computed } from "vue";

const { content, variant = "default" } = defineProps<{
  content: string;
  variant?: "default" | "thinking";
}>();

const md = new MarkdownIt({
  breaks: true,
  linkify: true,
  html: false,
});

const rendered = computed(() => {
  const html = md.render(content);
  return DOMPurify.sanitize(html);
});
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <div
    :class="[
      'chatio-markdown break-words select-text font-mono',
      variant === 'thinking' ? 'chatio-markdown-thinking' : 'text-caption',
    ]"
    v-html="rendered"
  ></div>
  <!-- eslint-enable vue/no-v-html -->
</template>
