import { NextRequest, NextResponse } from 'next/server';
import { fetchAll } from '@/lib/crawlers';
import { chat, isAIConfigured } from '@/lib/ai/openrouter';
import { TREND_SYSTEM, buildTrendPrompt } from '@/lib/ai/prompts';
import { TREND_RESPONSE_FORMAT, parseTrend } from '@/lib/ai/schemas';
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

    const current = await fetchAll(platforms);

    if (current.every((r) => r.data.length === 0)) {
      return NextResponse.json({ error: 'No hot topics data available' }, { status: 404 });
    }

    const prompt = buildTrendPrompt(current);
    const content = await chat(
      [
        { role: 'system', content: TREND_SYSTEM },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.4, responseFormat: TREND_RESPONSE_FORMAT, maxTokens: 1500 }
    );

    const trend = parseTrend(content);

    if (trend) {
      saveAnalysis('trend', JSON.stringify(trend), { model: process.env.OPENROUTER_MODEL }, undefined);
    }

    return NextResponse.json({
      trend,
      rawContent: trend ? undefined : content,
      updateTime: new Date().toISOString(),
    });
  } catch (error) {
    const cached = getLatestAnalysis('trend');
    if (cached) {
      return NextResponse.json({
        trend: JSON.parse(cached.content),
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
