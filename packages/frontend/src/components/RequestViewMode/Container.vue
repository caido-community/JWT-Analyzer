<script setup lang="ts">
import type { RequestFull } from "@caido/sdk-frontend";
import Button from "primevue/button";
import { computed, ref } from "vue";

import { decodeJWT, extractJWTs } from "@/utils/jwt";

defineOptions({ name: "RequestViewModeContainer" });

const { request } = defineProps<{
  request: RequestFull;
}>();

const raw = computed(() => request.raw);
const tokens = computed(() => extractJWTs(raw.value));
const selectedIndex = ref(0);

const decoded = computed(() => {
  const token = tokens.value[selectedIndex.value];
  if (token === undefined || token.length === 0) return undefined;
  return decodeJWT(token);
});

function sendToAnalyzer(token: string): void {
  window.dispatchEvent(
    new CustomEvent("add-token-to-decoder", { detail: { token } }),
  );
  window.location.hash = "/jwt-analyzer";
}

function sendToEditor(token: string): void {
  window.dispatchEvent(
    new CustomEvent("add-token-to-editor", { detail: { token } }),
  );
  window.location.hash = "/jwt-analyzer";
}

async function copyToken(token: string): Promise<void> {
  await navigator.clipboard.writeText(token);
}

function highlightJson(value: unknown): string {
  const json = JSON.stringify(value, null, 2);
  const escaped = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped
    .replace(/"([^"]+)":/g, '<span class="text-fg-info">"$1"</span>:')
    .replace(/: "([^"]*)"/g, ': <span class="text-fg-success">"$1"</span>')
    .replace(
      /: (-?\d+(\.\d+)?)/g,
      ': <span class="text-category-amber-fg">$1</span>',
    )
    .replace(
      /: (true|false)/g,
      ': <span class="text-category-violet-fg">$1</span>',
    )
    .replace(/: null/g, ': <span class="text-fg-muted">null</span>');
}
</script>

<template>
  <div
    class="h-full flex flex-col bg-surface-raised text-fg-strong text-caption"
  >
    <div
      v-if="tokens.length === 0"
      class="flex-1 flex items-center justify-center"
    >
      <div class="text-center text-fg-subtle">
        <i class="fas fa-key icon-message mb-3" />
        <div class="font-bold">No JWT found in this request</div>
      </div>
    </div>

    <template v-else>
      <div
        v-if="tokens.length > 1"
        class="flex gap-2 p-3 border-b border-line-subtle overflow-x-auto shrink-0"
      >
        <button
          v-for="(_, i) in tokens"
          :key="i"
          class="px-3 py-1 rounded text-caption font-mono border transition-colors"
          :class="{
            'bg-fill-primary border-line-primary text-fg-on-primary':
              selectedIndex === i,
            'bg-surface-subtle border-line-default text-fg-default hover:bg-surface-hover':
              selectedIndex !== i,
          }"
          @click="selectedIndex = i"
        >
          JWT {{ i + 1 }}
        </button>
      </div>

      <div
        class="flex items-center gap-2 p-3 border-b border-line-subtle shrink-0"
      >
        <i class="fas fa-key text-fg-primary" />
        <span class="font-bold">JWT Token</span>
        <span class="ml-1 text-caption text-fg-muted font-mono">
          {{ decoded?.header?.alg ?? "unknown alg" }}
        </span>
        <div class="ml-auto flex gap-1">
          <Button
            v-tooltip="'Copy token'"
            icon="fas fa-copy"
            size="small"
            text
            severity="contrast"
            @click="copyToken(tokens[selectedIndex] ?? '')"
          />
          <Button
            v-tooltip="'Send to Decoder'"
            icon="fas fa-magnifying-glass"
            size="small"
            text
            severity="info"
            label="Decode"
            @click="sendToAnalyzer(tokens[selectedIndex] ?? '')"
          />
          <Button
            v-tooltip="'Send to Editor'"
            icon="fas fa-code"
            size="small"
            label="Edit"
            @click="sendToEditor(tokens[selectedIndex] ?? '')"
          />
        </div>
      </div>

      <div class="px-3 pt-3 pb-2 shrink-0">
        <p class="text-caption text-fg-muted uppercase mb-1 font-mono">
          Raw Token
        </p>
        <div
          class="font-mono text-caption break-all bg-surface-subtle rounded p-2 border border-line-subtle text-fg-primary select-all min-h-8"
        >
          {{ tokens[selectedIndex] }}
        </div>
      </div>

      <div
        v-if="decoded"
        class="flex-1 overflow-auto px-3 pb-3 flex flex-col gap-3"
      >
        <div>
          <p class="text-caption text-fg-muted uppercase mb-1 font-mono">
            Header
          </p>
          <pre
            class="text-caption bg-surface-subtle rounded p-2 border border-line-subtle overflow-x-auto text-fg-info min-h-12 leading-relaxed"
            v-html="highlightJson(decoded.header)"
          />
        </div>

        <div>
          <p class="text-caption text-fg-muted uppercase mb-1 font-mono">
            Payload
          </p>
          <pre
            class="text-caption bg-surface-subtle rounded p-2 border border-line-subtle overflow-x-auto text-fg-success min-h-12 leading-relaxed"
            v-html="highlightJson(decoded.payload)"
          />
        </div>
      </div>
    </template>
  </div>
</template>
