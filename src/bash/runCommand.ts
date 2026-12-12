import { spawn } from "node:child_process";


function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return value.slice(0, maxLength) + ".....";
}

export async function runCommand(
  command: string,
  cwd: string,
  timeOutMs: number = 10_000,
) {
  return new Promise((resolve) => {
    const { GROQ_API_KEY, ...safeENV } = process.env;

    const child = spawn(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ${command}`,
      ],
      {
        cwd,
        env: safeENV,
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeOutMs);

    child.stdout?.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr?.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        stdout: "",
        stderr: `failed to start process:  ${err.message}`, 
        exitCode: -1,
        timedOut,
      });
    });
    child.on("close", (code) => {
      clearTimeout(timer), 
      resolve({
         stdout: truncate(stdout, 10_000),
        stderr: truncate(stderr, 10_000),
        exitCode: code ?? -1,
        timedOut,
      })
    })
  });
}
