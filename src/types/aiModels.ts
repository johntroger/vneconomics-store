export interface AiModelBenchmarks {
  intelligence: number | null;
  coding: number | null;
  agentic: number | null;
  codingAgent: number | null;
  multilingual: number | null;
  economics: number | null;
  finance: number | null;
  engineering: number | null;
}

export interface AiModel {
  id: string;
  name: string;
  providerSlug: string;
  providerName: string;
  created: number;
  description: string;
  contextLength: number;
  maxOutputTokens: number | null;
  inputPricePer1M: number | null;
  outputPricePer1M: number | null;
  cacheReadPricePer1M: number | null;
  blendedPricePer1M: number | null;
  isFree: boolean;
  isOpenWeight: boolean;
  huggingFaceId: string | null;
  inputModalities: string[];
  outputModalities: string[];
  supportsReasoning: boolean;
  supportsTools: boolean;
  supportsStructuredOutputs: boolean;
  knowledgeCutoff: string | null;
  benchmarks: AiModelBenchmarks | null;
}

export interface AiModelsSnapshot {
  fetchedAt: string;
  source: string;
  count: number;
  models: AiModel[];
}
