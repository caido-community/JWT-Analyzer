<template>
  <div class="h-full flex flex-col gap-1">
    <Card
      class="h-fit"
      :pt="{
        header: { class: 'border-b-0!' },
        body: { class: 'h-fit p-0' },
        content: { class: 'h-fit flex flex-col' },
      }"
    >
      <template #content>
        <div class="p-4 flex justify-between items-center gap-4 flex-wrap">
          <div class="flex flex-col gap-0.5">
            <h2 class="text-heading font-bold">JWT Decoder</h2>
            <p class="text-caption text-fg-default">
              Decode and analyze JWT tokens inline.
            </p>
          </div>
          <div class="flex items-center gap-2 flex-1 max-w-3xl">
            <div class="relative flex-1">
              <InputText
                v-model="manualToken"
                placeholder="Paste a JWT token (e.g. eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)"
                class="w-full font-mono text-caption"
                :class="{ '!border-line-danger': manualToken && !isValidToken }"
                @keydown.enter="decodeManualToken"
              />
              <i
                v-if="manualToken"
                class="fas fa-times absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted text-caption cursor-pointer hover:text-fg-default"
                @click="manualToken = ''"
              />
            </div>
            <Button
              label="Decode"
              icon="fas fa-magnifying-glass"
              size="small"
              :disabled="!isValidToken"
              @mousedown="decodeManualToken"
            />
          </div>
        </div>
      </template>
    </Card>

    <Card
      v-if="decodedTokens.length > 0"
      class="h-fit"
      :pt="{
        header: { class: 'border-b-0!' },
        body: { class: 'h-fit p-0' },
        content: { class: 'h-fit flex flex-col' },
      }"
    >
      <template #content>
        <div class="flex gap-2 p-3 overflow-x-auto">
          <TokenTab
            v-for="(token, index) in decodedTokens"
            :key="token.id"
            :label="token.customName ?? getTabTitle(token)"
            :is-selected="activeTokenTab === index"
            :algorithm="token.header?.alg"
            @select="activeTokenTab = index"
            @close="closeTokenTab(index)"
            @rename="
              (name) => {
                token.customName = name;
              }
            "
          />
        </div>
      </template>
    </Card>

    <div
      v-if="decodedTokens.length > 0 && activeToken !== undefined"
      class="flex-1 min-h-0"
    >
      <Card
        class="h-full"
        :pt="{
          header: { class: 'border-b-0!' },
          root: { style: 'display: flex; flex-direction: column;' },
          body: { class: 'flex-1 p-0 flex flex-col min-h-0' },
          content: { class: 'flex-1 flex flex-col overflow-auto min-h-0' },
        }"
      >
        <template #header>
          <div
            class="p-4 flex justify-between items-center border-b border-line-subtle"
          >
            <div class="flex flex-col gap-0.5">
              <h3 class="text-body font-bold font-mono truncate max-w-lg">
                {{ activeToken.customName ?? getTabTitle(activeToken) }}
              </h3>
              <p class="text-caption text-fg-muted font-mono truncate max-w-lg">
                {{ activeToken.token.substring(0, 60) }}…
              </p>
            </div>
            <div class="flex items-center gap-2">
              <Button
                label="View Details"
                icon="fas fa-list"
                size="small"
                severity="success"
                outlined
                @click="onViewDetails(activeToken)"
              />
              <Button
                label="Send to Editor"
                icon="fas fa-pencil"
                size="small"
                severity="contrast"
                outlined
                @click="onSendToEditor(activeToken)"
              />
            </div>
          </div>
        </template>

        <template #content>
          <div class="flex-1 overflow-auto p-4 flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <i class="fas fa-code text-fg-muted"></i>
                    <span class="text-caption font-medium text-fg-default"
                      >Header</span
                    >
                  </div>
                  <Button
                    icon="fas fa-copy"
                    size="small"
                    text
                    severity="info"
                    title="Copy header JSON"
                    @click="copyJson(activeToken.header, 'Header')"
                  />
                </div>
                <JsonEditor
                  :model-value="JSON.stringify(activeToken.header, null, 2)"
                  readonly
                  min-height="220px"
                  max-height="220px"
                />
              </div>
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <i class="fas fa-tag text-fg-muted"></i>
                    <span class="text-caption font-medium text-fg-default"
                      >Payload</span
                    >
                  </div>
                  <Button
                    icon="fas fa-copy"
                    size="small"
                    text
                    severity="info"
                    title="Copy payload JSON"
                    @click="copyJson(activeToken.payload, 'Payload')"
                  />
                </div>
                <JsonEditor
                  :model-value="JSON.stringify(activeToken.payload, null, 2)"
                  readonly
                  min-height="220px"
                  max-height="220px"
                />
              </div>
            </div>

            <div class="flex flex-col gap-3">
              <div class="flex items-center gap-2">
                <i class="fas fa-shield-halved text-fg-muted"></i>
                <span class="text-caption font-medium text-fg-default"
                  >Security Analysis</span
                >
                <span
                  v-if="activeToken.analysis?.risks?.length"
                  class="text-caption px-1.5 py-0.5 rounded bg-surface-danger text-fg-danger border border-line-danger font-mono"
                >
                  {{ activeToken.analysis.risks.length }} risk{{
                    activeToken.analysis.risks.length !== 1 ? "s" : ""
                  }}
                </span>
                <span
                  v-else
                  class="text-caption px-1.5 py-0.5 rounded bg-surface-success text-fg-success border border-line-success"
                >
                  clean
                </span>
              </div>

              <div
                v-if="activeToken.analysis?.risks?.length"
                class="flex flex-col gap-1.5"
              >
                <div
                  v-for="(risk, i) in activeToken.analysis.risks"
                  :key="i"
                  class="flex items-center gap-3 px-3 py-1.5 rounded border"
                  :class="riskRowClass(risk.severity)"
                >
                  <span
                    class="shrink-0 px-1.5 py-0.5 rounded text-caption font-medium capitalize font-mono"
                    :class="severityBadgeClass(risk.severity)"
                  >
                    {{ risk.severity }}
                  </span>
                  <span class="text-caption text-fg-default">{{
                    risk.description
                  }}</span>
                </div>
              </div>
              <div
                v-else
                class="text-caption text-fg-muted flex items-center gap-2"
              >
                <i class="fas fa-circle-check text-fg-success"></i>
                No security risks detected.
              </div>

              <div
                v-if="activeToken.analysis?.suggestions?.length"
                class="flex flex-col gap-1"
              >
                <span class="text-caption font-medium text-fg-muted uppercase"
                  >Suggestions</span
                >
                <ul class="list-disc list-inside space-y-1">
                  <li
                    v-for="(s, i) in activeToken.analysis.suggestions"
                    :key="i"
                    class="text-caption text-fg-default"
                  >
                    {{ s }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <div
      v-if="decodedTokens.length === 0"
      class="flex-1 flex flex-col items-center justify-center gap-3 text-fg-muted"
    >
      <i class="fas fa-lock-open icon-message"></i>
      <div class="text-center">
        <p class="font-medium text-fg-default">
          Paste a JWT token above to decode it
        </p>
        <p class="text-caption mt-1">
          The header, payload and security analysis will appear here.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { JWTHeader, JWTPayload, JWTRisk } from "jwt-analyzer-shared";
import Button from "primevue/button";
import Card from "primevue/card";
import InputText from "primevue/inputtext";
import { computed } from "vue";

import { useDecoder } from "./useDecoder";
import type { DecodedToken } from "./useDecoder";

import JsonEditor from "@/components/Common/JsonEditor.vue";
import TokenTab from "@/components/Common/TokenTab.vue";
import { useSDK } from "@/plugins/sdk";

defineOptions({ name: "DecoderContainer" });

const sdk = useSDK();

const emit = defineEmits<{
  (
    e: "view-details-decoder",
    token: string,
    header: JWTHeader,
    payload: JWTPayload,
    analysis: { risks: JWTRisk[]; suggestions: string[] },
    navigate: boolean,
  ): void;
  (e: "send-to-editor", token: string): void;
}>();

const {
  manualToken,
  decodedTokens,
  activeTokenTab,
  isValidToken,
  getTabTitle,
  decodeManualToken,
  closeTokenTab,
  viewTokenDetails,
  sendToJWTEditor,
} = useDecoder();

const activeToken = computed<DecodedToken | undefined>(
  () => decodedTokens.value[activeTokenTab.value] ?? undefined,
);

function onViewDetails(token: DecodedToken): void {
  viewTokenDetails(token, emit);
}

function onSendToEditor(token: DecodedToken): void {
  sendToJWTEditor(token, emit);
}

function copyJson(obj: unknown, label: string): void {
  const text = JSON.stringify(obj, null, 2);
  navigator.clipboard
    .writeText(text)
    .then(() => {
      sdk.window.showToast(`${label} copied to clipboard`, {
        variant: "success",
        duration: 2000,
      });
    })
    .catch(() => {
      sdk.window.showToast("Failed to copy", {
        variant: "error",
        duration: 2000,
      });
    });
}

function riskRowClass(severity: string): string {
  switch (severity) {
    case "critical":
      return "border-line-danger bg-surface-danger";
    case "high":
      return "border-line-warn bg-surface-warn";
    case "medium":
      return "border-category-amber-line bg-category-amber-fill";
    case "low":
      return "border-line-info bg-surface-info";
    default:
      return "border-line-subtle bg-surface-raised";
  }
}

function severityBadgeClass(severity: string): string {
  switch (severity) {
    case "critical":
      return "bg-surface-danger text-fg-danger border border-line-danger";
    case "high":
      return "bg-surface-warn text-fg-warn border border-line-warn";
    case "medium":
      return "bg-category-amber-fill text-category-amber-fg border border-category-amber-line";
    case "low":
      return "bg-surface-info text-fg-info border border-line-info";
    default:
      return "bg-surface-subtle text-fg-muted";
  }
}
</script>
