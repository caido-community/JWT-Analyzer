<template>
  <div class="px-6 py-3 flex items-center gap-6 bg-surface-subtle">
    <div
      class="flex items-center gap-x-5 gap-y-1 flex-1 flex-wrap text-caption"
    >
      <span class="flex items-center gap-1">
        <span class="text-fg-subtle uppercase text-caption font-medium"
          >Alg</span
        >
        <span class="font-mono text-fg-strong font-bold">
          {{ finding.metadata?.header?.alg ?? "-" }}
        </span>
      </span>
      <span class="text-fg-subtle">·</span>
      <span class="flex items-center gap-1">
        <span class="text-fg-subtle uppercase text-caption font-medium"
          >Issuer</span
        >
        <span class="text-fg-strong">{{
          finding.metadata?.issuer ?? "-"
        }}</span>
      </span>
      <span class="text-fg-subtle">·</span>
      <span class="flex items-center gap-1">
        <span class="text-fg-subtle uppercase text-caption font-medium"
          >Subject</span
        >
        <span class="text-fg-strong">{{
          finding.metadata?.subject ?? "-"
        }}</span>
      </span>
      <span class="text-fg-subtle">·</span>
      <span class="flex items-center gap-1">
        <span class="text-fg-subtle uppercase text-caption font-medium"
          >Exp</span
        >
        <span
          :class="{
            'text-fg-danger font-medium':
              finding.metadata?.expStatus === 'expired',
            'text-fg-strong': finding.metadata?.expStatus !== 'expired',
          }"
        >
          {{ finding.metadata?.timeLeft ?? "-" }}
        </span>
      </span>
      <template v-if="finding.metadata?.audience">
        <span class="text-fg-subtle">·</span>
        <span class="flex items-center gap-1">
          <span class="text-fg-subtle uppercase text-caption font-medium"
            >Aud</span
          >
          <span class="text-fg-strong">{{ finding.metadata.audience }}</span>
        </span>
      </template>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      <Button
        icon="fas fa-key"
        label="Decode"
        size="small"
        severity="info"
        outlined
        @click="$emit('decode', finding)"
      />
      <Button
        icon="fas fa-list"
        label="Details"
        size="small"
        severity="success"
        outlined
        @click="$emit('view-details', finding)"
      />
      <Button
        icon="fas fa-pencil"
        label="Editor"
        size="small"
        severity="info"
        outlined
        @click="$emit('send-to-editor', finding)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Finding } from "jwt-analyzer-shared";
import Button from "primevue/button";

const { finding } = defineProps<{
  finding: Finding;
}>();

defineEmits<{
  (e: "decode", finding: Finding): void;
  (e: "view-details", finding: Finding): void;
  (e: "send-to-editor", finding: Finding): void;
}>();
</script>
