<template>
  <div class="flex flex-col gap-4">
    <h3 class="text-caption font-bold text-fg-default">Security Analysis</h3>

    <!-- Security Overview -->
    <div
      class="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded border border-line-subtle bg-surface-subtle"
    >
      <div class="flex flex-col gap-3">
        <div class="p-3 rounded" :class="overallAssessmentClass">
          <div class="font-bold mb-1 text-fg-strong">Overall Assessment</div>
          <div class="text-caption text-fg-default">{{ securitySummary }}</div>
        </div>
        <div class="border-b border-line-subtle pb-3">
          <div class="font-bold mb-1 text-fg-default">Token Validity</div>
          <div class="flex justify-between text-caption">
            <span class="text-fg-muted">Expiration status</span>
            <span :class="expirationClass">{{ expirationLabel }}</span>
          </div>
          <div class="flex justify-between text-caption mt-1">
            <span class="text-fg-muted">Time remaining</span>
            <span class="text-fg-default">{{
              data.timeLeft ?? (data.payload?.exp ? "-" : "No expiration")
            }}</span>
          </div>
        </div>
        <div class="border-b border-line-subtle pb-3">
          <div class="font-bold mb-2 text-fg-default">Risk Summary</div>
          <div class="grid grid-cols-2 gap-2 text-caption">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-fill-danger shrink-0"></span>
              <span class="text-fg-default">Critical: {{ countCritical }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-fill-warn shrink-0"></span>
              <span class="text-fg-default">High: {{ countHigh }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="w-3 h-3 rounded-full bg-category-amber-line shrink-0"
              ></span>
              <span class="text-fg-default">Medium: {{ countMedium }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-fill-info shrink-0"></span>
              <span class="text-fg-default">Low: {{ countLow }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="text-fg-muted text-caption">Severity</span>
          <span
            class="px-3 py-1 text-caption font-medium rounded min-w-18 text-center capitalize"
            :class="severityBadgeClass"
          >
            {{ overallSeverity }}
          </span>
        </div>
        <div v-if="criticalRisks.length > 0" class="flex flex-col gap-1">
          <div class="font-bold text-fg-default text-caption">
            Critical vulnerabilities
          </div>
          <div
            v-for="(r, i) in criticalRisks"
            :key="i"
            class="text-caption text-fg-danger"
          >
            {{ r.description }}
          </div>
        </div>
        <div v-else class="text-caption text-fg-success">
          No critical vulnerabilities detected
        </div>
      </div>
    </div>

    <!-- Security Considerations -->
    <div v-if="considerations.length > 0" class="flex flex-col gap-2">
      <div class="font-bold text-fg-default text-caption">
        Security considerations
      </div>
      <div
        v-for="(c, i) in considerations"
        :key="i"
        class="flex items-start gap-2 text-caption"
        :class="c.class"
      >
        <span class="font-bold shrink-0">•</span>
        <span>{{ c.text }}</span>
      </div>
    </div>

    <!-- Risk list -->
    <div v-if="data.risks.length > 0" class="flex flex-col gap-2">
      <div class="text-caption font-medium text-fg-muted uppercase">Risks</div>
      <div
        v-for="(risk, i) in data.risks"
        :key="i"
        class="flex items-start gap-3 px-3 py-2 rounded border"
        :class="riskRowClass(risk.severity)"
      >
        <span
          class="shrink-0 px-1.5 py-0.5 rounded text-caption font-medium capitalize font-mono"
          :class="severityBadgeClassFor(risk.severity)"
        >
          {{ risk.severity }}
        </span>
        <div class="flex flex-col gap-0.5 min-w-0">
          <span class="text-caption text-fg-default">{{
            risk.description
          }}</span>
          <span v-if="risk.impact" class="text-caption text-fg-muted">{{
            risk.impact
          }}</span>
        </div>
      </div>
    </div>
    <div v-else class="text-caption text-fg-muted flex items-center gap-2">
      <i class="fas fa-circle-check text-fg-success"></i>
      No security risks detected.
    </div>

    <!-- Suggestions -->
    <div v-if="data.suggestions.length > 0" class="flex flex-col gap-1">
      <span class="text-caption font-medium text-fg-muted uppercase"
        >Suggestions</span
      >
      <ul class="list-disc list-inside space-y-1">
        <li
          v-for="(s, i) in data.suggestions"
          :key="i"
          class="text-caption text-fg-default"
        >
          {{ s }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

import {
  countRisksBySeverity,
  getExpirationStatusClass,
  getOverallSeverity,
  getSecurityConsiderations,
  getSecuritySummary,
  getSeverityClass,
} from "./useTokenDetailsSecurity";

import type { TokenDetailsData } from "@/composables/useTokenDetailsState";

const { data } = defineProps<{ data: TokenDetailsData }>();

const overallSeverity = computed(() => getOverallSeverity(data));
const securitySummary = computed(() => getSecuritySummary(data));
const countCritical = computed(() => countRisksBySeverity(data, "critical"));
const countHigh = computed(() => countRisksBySeverity(data, "high"));
const countMedium = computed(() => countRisksBySeverity(data, "medium"));
const countLow = computed(() => countRisksBySeverity(data, "low"));
const criticalRisks = computed(() =>
  data.risks.filter((r) => r.severity === "critical"),
);
const considerations = computed(() => getSecurityConsiderations(data));

const overallAssessmentClass = computed(() => {
  const s = overallSeverity.value;
  if (s === "critical") return "bg-surface-danger border border-line-danger";
  if (s === "high") return "bg-surface-warn border border-line-warn";
  if (s === "medium")
    return "bg-category-amber-fill border border-category-amber-line";
  if (s === "low") return "bg-surface-info border border-line-info";
  return "bg-surface-subtle border border-line-default";
});

const severityBadgeClass = computed(() =>
  getSeverityClass(overallSeverity.value),
);

const expirationClass = computed(() => getExpirationStatusClass(data));

const expirationLabel = computed(() => {
  if (data.payload?.exp === undefined) return "Not set";
  if (data.expStatus === "valid") return "Valid";
  if (data.expStatus === "expired") return "Expired";
  return "Not yet valid";
});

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

function severityBadgeClassFor(severity: string): string {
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
