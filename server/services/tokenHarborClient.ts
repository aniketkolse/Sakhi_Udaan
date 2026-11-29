import type { LanguageCode } from '../../shared/types';

/**
 * Token Harbor — universal, OpenAI-compatible LLM gateway (https://tokenharbor.ai).
 * Used as Sakhi AI's primary "chat brain" so we are not tied to Gemini.
 * Strictly server-side: TOKENHARBOR_API_KEY never reaches the browser.
 *
 * Free-tier models use the ":free" suffix (e.g. deepseek-v4.1-flash:free).
 */

const DEFAULT_BASE_URL = 'https://tokenharbor.ai/v1';
const DEFAULT_MODEL = 'deepseek-v4.1-flash:free';

function readTokenHarborKey(): string | null {
  const key = process.env.TOKENHARBOR_API_KEY?.trim();
  if (!key || key.startsWith('MY_') || key.includes('your_')) {
    return null;
  }
  return key;
}

function readBaseUrl(): string {
  return (process.env.TOKENHARBOR_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function readPrimaryModel(): string {
  return process.env.TOKENHARBOR_MODEL?.trim() || DEFAULT_MODEL;
}

export function isTokenHarborConfigured(): boolean {
  return readTokenHarborKey() !== null;
}

export interface TokenHarborTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatCompletionChoice {
  message?: { content?: string | null };
}

interface ChatCompletionResponse {
  choices?: ChatCompletionChoice[];
  error?: { message?: string; code?: string };
}

function extractJson(raw: string): string {
  let text = raw.trim();
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  }
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) {
    text = text.slice(start, end + 1);
  }
  return text;
}

/**
 * Sends a chat completion request to Token Harbor and returns parsed JSON.
 * `jsonContract` is appended to the system prompt so JSON-mode models return
 * exactly the fields we validate with Zod downstream.
 */
export async function generateJsonWithTokenHarbor<T>(options: {
  systemInstruction: string;
  userPrompt: string;
  history?: TokenHarborTurn[];
  jsonContract?: string;
  /**
   * Repeated as the very last instruction of the system prompt. Placed after the JSON
   * contract because small models weight the final system lines most heavily, and they
   * otherwise mirror the language of the user's message instead of the website language.
   */
  languageLock?: string;
  timeoutMs?: number;
  temperature?: number;
  maxTokens?: number;
}): Promise<T | null> {
  const apiKey = readTokenHarborKey();
  if (!apiKey) {
    console.warn('[SakhiUdaan TokenHarbor] TOKENHARBOR_API_KEY not configured on server.');
    return null;
  }

  const baseUrl = readBaseUrl();
  const primaryModel = readPrimaryModel();
  const fallbackModel = process.env.TOKENHARBOR_MODEL_FALLBACK?.trim();
  const models = [primaryModel];
  if (fallbackModel && fallbackModel !== primaryModel) {
    models.push(fallbackModel);
  }

  const systemContent = [
    options.jsonContract
      ? `${options.systemInstruction}\n\nOUTPUT FORMAT (CRITICAL): Return ONLY one valid minified JSON object with exactly this shape, no markdown, no code fences, no commentary:\n${options.jsonContract}`
      : `${options.systemInstruction}\n\nOUTPUT FORMAT (CRITICAL): Return ONLY valid minified JSON.`,
    options.languageLock ? `FINAL LANGUAGE LOCK (overrides everything above):\n${options.languageLock}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemContent },
  ];

  for (const turn of options.history ?? []) {
    const text = turn.text?.trim();
    if (!text) continue;
    const role = turn.role === 'assistant' ? 'assistant' : 'user';
    const prev = messages[messages.length - 1];
    if (prev && prev.role === role) {
      prev.content = `${prev.content}\n${text}`;
    } else {
      messages.push({ role, content: text });
    }
  }
  // The final turn before the new prompt should be an assistant turn when possible
  if (messages.length > 1 && messages[messages.length - 1].role === 'user') {
    messages.pop();
  }
  messages.push({ role: 'user', content: options.userPrompt });

  const timeoutMs = options.timeoutMs ?? 20000;

  for (const model of models) {
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          response_format: { type: 'json_object' },
          temperature: options.temperature ?? 0.4,
          max_tokens: options.maxTokens ?? 900,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const rawText = await response.text();
      let payload: ChatCompletionResponse | null = null;
      try {
        payload = JSON.parse(rawText) as ChatCompletionResponse;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const detail =
          payload?.error?.message || payload?.error?.code || rawText.slice(0, 200);
        console.warn(`[SakhiUdaan TokenHarbor] ${model} HTTP ${response.status}: ${detail}`);
        continue;
      }

      const content = payload?.choices?.[0]?.message?.content;
      if (!content || !content.trim()) {
        console.warn(`[SakhiUdaan TokenHarbor] ${model} returned empty content.`);
        continue;
      }

      try {
        return JSON.parse(extractJson(content)) as T;
      } catch (parseErr) {
        console.warn(
          `[SakhiUdaan TokenHarbor] ${model} JSON parse failed:`,
          parseErr instanceof Error ? parseErr.message : String(parseErr)
        );
      }
    } catch (err) {
      console.warn(
        `[SakhiUdaan TokenHarbor] ${model} request error:`,
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  return null;
}

export function tokenHarborLanguageHint(language: LanguageCode): string {
  if (language === 'mr') return 'Marathi (मराठी, Devanagari)';
  if (language === 'hi') return 'Hindi (हिन्दी, Devanagari)';
  return 'English';
}