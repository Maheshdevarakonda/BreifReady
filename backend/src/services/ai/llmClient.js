import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';

function stripJsonFences(rawText) {
  let cleaned = (rawText || '').trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  }
  return cleaned.trim();
}

function parseJsonSafe(rawText) {
  const cleaned = stripJsonFences(rawText);
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Response is not valid JSON');
  }
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini({ systemPrompt, userPrompt, temperature = 0.15 }) {
  const model = env.llmModel || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.llmApiKey)}`;

  const body = {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature,
      responseMimeType: 'application/json',
    },
  };

  const response = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    env.llmTimeoutMs
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const err = new Error(`Gemini API error (${response.status}): ${errText.slice(0, 300)}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned an empty candidate response');
  }

  return {
    rawText: text,
    usage: data?.usageMetadata || null,
  };
}

async function callOpenAICompatible({ systemPrompt, userPrompt, temperature = 0.15 }) {
  const baseUrl = (env.llmBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = env.llmModel || 'gpt-4o-mini';

  const body = {
    model,
    temperature,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  };

  const response = await fetchWithTimeout(
    `${baseUrl}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.llmApiKey}`,
      },
      body: JSON.stringify(body),
    },
    env.llmTimeoutMs
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const err = new Error(
      `LLM API error (${response.status}): ${errText.slice(0, 300)}`
    );
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('LLM API returned an empty message content');
  }

  return {
    rawText: text,
    usage: data?.usage || null,
  };
}

/**
 * Calls the configured LLM provider and validates JSON output against a Zod schema.
 * Attempts one controlled repair pass if the JSON or schema validation fails.
 */
export async function invokeStructuredAI({
  taskName,
  systemPrompt,
  userPrompt,
  schema,
  temperature = 0.15,
}) {
  if (!env.isAiConfigured) {
    throw new AppError(
      'Live AI analysis is not configured on the server. Set a valid LLM_API_KEY in backend/.env to run live analysis. Your original client request has been preserved.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const providerFn =
    env.llmProvider === 'openai_compatible' || env.llmProvider === 'openai'
      ? callOpenAICompatible
      : callGemini;

  const startedAt = Date.now();
  let lastError = null;
  let rawText = '';

  // Up to 2 attempts for transient network/rate-limit errors
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const result = await providerFn({ systemPrompt, userPrompt, temperature });
      rawText = result.rawText;
      const parsed = parseJsonSafe(rawText);
      const validated = schema.safeParse(parsed);

      if (validated.success) {
        console.info(
          `[AI] task=${taskName} provider=${env.llmProvider} model=${env.llmModel} status=ok durationMs=${
            Date.now() - startedAt
          }`
        );
        return validated.data;
      }

      // Controlled repair pass when JSON parsed but violated schema
      const issuesSummary = validated.error.issues
        .slice(0, 8)
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');

      const repairPrompt = `The previous JSON output failed schema validation with these errors: ${issuesSummary}.
Repair ONLY the structure/types of the following JSON so it strictly conforms to the schema, without inventing new client facts or evidence quotes.

Broken JSON:
${rawText.slice(0, 12000)}`;

      const repairResult = await providerFn({
        systemPrompt,
        userPrompt: repairPrompt,
        temperature: 0.05,
      });
      const repairedParsed = parseJsonSafe(repairResult.rawText);
      const repairedValidated = schema.safeParse(repairedParsed);

      if (repairedValidated.success) {
        console.info(
          `[AI] task=${taskName} provider=${env.llmProvider} model=${env.llmModel} status=repaired durationMs=${
            Date.now() - startedAt
          }`
        );
        return repairedValidated.data;
      }

      throw new AppError(
        `AI output failed structured schema validation (${issuesSummary}). Your original input has been preserved.`,
        502,
        'AI_INVALID_SCHEMA'
      );
    } catch (err) {
      lastError = err;
      if (err instanceof AppError) {
        throw err;
      }
      const isTransient =
        err.name === 'AbortError' ||
        err.status === 429 ||
        err.status === 502 ||
        err.status === 503 ||
        err.status === 504;

      if (isTransient && attempt < 2) {
        await new Promise((r) => setTimeout(r, 1200 * attempt));
        continue;
      }
      break;
    }
  }

  console.error(
    `[AI] task=${taskName} provider=${env.llmProvider} status=failed durationMs=${
      Date.now() - startedAt
    } reason=${lastError?.message || 'unknown'}`
  );

  throw new AppError(
    `AI service unavailable or returned an invalid response (${
      lastError?.name === 'AbortError' ? 'request timed out' : lastError?.message || 'unknown error'
    }). Your original client request has been preserved.`,
    503,
    'AI_SERVICE_UNAVAILABLE'
  );
}
