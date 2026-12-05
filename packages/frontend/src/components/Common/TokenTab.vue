<template>
  <div
    @dblclick="startEdit"
    @contextmenu.prevent="contextMenuRef?.show($event)"
  >
    <Button
      :class="[
        isSelected ? 'border-line-secondary!' : 'border-line-subtle!',
        'bg-surface-subtle! border rounded ring-0!',
      ]"
      severity="contrast"
      size="small"
      outlined
      @mousedown="$emit('select')"
    >
      <div class="flex items-center gap-2 max-w-50">
        <span v-if="$slots.leading" class="shrink-0">
          <slot name="leading" />
        </span>
        <span
          v-else
          class="w-1.5 h-1.5 rounded-full shrink-0"
          :class="algDotClass"
        />
        <template v-if="isEditing">
          <div class="relative">
            <span class="invisible px-1 whitespace-nowrap text-caption">{{
              editValue
            }}</span>
            <input
              ref="inputRef"
              v-model="editValue"
              type="text"
              autocomplete="off"
              class="absolute top-0 left-0 w-full h-full px-1 text-caption rounded bg-surface-subtle overflow-hidden text-ellipsis"
              @focusout="submitEdit"
              @keydown.enter.prevent="submitEdit"
              @keydown.escape.prevent="cancelEdit"
            />
          </div>
        </template>
        <span v-else class="px-1 whitespace-nowrap text-caption truncate">{{
          label
        }}</span>
        <button
          type="button"
          class="text-fg-subtle hover:text-fg-default transition-colors shrink-0 ml-1"
          @mousedown.stop="$emit('close')"
        >
          <i class="fas fa-times text-caption"></i>
        </button>
      </div>
    </Button>
    <ContextMenu ref="contextMenuRef" :model="contextMenuItems" />
  </div>
</template>

<script setup lang="ts">
import Button from "primevue/button";
import ContextMenu from "primevue/contextmenu";
import { computed, nextTick, ref } from "vue";

const {
  label,
  isSelected,
  algorithm = undefined,
} = defineProps<{
  label: string;
  isSelected: boolean;
  algorithm?: string;
}>();

const emit = defineEmits<{
  (e: "select"): void;
  (e: "close"): void;
  (e: "rename", name: string): void;
}>();

const contextMenuRef = ref<InstanceType<typeof ContextMenu> | undefined>(
  undefined,
);
const isEditing = ref(false);
const editValue = ref("");
const inputRef = ref<HTMLInputElement | undefined>(undefined);

const algDotClass = computed(() => {
  const alg = algorithm ?? "";
  if (alg === "none") return "bg-fill-danger";
  if (alg.startsWith("HS")) return "bg-fill-info";
  if (alg.startsWith("RS") || alg.startsWith("PS"))
    return "bg-category-violet-line";
  if (alg.startsWith("ES")) return "bg-fill-success";
  return "bg-fill-neutral";
});

const contextMenuItems = [
  { label: "Rename", icon: "fas fa-pencil", command: () => startEdit() },
  { label: "Close", icon: "fas fa-times", command: () => emit("close") },
];

function startEdit(): void {
  editValue.value = label;
  isEditing.value = true;
  nextTick(() => {
    inputRef.value?.focus();
    inputRef.value?.select();
  });
}

function submitEdit(): void {
  if (editValue.value.trim() !== "" && editValue.value !== label) {
    emit("rename", editValue.value.trim());
  }
  isEditing.value = false;
}

function cancelEdit(): void {
  isEditing.value = false;
}
</script>
