/**
 * AIModel Domain: Available Models
 */

export const DEFAULT_MODEL_ID = "google/gemini-2.0-flash-001";

export const MODELS = Object.freeze([
	{
		group: "🆓 Free Models",
		models: [
			{
				id: "meta-llama/llama-3.3-70b-instruct:free",
				label: "Llama 3.3 70B - Strong open model",
			},
			{
				id: "deepseek/deepseek-v3:free",
				label: "DeepSeek V3 - Very capable, cheap",
			},
			{
				id: "tngtech/deepseek-r1t2-chimera:free",
				label: "DeepSeek R1T2 Chimera - Creative/story focused",
			},
			{ id: "qwen/qwen3-coder:free", label: "Qwen3 Coder - Coding specialist" },
			{
				id: "nvidia/nemotron-3-nano-30b-a3b:free",
				label: "NVIDIA Nemotron 3 Nano - NVIDIA's small model",
			},
			{
				id: "google/gemini-2.0-flash-lite-001",
				label: "Gemini 2.0 Flash Lite - Fast & lightweight",
			},
		],
	},
	{
		group: "⚖️ Balanced (Quality + Speed)",
		models: [
			{
				id: "google/gemini-2.0-flash-001",
				label: "Gemini 2.0 Flash - Fast, 1M context, multimodal",
			},
			{
				id: "deepseek/deepseek-v3",
				label: "DeepSeek V3 - Very cheap & capable",
			},
			{
				id: "meta-llama/llama-3.3-70b-instruct",
				label: "Llama 3.3 70B - Strong open model, good price",
			},
			{
				id: "qwen/qwen3-235b-a22b-2507",
				label: "Qwen3 235B - Top open model, frequent updates",
			},
			{ id: "openai/gpt-4o-mini", label: "GPT-4o Mini - Reliable, affordable" },
		],
	},
	{
		group: "🏆 Premium Quality",
		models: [
			{
				id: "anthropic/claude-sonnet-4",
				label: "Claude Sonnet 4 - Best overall quality",
			},
			{
				id: "anthropic/claude-opus-4",
				label: "Claude Opus 4 - Maximum quality (expensive)",
			},
			{
				id: "google/gemini-2.5-pro",
				label: "Gemini 2.5 Pro - Premium, large context",
			},
		],
	},
]);

export const getGroups = () => MODELS;
export const exists = (id) =>
	MODELS.some((g) => g.models.some((m) => m.id === id));
