import dotenv from 'dotenv';

dotenv.config();

const rawApiKey = (process.env.LLM_API_KEY || '').trim();
const isPlaceholderKey =
  !rawApiKey ||
  rawApiKey === 'your_llm_api_key_here' ||
  rawApiKey.startsWith('replace_with_');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/briefready',
  jwtSecret:
    process.env.JWT_SECRET &&
    !process.env.JWT_SECRET.startsWith('replace_with_')
      ? process.env.JWT_SECRET
      : 'briefready_dev_fallback_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  llmProvider: (process.env.LLM_PROVIDER || 'gemini').toLowerCase(),
  llmApiKey: isPlaceholderKey ? '' : rawApiKey,
  llmModel: process.env.LLM_MODEL || 'gemini-2.5-flash',
  llmBaseUrl: (process.env.LLM_BASE_URL || '').trim(),
  llmTimeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 45000,
  maxFollowUpRounds: Number(process.env.MAX_FOLLOWUP_ROUNDS) || 3,
  isAiConfigured: !isPlaceholderKey,
};
