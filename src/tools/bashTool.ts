import type { ChatCompletionTool } from "groq-sdk/resources/chat/completions";

export const bashToolDefinition: ChatCompletionTool = {
  type: "function",
  function: {
    name: "run_bash",
    description: "Run ONE read-only Windows PowerShell command inside the project workspace. " +
      "Allowed: Get-ChildItem (ls, dir), Get-Content (cat, type), Select-String, " +
      "Get-Location, Test-Path, Get-Item, Measure-Object. " +
      "No pipes, semicolons, redirects, absolute paths or '..'. Use relative paths. " +
      "Avoid recursing into node_modules",
    parameters: {
      type: "object",
      properties: {
        command: {
          type: "string",
          description: "A single PowerShell command, e.g. Get-ChildItem -Name",
        },
        cwd: { type: "string", description: "Optional working directory relative to the workspace" },
        timeoutMs: { type: "number", description: "Timeout in milli seconds" },
      },
      required: ["command"],
    },
  },
};
