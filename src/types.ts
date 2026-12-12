import z from "zod";

export const BashToolInputSchema = z.object({
  command: z.string().min(1),
  cwd: z.string().optional(),
  timeOutMs: z.number().int().positive().optional(),
});

export const BashToolResulSchema = z.object({
  stdout: z.string(),
  stderr: z.string(),
  exitCode: z.number().int().positive().optional(),
  timedOut: z.boolean(),
});
