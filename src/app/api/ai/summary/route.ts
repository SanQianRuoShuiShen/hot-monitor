import { NextRequest, NextResponse } from 'next/server';
import { fetchAll } from '@/lib/crawlers';
import { chat, isAIConfigured } from '@/lib/ai/openrouter';
import { SUMMARY_SYSTEM, buildSummaryPrompt } from '@/lib/ai/prompts';
import { SUMMARY_RESPONSE_FORMAT, parseSummary } from '@/lib/ai/schemas';
import { saveAnalysis, getLatestAnalysis } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isAIConfigured()) {
    return NextResponse.json(
      { error: 'AI is not configured. Set OPENROUTER_API_KEY in .env.local' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const platforms = body.platforms as string[] | undefined;

    const responses = await fetchAll(platforms);

    if (responses.every((r) => r.data.length === 0)) {
      return NextResponse.json({ error: 'No hot topics data available' }, { status: 404 });
    }

    const prompt = buildSummaryPrompt(responses);
    const content = await chat(
      [
        { role: 'system', content: SUMMARY_SYSTEM },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.5, responseFormat: SUMMARY_RESPONSE_FORMAT, maxTokens: 1500 }
    );

    const summary = parseSummary(content);

    if (summary) {
      saveAnalysis('summary', JSON.stringify(summary), { model: process.env.OPENROUTER_MODEL }, JSON.stringify(responses.map((r) => ({ platform: r.platform, count: r.data.length }))));
    }

    return NextResponse.json({
      summary,
      rawContent: summary ? undefined : content,
      updateTime: new Date().toISOString(),
    });
  } catch (error) {
    const cached = getLatestAnalysis('summary');
    if (cached) {
      return NextResponse.json({
        summary: JSON.parse(cached.content),
        cached: true,
        error: error instanceof Error ? error.message : 'AI error',
      });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'AI error' },
      { status: 500 }
    );
  }
}
