import { bashToolDefinition } from "./bashTool.ts";
import type { ChatCompletionTool } from "groq-sdk/resources/chat/completions";
import { runCommand } from "../bash/runCommand";
import { validateCommand } from "../bash/safety";
import { BashToolInputSchema } from "../types.ts";
import path from "node:path";

export const tools: ChatCompletionTool[] = [bashToolDefinition];

const ALLOWED_WORKSPACE = path.resolve(process.cwd());
const DEFAULT_TIMEOUT_MS = 10_000;

export async function executeTool(name: string, rawArgs: unknown) {
  if (name != "run_bash") {
    throw new Error(`Unknown tool ${name}`);
  }

  const args = BashToolInputSchema.parse(rawArgs)
  // const args = rawArgs as typeof BashToolInputSchema;
  if (typeof args?.command !== "string") {
    return { error: "command must be string" };
  }
  const validationError = validateCommand(args.command);
  if (validationError) {
    return {
      error: validationError,
    };
  }

  const cwd = path.resolve(ALLOWED_WORKSPACE, args.cwd ?? ".");

  if (
    cwd !== ALLOWED_WORKSPACE &&
    !cwd.startsWith(ALLOWED_WORKSPACE + path.sep)
  ) {
    return {
      error: "working directory is outside the allowed workspace",
    };
  }

  return runCommand(args.command, cwd, args.timeOutMs ?? DEFAULT_TIMEOUT_MS);
}
