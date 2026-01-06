import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const src = path.resolve(__dirname, "../ignition/deployments/chain-31337/deployed_addresses.json");
  const dest = path.resolve(__dirname, "../frontend/deployed_addresses.json");

  try {
    const raw = await readFile(src, "utf8");
    const json = JSON.parse(raw);
    await writeFile(dest, JSON.stringify(json, null, 2), "utf8");
    console.log(`Copied deployed addresses to ${dest}`);
  } catch (e) {
    console.error("Failed to sync deployed addresses:", e.message);
    process.exit(1);
  }
}

main();
