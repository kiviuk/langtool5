/**
 * AIModel Domain: Available Models
 */

export const DEFAULT_MODEL_ID = "google/gemini-2.0-flash-001";

export const MODELS = Object.freeze([
  {
    group: "⚖️ Balanced (Quality + Speed)",
    models: [
      { id: "google/gemini-2.0-flash-001", label: "Gemini 2.0 Flash - Fast, 1M context" },
      { id: "deepseek/deepseek-v3", label: "DeepSeek V3 - Very cheap & capable" },
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B" },
      { id: "qwen/qwen3-235b-a22b-2507", label: "Qwen3 235B" },
      { id: "openai/gpt-4o-mini", label: "GPT-4o Mini" }
    ]
  }
]);

export const getGroups = () => MODELS;
export const exists = (id) => MODELS.some(g => g.models.some(m => m.id === id));
