const PREMIUM_KEYS = [
  "processFlow",
  "recommendedSystemStructure",
  "measurementSuggestions",
] as const;

export function redactPremiumFields(
  reportJson: unknown,
  isPaid: boolean,
): unknown {
  if (
    isPaid ||
    typeof reportJson !== "object" ||
    reportJson === null ||
    Array.isArray(reportJson)
  ) {
    return reportJson;
  }
  const copy = { ...(reportJson as Record<string, unknown>) };
  for (const key of PREMIUM_KEYS) {
    delete copy[key];
  }
  return copy;
}
