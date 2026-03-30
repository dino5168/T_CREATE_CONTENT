#!/usr/bin/env node
const path = require("path");
const { execSync } = require("child_process");

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  const data = JSON.parse(input);

  const model = data.model?.display_name ?? "--";
  const currentDir = path.basename(data.workspace?.current_dir ?? "");
  const cost = (data.cost?.total_cost_usd ?? 0).toFixed(3);
  const ctxPct = Math.round(data.context_window?.used_percentage ?? 0);
  const fiveHrPct = Math.round(data.rate_limits?.five_hour?.used_percentage ?? 0);

  // Context color coding
  const ctxColor = ctxPct < 50 ? "\x1b[32m" : ctxPct < 75 ? "\x1b[33m" : "\x1b[31m";
  const reset = "\x1b[0m";

  // Git branch
  let gitBranch = "";
  try {
    const branch = execSync("git branch --show-current", {
      encoding: "utf8",
      timeout: 2000,
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
    if (branch) gitBranch = ` | \x1b[36m${branch}${reset}`;
  } catch {}

  console.log(
    `\x1b[1m[${model}]\x1b[0m ${currentDir}${gitBranch} | $${cost} | Ctx:${ctxColor}${ctxPct}%${reset} | 5h:${fiveHrPct}%`
  );
});