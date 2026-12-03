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
        class="p-4 border-b border-line-subtle flex justify-between items-center"
      >
        <div class="flex flex-col gap-0.5">
          <h3 class="text-caption font-bold text-fg-strong">Key Manager</h3>
          <p class="text-caption text-fg-muted">
            Saved signing/verification keys
          </p>
        </div>
        <Button
          label="Add Key"
          icon="fas fa-plus"
          size="small"
          @click="openNewKeyDialog"
        />
      </div>
    </template>

    <template #content>
      <!-- Empty state -->
      <div
        v-if="keys.length === 0"
        class="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center text-fg-subtle"
      >
        <i class="fas fa-key icon-message"></i>
        <p class="text-caption">No keys saved yet.</p>
        <p class="text-caption">
          Click <strong class="text-fg-muted">Add Key</strong> to create one.
        </p>
      </div>

      <!-- Key list -->
      <div v-else class="flex flex-col divide-y divide-line-subtle">
        <div
          v-for="(key, index) in keys"
          :key="key.id"
          class="flex items-center gap-3 p-3 hover:bg-surface-hover transition-colors"
        >
          <!-- Icon -->
          <div class="shrink-0">
            <i
              class="fas text-caption"
              :class="{
                'fa-key text-fg-secondary': key.type === 'symmetric',
                'fa-lock text-fg-info': key.type !== 'symmetric',
              }"
            ></i>
          </div>

          <!-- Key info -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span
                class="text-caption font-mono font-medium text-fg-strong truncate"
                >{{ key.id }}</span
              >
              <span
                class="shrink-0 text-caption px-1.5 py-0.5 rounded font-mono border"
                :class="algBadgeClass(key.algorithm)"
                >{{ key.algorithm }}</span
              >
            </div>
            <p class="text-caption text-fg-subtle mt-0.5">
              {{
                key.type === "symmetric"
                  ? "Symmetric (HMAC)"
                  : "Asymmetric (RSA/EC)"
              }}
            </p>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1 shrink-0">
            <Button
              icon="fas fa-pencil"
              size="small"
              text
              severity="info"
              title="Edit key"
              @click="editKey(index)"
            />
            <Button
              icon="fas fa-trash"
              size="small"
              text
              severity="danger"
              title="Delete key"
              @click="deleteKey(index)"
            />
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import Button from "primevue/button";
import Card from "primevue/card";

import { useKeyManager } from "./useKeyManager";

const { keys, openNewKeyDialog, editKey, deleteKey } = useKeyManager();

function algBadgeClass(alg: string): string {
  if (alg.startsWith("HS"))
    return "bg-fill-secondary/20 text-fg-secondary border-line-secondary/30";
  if (alg.startsWith("RS") || alg.startsWith("PS"))
    return "bg-surface-info text-fg-info border-line-info";
  if (alg.startsWith("ES"))
    return "bg-surface-success text-fg-success border-line-success";
  return "bg-surface-subtle text-fg-muted border-line-default";
}
</script>
