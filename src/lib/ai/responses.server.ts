import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output, type ModelMessage } from "ai";
import { rankingSchema } from "../donor-ranking";

// Default model for the donor calling guide. Checked against OpenAI's model catalog
// (developers.openai.com/api/docs/models) on 2026-12-03. Override with OPENAI_MODEL.
export const DEFAULT_OPENAI_MODEL = "gpt-6.2-sol";

/** Server-only AI settings. Never import from browser code. */
export function openAIConfig(env: Record<string, string | undefined> = process.env) {
  const apiKey = env["OPENAI_API_KEY"]?.trim();
  if (!apiKey) return null;
  return { apiKey, model: env["OPENAI_MODEL"]?.trim() || DEFAULT_OPENAI_MODEL };
}

export function createResponsesCall(
  request: Request,
  config: { apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
) {
  const provider = createOpenAI({ apiKey: config.apiKey });
  return {
    result: streamText({
      model: provider.responses(config.model),
      ...(instructions ? { instructions } : {}),
      messages,
      output: Output.object({ schema: rankingSchema }),
      maxRetries: 0,
      abortSignal: request.signal,
      providerOptions: {
        openai: {
          // Nothing is stored at OpenAI; the result is verified and used once.
          store: false,
          // New model ids may be unknown to this SDK version; treat them as reasoning models.
          forceReasoning: true,
          reasoningEffort: "low",
        },
      },
    }),
  };
}
