/**
 * Define the configurable parameters for the email agent.
 */
import { Annotation } from "@langchain/langgraph";
import { SYSTEM_PROMPT_TEMPLATE } from "./prompts.js";
import { RunnableConfig } from "@langchain/core/runnables";

export const ConfigurationSchema = Annotation.Root({
  systemPromptTemplate: Annotation<string>,
  model: Annotation<string>,
  sessionId: Annotation<string>,
});

export function ensureConfiguration(
  config: RunnableConfig,
): typeof ConfigurationSchema.State {
  const configurable = config.configurable ?? {};
  return {
    systemPromptTemplate:
      (configurable.systemPromptTemplate as string) ?? SYSTEM_PROMPT_TEMPLATE,
    model: (configurable.model as string) ?? "openai/gpt-4o-mini",
    sessionId: (configurable.sessionId as string) ?? "",
  };
}
