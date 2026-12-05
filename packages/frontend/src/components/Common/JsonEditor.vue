<template>
  <div
    ref="editorRoot"
    class="overflow-hidden rounded border transition-colors"
    :class="
      hasError
        ? 'border-line-danger'
        : 'border-line-default focus-within:border-line-primary'
    "
    :style="{ height: minHeight }"
  />
</template>

<script setup lang="ts">
import { json } from "@codemirror/lang-json";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { tags } from "@lezer/highlight";
import { basicSetup, EditorView } from "codemirror";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const {
  modelValue,
  readonly = false,
  hasError = false,
  minHeight = "120px",
} = defineProps<{
  modelValue: string;
  readonly?: boolean;
  hasError?: boolean;
  minHeight?: string;
  maxHeight?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const editorRoot = ref<HTMLElement | undefined>(undefined);
let view: EditorView | undefined = undefined;

const caidoTheme = EditorView.theme({
  "&": {
    height: "100%",
    fontSize: "12px",
    fontFamily:
      'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace',
    backgroundColor: "var(--color-surface-subtle)",
  },
  ".cm-scroller": {
    height: "100%",
    overflow: "auto",
    scrollbarWidth: "thin",
    scrollbarColor: "var(--color-scrollbar-thumb) transparent",
  },
  ".cm-content": {
    padding: "8px 0",
    caretColor: "var(--color-fg-primary)",
  },
  ".cm-line": {
    padding: "0 10px",
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "var(--color-fg-primary)",
  },
  ".cm-selectionBackground, ::selection": {
    backgroundColor: "var(--color-surface-selection) !important",
  },
  "&.cm-focused .cm-selectionBackground": {
    backgroundColor: "var(--color-surface-selection-focus) !important",
  },
  ".cm-gutters": {
    display: "none",
  },
  ".cm-activeLine": {
    backgroundColor: "var(--color-surface-hover)",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-foldPlaceholder": {
    backgroundColor: "var(--color-surface-hover)",
    border: "none",
    color: "var(--color-fg-muted)",
    padding: "0 4px",
  },
});

const readonlyTheme = EditorView.theme({
  ".cm-content": {
    cursor: "default",
  },
});

const jsonHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: tags.propertyName, color: "var(--color-syntax-property)" },
    { tag: tags.string, color: "var(--color-syntax-string)" },
    { tag: tags.number, color: "var(--color-syntax-number)" },
    { tag: [tags.bool, tags.null], color: "var(--color-syntax-boolean)" },
    { tag: tags.punctuation, color: "var(--color-syntax-punctuation)" },
    { tag: tags.bracket, color: "var(--color-fg-default)" },
    {
      tag: tags.comment,
      color: "var(--color-syntax-comment)",
      fontStyle: "italic",
    },
  ]),
);

function buildExtensions(): NonNullable<
  Parameters<typeof EditorState.create>[0]
>["extensions"] {
  const extensions = [
    basicSetup,
    json(),
    caidoTheme,
    jsonHighlight,
    EditorView.lineWrapping,
  ];

  if (!readonly) {
    extensions.push(
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          emit("update:modelValue", update.state.doc.toString());
        }
      }),
    );
  } else {
    extensions.push(
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      readonlyTheme,
    );
  }

  return extensions;
}

onMounted(() => {
  if (!editorRoot.value) return;

  view = new EditorView({
    state: EditorState.create({
      doc: modelValue,
      extensions: buildExtensions(),
    }),
    parent: editorRoot.value,
  });
});

watch(
  () => modelValue,
  (newVal) => {
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== newVal) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: newVal },
      });
    }
  },
);

onBeforeUnmount(() => {
  view?.destroy();
  view = undefined;
});
</script>
