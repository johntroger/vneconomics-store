/**
 * Slug cũ → slug chuẩn sau khi gộp các công cụ trùng lặp (09/12/2026).
 * Giữ map này để link cũ đã được Google lập chỉ mục chuyển hướng đúng chỗ.
 * File thuộc mảng /tai-nguyen (Claude Code phụ trách).
 */
export const resourceSlugAliases: Record<string, string> = {
  'tesseract-ocr': 'tesseract',
  trilium: 'trilium-notes',
  lancedb: 'ollama',
  anythingllm: 'anything-llm',
  'codex-cli': 'codex',
  quickwit: 'faster-whisper',
  manim: 'manim-ce',
  'apache-superset': 'superset',
  'apache-echarts': 'echarts',
  'nextcloud-server': 'nextcloud',
};
