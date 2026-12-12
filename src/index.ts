//give the model a precise description
import { runAgent } from "./agent";
import "dotenv/config";

const userTask = process.argv.slice(2).join(" ");
if (!userTask) {
  console.log('Usage: npm run agent -- "list files in this project"');
  process.exit(1);
}

runAgent(userTask)
  .then((answer) => console.log("\nfinal answer:\n", answer))
  .catch((err) => {
    console.error("AGENT ERROR:", err);
    process.exit(1);
  });
