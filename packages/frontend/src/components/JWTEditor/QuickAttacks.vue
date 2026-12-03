<template>
  <Card
    class="h-full"
    :pt="{
      header: { class: 'border-b-0!' },
      root: { style: 'display:flex;flex-direction:column;' },
      body: { class: 'flex-1 p-0 flex flex-col min-h-0' },
      content: { class: 'flex-1 flex flex-col min-h-0 overflow-auto' },
    }"
  >
    <template #header>
      <div
        class="px-4 py-3 border-b border-line-subtle flex items-center justify-between"
      >
        <div class="flex flex-col gap-0.5">
          <h3 class="text-caption font-bold text-fg-strong">Quick Attacks</h3>
          <p class="text-caption text-fg-muted">Click to open attack panel</p>
        </div>
        <i class="fas fa-bug text-fg-danger text-caption"></i>
      </div>
    </template>

    <template #content>
      <div
        v-if="!hasDecodedToken"
        class="flex-1 flex flex-col items-center justify-center gap-2 p-4 text-center text-fg-subtle"
      >
        <i class="fas fa-lock text-title"></i>
        <p class="text-caption">Decode a token first to enable attacks</p>
      </div>

      <div v-else class="flex flex-col gap-1 p-2">
        <button
          v-for="attack in QUICK_ATTACKS"
          :key="attack.value"
          class="flex items-center gap-2.5 px-3 py-2 rounded text-left transition-colors bg-surface-subtle hover:bg-surface-hover active:bg-surface-selected border border-line-subtle"
          @click="triggerAttack(attack.value)"
        >
          <i
            class="fas text-caption text-fg-default shrink-0"
            :class="attack.icon"
          ></i>
          <div class="flex-1 min-w-0">
            <span
              class="text-caption font-medium text-fg-strong block truncate"
              >{{ attack.label }}</span
            >
            <span class="text-caption text-fg-muted block truncate">{{
              attack.description
            }}</span>
          </div>
          <i
            class="fas fa-chevron-right text-caption text-fg-subtle shrink-0"
          ></i>
        </button>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import Card from "primevue/card";
import { computed } from "vue";

import { useAttacks } from "./useAttacks";
import { useTokenTabs } from "./useTokenTabs";

const { activeTab } = useTokenTabs();
const { openAttackDialogWithType } = useAttacks();

const hasDecodedToken = computed(
  () => activeTab.value?.decodedToken !== undefined,
);

const QUICK_ATTACKS: {
  label: string;
  value: string;
  description: string;
  icon: string;
}[] = [
  {
    label: "'none' Algorithm",
    value: "none",
    icon: "fa-ban",
    description: "Remove signature, set alg to none",
  },
  {
    label: "HMAC Key Confusion",
    value: "hmac-confusion",
    icon: "fa-shuffle",
    description: "Use public key as HMAC secret",
  },
  {
    label: "Empty Key Signature",
    value: "empty-key",
    icon: "fa-eraser",
    description: "Sign with empty string key",
  },
  {
    label: "Psychic Signature",
    value: "psychic",
    icon: "fa-ghost",
    description: "CVE-2022-21449, ECDSA tokens only",
  },
  {
    label: "Embedded JWK",
    value: "embedded-jwk",
    icon: "fa-key",
    description: "Embed crafted JWK in header",
  },
  {
    label: "Weak HMAC Secret",
    value: "weak-hmac",
    icon: "fa-unlock",
    description: "Sign with common weak secret",
  },
  {
    label: "Algorithm Substitution",
    value: "alg-sub",
    icon: "fa-right-left",
    description: "Swap algorithm header field",
  },
];

function triggerAttack(type: string): void {
  openAttackDialogWithType(
    type as Parameters<typeof openAttackDialogWithType>[0],
  );
}
</script>
