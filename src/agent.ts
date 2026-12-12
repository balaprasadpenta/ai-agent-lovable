import Groq from "groq-sdk";
import "dotenv/config";
import { tools, executeTool } from "./tools/toolRegistry";

if (!process.env.GROQ_API_KEY) throw new Error("GROQ_API_KEY is not set");

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = "openai/gpt-oss-120b"; // check console.groq.com for current models
const maxSteps = 8;

type Message = Groq.Chat.Completions.ChatCompletionMessageParam;

export async function runAgent(userTask: string) {
  const messages: Message[] = [
    {
      role: "system",
      content:
        "You are a careful coding assistant running on Windows. " +
        "You may use the run_bash tool, which executes read-only PowerShell commands, for inspection. " +
        "Briefly explain your plan before acting. " +
        "Never attempt destructive, network, installation or privileged commands.",
    },
    {
      role: "user",
      content: userTask,
    },
  ];

  for (let step = 0; step < maxSteps; step++) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages,
      tools,
      tool_choice: "auto",
    });

    const message = response.choices[0]?.message;
    if (!message) throw new Error("no response from model");

    messages.push(message as Message);

    if (!message.tool_calls?.length) {
      return message.content;
    }

    for (const toolCall of message.tool_calls) {
      let result: unknown;
      try {
        const args = JSON.parse(toolCall.function.arguments || "{}");
        result = await executeTool(toolCall.function.name, args);
        console.log(result);
      } catch (err) {
        result = { error: err instanceof Error ? err.message : String(err) };
      }
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });
    }
  }
  return "stopped, reached max steps without giving final answer";
}
