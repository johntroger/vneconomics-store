import type { AiModel, AiModelBenchmarks } from '../types/aiModels';

export const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';

const CACHE_KEY = 'vne-ai-models-live-v1';
const CACHE_TTL_MS = 5 * 60 * 1000;

let memoryCache: { models: AiModel[]; fetchedAt: string; ts: number } | null = null;

const PROVIDER_NAMES: Record<string, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google',
  deepseek: 'DeepSeek',
  'meta-llama': 'Meta',
  meta: 'Meta',
  qwen: 'Qwen',
  'x-ai': 'xAI',
  mistralai: 'Mistral',
  moonshotai: 'Moonshot AI',
  cohere: 'Cohere',
  nvidia: 'NVIDIA',
  amazon: 'Amazon',
  microsoft: 'Microsoft',
  perplexity: 'Perplexity',
  minimax: 'MiniMax',
  'z-ai': 'Zhipu AI',
  tencent: 'Tencent',
  'bytedance-seed': 'ByteDance',
  bytedance: 'ByteDance',
  baidu: 'Baidu',
  xiaomi: 'Xiaomi',
  stepfun: 'StepFun',
  'allenai': 'AllenAI',
  'nousresearch': 'Nous Research',
  'arcee-ai': 'Arcee AI',
  'liquid': 'Liquid AI',
  'ibm-granite': 'IBM Granite',
  'inception': 'Inception',
  'writer': 'Writer',
  'inflection': 'Inflection',
  'ai21': 'AI21 Labs',
  'sarvam': 'Sarvam AI',
  'relace': 'Relace',
  'morph': 'Morph',
  'sao10k': 'Sao10K',
  'cognitivecomputations': 'Cognitive Computations',
  'thedrummer': 'TheDrummer',
  'alfredpros': 'AlfredPros',
  'aion-labs': 'Aion Labs',
  'switchpoint': 'Switchpoint',
  'openrouter': 'OpenRouter',
};

function titleCaseProvider(slug: string): string {
  if (PROVIDER_NAMES[slug]) return PROVIDER_NAMES[slug];
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => (part.length <= 2 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
    .join(' ');
}

function parsePricePer1M(value: unknown): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Number((n * 1_000_000).toFixed(4));
}

function parseScore(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Number(value.toFixed(1));
}

function clipDescription(desc: unknown, maxLen = 260): string {
  if (typeof desc !== 'string') return '';
  const cleaned = desc.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, '')}...`;
}

function cleanModelName(rawName: unknown, providerName: string, fallbackId: string): string {
  if (typeof rawName !== 'string' || !rawName.trim()) {
    return fallbackId.split('/')[1] || fallbackId;
  }
  const trimmed = rawName.trim();
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx > 0 && colonIdx < 32) {
    const prefix = trimmed.slice(0, colonIdx).trim().toLowerCase();
    if (
      prefix === providerName.toLowerCase() ||
      prefix.replace(/[^a-z0-9]/g, '') === providerName.toLowerCase().replace(/[^a-z0-9]/g, '')
    ) {
      return trimmed.slice(colonIdx + 1).trim();
    }
    return trimmed.slice(colonIdx + 1).trim();
  }
  return trimmed;
}

export interface RawOpenRouterModel {
  id?: string;
  name?: string;
  created?: number;
  description?: string;
  context_length?: number;
  hugging_face_id?: string | null;
  is_open_weight?: boolean;
  knowledge_cutoff?: string | null;
  architecture?: {
    input_modalities?: string[];
    output_modalities?: string[];
  };
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
    input_cache_read?: string | number;
  };
  top_provider?: {
    max_completion_tokens?: number | null;
  };
  supported_parameters?: string[];
  reasoning?: {
    mandatory?: boolean;
    default_enabled?: boolean;
    supported_efforts?: string[];
  };
  benchmarks?: {
    artificial_analysis?: Record<string, number | null | undefined>;
  };
}

export function normalizeOpenRouterModel(raw: RawOpenRouterModel): AiModel | null {
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id || !id.includes('/')) return null;

  // Skip meta-routers with negative pricing
  const rawPrompt = raw.pricing?.prompt;
  const rawCompletion = raw.pricing?.completion;
  if (
    (typeof rawPrompt === 'string' && Number.parseFloat(rawPrompt) < 0) ||
    (typeof rawCompletion === 'string' && Number.parseFloat(rawCompletion) < 0)
  ) {
    return null;
  }

  const providerSlug = id.split('/')[0].toLowerCase();
  const providerName = titleCaseProvider(providerSlug);
  const inputPricePer1M = parsePricePer1M(rawPrompt);
  const outputPricePer1M = parsePricePer1M(rawCompletion);
  const cacheReadPricePer1M = parsePricePer1M(raw.pricing?.input_cache_read);
  const blendedPricePer1M =
    inputPricePer1M !== null && outputPricePer1M !== null
      ? Number(((3 * inputPricePer1M + outputPricePer1M) / 4).toFixed(4))
      : null;

  const isFree = inputPricePer1M === 0 && outputPricePer1M === 0;
  const params = Array.isArray(raw.supported_parameters) ? raw.supported_parameters : [];
  const supportsReasoning = Boolean(
    params.includes('reasoning') ||
      params.includes('include_reasoning') ||
      raw.reasoning?.mandatory ||
      raw.reasoning?.default_enabled ||
      (Array.isArray(raw.reasoning?.supported_efforts) && raw.reasoning.supported_efforts.length > 0)
  );
  const supportsTools = params.includes('tools') || params.includes('tool_choice');
  const supportsStructuredOutputs =
    params.includes('structured_outputs') || params.includes('response_format');

  const aa = raw.benchmarks?.artificial_analysis;
  let benchmarks: AiModelBenchmarks | null = null;
  if (aa && typeof aa === 'object') {
    const candidate: AiModelBenchmarks = {
      intelligence: parseScore(aa.intelligence_index),
      coding: parseScore(aa.coding_index),
      agentic: parseScore(aa.agentic_index),
      codingAgent: parseScore(aa.coding_agent_index),
      multilingual: parseScore(aa.multilingual_index),
      economics: parseScore(aa.economics_index),
      finance: parseScore(aa.finance_and_accounting_index),
      engineering: parseScore(aa.engineering_index),
    };
    if (Object.values(candidate).some((v) => v !== null)) {
      benchmarks = candidate;
    }
  }

  return {
    id,
    name: cleanModelName(raw.name, providerName, id),
    providerSlug,
    providerName,
    created: typeof raw.created === 'number' && Number.isFinite(raw.created) ? raw.created : 0,
    description: clipDescription(raw.description),
    contextLength:
      typeof raw.context_length === 'number' && Number.isFinite(raw.context_length)
        ? raw.context_length
        : 0,
    maxOutputTokens:
      typeof raw.top_provider?.max_completion_tokens === 'number' &&
      Number.isFinite(raw.top_provider.max_completion_tokens)
        ? raw.top_provider.max_completion_tokens
        : null,
    inputPricePer1M,
    outputPricePer1M,
    cacheReadPricePer1M,
    blendedPricePer1M,
    isFree,
    isOpenWeight: Boolean(raw.is_open_weight || raw.hugging_face_id),
    huggingFaceId: typeof raw.hugging_face_id === 'string' && raw.hugging_face_id.trim()
      ? raw.hugging_face_id.trim()
      : null,
    inputModalities: Array.isArray(raw.architecture?.input_modalities)
      ? raw.architecture.input_modalities
      : ['text'],
    outputModalities: Array.isArray(raw.architecture?.output_modalities)
      ? raw.architecture.output_modalities
      : ['text'],
    supportsReasoning,
    supportsTools,
    supportsStructuredOutputs,
    knowledgeCutoff:
      typeof raw.knowledge_cutoff === 'string' && raw.knowledge_cutoff.trim()
        ? raw.knowledge_cutoff.trim()
        : null,
    benchmarks,
  };
}

export function normalizeOpenRouterList(payload: unknown): AiModel[] {
  const data = (payload as { data?: unknown })?.data;
  if (!Array.isArray(data)) {
    throw new Error('Invalid OpenRouter models payload');
  }
  const seen = new Set<string>();
  const models: AiModel[] = [];
  for (const item of data) {
    const normalized = normalizeOpenRouterModel(item as RawOpenRouterModel);
    if (normalized && !seen.has(normalized.id)) {
      seen.add(normalized.id);
      models.push(normalized);
    }
  }
  models.sort((a, b) => b.created - a.created || a.name.localeCompare(b.name));
  return models;
}

export interface LiveAiModelsResult {
  models: AiModel[];
  fetchedAt: string;
  isLive: boolean;
}

function readSessionCache(): { models: AiModel[]; fetchedAt: string; ts: number } | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { models?: AiModel[]; fetchedAt?: string; ts?: number };
    if (
      Array.isArray(parsed.models) &&
      typeof parsed.fetchedAt === 'string' &&
      typeof parsed.ts === 'number' &&
      Date.now() - parsed.ts < CACHE_TTL_MS
    ) {
      return { models: parsed.models, fetchedAt: parsed.fetchedAt, ts: parsed.ts };
    }
  } catch {
    // Ignore storage errors (SSR, private browsing, quota)
  }
  return null;
}

function writeSessionCache(entry: { models: AiModel[]; fetchedAt: string; ts: number }): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchLiveAiModels(
  options: { bypassCache?: boolean; timeoutMs?: number } = {}
): Promise<LiveAiModelsResult> {
  const { bypassCache = false, timeoutMs = 8000 } = options;

  if (!bypassCache) {
    if (memoryCache && Date.now() - memoryCache.ts < CACHE_TTL_MS) {
      return { models: memoryCache.models, fetchedAt: memoryCache.fetchedAt, isLive: true };
    }
    const stored = readSessionCache();
    if (stored) {
      memoryCache = stored;
      return { models: stored.models, fetchedAt: stored.fetchedAt, isLive: true };
    }
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(OPENROUTER_MODELS_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`OpenRouter API returned HTTP ${res.status}`);
    }
    const json = await res.json();
    const models = normalizeOpenRouterList(json);
    const fetchedAt = new Date().toISOString();
    const entry = { models, fetchedAt, ts: Date.now() };
    memoryCache = entry;
    writeSessionCache(entry);
    return { models, fetchedAt, isLive: true };
  } finally {
    globalThis.clearTimeout(timer);
  }
}
