export const SUMMARY_RESPONSE_FORMAT = {
  type: 'json_object' as const,
};

export const TREND_RESPONSE_FORMAT = {
  type: 'json_object' as const,
};

function extractJSON(content: string): string | null {
  // Remove markdown code blocks
  let cleaned = content.replace(/```json\n?/g, '').replace(/```/g, '').trim();

  // Try direct parse first
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {}

  // Extract JSON object from text (find first { to last })
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const extracted = cleaned.substring(firstBrace, lastBrace + 1);
    try {
      JSON.parse(extracted);
      return extracted;
    } catch {}
  }

  return null;
}

export function parseSummary(content: string): any {
  const json = extractJSON(content);
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function parseTrend(content: string): any {
  const json = extractJSON(content);
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}
