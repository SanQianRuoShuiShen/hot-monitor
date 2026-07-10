export const SUMMARY_RESPONSE_FORMAT = {
  type: 'json_object' as const,
};

export const TREND_RESPONSE_FORMAT = {
  type: 'json_object' as const,
};

export function parseSummary(content: string): any {
  try {
    const cleaned = content.replace(/```json\n?/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

export function parseTrend(content: string): any {
  try {
    const cleaned = content.replace(/```json\n?/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}
