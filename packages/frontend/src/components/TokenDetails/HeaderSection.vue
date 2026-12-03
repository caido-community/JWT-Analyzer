<template>
  <div class="grid grid-cols-2 gap-3">
    <!-- Algorithm -->
    <div
      class="bg-surface-raised border border-line-subtle rounded p-3 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="fas fa-shield-halved text-fg-muted text-caption"></i>
        <span class="font-medium text-caption text-fg-default">Algorithm</span>
      </div>
      <span class="text-caption font-mono font-bold" :class="algClass">
        {{ data.header?.alg ?? "-" }}
      </span>
    </div>

    <!-- Issuer -->
    <div
      class="bg-surface-raised border border-line-subtle rounded p-3 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="fas fa-building text-fg-muted text-caption"></i>
        <span class="font-medium text-caption text-fg-default">Issuer</span>
      </div>
      <span
        class="text-caption font-mono text-fg-default truncate max-w-35"
        :title="issuer"
      >
        {{ issuer }}
      </span>
    </div>

    <!-- Expiration -->
    <div
      class="bg-surface-raised border border-line-subtle rounded p-3 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="fas fa-clock text-fg-muted text-caption"></i>
        <span class="font-medium text-caption text-fg-default">Expiration</span>
      </div>
      <span class="text-caption font-bold" :class="expClass">
        {{ expLabel }}
      </span>
    </div>

    <!-- Source -->
    <div
      class="bg-surface-raised border border-line-subtle rounded p-3 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="fas fa-globe text-fg-muted text-caption"></i>
        <span class="font-medium text-caption text-fg-default">Source</span>
      </div>
      <span class="text-caption text-fg-default capitalize">
        {{ data.source ?? "-" }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

import type { TokenDetailsData } from "@/composables/useTokenDetailsState";

const { data } = defineProps<{ data: TokenDetailsData }>();

const algClass = computed(() => {
  const alg = data.header?.alg ?? "";
  if (alg === "none") return "text-fg-danger";
  if (alg.startsWith("HS")) return "text-fg-info";
  if (alg.startsWith("RS") || alg.startsWith("PS")) return "text-fg-secondary";
  if (alg.startsWith("ES")) return "text-fg-success";
  return "text-fg-default";
});

const issuer = computed(() => {
  const v = data.issuer ?? data.payload?.iss;
  return typeof v === "string" && v.length > 0 ? v : "-";
});

const expClass = computed(() => {
  if (data.expStatus === "expired") return "text-fg-danger";
  if (data.expStatus === "not_yet_valid") return "text-fg-secondary";
  if (data.payload?.exp !== undefined) return "text-fg-success";
  return "text-fg-muted";
});

const expLabel = computed(() => {
  if (data.timeLeft !== undefined && data.timeLeft.length > 0)
    return data.timeLeft;
  if (data.payload?.exp !== undefined)
    return data.expStatus === "expired" ? "Expired" : "Valid";
  return "No expiration";
});
</script>
