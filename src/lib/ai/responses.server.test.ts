import { describe, expect, it } from "vitest";
import { DEFAULT_OPENAI_MODEL, openAIConfig } from "./responses.server";

describe("openAIConfig", () => {
  it("returns null when no key is set, so the guide can fail gracefully", () => {
    expect(openAIConfig({})).toBeNull();
    expect(openAIConfig({ OPENAI_API_KEY: "   " })).toBeNull();
  });
  it("uses the default model when OPENAI_MODEL is unset or blank", () => {
    expect(openAIConfig({ OPENAI_API_KEY: "k" })).toEqual({
      apiKey: "k",
      model: DEFAULT_OPENAI_MODEL,
    });
    expect(openAIConfig({ OPENAI_API_KEY: "k", OPENAI_MODEL: " " })?.model).toBe(
      DEFAULT_OPENAI_MODEL,
    );
  });
  it("lets OPENAI_MODEL override the default", () => {
    expect(openAIConfig({ OPENAI_API_KEY: "k", OPENAI_MODEL: "gpt-6-luna" })?.model).toBe(
      "gpt-6-luna",
    );
  });
});
