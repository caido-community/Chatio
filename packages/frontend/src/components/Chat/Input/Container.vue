<script setup lang="ts">
import type { AIUpstreamModel } from "@caido/sdk-frontend";
import Button from "primevue/button";
import { computed, nextTick, onMounted, ref, watch } from "vue";

import type { AttachedFile } from "../types";

import ModelSelector from "./ModelSelector.vue";

import { useSDK } from "@/plugins/sdk";

interface ReplaySession {
  id: string;
  name: string;
}

const { modelValue, attachedFiles, isLoading, selectedModel } = defineProps<{
  modelValue: string;
  attachedFiles: AttachedFile[];
  isLoading: boolean;
  selectedModel: AIUpstreamModel | undefined;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
  send: [];
  stop: [];
  attachFiles: [files: FileList];
  removeFile: [index: number];
  openImage: [file: AttachedFile];
  selectModel: [model: AIUpstreamModel];
}>();

const sdk = useSDK();
const fileInputRef = ref<HTMLInputElement>();
const textareaRef = ref<HTMLTextAreaElement>();
const isDragOver = ref(false);

const showMentions = ref(false);
const replaySessions = ref<ReplaySession[]>([]);
const mentionQuery = ref("");
const selectedMentionIndex = ref(0);

const filteredSessions = computed(() => {
  if (mentionQuery.value === "") return replaySessions.value;
  const query = mentionQuery.value.toLowerCase();
  return replaySessions.value.filter((s) =>
    s.name.toLowerCase().includes(query),
  );
});

const loadReplaySessions = () => {
  try {
    const sessions = sdk.replay.getSessions();
    replaySessions.value = sessions;
  } catch {
    // Silent fail
  }
};

const handleInput = (e: Event) => {
  const value = (e.target as HTMLTextAreaElement).value;
  emit("update:modelValue", value);

  const lastAtIndex = value.lastIndexOf("@");
  if (lastAtIndex >= 0) {
    const afterAt = value.slice(lastAtIndex + 1);
    const beforeAt = lastAtIndex > 0 ? value[lastAtIndex - 1] : " ";
    if (
      (beforeAt === " " || beforeAt === "\n" || lastAtIndex === 0) &&
      !afterAt.includes(" ")
    ) {
      mentionQuery.value = afterAt;
      showMentions.value = true;
      selectedMentionIndex.value = 0;
      return;
    }
  }
  showMentions.value = false;
};

const insertMention = (session: ReplaySession) => {
  const value = modelValue;
  const lastAtIndex = value.lastIndexOf("@");
  if (lastAtIndex >= 0) {
    const newValue =
      value.slice(0, lastAtIndex) + `@[${session.name}](replay:${session.id}) `;
    emit("update:modelValue", newValue);
  }
  showMentions.value = false;
  nextTick(() => textareaRef.value?.focus());
};

const handleKeydown = (e: KeyboardEvent) => {
  if (showMentions.value && filteredSessions.value.length > 0) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedMentionIndex.value = Math.min(
        selectedMentionIndex.value + 1,
        filteredSessions.value.length - 1,
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedMentionIndex.value = Math.max(selectedMentionIndex.value - 1, 0);
      return;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      const session = filteredSessions.value[selectedMentionIndex.value];
      if (session) insertMention(session);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      showMentions.value = false;
      return;
    }
  }

  if (e.key === "Enter" && !e.shiftKey && !showMentions.value) {
    e.preventDefault();
    emit("send");
  }
};

const triggerFileInput = () => fileInputRef.value?.click();

const handleFileSelect = (e: Event) => {
  const input = e.target as HTMLInputElement;
  if (input.files !== null && input.files.length > 0) {
    emit("attachFiles", input.files);
    input.value = "";
  }
  nextTick(() => textareaRef.value?.focus());
};

const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  isDragOver.value = false;
  if (
    e.dataTransfer?.files?.length !== undefined &&
    e.dataTransfer.files.length > 0
  ) {
    emit("attachFiles", e.dataTransfer.files);
  }
  nextTick(() => textareaRef.value?.focus());
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

watch(
  () => modelValue,
  (val) => {
    if (!val.includes("@")) showMentions.value = false;
  },
);

onMounted(() => {
  loadReplaySessions();
  textareaRef.value?.focus();
});
</script>

<template>
  <div
    class="bg-surface-page border-t border-line-subtle p-4 relative min-h-45"
  >
    <div
      class="flex flex-col gap-3 h-full"
      :class="{ 'ring-2 ring-line-focus': isDragOver }"
      @drop="handleDrop"
      @dragover.prevent="isDragOver = true"
      @dragleave="isDragOver = false"
    >
      <div
        v-show="showMentions"
        class="absolute bottom-full left-0 mb-2 w-72 bg-surface-raised border border-line-subtle rounded overflow-hidden z-floating flex flex-col"
      >
        <div
          class="px-3 py-2 text-caption font-bold text-fg-subtle bg-surface-raised border-b border-line-subtle uppercase flex justify-between items-center"
        >
          <span>Select Session</span>
          <span
            v-if="filteredSessions.length > 0"
            class="bg-surface-selected text-fg-default px-1.5 rounded"
            >{{ filteredSessions.length }}</span
          >
        </div>

        <div class="max-h-60 overflow-y-auto p-1">
          <div
            v-if="filteredSessions.length === 0"
            class="px-3 py-4 text-center text-caption text-fg-muted"
          >
            No sessions found
          </div>

          <div
            v-for="(session, index) in filteredSessions"
            :key="session.id"
            class="px-2 py-2 cursor-pointer flex items-center gap-2 text-caption rounded transition-colors duration-150"
            :class="
              index === selectedMentionIndex
                ? 'bg-surface-selected text-fg-strong'
                : 'text-fg-default hover:bg-surface-hover'
            "
            @click="insertMention(session)"
            @mouseenter="selectedMentionIndex = index"
          >
            <i
              class="fas fa-play-circle text-caption"
              :class="
                index === selectedMentionIndex
                  ? 'text-fg-primary'
                  : 'text-fg-muted'
              "
            />
            <span class="truncate">{{ session.name }}</span>
          </div>
        </div>
      </div>
      <div v-if="attachedFiles.length > 0" class="flex flex-wrap gap-2">
        <div
          v-for="(file, index) in attachedFiles"
          :key="index"
          class="flex items-center gap-2 px-3 py-2 bg-surface-raised rounded text-caption"
        >
          <i
            :class="
              file.type.startsWith('image/')
                ? 'fas fa-image text-fg-info'
                : 'fas fa-file text-fg-subtle'
            "
          />
          <span
            class="max-w-30 truncate cursor-pointer hover:text-fg-primary"
            @click="file.type.startsWith('image/') && emit('openImage', file)"
          >
            {{ file.name }}
          </span>
          <span class="text-caption text-fg-muted">{{
            formatFileSize(file.size)
          }}</span>
          <Button
            icon="fas fa-times"
            text
            size="small"
            severity="contrast"
            @click="emit('removeFile', index)"
          />
        </div>
      </div>

      <textarea
        ref="textareaRef"
        :value="modelValue"
        placeholder="Message the agent..."
        :class="{
          'opacity-60': isLoading,
          'text-fg-default': !isLoading,
          'text-fg-subtle': isLoading,
        }"
        class="border-0 outline-none font-mono resize-none bg-transparent flex-1 text-body focus:outline-none focus:ring-0 overflow-y-auto scrollbar-none"
        spellcheck="false"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        @input="handleInput"
        @keydown="handleKeydown"
      />

      <div class="flex gap-2 items-center min-w-0">
        <div class="flex gap-2 shrink-0">
          <ModelSelector
            :selected="selectedModel"
            @select="emit('selectModel', $event)"
          />
        </div>

        <div class="flex items-center gap-2 min-w-0 flex-1 justify-end">
          <Button
            v-tooltip="'Attach file'"
            icon="fas fa-paperclip"
            text
            :pt="{
              root: {
                class:
                  'bg-surface-selected text-fg-default py-1.5 px-2 rounded hover:text-fg-strong transition-colors duration-200 h-8 w-8',
              },
            }"
            @click="triggerFileInput"
          />
          <Button
            v-if="!isLoading"
            severity="tertiary"
            icon="fas fa-arrow-circle-up"
            :disabled="!modelValue.trim() && attachedFiles.length === 0"
            :pt="{
              root: {
                class:
                  modelValue.trim() || attachedFiles.length > 0
                    ? 'bg-surface-selected text-fg-default py-1.5 px-2 rounded hover:text-fg-strong transition-colors duration-200 h-8 w-8 cursor-pointer'
                    : 'bg-surface-subtle text-fg-subtle py-1.5 px-2 rounded h-8 w-8 cursor-not-allowed',
              },
            }"
            @click="emit('send')"
          />
          <Button
            v-else
            severity="danger"
            icon="fas fa-square"
            :pt="{
              root: {
                class:
                  'bg-surface-danger text-fg-danger py-1 px-1.5 rounded hover:bg-fill-danger hover:text-fg-on-danger transition-colors duration-200 h-8 w-8 cursor-pointer',
              },
              icon: {
                class: 'text-caption',
              },
            }"
            @click="emit('stop')"
          />
        </div>
      </div>

      <input
        ref="fileInputRef"
        type="file"
        multiple
        accept="image/*,.txt,.md,.json,.js,.ts,.py,.html,.css,.xml,.yaml,.yml"
        class="hidden"
        @change="handleFileSelect"
      />
    </div>
  </div>
</template>
