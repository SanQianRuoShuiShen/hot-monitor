import OpenAI from 'openai';

function getClient(): OpenAI {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured. Please set it in .env.local');
  }

  return new OpenAI({
    apiKey,
    baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'Hot-Monitor',
    },
    timeout: 30000,
  });
}

function getModel(): string {
  return process.env.OPENROUTER_MODEL || 'z-ai/glm-4.7:free';
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  responseFormat?: { type: 'json_object' | 'text' };
  maxTokens?: number;
}

export async function chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
  const client = getClient();
  const baseParams = {
    model: getModel(),
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
  };

  try {
    const response = await client.chat.completions.create({
      ...baseParams,
      ...(options?.responseFormat ? { response_format: { type: options.responseFormat.type } } : {}),
    });
    return response.choices[0]?.message?.content || '';
  } catch (error: any) {
    // Rate limit: wait and retry without response_format
    if (error?.status === 429) {
      await new Promise((r) => setTimeout(r, 2000));
      const retryResponse = await client.chat.completions.create({
        ...baseParams,
        model: process.env.OPENROUTER_FALLBACK_MODEL || getModel(),
      });
      return retryResponse.choices[0]?.message?.content || '';
    }
    // response_format not supported: retry without it
    if (options?.responseFormat && (error?.status === 400 || error?.status === 422)) {
      const fallbackResponse = await client.chat.completions.create(baseParams);
      return fallbackResponse.choices[0]?.message?.content || '';
    }
    throw error;
  }
}

export async function* chatStream(messages: ChatMessage[], options?: ChatOptions): AsyncGenerator<string> {
  const client = getClient();
  const stream = await client.chat.completions.create({
    model: getModel(),
    messages,
    stream: true,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}

export function isAIConfigured(): boolean {
  return !!process.env.OPENROUTER_API_KEY;
}
