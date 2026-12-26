// Fetch latest AI model specs & benchmarks from OpenRouter public API and write snapshot JSON.
// Usage: npm run refresh:ai-models
import fs from 'node:fs';
import path from 'node:path';

const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';
const OUT_PATH = path.resolve('src/data/aiModelsSnapshot.json');

const PROVIDER_NAMES = {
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
  allenai: 'AllenAI',
  nousresearch: 'Nous Research',
  'arcee-ai': 'Arcee AI',
  liquid: 'Liquid AI',
  'ibm-granite': 'IBM Granite',
  inception: 'Inception',
  writer: 'Writer',
  inflection: 'Inflection',
  ai21: 'AI21 Labs',
  sarvam: 'Sarvam AI',
  relace: 'Relace',
  morph: 'Morph',
  sao10k: 'Sao10K',
  cognitivecomputations: 'Cognitive Computations',
  thedrummer: 'TheDrummer',
  alfredpros: 'AlfredPros',
  'aion-labs': 'Aion Labs',
  switchpoint: 'Switchpoint',
  openrouter: 'OpenRouter',
};

function titleCaseProvider(slug) {
  if (PROVIDER_NAMES[slug]) return PROVIDER_NAMES[slug];
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => (part.length <= 2 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
    .join(' ');
}

function parsePricePer1M(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Number((n * 1_000_000).toFixed(4));
}

function parseScore(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Number(value.toFixed(1));
}

function clipDescription(desc, maxLen = 260) {
  if (typeof desc !== 'string') return '';
  const cleaned = desc.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, '')}...`;
}

function cleanModelName(rawName, fallbackId) {
  if (typeof rawName !== 'string' || !rawName.trim()) {
    return fallbackId.split('/')[1] || fallbackId;
  }
  const trimmed = rawName.trim();
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx > 0 && colonIdx < 32) {
    return trimmed.slice(colonIdx + 1).trim();
  }
  return trimmed;
}

function normalize(raw) {
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id || !id.includes('/')) return null;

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
  let benchmarks = null;
  if (aa && typeof aa === 'object') {
    const candidate = {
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
    name: cleanModelName(raw.name, id),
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
    huggingFaceId:
      typeof raw.hugging_face_id === 'string' && raw.hugging_face_id.trim()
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

async function main() {
  console.log(`Fetching AI models from ${OPENROUTER_MODELS_URL}...`);
  const res = await fetch(OPENROUTER_MODELS_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching OpenRouter models`);
  }
  const json = await res.json();
  if (!Array.isArray(json?.data)) {
    throw new Error('Unexpected response format from OpenRouter API');
  }

  const seen = new Set();
  const models = [];
  for (const item of json.data) {
    const normalized = normalize(item);
    if (normalized && !seen.has(normalized.id)) {
      seen.add(normalized.id);
      models.push(normalized);
    }
  }
  models.sort((a, b) => b.created - a.created || a.name.localeCompare(b.name));

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    source: OPENROUTER_MODELS_URL,
    count: models.length,
    models,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(snapshot), 'utf8');
  const sizeKB = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
  console.log(`Wrote ${models.length} models to ${OUT_PATH} (${sizeKB} KB)`);
}

main().catch((err) => {
  console.error('Failed to refresh AI models snapshot:', err);
  process.exit(1);
});
