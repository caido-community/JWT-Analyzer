import type { TokenDetailsData } from "@/composables/useTokenDetailsState";

type Severity = "critical" | "high" | "medium" | "low" | "info";

const SEVERITY_ORDER: Severity[] = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
];

export function getOverallSeverity(data: TokenDetailsData): Severity {
  if (data.risks.length === 0) return "info";
  let worst: Severity = "info";
  for (const r of data.risks) {
    const s = r.severity;
    if (!SEVERITY_ORDER.includes(s)) continue;

    if (SEVERITY_ORDER.indexOf(s) < SEVERITY_ORDER.indexOf(worst)) worst = s;
  }
  return worst;
}

export function countRisksBySeverity(
  data: TokenDetailsData,
  severity: string,
): number {
  return data.risks.filter((r) => r.severity === severity).length;
}

export function getSecuritySummary(data: TokenDetailsData): string {
  const criticalCount = countRisksBySeverity(data, "critical");
  const highCount = countRisksBySeverity(data, "high");
  if (criticalCount > 0) {
    return `Critical vulnerabilities detected. This token has ${criticalCount} critical and ${highCount} high severity issues that require immediate attention.`;
  }
  if (highCount > 0) {
    const concern = highCount === 1 ? "concern" : "concerns";
    return `High severity issues found. This token has ${highCount} security ${concern} that should be addressed.`;
  }
  if (countRisksBySeverity(data, "medium") > 0) {
    return "Medium severity issues detected. This token has security concerns that should be reviewed.";
  }
  if (countRisksBySeverity(data, "low") > 0) {
    return "Minor security issues found. This token has some low-severity concerns.";
  }
  return "No significant security issues detected. The token appears to follow security best practices.";
}

export function getSeverityClass(severity: string): string {
  switch (severity) {
    case "critical":
      return "bg-surface-danger text-fg-danger font-medium";
    case "high":
      return "bg-surface-warn text-fg-warn font-medium";
    case "medium":
      return "bg-category-amber-fill text-category-amber-fg font-medium";
    case "low":
      return "bg-surface-info text-fg-info font-medium";
    case "info":
      return "bg-surface-subtle text-fg-default font-medium";
    default:
      return "bg-surface-subtle text-fg-default font-medium";
  }
}

export function getExpirationStatusClass(data: TokenDetailsData): string {
  if (data.expStatus === "valid") return "text-fg-success";
  if (data.expStatus === "expired") return "text-fg-danger";
  return "text-fg-muted";
}

function isLongExpiration(exp: number | undefined): boolean {
  if (exp === undefined) return false;
  const now = Math.floor(Date.now() / 1000);
  return exp > now && exp - now > 86400 * 30;
}

type Consideration = { text: string; class: string };

export function getSecurityConsiderations(
  data: TokenDetailsData,
): Consideration[] {
  const out: Consideration[] = [];
  const alg = data.header?.alg ?? "";
  const payload = data.payload ?? {};
  const payloadKeys = Object.keys(payload);

  if (alg === "none") {
    out.push({
      text: "Using 'none' algorithm is extremely dangerous and bypasses signature verification",
      class: "text-fg-danger",
    });
  }
  if (["HS256", "HS384", "HS512"].includes(alg)) {
    out.push({
      text: "Symmetric algorithm requires careful key management",
      class: "text-fg-warn",
    });
  }
  const header = data.header as Record<string, unknown> | undefined;
  if (
    (header?.jwk !== undefined && header?.jwk !== null) ||
    (header?.jku !== undefined && header?.jku !== null)
  ) {
    out.push({
      text: "JWK/JKU parameters present - possible signature bypass risk",
      class: "text-fg-danger",
    });
  }
  if (data.payload?.exp === undefined) {
    out.push({
      text: "No expiration time - token remains valid indefinitely",
      class: "text-fg-warn",
    });
  } else if (isLongExpiration(data.payload.exp)) {
    out.push({
      text: "Long expiration time increases risk if compromised",
      class: "text-category-amber-fg",
    });
  }
  if (alg === "RS256") {
    out.push({
      text: "Check for algorithm confusion vulnerabilities (RS256 to HS256)",
      class: "text-category-amber-fg",
    });
  }
  const hasPriv = payloadKeys.some(
    (k) =>
      k.toLowerCase().includes("admin") ||
      k.toLowerCase().includes("role") ||
      k.toLowerCase().includes("priv"),
  );
  if (hasPriv) {
    out.push({
      text: "Token contains privileged access claims",
      class: "text-fg-warn",
    });
  }
  return out;
}
