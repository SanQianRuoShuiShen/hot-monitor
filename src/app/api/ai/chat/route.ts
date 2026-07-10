import { NextRequest } from 'next/server';
import { fetchAll } from '@/lib/crawlers';
import { chatStream, isAIConfigured, type ChatMessage } from '@/lib/ai/openrouter';
import { CHAT_SYSTEM, formatTopicsForAI } from '@/lib/ai/prompts';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isAIConfigured()) {
    return new Response(
      JSON.stringify({ error: 'AI is not configured. Set OPENROUTER_API_KEY in .env.local' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { message, context } = body as { message: string; context?: { topics?: any[] } };

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let topicsContext = '';
    if (context?.topics && context.topics.length > 0) {
      topicsContext = formatTopicsForAI(context.topics);
    } else {
      const responses = await fetchAll();
      topicsContext = formatTopicsForAI(responses);
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: CHAT_SYSTEM },
      { role: 'system', content: `当前热点数据：\n${topicsContext}` },
      { role: 'user', content: message },
    ];

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of chatStream(messages, { temperature: 0.7, maxTokens: 1500 })) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        } catch (error) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: error instanceof Error ? error.message : 'Stream error' })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
