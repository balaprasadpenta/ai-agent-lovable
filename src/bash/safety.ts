const BLOCKED_PATTERNS: RegExp[] = [
  /[;&|`$<>(){}]/,
  /\.\./,
  /(^|[\s'"])[a-z]:[\\/]/i,
  /(^|[\s'"])\\\\/,
  /(^|[\s'"])~/,
  /\b(invoke|iex|start|remove|del|rm|rd|ri|set|new|copy|move|rename|out|add|clear|stop|kill)-?\w*/i,
  /\b(curl|wget|iwr|irm|ssh|scp|nc|npm|pip|winget|choco)\b/i,
];

export function validateCommand(command: string): string | null {
  const trimmed = command.trim()
  if(!trimmed) return "empty command"

  const first = trimmed.split(/\s+/)[0]?.toLowerCase()
  if(!ALLOWED.has(first)) return `Command ${first} is not allowed`;
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(command)) {
      return `blocked potentially unsafe command ${command}`;
    }
  }
  return null;
}

const ALLOWED = new Set([
  "get-childitem",
  "gci",
  "ls",
  "dir",
  "get-content",
  "gc",
  "cat",
  "type",
  "select-string",
  "sls",
  "get-location",
  "pwd",
  "measure-object",
  "test-path",
  "get-item",
]);
// const ALLOWED_PREFIXES = [
//   "ls",
//   "cat",
//   "head",
//   "tail",
//   "grep",
//   "find",
//   "pwd",
//   "node --version",
//   "npm test",
//   "npm run build",
// ];
