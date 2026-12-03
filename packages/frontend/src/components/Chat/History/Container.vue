<script setup lang="ts">
import Card from "primevue/card";
import ContextMenu from "primevue/contextmenu";
import InputText from "primevue/inputtext";
import { computed, nextTick, ref } from "vue";

import type { ChatSession } from "../types";
import { formatDate } from "../types";

const {
  chatHistory,
  currentChatId,
  isProjectChanging,
  editingChatId = "",
  editingTitle,
} = defineProps<{
  chatHistory: ChatSession[];
  currentChatId: string;
  isProjectChanging: boolean;
  editingChatId?: string;
  editingTitle: string;
}>();

const emit = defineEmits<{
  loadChat: [chatId: string];
  deleteChat: [chatId: string];
  startEdit: [chatId: string];
  saveEdit: [];
  cancelEdit: [];
  exportAll: [];
  updateEditTitle: [title: string];
}>();

const editInputRef = ref<HTMLInputElement>();
const contextMenuRef = ref<InstanceType<typeof ContextMenu>>();
const selectedChatId = ref<string>("");

const contextMenuItems = computed(() => [
  {
    label: "Rename",
    icon: "fas fa-edit",
    command: async () => {
      emit("startEdit", selectedChatId.value);
      await nextTick();
      editInputRef.value?.focus();
    },
  },
  {
    label: "Delete",
    icon: "fas fa-trash",
    command: () => {
      emit("deleteChat", selectedChatId.value);
    },
  },
]);

const showContextMenu = (event: MouseEvent, chatId: string) => {
  selectedChatId.value = chatId;
  contextMenuRef.value?.show(event);
};
</script>

<template>
  <Card
    class="h-full w-60"
    :pt="{
      body: { class: 'h-full p-0 flex flex-col' },
      content: { class: 'h-full flex flex-col' },
    }"
  >
    <template #content>
      <div
        class="p-3 border-b border-line-subtle flex items-center justify-between"
      >
        <h3 class="text-caption font-bold">Chat History</h3>
        <i
          v-tooltip="'Export All'"
          class="fas fa-download text-fg-subtle hover:text-fg-strong cursor-pointer transition-colors"
          @click="emit('exportAll')"
        />
      </div>

      <div class="flex-1 overflow-auto">
        <div
          v-if="isProjectChanging"
          class="p-4 text-center text-fg-subtle text-caption"
        >
          <i class="fas fa-spinner fa-spin mr-2" />Loading...
        </div>

        <div
          v-for="chat in chatHistory"
          :key="chat.id"
          class="p-3 cursor-pointer border-b border-line-subtle hover:bg-surface-hover transition-colors"
          :class="{ 'bg-surface-selected': currentChatId === chat.id }"
          @click="emit('loadChat', chat.id)"
          @contextmenu.prevent="showContextMenu($event, chat.id)"
        >
          <div v-if="editingChatId === chat.id" class="flex items-center gap-2">
            <InputText
              ref="editInputRef"
              :model-value="editingTitle"
              class="flex-1 text-caption"
              @update:model-value="emit('updateEditTitle', $event)"
              @keyup.enter="emit('saveEdit')"
              @keyup.escape="emit('cancelEdit')"
              @click.stop
            />
            <i
              class="fas fa-check text-fg-success hover:text-fg-success cursor-pointer"
              @click.stop="emit('saveEdit')"
            />
            <i
              class="fas fa-times text-fg-subtle hover:text-fg-strong cursor-pointer"
              @click.stop="emit('cancelEdit')"
            />
          </div>

          <div v-else>
            <div class="text-caption font-medium truncate">
              {{ chat.title }}
            </div>
            <div class="text-caption text-fg-muted mt-1">
              {{ formatDate(chat.timestamp) }} • {{ chat.messageCount }} msgs
            </div>
          </div>
        </div>

        <div
          v-if="chatHistory.length === 0 && !isProjectChanging"
          class="p-4 text-center text-fg-subtle text-caption"
        >
          No chat history yet
        </div>
      </div>
    </template>
  </Card>

  <ContextMenu ref="contextMenuRef" :model="contextMenuItems" />
</template>
