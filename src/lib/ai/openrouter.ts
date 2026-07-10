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
      'X-OpenRouter-Title': 'Hot-Monitor',
    },
    timeout: 30000,
  });
}

function getModel(): string {
  return process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat';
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
  try {
    const response = await client.chat.completions.create({
      model: getModel(),
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2000,
      response_format: options?.responseFormat ? { type: options.responseFormat.type } : undefined,
    });
    return response.choices[0]?.message?.content || '';
  } catch (error: any) {
    if (error?.status === 429) {
      await new Promise((r) => setTimeout(r, 2000));
      const retryResponse = await client.chat.completions.create({
        model: process.env.OPENROUTER_FALLBACK_MODEL || getModel(),
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2000,
      });
      return retryResponse.choices[0]?.message?.content || '';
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
